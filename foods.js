// foods.js = loads all the food and does the searching
//
// every food is a row (a list) instead of an object, cuz with 60,000 foods writing
// "calories" 60,000 times makes the file way bigger. toFood() turns a row into something nicer

export const NUTRIENTS = [
  ["kcal", "Calories", ""], ["protein", "Protein", "g"], ["carbs", "Carbs", "g"], ["fat", "Fat", "g"],
  ["fiber", "Fiber", "g"], ["sugar", "Sugar", "g"], ["sodium", "Sodium", "mg"], ["sat", "Saturated fat", "g"],
];
// the buttons under the search box. the letters are the first letter of each food's id
export const FROM = { u: ["UMich dining", "ua"], r: ["Restaurants", "lr"], g: ["Basics", "g"], b: ["Store brands", "b"], c: ["My foods", "c"] };
export const fromName = (id) => Object.values(FROM).find(([, letters]) => letters.includes(id[0]))?.[0] || "";

const groups = { u: [], a: [], l: [], r: [], g: [], b: [] };   // each one is a list of {row, text}
const byId = new Map();
export let menus = [];
export let umich = [];
export let always = [];   // drinks, ice cream, build ur own. looks like [["Ice cream", [ids]], ...]
export let places = [];   // restaurants on and near campus: [name, address, picture, [ids], "On campus"]
export let categories = [];   // [name, [build ur own ids], [basic ids], [dining hall ids]]
let basicWords = {};          // other words for the plain foods, like "oj"
const placeOf = new Map();    // food id -> which place
export let extras = [];   // stuff u can add on top, like bacon
export let brandsLoading = true;

// makes words easy to compare: "Jalapeño Mac & Cheese" -> " jalapeno mac cheese"
const plain = (s) => " " + s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’.]/g, "")
  .replace(/[^a-z0-9%]+/g, " ").trim();

function addRows(rows, words = {}) {
  for (const row of rows) {
    groups[row[0][0]].push({ row, name: plain(row[1]), text: plain(row[1]) + plain(row[2]) + ("al".includes(row[0][0]) ? plain(row[14]) : "") + (words[row[0]] ? plain(words[row[0]]) : "") });
    byId.set(row[0], row);
  }
}

async function getJson(file) {
  const r = await fetch("data/" + file);
  if (!r.ok) throw new Error(file + " did not load");
  return r.json();
}

export async function loadFoods(onMore) {
  const [u, m, g, b, a, l, basics] = await Promise.all(
    ["umich.json", "menus.json", "everyday.json", "brands.json", "always.json", "local.json", "basics.json"].map(getJson));
  umich = u; menus = m;
  always = a[1]; extras = a[2];
  places = l[1]; categories = basics[1]; basicWords = basics[2];
  for (const p of places) for (const id of p[3]) placeOf.set(id, p);
  addRows(u); addRows(a[0]); addRows(l[0]); addRows(basics[0], basics[2]); addRows(g); addRows(b);
  // the big files come after, 1 at a time, so the app opens fast
  (async () => {
    for (const file of ["restaurants.json", "survey.json", "brands-more.json", "brands-extra.json"]) {
      await getJson(file).then(addRows).catch(console.error);
      onMore();
    }
    brandsLoading = false;
    onMore();
  })();
}

export const nearCampus = (id) => placeOf.get(id);
export const address = (place) => places.find((p) => p[0] === place)?.[1] || "";

// which dining halls have a dish, and when. gives back {halls, text} or null
let served = null;
export function where(id, today) {
  if (!served) {
    served = new Map();
    for (const [date, hall, meal, stations] of menus) for (const [, dishes] of stations) for (const i of dishes) {
      const key = umich[i][0];
      if (!served.has(key)) served.set(key, []);
      served.get(key).push({ date, hall, meal });
    }
  }
  const all = served.get(id);
  if (!all) return null;
  const barHalls = [...new Set(all.filter((p) => !REAL_MEALS.includes(p.meal)).map((p) => p.hall))];
  if (barHalls.length) return { halls: barHalls, text: `${hallText(barHalls)}, always out` };
  const next = all.find((p) => p.date >= today);
  if (!next) return null;
  const halls = [...new Set(all.filter((p) => p.date === next.date).map((p) => p.hall))];
  const [y, m, d] = next.date.split("-").map(Number);
  const day = next.date === today ? "today" : new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  return { halls, text: `${hallText(halls)}, ${day} at ${next.meal.toLowerCase()}` };
}
export const REAL_MEALS = ["Breakfast", "Brunch", "Lunch", "Dinner"];
export const hallText = (halls) => (halls.length < 3 ? halls.join(" and ") : `${halls[0]} and ${halls.length - 1} more`);

export function toFood(row) {
  const [id, name, brand, per] = row;
  const n = {};
  NUTRIENTS.forEach(([key], i) => { n[key] = row[4 + i]; });
  const units = row[12].map(([label, g]) => ({ label, g }));
  if (per) units.push({ label: "gram", g: 1 });
  return { id, name, brand, per, n, units, incomplete: !!row[13], row,
    allergens: id[0] === "u" ? row[14] : [], tags: id[0] === "u" ? row[15] : [],
    // parts = how much of it is chicken, how much is rice, etc. each one is
    // [group, name, the 8 numbers, how many it starts with]
    parts: (row[16] || []).map((p) => ({ group: p[0], name: p[1], n: p.slice(2, 10), start: p[10] ?? 1 })),
    build: row[15] === "build", exact: !!row[17], local: id[0] === "l" ? row[15] : "", from: id[0] === "r" ? row[14] : "" };
}

