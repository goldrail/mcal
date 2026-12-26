// streak.js = days in a row u logged food, and the stuff u unlock for it
//
// u only ever get stuff for LOGGING. eating less never earns anything, thats on purpose
import * as store from "./store.js";
import { data, dayKey, addDays } from "./store.js";
import { buddy, draw, scene, setLook, looks } from "./characters.js";
import { smoothly, paintTop } from "./look.js";
import { $, icon, sheet, openSheet, sheetTop, save, dateText, dayName, toast } from "./helpers.js";

// how many days u have to log in total, and what u get. u keep these even if ur streak ends.
// who = a character, wear = something they put on, scene = a background, color = the whole app changes.
// the drawings are in characters.js and the backgrounds and colors are in style.css
export const REWARDS = [
  [0, "navy", "Navy", "color"], [0, "chomp", "Chomp", "who", "wolverine"], [0, "plain", "Plain", "scene"],
  [1, "beanie", "Beanie", "wear"], [2, "shades", "Shades", "wear"], [3, "arb", "Arb green", "color"], [4, "acorn", "Acorn", "who", "squirrel"],
  [5, "headphones", "Headphones", "wear"], [6, "snow", "Snowfall", "scene"], [7, "huron", "Huron blue", "color"], [8, "puddle", "Puddle", "who", "duck"],
  [10, "chef", "Chef hat", "wear"], [11, "leaves", "Falling leaves", "scene"], [12, "clover", "Clover", "who", "bunny"], [14, "brick", "Brick", "color"],
  [16, "stars", "Starry night", "scene"], [18, "rusty", "Rusty", "who", "fox"], [21, "party", "Party hat", "wear"], [23, "bubbles", "Bubbles", "scene"],
  [26, "bao", "Bao", "who", "panda"], [30, "plum", "Plum", "color"], [35, "fireflies", "Fireflies", "scene"], [40, "grad", "Grad cap", "wear"],
  [50, "bolt", "Bolt", "who", "robot"], [55, "aurora", "Northern lights", "scene"], [60, "pine", "Pine", "color"], [70, "crown", "Crown", "wear"],
  [80, "gameday", "Game day", "scene"], [90, "ember", "Ember", "who", "dragon"], [100, "gold", "Gold", "color"],
];
const MAX_SKIPS = 2;

// goes 1 day forward. every 7 days in a row earns a day off, so 1 missed day doesnt ruin everything
function step(s, logged) {
  if (logged) {
    s.count++; s.total++;
    if (s.count % 7 === 0) s.skips = Math.min(MAX_SKIPS, s.skips + 1);
  } else if (s.count && s.skips) s.skips--;
  else { s.count = 0; s.skips = 0; }
  s.best = Math.max(s.best, s.count);
}

// only the last 70 days are loaded, so once in a while it writes down where ur streak was 60 days ago
// (settings.streak) and counts from there
export function streak() {
  const days = new Set(Object.values(data.log).map((e) => e.date)), today = dayKey(), saved = data.settings.streak;
  const first = [...days].sort()[0];
  const s = saved ? { ...saved } : { count: 0, total: 0, best: 0, skips: 0 };
  let day = saved ? addDays(saved.date, 1) : first, mark = null;
  const old = addDays(today, -60);
  while (day && day < today) {
    step(s, days.has(day));
    if (day === old) mark = { ...s, date: day };
    day = addDays(day, 1);
  }
  const loggedToday = days.has(today);
  if (loggedToday) step(s, true);       // today isnt over yet, so not logging cant break it
  return { ...s, loggedToday, days, mark };
}
export function rememberStreak() {
  const { mark } = streak(), saved = data.settings.streak;
  if (mark && (!saved || saved.date < addDays(mark.date, -5))) store.saveSettings({ ...data.settings, streak: mark }).catch(console.error);
}

export const nextReward = (total) => REWARDS.find(([days]) => days > total);
const plural = (n) => `${n} ${n === 1 ? "day" : "days"}`;

// what each reward looks like in a sentence
const theName = ([, , name, kind, animal]) => ({ color: `the ${name} color`, who: `${name} the ${animal}`, scene: `the ${name} background`, wear: /s$/.test(name) ? name.toLowerCase() : `a ${name.toLowerCase()}` })[kind];
const PICTURES = {
  color: (key) => `<i class="swatch" data-theme="${key}"></i>`, scene: (key) => `<i class="swatch mini-scene">${scene(key)}</i>`,
  who: (key) => `<i class="swatch bear">${draw("happy", "", key)}</i>`, wear: (key) => `<i class="swatch bear">${draw("happy", key, looks().who)}</i>`,
};
const picture = ([, key, , kind]) => PICTURES[kind](key);
const progress = (total, next) => {
  const before = [...REWARDS].reverse().find(([d]) => d <= total)[0];
  return `<i class="track"><b style="width:${Math.max(5, ((total - before) / (next[0] - before)) * 100)}%"></b></i>`;
};
// whats on right now. they wear whatever u picked, or the newest thing u unlocked if u never picked
const using = (total) => ({
  color: data.settings.color || "navy", who: data.settings.who || "chomp", scene: data.settings.scene || "plain",
  wear: data.settings.wear ?? ([...REWARDS].reverse().find(([d, , , kind]) => kind === "wear" && d <= total)?.[1] || ""),
});

