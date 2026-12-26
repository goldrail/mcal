// setup.js = the questions u get the first time u open mcal
//
// each step is 1 function in STEPS that gives back the html for that screen. ur answers go in `a`
// and the math is in plan.js
import * as store from "./store.js";
import { data, dayKey } from "./store.js";
import { $, sheet, icon, esc, round, save, toast, openSheet, closeSheet, dateText } from "./helpers.js";
import { AIMS, MOVES, PACES, LOWEST, makePlan, allowed, lowestTarget, targetProblem, showWeight, toLb, fromLb } from "./plan.js";
import { logo } from "./fun.js";
import { buddy } from "./characters.js";
import { canLogin, user } from "./cloud.js";
import { loaded, noUsername, cantAsk, myName, userBox, hookName, takeName, showNext } from "./friends.js";
import { googleButton, login, PRIVACY } from "./login.js";

let a = {}, at = "hi", closed = false;
let joining = false, hello = false, did = {};
const google = () => store.place === "google";
const noName = () => !data.settings.name && (google() || !data.settings.skippedSetup);
const noPlan = () => !data.settings.plan && !data.settings.skippedSetup;
// joining goes name, then username (if ur logged in), then the health questions. it skips whatever u already did
const order = () => [
  ...(joining ? [...(hello ? ["hi"] : []), ...(noName() || did.name ? ["name"] : []), ...((google() && !myName() && !cantAsk()) || did.user ? ["user"] : [])] : []),
  ...(!joining || noPlan() ? ["aim", "you", "size", "move", ...(a.aim === "keep" ? [] : ["target"]), "plan"] : []),
];

export const needsSetup = () => !closed && (noName() || noUsername() || noPlan());

// starts with what u said last time, so u dont have to type it all again
function fillIn() {
  const me = data.settings.me || {}, plan = data.settings.plan || {};
  const last = Object.values(data.weights).sort((x, y) => y.date.localeCompare(x.date))[0];
  a = { units: "lb", ...me, sex: me.sex || "", lb: last?.lb || me.lb, aim: plan.aim || "", pace: plan.pace || "slow", target: plan.aim && plan.aim !== "keep" ? plan.target : null };
}
export function openSetup(from = "join") {
  fillIn();
  joining = from === "join"; did = {};
  hello = joining && !google() && noName() && noPlan();
  at = joining ? order()[0] : from;
  if (at) show();
}

const choice = (key, value, name, about, on) => `<button class="choice" data-pick="${key}" data-value="${value}" aria-pressed="${on}"><span><b>${name}</b><small>${about}</small></span></button>`;
const box = (id, value, unit, label) => `<label class="numbox"><input id="${id}" inputmode="decimal" autocomplete="off" value="${esc(value ?? "")}" aria-label="${label}"><i>${unit}</i></label>`;
const switcher = (key, list, now) => `<div class="seg wide" role="group">${list.map(([v, name]) => `<button data-pick="${key}" data-value="${v}" data-stay aria-pressed="${v === now}">${name}</button>`).join("")}</div>`;