export const findFood = (id, mine) => {
  const row = mine[id]?.row || byId.get(id);
  return row ? toFood(row) : null;
};

// nutrition for ONE of a unit, like 1 slice
export function forUnit(food, unit) {
  const times = food.per ? unit.g / food.per : 1;
  return Object.fromEntries(NUTRIENTS.map(([k]) => [k, food.n[k] == null ? null : food.n[k] * times]));
}

// searches one group. smaller score = better match
// stuff that isnt really the food, so "pizza" shows pizza before pizza sauce
const BITS = [" sauce", " dressing", " dough", " crust", " blend", " topping", " seasoning", " mix ", " creamer", " bun", " chex", " cones "];
function searchGroup(items, words, max) {
  const bits = BITS.filter((b) => !words.some((w) => b.trim().startsWith(w)));
  const hits = [];
  items.forEach(({ row, name, text }, i) => {
    let score = 0;
    for (const w of words) {
      const at = text.indexOf(" " + w);
      if (at < 0) return;                                   // every word has to be in there
      const next = text.slice(at + 1 + w.length);
      if (!/^(s|es)?( |$)/.test(next)) score += 12;         // "egg" should beat "eggnog"
      const other = at >= name.length;                      // it matched the brand or the extra words, not the name
      const nick = row[14] === 3 && text.slice(name.length).trim().startsWith(w);   // like "burger" for a hamburger
      if (at === 0 || nick) score -= 8;
      if (row[14] === 3 && (row[1].toLowerCase().startsWith(w + ","))) score -= 4;   // "Egg, fried" before "Egg roll"
      if (row[14] === 3 && other && !nick) score += 14;
      const both = words.length > 1 && text.slice(name.length).trim().startsWith(w);   // "chipotle bowl" means a bowl at chipotle
      if (other && !both && "lr".includes(row[0][0])) score += row[0][0] === "l" ? 6 : 14;  // so "pad thai" isnt everything at No Thai
    }
    if (bits.some((b) => name.includes(b))) score += 9;
    score += row[14] === 3 ? name.length / 40 : name.length / 6;                               // short names are usually the basic version
    if (row[0][0] === "g") score += [6, 0, -6, -14][row[14]];   // 3 = the plain version, from basics.json
    if (row[0][0] === "r" && placeOf.has(row[0])) score -= 6;     // u can actually walk to these
    if (row[0][0] === "r" && row[14] === "official") score -= 1;
    if (row[0][0] === "b") score += Math.min(i / 700, 12);  // brands are already sorted by popular
    hits.push([score, row]);
  });
  const seen = new Set();                                    // some foods are in 2 of the lists
  return hits.sort((a, b) => a[0] - b[0]).filter(([, row]) => { const key = plain(row[1]) + row[2] + row[4]; return !seen.has(key) && seen.add(key); }).slice(0, max).map((h) => toFood(h[1]));
}

// gives back {best: [foods], groups: [["r", [foods]], ...]}. best is what goes at the top.
// recent = ids of stuff u ate lately
export function search(query, mine, only, max, recent = []) {
  const digits = query.replace(/[\s-]/g, "");
  if (/^\d{8,14}$/.test(digits)) {                          // looks like a barcode
    const hit = groups.b.find((x) => x.row[0].slice(2).replace(/^0+/, "") === digits.replace(/^0+/, ""));
    return { best: hit ? [toFood(hit.row)] : [], groups: [] };
  }
  // chop the s off so "eggs" finds "egg"
  const words = plain(query).trim().split(" ").filter(Boolean)
    .map((w) => (w.length > 3 && /[^s]s$/.test(w) ? w.slice(0, -1) : w));
  if (!words.length) return { best: [], groups: [] };
  const all = { ...groups, c: Object.values(mine).map(({ row }) => ({ row, name: plain(row[1]), text: plain(row[1]) + plain(row[2]) })) };
  const find = (letters, many) => searchGroup(letters.length > 1 ? [...letters].flatMap((l) => all[l]) : all[letters], words, many);
  if (only) return { best: [], groups: [[only, find(FROM[only][1], max)]] };

  // "pizza" should show plain pizza first. but "panda" or "big mac" means u want the restaurant
  const plainOnes = find("g", 40).filter((f) => f.row[14] === 3), whole = plain(query).trim();
  const inName = plainOnes.filter((f) => words.every((w) => plain(f.name).trim().split(" ").some((x) => x === w || x === w + "s" || x === w + "es")) || (basicWords[f.id] || "").startsWith(whole));
  const basics = inName.length ? inName : plainOnes, food = find("lr", max + 4);
  const has = (f, w) => plain(f.name).includes(" " + w);
  const named = food.some((f) => words.some((w) => plain(f.brand).includes(" " + w) && !basics.some((b) => has(b, w))) || (!basics.length && plain(f.name).trim() === whole));
  const ate = recent.map((id) => findFood(id, mine)).filter((f) => f && words.every((w) => (plain(f.name) + plain(f.brand)).includes(" " + w))).slice(0, 2);
  const best = [], add = (some) => { for (const f of some) if (!best.some((b) => b.id === f.id)) best.push(f); };
  add(ate);
  add((named ? food : basics).slice(0, 4));
  if (!best.length) add(find("bua", 5).filter((f) => plain(f.name).trim() === whole).slice(0, 1));   // like "oreo"
  const out = [];
  for (const [key, [, letters]] of Object.entries(FROM)) {
    const some = (key === "r" ? food : find(letters, max + 4)).filter((f) => !best.some((b) => b.id === f.id)).slice(0, max);
    if (some.length) out.push([key, some]);
  }
  return { best, groups: out };
}
