// helpers.js = little tools the other files share
import * as store from "./store.js";
import { data, dayKey, addDays } from "./store.js";
import { NUTRIENTS } from "./foods.js";

export const MEALS = ["Breakfast", "Lunch", "Dinner", "Snacks"];
// what the FDA uses on nutrition labels. u get these till u set ur own
const START_GOALS = { kcal: 2000, protein: 50, carbs: 275, fat: 78 };

export const $ = (id) => document.getElementById(id);
export const page = $("page"), sheet = $("sheet");

// what the app is showing right now
export const view = { day: dayKey(), hall: "", menuDay: dayKey(), menuTab: "", menuText: "", town: false, place: "", days: 7, showLeft: false, foodsReady: false };

// the website and the phone app look different. this says which one ur on
const big = matchMedia("(min-width: 900px)");
export const isWeb = () => big.matches;
export const onResize = (work) => big.addEventListener("change", work);

// little line drawings. each one is just the path part of an svg
const ICONS = {
  Breakfast: '<path d="M5 8h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h2a2 2 0 0 1 0 5h-2M5 21h11M9 3v2M12 3v2"/>',
  Lunch: '<path d="M4 10a8 6 0 0 1 16 0zM3 13.5c2 0 2 1.5 4.5 1.5s2.5-1.5 4.5-1.5 2 1.5 4.5 1.5 2.5-1.5 4.5-1.5M4 18h16a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"/>',
  Dinner: '<path d="M3 12h18a9 8 0 0 1-6 7.5V21H9v-1.5A9 8 0 0 1 3 12zM8 8c0-2 2-2 2-4M13 8c0-2 2-2 2-4"/>',
  Snacks: '<path d="M12 8c-2-2-7-1.5-7 4 0 5 3 9 5 9 1 0 1-.5 2-.5s1 .5 2 .5c2 0 5-4 5-9 0-5.5-5-6-7-4zM12 8c0-2 1-4 3-5"/>',
  quick: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
  make: '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>',
  menu: '<path d="M6 3v6a3 3 0 0 0 6 0V3M9 3v18M18 21V3c-3 1-4 5-4 10h4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  lift: '<path d="M9 12h6M6.5 7v10M9 5.5v13M15 5.5v13M17.5 7v10M4 10v4M20 10v4"/>',
  run: '<circle cx="15.5" cy="4.500" r="1.8"/><path d="M7 10l4-2.500 4 2 1.500 3 3 .5M13.500 9.500l-2.500 5 3.500 2.500-.5 4.500M10.500 14.500L8.500 18 4.500 18.500"/>',
  drop: '<path d="M12 3c3.500 4.500 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2.500-6.500 6-11z"/>',
  people: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0M16 5a3 3 0 0 1 0 6M17.5 14.5A5.5 5.5 0 0 1 21 20"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>', moon: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>',
  flame: '<path d="M12 3c.5 4 5.5 5.5 5.5 11a5.5 5.5 0 0 1-11 0c0-2 1-3.5 2-4.5.3 1.5 1 2.5 2 2.5C10.5 9 10 6 12 3z"/>', lock: '<path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>',
  dots: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>', down: '<path d="M6 9l6 6 6-6"/>', swap: '<path d="M4 9h15l-4-4M20 15H5l4 4"/>',
  pin: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.2"/>', save: '<path d="M6 4h12v17l-6-4-6 4z"/>',
  filter: '<path d="M4 7h16M7 12h10M10 17h4"/>', again: '<path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4"/>',
  person: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>', flag: '<path d="M6 21V4h12l-3 4.5 3 4.5H6"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><path d="M12 12h.01"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8h.01"/>',
  download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>', upload: '<path d="M12 16V5M7 9.5l5-5 5 5M5 20h14"/>', out: '<path d="M14 4H6v16h8M10 12h11M17 8l4 4-4 4"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>', copy: '<path d="M8 8h12v12H8zM16 8V4H4v12h4"/>',
};
export const icon = (name) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ""}</svg>`;

// food names come from other people, so this stops them from messing with the page
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const round = (n) => Math.round(n || 0).toLocaleString();
export const small = (n) => (n == null ? "?" : n < 10 ? String(Math.round(n * 100) / 100) : round(n));
// 0.5 -> ½, cuz thats how people say it
export const nice = (n) => {
  const whole = Math.floor(n), rest = { 0.25: "¼", 0.5: "½", 0.75: "¾" }[Math.round((n - whole) * 100) / 100];
  return rest ? (whole || "") + rest : small(n);
};
export const goals = () => ({ ...START_GOALS, ...data.settings.goals });
export const entriesOn = (day) => Object.entries(data.log).filter(([, e]) => e.date === day)
  .sort((a, b) => a[1].at - b[1].at);

export function addUp(entries) {
  const total = Object.fromEntries(NUTRIENTS.map(([k]) => [k, 0]));
  for (const [, e] of entries) for (const [k] of NUTRIENTS) total[k] += (e.each[k] || 0) * e.qty;
  return total;
}

export const toDate = (key) => { const [y, m, d] = key.split("-").map(Number); return new Date(y, m - 1, d); };
export const dateText = (key, how) => toDate(key).toLocaleDateString("en-US", how);
export function dayName(key) {
  const today = dayKey();
  if (key === today) return "Today";
  if (key === addDays(today, -1)) return "Yesterday";
  if (key === addDays(today, 1)) return "Tomorrow";
  return dateText(key, { weekday: "short", month: "short", day: "numeric" });
}

// guess which meal ur logging from the time
export function mealNow() {
  const h = new Date().getHours();
  return h < 11 ? "Breakfast" : h < 16 ? "Lunch" : h < 22 ? "Dinner" : "Snacks";
}

let toastTimer;
export function toast(text, undo) {
  const box = $("toast");
  (sheet.open ? sheet : document.body).append(box);   // when the pop up is open, stuff behind it cant be clicked
  box.innerHTML = `<span>${esc(text)}</span>` + (undo ? "<button>Undo</button>" : "");
  box.className = "on";
  if (undo) box.querySelector("button").onclick = () => { box.className = ""; save(undo); };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { box.className = ""; }, 5000);
}

// runs something that saves, and tells u if it didnt work
export async function save(work) {
  try { await work(); return true; } catch (e) {
    console.error(e);
    toast("That didn't save. Check your connection and try again.");
    return false;
  }
}

// ---------- the pop up sheet ----------

export function openSheet(html, size = "") {
  document.body.append($("toast"));   // so it doesnt get erased
  sheet.innerHTML = html;
  sheet.className = size;
  if (!sheet.open) sheet.showModal();
  sheet.querySelector(".bar").focus({ preventScroll: true });
  sheet.scrollTop = 0;
  if ($("toast").className) sheet.append($("toast"));
}
export const closeSheet = () => sheet.close();
sheet.addEventListener("close", () => document.body.append($("toast")));
sheet.addEventListener("click", (e) => { if (e.target === sheet) closeSheet(); });   // tap outside to close

export const sheetTop = (title, back) => `<div class="bar" tabindex="-1">${back ? `<button class="round" data-back aria-label="Back">${icon("back")}</button>` : "<i></i>"}
  <h2>${title}</h2><button class="round" data-close aria-label="Close">${icon("close")}</button></div>`;

export const logEntry = async (entry, text = `Added ${entry.name}`) => {
  const id = store.newId();
  if (await save(() => store.put("log", id, { at: Date.now(), ...entry }))) toast(text, () => store.remove("log", id));
};