// ---------- on the page ----------

export function streakPill() {
  const { count } = streak();
  return `<button class="streak" data-streak aria-label="${count ? `${plural(count)} in a row` : "Streaks and rewards"}">${icon("flame")}${count || ""}<span>${count === 1 ? "day" : count ? "days" : "Rewards"}</span></button>`;
}

// the yellow card at the top of today
export function streakCard() {
  const { count, total, loggedToday } = streak(), next = nextReward(total);
  const title = loggedToday ? `${plural(count)} in a row` : count ? `Keep your ${count} day streak going` : total ? "Start a new streak" : "Get your first reward";
  const left = next && next[0] - total;
  const sub = !next ? "You unlocked every reward!" : left === 1 ? `Log ${loggedToday ? "tomorrow" : "any food today"} to get ${theName(next)}` : `Log ${left} more days to get ${theName(next)}`;
  return `<button class="streak-card" data-streak>${next ? picture(next) : icon("flame")}<span><b>${title}</b><small>${sub}</small>${next ? progress(total, next) : ""}</span>${icon("next")}</button>`;
}

export function openStreak() {
  const s = streak(), today = dayKey(), next = nextReward(s.total), on = using(s.total);
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const box = (r) => {
    const [days, key, name, kind] = r, open = s.total >= days, mine = on[kind] === key;
    return `<button data-${kind}="${key}" ${open ? "" : "disabled"} aria-pressed="${mine}">${picture(r)}<span>${name}<small>${mine ? (kind === "wear" ? "Wearing it" : "Using now") : open ? "Tap to use" : `${icon("lock")}Log ${plural(days)}`}</small></span></button>`;
  };
  const list = (kind) => `<div class="colors">${REWARDS.filter((r) => r[3] === kind).map(box).join("")}</div>`;
  openSheet(`${sheetTop("Streak and rewards")}<div id="streak">
    <div class="card pad flame-top">${buddy(s.loggedToday ? "yum" : "happy") || icon("flame")}<p><b>${plural(s.count)}</b>${s.count ? (s.loggedToday ? "in a row. Keep it going!" : "in a row. Log something today to keep it.") : "Log something today to start"}</p></div>
    ${next ? `<div class="card pad next-up">${picture(next)}<div><b>Next: ${next[2]}</b><small>${next[0] - s.total === 1 && !s.loggedToday ? "Log any food today to get it" : `${plural(next[0] - s.total)} of logging to go`}</small>${progress(s.total, next)}</div></div>` : ""}
    <h2>Characters</h2>${list("who")}
    <h2>Backgrounds</h2>${list("scene")}
    <h2>Things to wear</h2>${list("wear")}
    <h2>App colors</h2>${list("color")}
    <p class="note">You unlock these by logging food on different days, and you keep them even if your streak ends.</p>
    <h2>Your streak</h2>
    <div class="card pad"><div class="days7">${week.map((d) => `<span class="${s.days.has(d) ? "yes" : ""}" aria-label="${dayName(d)}: ${s.days.has(d) ? "logged" : "not logged"}">${dateText(d, { weekday: "narrow" })}<i>${s.days.has(d) ? icon("check") : ""}</i></span>`).join("")}</div>
      <dl><div><dt>Days logged</dt><dd>${s.total}</dd></div><div><dt>Longest streak</dt><dd>${plural(s.best)}</dd></div><div><dt>Days off saved up</dt><dd>${s.skips}</dd></div></dl>
      <p class="note">Every 7 days in a row saves up a day off. If you miss a day, it gets used and your streak keeps going. You can hold 2.</p></div></div>`);
}

