// account.js = the panel that slides in from the side: ur account, light/dark mode and all the settings
//
// each screen is 1 function in SCREENS. showAccount("look at me") draws whichever one u ask for
import * as store from "./store.js";
import { data } from "./store.js";
import * as cloud from "./cloud.js";
import * as foods from "./foods.js";
import { NUTRIENTS } from "./foods.js";
import { $, sheet, icon, esc, round, goals, toast, save, openSheet } from "./helpers.js";
import { AIMS, showWeight } from "./plan.js";
import { googleButton, PRIVACY } from "./login.js";

// ---------- light and dark mode ----------
// this one is saved on the device, not in ur account, cuz u might want dark on ur phone and light on ur laptop
const LOOK = "mcal-look";
const readLook = () => { try { return localStorage.getItem(LOOK) || "auto"; } catch { return "auto"; } };
let look = readLook();
export function useLook(now = look) {
  look = now;
  try { localStorage.setItem(LOOK, now); } catch { /* private mode. it still works till u close the tab */ }
  document.documentElement.style.colorScheme = now === "auto" ? "" : now;
  for (const tag of document.querySelectorAll('meta[name="theme-color"]')) {
    const dark = now === "auto" ? tag.media.includes("dark") : now === "dark";
    tag.content = dark ? "#111418" : "#f5f5f2";
  }
}

// ---------- the button that opens it ----------
const person = () => (store.place === "google" ? cloud.user() : null);
const face = () => {
  const name = person()?.displayName || person()?.email;
  return `<span class="face">${name ? esc([...name][0].toUpperCase()) : icon("person")}</span>`;
};
export function drawFace() { $("me").innerHTML = `${face()}<span>You</span>`; }

// ---------- the screens ----------
const seg = (what, name, now, list) => `<div class="line"><span>${name}</span><div class="seg" role="group" aria-label="${name}">${list.map(([v, text]) => `<button data-set="${what}" data-value="${v}" aria-pressed="${v === now}">${text}</button>`).join("")}</div></div>`;
const go = (attrs, ic, name, sub = "") => `<button class="item" ${attrs}>${icon(ic)}<span><b>${name}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span>${icon("next")}</button>`;
const toggle = (what, name, sub, on) => `<button class="line flip" role="switch" aria-checked="${on}" data-set="${what}" data-value="${on ? "off" : "on"}"><span>${name}<small>${sub}</small></span><i></i></button>`;
const units = () => data.settings.me?.units || "lb";
const myHall = () => { const picked = data.settings.menu?.halls; return picked ? (picked.length === 1 ? picked[0] : "") : data.settings.hall || ""; };

function whoAmI() {
  const me = person();
  if (me) return `<div class="who">${face()}<div><h3>${esc(me.displayName || "Logged in")}</h3><small>${esc(me.email || "")}</small></div></div>`;
  if (store.place === "account") return `<div class="who">${face()}<div><h3>Your diary</h3><small>Saved to your Claude account</small></div></div>`;
  return `<div class="who">${face()}<div><h3>Not logged in</h3><small>Your diary is only on this device</small></div></div>
    ${cloud.canLogin ? `${googleButton()}<p class="note">${PRIVACY}</p>` : ""}`;
}

