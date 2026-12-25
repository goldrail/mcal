// store.js = where ur diary gets saved
//
// theres 2 places it can go:
//   1. on claude.ai it uses the page's database, so ur phone and laptop match
//   2. anywhere else (like ur own website) it uses localStorage, which is a little
//      storage box inside ur browser. that one stays on that one device
//
// the rest of the app doesnt care which one its using, it just calls put() and remove()

const LISTS = ["log", "foods", "favs", "weights", "meals"];
const BOX = "mcal-v1";
const DAYS_LOADED = 70;

export const data = { log: {}, foods: {}, favs: {}, weights: {}, meals: {}, settings: {} };
export let place = "loading";   // turns into "account" or "device"

let changed = () => {};
let home = null;                // the database folder thats only urs
let db = null;
const olderDays = {};           // days too old to load at the start

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// 2026-12-25 style date, using ur own time zone
export function dayKey(d = new Date()) {
  const two = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}
export function addDays(key, n) {
  const [y, m, d] = key.split("-").map(Number);
  return dayKey(new Date(y, m - 1, d + n));
}

export async function start(onChange, onSlow) {
  changed = onChange;
  if (!window.claude?.use) return useDevice();
  const slow = setTimeout(onSlow, 10000);
  try {
    const [database, user] = await Promise.all([claude.use("db"), claude.use("user")]);
    const id = await user?.id();
    const canSave = await user?.can("data.write");
    if (!database || !id || canSave === false) return useDevice();
    db = database;
    home = "data/users/" + id;
    await listen();
    place = "account";
  } catch (e) {
    console.error(e);
    onSlow();
    return;
  } finally {
    clearTimeout(slow);
  }
  changed();
}

const listOf = (name) => db.collection(`${home}/lists/${name}`);

// listens to the database, so when ur phone adds something ur laptop sees it too
function listen() {
  const waits = LISTS.map((name) => new Promise((ok, fail) => {
    let q = listOf(name);
    if (name === "log") q = q.where("date", ">=", addDays(dayKey(), -DAYS_LOADED));
    q.onSnapshot((snap) => {
      data[name] = Object.fromEntries(snap.docs.map((d) => [d.id, d.data()]));
      if (name === "log") for (const day of Object.values(olderDays)) data.log = { ...day, ...data.log };
      if (!snap.metadata.fromCache) ok();
      if (place !== "loading") changed();
    }, fail);
  }));
  waits.push(new Promise((ok, fail) => {
    db.doc(home + "/settings").onSnapshot((snap) => {
      data.settings = snap.data() || {};
      if (!snap.metadata.fromCache) ok();
      if (place !== "loading") changed();
    }, fail);
  }));
  return Promise.all(waits);
}

function useDevice() {
  place = "device";
  try {
    Object.assign(data, JSON.parse(localStorage.getItem(BOX) || "{}"));
  } catch (e) {
    console.error(e);
  }
  // if u have it open in 2 tabs this keeps them the same
  addEventListener("storage", (e) => {
    if (e.key === BOX && e.newValue) { Object.assign(data, JSON.parse(e.newValue)); changed(); }
  });
  changed();
}

function saveDevice() {
  localStorage.setItem(BOX, JSON.stringify(data));
  changed();
}

// add something, or replace it if that id is already there
export async function put(list, id, value) {
  if (place === "account") {
    if (olderDays[value.date]) olderDays[value.date][id] = value;
    await listOf(list).doc(id).set(value);
    return;
  }
  data[list] = { ...data[list], [id]: value };
  saveDevice();
}

export async function remove(list, id) {
  if (place === "account") {
    for (const day of Object.values(olderDays)) delete day[id];
    await listOf(list).doc(id).delete();
  }
  data[list] = { ...data[list] };
  delete data[list][id];
  if (place === "account") changed(); else saveDevice();
}

export async function saveSettings(value) {
  if (place === "account") { await db.doc(home + "/settings").set(value); return; }
  data.settings = value;
  saveDevice();
}

// only the last couple months load at the start, so grab older days when u go look at them
export async function loadDay(key) {
  if (place !== "account" || key >= addDays(dayKey(), -DAYS_LOADED) || olderDays[key]) return;
  const snap = await listOf("log").where("date", "==", key).get();
  olderDays[key] = Object.fromEntries(snap.docs.map((d) => [d.id, d.data()]));
  data.log = { ...olderDays[key], ...data.log };
  changed();
}

export const backup = () => JSON.stringify(data);
export function restore(text) {
  const saved = JSON.parse(text);
  if (!saved || typeof saved.log !== "object") throw new Error("not a mcal backup");
  for (const key of [...LISTS, "settings"]) data[key] = { ...data[key], ...saved[key] };
  saveDevice();
}