// what u see when u unlock something
function openWin(won) {
  const { total, count } = streak(), next = nextReward(total), [, key, , kind] = won;
  openSheet(`${sheetTop("New reward")}<div class="pop-up"><div class="prize">${kind === "wear" ? draw("yum", key, looks().who) : kind === "who" ? draw("yum", "", key) : picture(won)}</div>
    <h1>You got ${theName(won)}!</h1><p>${total === 1 ? "That's day 1. Come back tomorrow for the next one." : `${plural(total)} logged${count > 1 ? ` and ${count} in a row` : ""}. Nice work!`}</p>
    ${next ? `<div class="card pad next-up">${picture(next)}<div><b>Next: ${next[2]}</b><small>${plural(next[0] - total)} of logging to go</small>${progress(total, next)}</div></div>` : ""}
    <button class="main" data-${kind}="${key}">${{ wear: "Put it on", who: `Switch to ${won[2]}`, scene: "Use this background", color: "Use this color" }[kind]}</button><button class="link" data-close>Maybe later</button></div>`, "low");
}

// says hi the first time u open the app each day, if u didnt log anything yet
const HELLO = "mcal-hello";
let waiting = false;
export function sayHello() {
  if (waiting || store.place === "loading") return;
  try { if (localStorage.getItem(HELLO) === dayKey()) return; } catch { return; }   // no way to remember, so dont bug u every time
  waiting = true;
  setTimeout(() => {   // ur diary can take a sec to load
    waiting = false;
    if (sheet.open || document.hidden) return;
    localStorage.setItem(HELLO, dayKey());
    const { count, total, loggedToday } = streak(), next = nextReward(total);
    if (loggedToday) return;
    const left = next && next[0] - total;
    const hi = data.settings.name ? `, ${esc(data.settings.name)}` : "";
    const [title, text] = count ? [`Ready for day ${count + 1}${hi}?`, `You're at ${plural(count)} in a row.`] : total ? [`Good to see you${hi}!`, "Everything you unlocked is still here. Log something to start a new streak."] : ["Get your first reward", "Log any food today and it's yours. There's more to unlock when you come back."];
    openSheet(`<div class="bar" tabindex="-1"><i></i><h2></h2><button class="round" data-close aria-label="Close">${icon("close")}</button></div><div class="pop-up"><div class="prize">${buddy("happy") || icon("flame")}</div>
      <h1>${title}</h1><p>${text}</p>
      ${next ? `<div class="card pad next-up">${picture(next)}<div><b>${left === 1 ? "Today's reward" : "Next"}: ${next[2]}</b><small>${left === 1 ? "Log any food to get it" : `${plural(left)} of logging to go`}</small>${progress(total, next)}</div></div>` : ""}
      <button class="main" data-add="">Log food</button><button class="link" data-close>Not now</button></div>`, "low");
  }, 1300);
}

export function useColor() {
  const { color: key, ...rest } = using(streak().total);
  setLook(rest);
  const root = document.documentElement, want = REWARDS.some((r) => r[1] === key && r[3] === "color") ? key : "navy";
  if (store.place === "loading" || (root.dataset.theme || "navy") === want) return;
  smoothly(() => { root.dataset.theme = want; paintTop(); });
  try { localStorage.setItem("mcal-color", want); } catch { /* private mode */ }   // so it opens in the right color next time
}

// says something the first time u log each day
let before = null;
// ur diary can take a sec to load, so make sure u actually just logged something
const justNow = () => Object.values(data.log).some((e) => e.date === dayKey() && Date.now() - e.at < 20000);
export function checkStreak() {
  const s = streak(), today = dayKey();
  if (before && before.today === today && before.place === store.place && !before.logged && s.loggedToday && justNow()) {
    const won = REWARDS.find(([days]) => days && days === s.total), next = nextReward(s.total);
    // wait a sec so it doesnt cover the "Added" message with the undo button
    setTimeout(() => {
      if (won && !sheet.open) openWin(won);
      else if (won) toast(`You unlocked ${theName(won)}!`);
      else toast(`${s.count > 1 ? `${s.count} days in a row!` : "First day of a new streak!"}${next ? ` ${plural(next[0] - s.total)} until ${theName(next)}` : ""}`);
    }, won ? 1600 : 2600);
  }
  before = { today, logged: s.loggedToday, place: store.place };
}

// picking a reward. tapping what theyre already wearing takes it off
const pick = (some) => save(() => store.saveSettings({ ...data.settings, ...some })).then((ok) => {
  if (!ok) return;
  const spot = $("streak") ? sheet.scrollTop : 0;
  useColor(); openStreak(); sheet.scrollTop = spot;
});
export const STREAK_CLICKS = {
  streak: () => openStreak(),
  color: (d) => pick({ color: d.color }),
  scene: (d) => pick({ scene: d.scene }),
  who: (d) => pick({ who: d.who, noChomp: false }),
  wear: (d) => pick({ wear: $("streak") && using(streak().total).wear === d.wear ? "" : d.wear, noChomp: false }),
};
