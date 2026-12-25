// foods.js = loads all the food and does the searching
//
// every food is a row (a list) instead of an object, cuz with 60,000 foods writing
// "calories" 60,000 times makes the file way bigger. toFood() turns a row into something nicer

export const NUTRIENTS = [
  ["kcal", "Calories", ""], ["protein", "Protein", "g"], ["carbs", "Carbs", "g"], ["fat", "Fat", "g"],
  ["fiber", "Fiber", "g"], ["sugar", "Sugar", "g"], ["sodium", "Sodium", "mg"], ["sat", "Saturated fat", "g"],
];
export const SOURCES = { u: "UMich dining halls", a: "Always there", l: "Ann Arbor", r: "Restaurants", g: "Everyday foods", b: "Brands", c: "My foods" };

const groups = { u: [], a: [], l: [], r: [], g: [], b: [] };   // each one is a list of {row, text}
const byId = new Map();
export let menus = [];
export let umich = [];
export let always = [];   // drinks, ice cream, build ur own. looks like [["Ice cream", [ids]], ...]
export let places = []; // restaurants near campus: [name, address, picture, [ids]]
export let extras = [];   // stuff u can add on top, like bacon
export let brandsLoading = true;

// makes words easy to compare: "Jalapeño Mac & Cheese" -> " jalapeno mac cheese"
const plain = (s) => " " + s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’.]/g, "")
  .replace(/[^a-z0-9%]+/g, " ").trim();

function addRows(rows) {
  for (const row of rows) {
    groups[row[0][0]].push({ row, name: plain(row[1]), text: plain(row[1]) + plain(row[2]) + ("al".includes(row[0][0]) ? plain(row[14]) : "") });
    byId.set(row[0], row);
  }
}

async function getJson(file) {
  const r = await fetch("data/" + file);
  if (!r.ok) throw new Error(file + " did not load");
  return r.json();
}

export async function loadFoods(onMore) {
  const [u, m, g, b, a, l] = await Promise.all(
    ["umich.json", "menus.json", "everyday.json", "brands.json", "always.json", "local.json"].map(getJson));
  umich = u; menus = m;
  always = a[1]; extras = a[2];
  places = l[1];
  addRows(u); addRows(a[0]); addRows(l[0]); addRows(g); addRows(b);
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
function searchGroup(items, words, max) {
  const hits = [];
  items.forEach(({ row, name, text }, i) => {
    let score = 0;
    for (const w of words) {
      const at = text.indexOf(" " + w);
      if (at < 0) return;                                   // every word has to be in there
      const next = text.slice(at + 1 + w.length);
      if (!/^(s|es)?( |$)/.test(next)) score += 12;         // "egg" should beat "eggnog"
      if (at === 0) score -= 8;
      if (row[0][0] === "l" && at >= name.length) score += 6;  // so "pad thai" isnt everything at No Thai
    }
    score += name.length / 6;                               // short names are usually the basic version
    if (row[0][0] === "g") score += [6, 0, -12][row[14]];   // 2 = basic stuff like a normal banana
    if (row[0][0] === "r" && row[14] === "official") score -= 1;
    if (row[0][0] === "b") score += Math.min(i / 700, 12);  // brands are already sorted by popular
    hits.push([score, row]);
  });
  return hits.sort((a, b) => a[0] - b[0]).slice(0, max).map((h) => toFood(h[1]));
}

export function search(query, mine, source, max) {
  const digits = query.replace(/[\s-]/g, "");
  if (/^\d{8,14}$/.test(digits)) {                          // looks like a barcode
    const hit = groups.b.find((x) => x.row[0].slice(2).replace(/^0+/, "") === digits.replace(/^0+/, ""));
    return hit ? { b: [toFood(hit.row)] } : {};
  }
  // chop the s off so "eggs" finds "egg"
  const words = plain(query).trim().split(" ").filter(Boolean)
    .map((w) => (w.length > 3 && /[^s]s$/.test(w) ? w.slice(0, -1) : w));
  if (!words.length) return {};
  const all = { c: Object.values(mine).map(({ row }) => ({ row, name: plain(row[1]), text: plain(row[1]) + plain(row[2]) })), ...groups };
  const out = {};
  for (const key of source ? [source] : ["c", "u", "a", "l", "r", "g", "b"]) {
    const found = searchGroup(all[key], words, max);
    if (found.length) out[key] = found;
  }
  // "salmon" should show plain salmon first, but "starbucks latte" or "big mac" should show the restaurant first
  const named = out.r?.some((f) => words.some((w) => plain(f.brand).includes(w)) || plain(f.name).trim() === plain(query).trim()) || /^g:(21|36)\d/.test(out.g?.[0].id);
  if (out.r && out.g && !named) { const { r, b, ...rest } = out; return { ...rest, r, ...(b && { b }) }; }
  return out;
}