const SCREENS = {
  main() {
    const { plan, me } = data.settings, goal = goals(), halls = [...new Set(foods.menus.map((m) => m[1]))].sort();
    const planText = !plan ? "Bulk, cut or maintain" : plan.aim === "keep" ? `Staying around ${showWeight(plan.start, me.units)}` : `${AIMS[plan.aim].name} to ${showWeight(plan.target, me.units)}`;
    return { title: "Account", html: `${whoAmI()}
      <h2>Look</h2><div class="card lines">${seg("look", "Theme", look, [["auto", "Auto"], ["light", "Light"], ["dark", "Dark"]])}
        <button class="line flip" data-streak><span>Color<small>Unlock more by logging your food</small></span>${icon("next")}</button></div>
      <h2>Goals</h2><div class="card">${go('data-setup="aim"', "flag", plan ? "Your plan" : "Make a plan", planText)}
        ${go('data-account="goals"', "target", "Daily goals", `${round(goal.kcal)} cal, ${round(goal.protein)} g protein, ${round(goal.carbs)} g carbs, ${round(goal.fat)} g fat`)}</div>
      <h2>Preferences</h2><div class="card lines">${seg("units", "Weight in", units(), [["lb", "lb"], ["kg", "kg"]])}
        ${seg("week", "Week starts", data.settings.monday ? "mon" : "sun", [["sun", "Sunday"], ["mon", "Monday"]])}
        <div class="line"><label for="my-hall">My dining hall</label><span class="pick"><select id="my-hall"><option value="">All of them</option>${halls.map((h) => `<option ${h === myHall() ? "selected" : ""}>${esc(h)}</option>`).join("")}</select>${icon("down")}</span></div></div>
      <h2>Your data</h2><div class="card">${window.claude ? "" : go("data-backup", "download", "Download my data", "Your diary, weights and foods in one file")}
        ${store.place === "device" && !window.claude ? `<label class="item">${icon("upload")}<span><b>Load a backup</b><small>Adds a file you downloaded before</small></span>${icon("next")}<input type="file" id="restore" accept=".json" hidden></label>` : ""}
        ${go('data-account="about"', "info", "About mcal", "Where the numbers come from")}</div>
      ${person() ? `<div class="card">${go("data-logout", "out", "Log out")}</div><button class="link danger" data-askdelete>Delete my account</button>` : ""}` };
  },

  goals() {
    const goal = goals();
    return { title: "Daily goals", back: true, html: `<form id="goal-form"><div class="card lines">${NUTRIENTS.slice(0, 4).map(([k, name, u]) => `<label class="line"><span>${name}</span><span class="fill"><input id="goal-${k}" inputmode="decimal" value="${esc(goal[k])}" autocomplete="off" required><i>${u || "cal"}</i></span></label>`).join("")}</div>
      <p class="note">${data.settings.goals ? "Type your own numbers if you'd rather not use the plan's." : "These are the standard amounts from US nutrition labels until you make a plan or type your own."}</p>
      <div class="foot"><p id="goal-no" role="alert"></p><button class="main">Save goals</button></div></form>` };
  },

  about: () => ({ title: "About mcal", back: true, html: `<div class="card text">
      <p>${store.place === "account" ? "Your diary is saved to your Claude account, so it matches on every device you sign in on. Only you can see it." : store.place === "google" ? PRIVACY.replace("Logging in saves your diary online", "Your diary is saved online") : "Your diary is saved on this device only."}</p>
      <p>UMich dishes come from MyNutrition. Sharetea's numbers come from its own chart. Qdoba and The Great Greek come from bowlmacros.com. For Ann Arbor places where we couldn't find numbers, we estimate from their menus. mcal isn't connected to any restaurant or to the University of Michigan. Everyday foods come from the USDA. Restaurant foods come from <a href="https://caloaiapp.com/coach-score-index">Snackly's restaurant dataset</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, some rows left out) and <a href="https://github.com/rfordatascience/tidytuesday">TidyTuesday</a>. Brand foods come from <a href="https://world.openfoodfacts.org">Open Food Facts</a>, where volunteers type in labels, under the <a href="https://opendatacommons.org/licenses/odbl/1-0/">Open Database License</a>. If a number looks off, trust the package.</p>
      <p>If counting starts to feel stressful, take a break from it. University Health and Counseling at UMich has dietitians and counselors who can help.</p>
      <p>mcal is a student project and isn't run by the University of Michigan.</p>
      <p>Plans use the Mifflin-St Jeor formula, <a href="https://pubmed.ncbi.nlm.nih.gov/31247944/">this review</a> for bulking and protein, and <a href="https://www.health.harvard.edu/staying-healthy/calorie-deficit-explained-is-it-a-safe-sustainable-approach-to-weight-loss">Harvard Health's advice</a> on losing weight. They're estimates, not medical advice.</p></div>` }),
};

let at = "main";
export function showAccount(screen = "main", keepSpot = false) {
  const spot = keepSpot ? sheet.scrollTop : 0, s = SCREENS[screen]();
  at = screen;
  openSheet(`<div class="bar" tabindex="-1">${s.back ? `<button class="round" data-account="main" aria-label="Back">${icon("back")}</button>` : "<i></i>"}<h2>${s.title}</h2><button class="round" data-close aria-label="Close">${icon("close")}</button></div>
    <div id="account">${s.html}</div>`, "drawer");
  sheet.scrollTop = spot;
  if ($("goal-form")) $("goal-form").onsubmit = saveGoals;
  if ($("my-hall")) $("my-hall").onchange = (e) => change({ menu: { ...data.settings.menu, halls: e.target.value ? [e.target.value] : [] } });
  if ($("restore")) $("restore").onchange = async (e) => {
    try { store.restore(await e.target.files[0].text()); toast("Backup loaded"); } catch { toast("That file isn't a mcal backup"); }
  };
}
// something changed while its open (like u just logged in), so draw it again. not while ur typing goals tho
export function refreshAccount() {
  if (sheet.open && $("account") && at === "main") showAccount("main", true);
}

const change = (some) => save(() => store.saveSettings({ ...data.settings, ...some }));

async function saveGoals(e) {
  e.preventDefault();
  const set = Object.fromEntries(["kcal", "protein", "carbs", "fat"].map((k) => [k, Math.round(Number($("goal-" + k).value.replace(/,/g, "")))]));
  if (!(set.kcal >= 800 && set.kcal <= 10000) || ![set.protein, set.carbs, set.fat].every((n) => n >= 1 && n <= 2000)) {
    $("goal-no").textContent = "Calories should be 800 to 10,000, and the others 1 to 2,000 grams."; return;
  }
  if (await change({ goals: set })) { showAccount(); toast("Goals saved"); }
}

const SET = {
  look(v) { useLook(v); refreshAccount(); },
  units: (v) => change({ me: { ...data.settings.me, units: v } }),
  week: (v) => change({ monday: v === "mon" }),
};
export const ACCOUNT_CLICKS = {
  account: (d) => showAccount(d.account || "main"),
  set(d) {
    const { set, value } = d;
    SET[set](value);
    // drawing it again loses ur spot on the keyboard, so put it back
    sheet.querySelector(`[data-set="${set}"][data-value="${value}"]`)?.focus({ preventScroll: true });
  },
};