const STEPS = {
  hi: () => ({ big: true, title: "Welcome to mcal", sub: canLogin ? "Log in to get your own username, add friends and use mcal on all your devices." : "Answer a few quick questions and we'll work out how much to eat for your goal. It takes about a minute.",
    html: canLogin && store.place !== "google" ? `${googleButton()}<p class="note">${PRIVACY}</p>` : "",
    next: canLogin && store.place !== "google" ? "Set up without an account" : "Let's go", quiet: canLogin && store.place !== "google", skip: true }),

  name: () => ({ title: "What's your name?", sub: canLogin ? "This is what your friends see. It's fine if someone else has the same name." : "",
    html: `<label class="numbox name-box"><input id="s-name" maxlength="30" autocomplete="given-name" value="${esc(data.settings.name || (user()?.displayName || "").split(" ")[0])}" placeholder="Your name" aria-label="Your name"></label>`, next: "Next" }),

  user: () => ({ title: "Pick a username", sub: "Only one person can have each username. Friends use it to find you, and they'll see your name and character, not your email.", html: userBox(myName()), next: "Next" }),

  aim: () => ({ title: "What are you going for?", skip: joining, html: Object.entries(AIMS).map(([k, x]) => choice("aim", k, x.name, x.about, a.aim === k)).join("") }),

  you: () => ({ title: "A bit about you", html: `<h3>How old are you?</h3>${box("s-age", a.age, "years", "Your age in years")}
    <h3>Which formula should we use?</h3>${switcher("sex", [["m", "Male"], ["f", "Female"], ["x", "In between"]], a.sex)}<p class="note">Calorie formulas come in male and female versions. Pick the one that fits your body best.</p>`, next: "Next" }),

  size: () => ({ title: "How tall are you, and what do you weigh?", html: `${switcher("units", [["lb", "ft and lb"], ["kg", "cm and kg"]], a.units)}
    <h3>Height</h3>${a.units === "kg" ? box("s-cm", a.ft ? Math.round((a.ft * 12 + a.in) * 2.54) : "", "cm", "Height in centimeters") : `<div class="two">${box("s-ft", a.ft, "ft", "Height, feet")}${box("s-in", a.in == null ? "" : Math.round(a.in * 10) / 10, "in", "Height, inches")}</div>`}
    <h3>Weight</h3>${box("s-lb", a.lb ? fromLb(a.lb, a.units) : "", a.units, "Weight now")}`, next: "Next" }),

  move: () => ({ title: "How active are you?", sub: "Think about a normal week.", html: MOVES.map(([v, name, about]) => choice("move", v, name, about, a.move === v)).join("") }),

  target() {
    if (a.target == null) a.target = a.aim === "bulk" ? Math.round(a.lb + 10) : Math.max(lowestTarget(a), Math.round(a.lb - 10));
    return { title: a.aim === "bulk" ? "How heavy do you want to get?" : "What weight do you want to get to?", sub: `You're at ${showWeight(a.lb, a.units)} now.`,
      html: `<div class="target"><button class="step-big" data-move="-1" aria-label="Lower">${icon("minus")}</button>${box("s-target", fromLb(a.target, a.units), a.units, "Target weight")}<button class="step-big" data-move="1" aria-label="Higher">${icon("plus")}</button></div>
      <h3>How fast?</h3><div id="paces">${paces()}</div>`, next: "See my plan" };
  },

  plan() {
    const p = makePlan(a, a), g = p.goals;
    const part = (k, name, each) => `<div class="${k}"><b>${g[k]} g</b><span>${name}</span><small>${Math.round((g[k] * each) / g.kcal * 100)}%</small></div>`;
    const why = p.aim === "keep" ? `That's about what your body uses in a day.` : `Your body uses about ${round(p.burn)} a day, so this is ${round(Math.abs(g.kcal - p.burn))} ${g.kcal >= p.burn ? "more" : "less"}.`;
    const slow = p.stuck ? `<p class="card text">mcal never goes below ${round(LOWEST)} calories, so this will be slower than you picked${p.weeks ? "" : ", and your weight may not change much"}. Moving more helps, and a dietitian can help you plan the rest.</p>` : "";
    return { title: "Here's your plan", html: `<div class="plan-card"><p><b>${round(g.kcal)}</b>calories a day</p></div>
      <div class="plan-macros">${part("protein", "Protein", 4)}${part("carbs", "Carbs", 4)}${part("fat", "Fat", 9)}</div>
      ${p.weeks ? `<p class="road"><b>${showWeight(a.lb, a.units)}</b><i></i><b>${showWeight(p.target, a.units)}</b></p><p class="when">You'd get there around <b>${arrive(p.weeks)}</b>, going ${rate(p.rate)} a week.</p>` : ""}${slow}
      <p class="note">${why} It's an estimate, so check your weight after 2 or 3 weeks and adjust. If you're pregnant, have a health condition, or have had a hard time with eating, talk to a doctor or dietitian before following it.</p>`, next: "Start tracking" };
  },
};

const rate = (lb) => (a.units === "kg" ? `${Math.max(0.05, Math.round(Math.abs(lb) * 0.45359 * 20) / 20)} kg` : `${Math.max(0.1, Math.round(Math.abs(lb) * 10) / 10)} lb`);
const arrive = (weeks) => { const d = new Date(); d.setDate(d.getDate() + Math.round(weeks * 7)); return dateText(dayKey(d), weeks > 40 ? { month: "long", year: "numeric" } : { month: "long", day: "numeric" }); };
function paces() {
  const ok = !targetProblem(a, a.aim, a.target);
  return PACES[a.aim].map(([k, name]) => {
    const p = makePlan(a, { ...a, pace: k });
    return choice("pace", k, name, `${p.weeks ? `About ${rate(p.rate)} a week` : "Close to maintaining"}, ${round(p.goals.kcal)} calories a day${ok && p.weeks ? `, done around ${arrive(p.weeks)}` : ""}`, a.pace === k).replace("data-pick", "data-stay data-pick");
  }).join("");
}

function show() {
  const s = STEPS[at](), steps = order(), n = steps.indexOf(at);
  openSheet(`<div class="bar setup-bar" tabindex="-1">${n ? `<button class="round" data-setupback aria-label="Back">${icon("back")}</button>` : "<i></i>"}
      <div class="dots" role="img" aria-label="Step ${n + 1} of ${steps.length}">${steps.map((_, i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</div><i></i></div>
    <form id="setup" class="${s.big ? "hello" : ""}" novalidate>${s.big ? buddy() || logo() : ""}<h1>${s.title}</h1>${s.sub ? `<p class="sub">${s.sub}</p>` : ""}<div class="answers">${s.html}</div>
    <div class="foot"><p id="setup-no" role="alert"></p>${s.next ? `<button class="main ${s.quiet ? "quiet" : ""}">${s.next}</button>` : ""}${s.skip ? '<button type="button" class="link" data-setupskip>Skip for now</button>' : ""}</div></form>`, "setup");
  $("setup").onsubmit = (e) => { e.preventDefault(); next(); };
  sheet.querySelectorAll("#setup button:not(.main)").forEach((b) => { b.type = "button"; });
  if (at === "user") hookName();
  if ($("s-target")) $("s-target").oninput = () => { a.target = toLb(num("s-target"), a.units); $("paces").innerHTML = paces(); $("setup-no").textContent = ""; };
}

const num = (id) => { const t = $(id).value.trim().replace(",", "."); return t === "" ? null : Number(t); };
function read() {
  if (at === "you") a.age = num("s-age");
  if (at === "size") {
    // only change what u typed over, so switching between lb and kg doesnt slowly change ur numbers
    if ($("s-cm") && a.ft && num("s-cm") === Math.round((a.ft * 12 + a.in) * 2.54)) { /* same height */ }
    else if ($("s-cm")) { const inches = num("s-cm") / 2.54; if (inches) { a.ft = Math.floor(inches / 12); a.in = inches - a.ft * 12; } else a.ft = null; }
    else { a.ft = num("s-ft"); if (a.in == null || num("s-in") !== Math.round(a.in * 10) / 10) a.in = num("s-in") ?? 0; }
    const w = num("s-lb"), shown = $("s-cm") ? "kg" : "lb";
    if (!w || !a.lb || w !== fromLb(a.lb, shown)) a.lb = w ? toLb(w, $("s-cm") ? "kg" : "lb") : null;
  }
}

const tidy = (text) => text.replace(/\s+/g, " ").trim();
// says whats wrong with the answers, or nothing if theyre fine
function problem() {
  if (at === "name" && !tidy($("s-name").value)) return "Type your name, or a nickname.";
  if (at === "aim" && !a.aim) return "Pick one to keep going.";
  if (at === "you") {
    if (!(a.age >= 13 && a.age <= 110)) return a.age > 0 && a.age < 13 ? "mcal is for people 13 and up." : "Type your age, like 19.";
    if (!a.sex) return "Pick a formula too.";
  }
  if (at === "size") {
    if (!(a.ft >= 3 && a.ft <= 8 && a.in >= 0 && a.in < 12)) return a.units === "kg" ? "Check your height. It should look like 175." : "Check your height. It should look like 5 ft 9 in.";
    if (!(a.lb >= 60 && a.lb <= 900)) return `Check your weight. It should look like ${a.units === "kg" ? 68 : 150}.`;
  }
  if (at === "target") {
    const no = targetProblem(a, a.aim, a.target);
    return no === "low" ? `The lowest target for your height is ${showWeight(lowestTarget(a), a.units)}. Below that counts as underweight.` : no;
  }
  return "";
}

let busy = false;
async function next() {
  if (busy) return;
  busy = true;
  $("setup").querySelector(".main")?.setAttribute("aria-busy", "true");
  try { await forward(); } finally { busy = false; $("setup")?.querySelector(".main")?.removeAttribute("aria-busy"); }
}
async function forward() {
  read();
  const no = problem();
  if (no) { $("setup-no").textContent = no; return; }
  if (at === "name") {
    const name = tidy($("s-name").value);
    if (!(await save(() => store.saveSettings({ ...data.settings, name })))) return;
    did.name = true;
    if (google()) await loaded();
  }
  if (at === "user") {
    const how = await takeName($("username").value);
    if (how !== "ok") {
      // dont trap anybody here if the internet isnt working
      if (how === "broken" && !$("setup")?.querySelector("[data-later]")) $("setup")?.querySelector(".foot").insertAdjacentHTML("beforeend", '<button type="button" class="link" data-later>Do this later</button>');
      return;
    }
    did.user = true;
  }
  if (!sheet.open || !$("setup")) return;     // they closed it while it was saving
  // some goals arent safe for everyone, so change it and say why
  const stop = a.aim && (at === "size" || at === "you") && (at === "size" || a.age < 18) ? allowed(at === "you" ? { ...a, ft: 5, in: 9, lb: 160 } : a, a.aim) : "";
  if (stop) { a.aim = "keep"; a.target = null; }
  if (at === "plan") { await finish(); return; }
  onward();
  if (stop) $("setup").querySelector("h1").insertAdjacentHTML("beforebegin", `<p class="card text heads-up">${stop} We switched your goal to maintain.</p>`);
}

function onward() {
  const steps = order(), to = steps[steps.indexOf(at) + 1];
  if (to) { at = to; show(); } else allDone();
}
function allDone() {
  closed = true;
  if (did.user && myName()) showNext(); else { closeSheet(); if (did.name) toast(`Hi, ${data.settings.name}!`); }
}

async function savePlan(p) {
  const { age, sex, ft, in: inches, lb, move, units } = a;
  return save(async () => {
    await store.saveSettings({ ...data.settings, goals: p.goals, me: { age, sex, ft, in: inches, lb, move, units },
      plan: { aim: p.aim, pace: p.pace, start: p.start, target: p.target, made: dayKey() } });
    await store.put("weights", dayKey(), { date: dayKey(), lb: Math.round(lb * 10) / 10 });
  });
}
async function finish() {
  if (!(await savePlan(makePlan(a, a)))) return;
  if (joining && did.user) { allDone(); return; }
  closeSheet();
  toast("Your plan is set. You can change it in your account.");
}

// same goal, new weight
export async function refreshPlan() {
  const { me, plan } = data.settings, start = plan.start;
  fillIn();
  if (allowed(a, a.aim) || (a.aim !== "keep" && targetProblem(a, a.aim, a.target))) { at = "aim"; show(); return; }
  const p = { ...makePlan(a, a), start: plan.aim === "keep" ? a.lb : start };
  if (me && (await savePlan(p))) toast(`Updated to ${round(p.goals.kcal)} calories a day`);
}

export const SETUP_CLICKS = {
  setup: (d) => openSetup(d.setup || "aim"),
  refresh: () => refreshPlan(),
  // if u already did the questions on another device, u dont have to do them again
  async google() {
    const typed = data.settings.name;      // the name u typed before u logged in
    const keepName = async () => { if (typed && google() && !data.settings.name) await store.saveSettings({ ...data.settings, name: typed }); };
    await login(async () => {
      closed = false;
      await keepName();
      await loaded();
      if (needsSetup()) openSetup(); else if (sheet.classList.contains("setup")) closeSheet();
    });
    await keepName();
    if (google()) closed = false;    // so it asks after the "move your diary" question too
  },
  later: () => { did.user = false; const steps = order(); at = steps[steps.indexOf("user") + 1]; if (at) show(); else { closed = true; closeSheet(); } },
  setupback() { read(); const s = order(); at = s[Math.max(0, s.indexOf(at) - 1)]; show(); },
  setupskip() { closed = true; closeSheet(); save(() => store.saveSettings({ ...data.settings, skippedSetup: true })); },
  move(d) { a.target = toLb(Math.round(fromLb(a.target || a.lb, a.units)) + Number(d.move), a.units); $("s-target").value = fromLb(a.target, a.units); $("s-target").oninput(); },
  pick(d) {
    read();
    if (d.pick === "aim" && a.aim !== d.value) a.target = null;
    a[d.pick] = d.pick === "move" ? Number(d.value) : d.value;
    if ("stay" in d) {
      if (d.pick === "pace") { $("paces").innerHTML = paces(); return; }
      if (d.pick === "units") { show(); return; }
      sheet.querySelectorAll(`[data-pick="${d.pick}"]`).forEach((b) => b.setAttribute("aria-pressed", b.dataset.value === d.value));
      $("setup-no").textContent = "";
    } else next();     // big buttons go to the next screen by themselves
  },
};
// if u press escape, dont ask again till u open it next time
sheet.addEventListener("close", () => {
  if (sheet.classList.contains("setup")) closed = true;
  else setTimeout(() => { if (store.place !== "loading" && !sheet.open && needsSetup()) openSetup(); }, 400);
});
