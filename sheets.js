// sheets.js = everything that pops up: searching, picking how much u ate, making ur own food
import * as store from "./store.js";
import { data, addDays } from "./store.js";
import * as foods from "./foods.js";
import { NUTRIENTS, SOURCES } from "./foods.js";
import { $, sheet, view, MEALS, icon, esc, round, small, nice, entriesOn, dayName, mealNow, toast, save,
  openSheet, closeSheet, sheetTop, logEntry } from "./helpers.js";

// ---------- searching for food ----------

export const finder = { meal: "Lunch", text: "", source: "", group: "" };

const mealPicker = (now) => `<label class="pick"><select id="meal" aria-label="Meal">${MEALS.map((m) =>
  `<option ${m === now ? "selected" : ""}>${m}</option>`).join("")}</select>${icon("down")}</label>`;

export function openFinder(meal, keep) {
  finder.meal = meal || mealNow();
  if (!keep) Object.assign(finder, { text: "", source: "", group: "" });
  openSheet(`${sheetTop(mealPicker(finder.meal))}
    <label class="search">${icon("search")}<input id="find" type="search" placeholder="Search for a food" autocomplete="off" enterkeyhint="search" aria-label="Search for a food, brand or barcode number"></label>
    <div class="chips" role="group" aria-label="Where to look">${[["", "All"], ...Object.entries(SOURCES)].map(([k, name]) =>
      `<button data-source="${k}">${name}</button>`).join("")}</div>
    <div id="hits"></div>`);
  $("find").value = finder.text;
  let wait;
  $("find").oninput = () => {
    clearTimeout(wait);
    wait = setTimeout(() => { finder.text = $("find").value; finder.group = ""; drawHits(); }, 120);
  };
  $("meal").onchange = (e) => { finder.meal = e.target.value; };
  drawHits();
  // on a phone the keyboard would cover the shortcuts, so only do this with a mouse
  if (matchMedia("(pointer: fine)").matches) $("find").focus();
}

// one line in a list of foods. tap the name to pick how much, tap + to just add 1
export function foodRow(f) {
  const u = f.units[0], grams = u.label === "gram", one = foods.forUnit(f, u);
  const kcal = round(one.kcal * (grams ? 100 : 1));
  return `<li><button class="food" data-food="${esc(f.id)}"><span>${esc(f.name)}<small>${esc([`${kcal} cal`, grams ? "100 g" : f.build ? "tap to pick what's in it" : u.label, f.brand]
    .filter(Boolean).join(", "))}</small></span></button>${f.build
    ? `<button class="add" data-food="${esc(f.id)}" aria-label="Pick what's in ${esc(f.name)}">${icon("next")}</button>`
    : `<button class="add" data-quick="${esc(f.id)}" aria-label="Add ${esc(f.name)}">${icon("plus")}</button>`}</li>`;
}
const list = (some) => `<ul class="card foods">${some.map(foodRow).join("")}</ul>`;
const pick = (ids) => ids.map((id) => foods.findFood(id, data.foods)).filter(Boolean);

export function drawHits() {
  const box = $("hits");
  if (!box) return;
  sheet.querySelectorAll("[data-source]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.source === finder.source));
  if (!view.foodsReady) { box.innerHTML = "<p>Loading foods…</p>"; return; }
  const text = finder.text.trim(), only = finder.source;
  if (text.length < 2) { box.innerHTML = finder.group ? groupList(finder.group) : usuals(only); return; }
  const found = foods.search(text, data.foods, only, only ? 60 : 5);
  box.innerHTML = Object.entries(found).map(([k, some]) => `<div class="head"><h3>${SOURCES[k]}</h3>
    ${!only && some.length === 5 ? `<button class="link" data-source="${k}">See more</button>` : ""}</div>${list(some)}`).join("") ||
    `<p>Nothing matches “${esc(text)}”${only ? ` in ${SOURCES[only]}` : ""}. ${foods.brandsLoading ? "More brands are still loading, so give it a few seconds." : "Try fewer words, or add it yourself."}</p>
    <div class="row"><button class="soft" data-make>Make a food</button><button class="soft" data-quickadd>Quick add calories</button></div>`;
}

const groupList = (name) => `<div class="head"><h3>${esc(name)}</h3><button class="link" data-group="">Back</button></div>
  ${list(pick(foods.always.find((g) => g[0] === name)?.[1] || []))}<p class="note">${ALWAYS_NOTE}</p>`;
export const ALWAYS_NOTE = "UMich doesn't post these on its menus, so the numbers are standard ones. Your hall might not have every flavor.";

// before u type anything it shows shortcuts, ur favorites and what u ate lately
function usuals(only) {
  if (only === "c") {
    const mine = pick(Object.keys(data.foods));
    return (mine.length ? list(mine) : "<p>Foods you make show up here.</p>") + '<button class="soft" data-make>Make a food</button>';
  }
  const ofKind = (ids) => pick(ids).filter((f) => !only || f.id[0] === only);
  const favs = ofKind(Object.keys(data.favs));
  const recent = ofKind([...new Set(Object.values(data.log).sort((a, b) => b.at - a.at).map((e) => e.food))].slice(0, 40))
    .filter((f) => !data.favs[f.id]).slice(0, 12);
  const tile = (what, ic, name) => `<button ${what}>${icon(ic)}<span>${name}</span></button>`;
  const tiles = !only || only === "a" ? `<div class="tiles">${foods.always.map(([name]) => tile(`data-group="${esc(name)}"`, name, esc(name))).join("")}
    ${only ? "" : tile("data-quickadd", "quick", "Quick add calories") + tile("data-make", "make", "Make a food") + tile("data-menus", "menu", "Today's menu")}</div>` : "";
  const part = (name, some) => (some.length ? `<div class="head"><h3>${name}</h3></div>${list(some)}` : "");
  return tiles + part("Favorites", favs) + part("Recent", recent) || `<p>Type a food to search ${SOURCES[only]}.</p>`;
}

export function openGroup(name) { finder.group = name; finder.text = ""; if ($("find")) $("find").value = ""; drawHits(); }

// ---------- one food ----------

let open = null;   // the food thats open, and how much of each part u ate

export function openFood(food, { entryId, entry, back } = {}) {
  let start = food.units.findIndex((u) => u.label === entry?.unit);
  if (start < 0) start = 0;
  const grams = food.units[start].label === "gram";
  open = {
    food, entryId, back, date: entry?.date || view.day, unit: start, ate: 1,
    qty: entry ? entry.qty : grams ? 100 : 1,
    parts: entry?.parts ? [...entry.parts] : food.parts.map((p) => p.start),
    extras: { ...entry?.extras },
  };
  open.showExtras = Object.keys(open.extras).length > 0;
  openSheet(`${sheetTop(entryId ? "Edit food" : "Add food", back)}
    <form id="add-form">
    <div class="title"><h1>${esc(food.name)}</h1><p>${esc([food.brand, SOURCES[food.id[0]]].filter(Boolean).join(", "))}</p></div>
    <div class="card totals" id="totals"></div>
    <div class="card lines">
      <div class="line"><label for="qty">How many</label>${stepper("qty", `<input id="qty" inputmode="decimal" value="${small(open.qty)}" autocomplete="off">`)}</div>
      <div class="line"><label for="unit">Size</label><span class="pick"><select id="unit">${food.units.map((u, i) => `<option value="${i}" ${i === start ? "selected" : ""}>${esc(u.label)}${u.g && u.label !== "gram" && !/\d\s?(g|ml)\b/i.test(u.label) ? ` (${small(u.g)} g)` : ""}</option>`).join("")}</select>${icon("down")}</span></div>
      <div class="line"><span>How much did you finish?</span><div class="seg" role="group" aria-label="How much did you finish">${[[0.25, "¼"], [0.5, "½"], [0.75, "¾"], [1, "All"]].map(([n, t]) => `<button type="button" data-ate="${n}">${t}</button>`).join("")}</div></div>
      <div class="line"><label for="meal">Meal</label>${mealPicker(entry?.meal || finder.meal)}</div>
    </div>
    <div id="parts"></div>
    <details class="card more"><summary>Nutrition facts</summary><dl id="numbers"></dl></details>
    ${notes(food)}
    <div class="row"><button type="button" class="link" data-fav>${data.favs[food.id] ? "Remove from favorites" : "Add to favorites"}</button>
      ${entryId ? '<button type="button" class="link" data-delete>Delete</button>' : ""}
      ${food.id[0] === "c" && !entryId ? '<button type="button" class="link" data-forget>Delete this food</button>' : ""}</div>
    <div class="foot"><p id="bad" role="alert"></p><button class="main" id="go"></button></div></form>`);
  $("qty").oninput = () => { open.qty = readNumber($("qty").value); drawNumbers(); };
  $("unit").onchange = (e) => { open.unit = Number(e.target.value); drawNumbers(); };
  $("add-form").onsubmit = (e) => { e.preventDefault(); addOpenFood(); };
  drawParts();
}

const stepper = (key, middle) => `<div class="step"><button type="button" data-step="${key}" data-by="-1" aria-label="Less">${icon("minus")}</button>
  ${middle}<button type="button" data-step="${key}" data-by="1" aria-label="More">${icon("plus")}</button></div>`;

function notes(food) {
  const out = [];
  if (food.id[0] === "u") {
    if (food.incomplete) out.push("UMich says some numbers for this dish are missing, so the real total may be higher.");
    if (food.id.includes("-juice-") && food.n.kcal < 40) out.push("UMich's number for this looks too low. The juice under Always there is probably closer.");
    if (food.tags.length) out.push(`Labels: ${food.tags.join(", ")}.`);
    out.push(`Allergens listed: ${food.allergens.join(", ") || "none"}. Check with dining staff if you have an allergy.`);
  }
  if (food.id[0] === "a") out.push(ALWAYS_NOTE);
  if (/^g:(21|36)/.test(food.id)) out.push("Restaurant numbers here are from about 2015, so the current recipe may differ.");
  return out.map((t) => `<p class="note">${esc(t)}</p>`).join("");
}

// lets u type 1/2 or 1.5 or 1,5
function readNumber(text) {
  text = text.trim().replace(",", ".");
  const half = text.match(/^(\d+)\s*\/\s*(\d+)$/);
  const n = half ? half[1] / half[2] : Number(text);
  return n > 0 && n <= 10000 ? n : 0;
}

const short = (name) => name.replace(/ \(.*\)/, "");
const lower = (name) => (/^[A-Z][a-z]/.test(name) ? name[0].toLowerCase() + name.slice(1) : name);

// buttons like "Just the chicken" so u dont have to tap a bunch of minuses
function shortcuts(food) {
  const of = (g) => food.parts.filter((p) => p.group === g);
  const only = (g) => food.parts.map((p) => (p.group === g ? 1 : 0));
  const meat = of("protein"), carbs = of("carbs"), veg = of("veg"), out = [["All of it", food.parts.map(() => 1)]];
  if (meat.length && meat.length < food.parts.length) out.push([`Just the ${meat.length === 1 ? lower(meat[0].name) : "protein"}`, only("protein")]);
  if (veg.length && veg.length < food.parts.length) out.push([`Just the ${veg.length === 1 ? lower(veg[0].name) : "veggies"}`, only("veg")]);
  if (carbs.length && carbs.length < food.parts.length) out.push([`No ${carbs.length === 1 ? lower(carbs[0].name) : "carbs"}`, food.parts.map((p) => (p.group === "carbs" ? 0 : 1))]);
  if (meat.length === 1) out.push([`Double ${lower(meat[0].name)}`, food.parts.map((p) => (p.group === "protein" ? 2 : 1))]);
  return out;
}

function drawParts() {
  const { food, parts, extras } = open;
  const line = (key, name, n, count, each) => `<div class="line ${count ? "" : "off"}"><span>${esc(name)}<small>${round(n)} cal${each}</small></span>
    ${stepper(key, `<output>${count ? nice(count) : "None"}</output>`)}</div>`;
  const chip = (key, name) => `<button type="button" data-step="${key}" data-by="1">${icon("plus")}${esc(short(name))}</button>`;
  const shown = food.parts.map((p, i) => ({ p, i })).filter(({ p, i }) => p.start || parts[i]);
  const hidden = food.parts.map((p, i) => ({ p, i })).filter(({ p, i }) => !p.start && !parts[i]);
  const mine = foods.extras.filter(([key]) => extras[key]);
  let html = "";
  if (food.parts.length) {
    const same = (a) => a.every((n, i) => n === parts[i]);
    html += `<div class="head"><h3>${food.build ? "What's in it" : "Which parts did you eat?"}</h3></div>
      ${food.build ? "" : `<div class="chips">${shortcuts(food).map(([name, set], i) => `<button type="button" data-short="${i}" aria-pressed="${same(set)}">${esc(name)}</button>`).join("")}</div>`}
      <div class="card lines">${shown.map(({ p, i }) => line("p" + i, p.name, p.n[0] * scale(), parts[i], food.build ? " each" : "")).join("")}</div>
      ${food.build ? `<div class="chips wrap" aria-label="Add to it">${hidden.map(({ p, i }) => chip("p" + i, p.name)).join("")}</div>`
        : `<p class="note">${food.exact ? "UMich serves these on their own too, so these are its real numbers." : "UMich only gives numbers for the whole dish. These are estimates based on its ingredient list."}</p>`}`;
  }
  if (!food.build) {
    html += `<div class="head"><h3>Extras</h3></div>
      ${mine.length ? `<div class="card lines">${mine.map(([key, , name, kcal]) => line("x" + key, name, kcal, extras[key], " each")).join("")}</div>` : ""}
      ${open.showExtras ? `<div class="chips wrap">${foods.extras.filter(([key]) => !extras[key]).map(([key, , name]) => chip("x" + key, name)).join("")}</div>`
        : '<button type="button" class="soft" data-extras>Add a patty, cheese, sauce…</button>'}`;
  }
  $("parts").innerHTML = html;
  drawNumbers();
}

// the parts are for 1 normal serving, so if u pick a bigger size they get bigger too
function scale() {
  const u = open.food.units[open.unit];
  return open.food.per && u.g ? u.g / open.food.per : 1;
}

// adds everything up: the food, minus the parts u skipped, plus the extras
function sumOpen() {
  const { food, parts, extras } = open, one = foods.forUnit(food, food.units[open.unit]);
  const count = open.qty * open.ate, by = scale(), total = {};
  NUTRIENTS.forEach(([key], k) => {
    let n = one[key];
    if (n != null) {
      food.parts.forEach((p, i) => { n += (parts[i] - p.start) * p.n[k] * by; });
      n = Math.max(n, 0) * count;
    }
    for (const [id, , , ...nums] of foods.extras) if (extras[id]) n = (n || 0) + nums[k] * extras[id] * open.ate;
    total[key] = n;
  });
  return total;
}

function drawNumbers() {
  const total = sumOpen();
  $("totals").innerHTML = `<div class="big"><b>${round(total.kcal)}</b><span>cal</span></div>
    ${[["carbs", "Carbs"], ["fat", "Fat"], ["protein", "Protein"]].map(([k, name]) => `<div class="${k}"><b>${total[k] == null ? "?" : `${round(total[k])} g`}</b><span>${name}</span></div>`).join("")}`;
  $("numbers").innerHTML = NUTRIENTS.map(([k, name, u]) => `<div><dt>${name}</dt><dd>${total[k] == null ? "not listed" : `${small(Math.round(total[k] * 10) / 10)} ${u}`}</dd></div>`).join("");
  sheet.querySelectorAll("[data-ate]").forEach((b) => b.setAttribute("aria-pressed", Number(b.dataset.ate) === open.ate));
  $("go").textContent = open.entryId ? "Save changes" : `Add to ${dayName(open.date).toLowerCase()}`;
  $("bad").textContent = "";
}

export function changeOpen(d) {
  if (d.ate) { open.ate = Number(d.ate); return drawNumbers(); }
  if ("extras" in d) { open.showExtras = true; return drawParts(); }
  if (d.short) { open.parts = shortcuts(open.food)[d.short][1]; return drawParts(); }
  const by = Number(d.by), id = d.step.slice(1);
  if (d.step === "qty") {
    const jump = open.food.units[open.unit].label === "gram" ? 10 : open.qty + by * 0.5 < 1 ? 0.25 : 0.5;
    open.qty = Math.max(jump, Math.round((open.qty + by * jump) * 100) / 100);
    $("qty").value = small(open.qty);
    return drawNumbers();
  }
  // first tap adds a whole one, after that it goes by halves
  const bump = (now) => Math.min(20, Math.max(0, now === 0 && by > 0 ? 1 : now + by * 0.5));
  if (d.step[0] === "p") open.parts[id] = bump(open.parts[id]);
  else { open.extras[id] = bump(open.extras[id] || 0); if (!open.extras[id]) delete open.extras[id]; }
  drawParts();
  sheet.querySelector(`[data-step="${CSS.escape(d.step)}"][data-by="${by}"]`)?.focus({ preventScroll: true });
}

// the little line in ur diary, like "2× beef, no bun, + bacon"
function describe() {
  const { food, parts, extras } = open, out = [], changed = food.parts.filter((p, i) => parts[i] !== p.start);
  const left = food.parts.filter((p, i) => parts[i] > 0);
  const amount = (n, name) => `${n === 1 ? "" : nice(n) + "× "}${lower(short(name))}`;
  if (changed.length && !food.build && left.length === 1 && food.parts.length > 2) out.push(`just the ${amount(parts[food.parts.indexOf(left[0])], left[0].name)}`);
  else food.parts.forEach((p, i) => {
    if (parts[i] !== p.start) out.push(!parts[i] ? `no ${lower(short(p.name))}` : (p.start ? "" : "+ ") + amount(parts[i], p.name));
  });
  for (const [id, , name] of foods.extras) if (extras[id]) out.push("+ " + amount(extras[id], name));
  return out.join(", ");
}

async function addOpenFood() {
  const { food, entryId, date, extras, parts } = open, unit = food.units[open.unit], old = data.log[entryId];
  if (!open.qty) { $("bad").textContent = "Type an amount above 0, like 1 or 1/2."; $("qty").focus(); return; }
  if (food.parts.length && !parts.some(Boolean) && !Object.keys(extras).length) { $("bad").textContent = "Everything is set to none. Add at least one part."; return; }
  const qty = Math.round(open.qty * open.ate * 1000) / 1000 || open.qty * open.ate, total = sumOpen();
  // if u only finished half, u only had half the bacon too
  for (const id in extras) extras[id] *= open.ate;
  // we copy the numbers into the diary, so ur old days dont change if the food gets updated later
  const each = Object.fromEntries(NUTRIENTS.map(([k]) => [k, total[k] == null ? null : total[k] / qty]));
  const entry = { date, meal: $("meal").value, food: food.id, name: food.name, brand: food.brand, qty, unit: unit.label, each, at: old?.at || Date.now() };
  const note = food.note ?? describe();
  if (note) entry.note = note;
  if (food.parts.length) entry.parts = parts;
  if (Object.keys(extras).length) entry.extras = extras;
  closeSheet();
  if (!entryId) return logEntry(entry);
  if (await save(() => store.put("log", entryId, entry))) toast("Saved", () => store.put("log", entryId, old));
}

// the + button on a food
export function quickLog(id, date, meal, button) {
  const food = foods.findFood(id, data.foods), unit = food.units[0];
  if (button) { button.innerHTML = icon("check"); button.classList.add("done"); setTimeout(() => { button.innerHTML = icon("plus"); button.classList.remove("done"); }, 1500); }
  const entry = { date, meal, food: id, name: food.name, brand: food.brand, qty: unit.label === "gram" ? 100 : 1, unit: unit.label, each: foods.forUnit(food, unit) };
  if (food.parts.length) entry.parts = food.parts.map((p) => p.start);
  return logEntry(entry, `Added ${food.name} to ${meal.toLowerCase()}`);
}

export function openEntry(id) {
  const e = data.log[id];
  let food = foods.findFood(e.food, data.foods), entry = e;
  const changed = !food || !food.units.some((u) => u.label === e.unit) || (e.parts && e.parts.length !== food.parts.length);
  // if the food or that size is gone, use the numbers we saved in the diary
  if (changed) {
    food = { id: e.food, name: e.name, brand: e.brand, per: 0, n: e.each, units: [{ label: e.unit, g: 0 }], allergens: [], tags: [], parts: [], note: e.note || "" };
    entry = { ...e, parts: null, extras: null };
  }
  openFood(food, { entryId: id, entry });
}

export function deleteOpen() {
  const id = open.entryId, old = data.log[id];
  closeSheet();
  save(() => store.remove("log", id)).then((ok) => ok && toast(`Deleted ${old.name}`, () => store.put("log", id, old)));
}
export function forgetOpen() {
  const id = open.food.id, old = data.foods[id];
  closeSheet();
  save(() => store.remove("foods", id)).then((ok) => ok && toast("Food deleted", () => store.put("foods", id, old)));
}
export async function toggleFav(button) {
  const id = open.food.id, had = !!data.favs[id];
  if (await save(() => (had ? store.remove("favs", id) : store.put("favs", id, { at: Date.now() })))) {
    button.textContent = had ? "Add to favorites" : "Remove from favorites";
  }
}

// ---------- making ur own food, and just typing calories ----------

const box = (id, name, unit, more = "") => `<label class="line"><span>${name}</span><span class="fill"><input id="${id}" autocomplete="off" ${more}>${unit ? `<i>${unit}</i>` : ""}</span></label>`;
const numberBox = (id, name, unit) => box(id, name, unit, 'inputmode="decimal" placeholder="0"');
const readBoxes = (keys) => keys.map(([k]) => { const t = $("new-" + k).value.trim(); return t === "" ? null : Number(t); });
const badBoxes = (nums) => nums[0] === null || nums.some((n) => n !== null && !(n >= 0 && n < 100000));
const BAD = "Fill in calories, and use only numbers in the boxes. The rest can stay blank.";

export function openMaker() {
  openSheet(`${sheetTop("Make a food", true)}<form id="new-form">
    <div class="card lines">${box("new-name", "Name", "", 'required maxlength="80" placeholder="Mom\'s soup"')}${box("new-size", "One serving", "", 'maxlength="40" placeholder="1 bowl"')}</div>
    <div class="card lines">${NUTRIENTS.map(([k, name, u]) => numberBox("new-" + k, name, u || "cal")).join("")}</div>
    <div class="foot"><p id="new-bad" role="alert"></p><button class="main">Save food</button></div></form>`);
  $("new-form").onsubmit = async (e) => {
    e.preventDefault();
    const nums = readBoxes(NUTRIENTS);
    if (badBoxes(nums)) { $("new-bad").textContent = BAD; return; }
    const id = "c:" + store.newId();
    const row = [id, $("new-name").value.trim(), "", 0, ...nums, [[$("new-size").value.trim() || "1 serving", 0]], 0];
    if (await save(() => store.put("foods", id, { row }))) openFood(foods.toFood(row), { back: true });
  };
}

export function openQuickAdd(meal = finder.meal) {
  const keys = NUTRIENTS.slice(0, 4);
  finder.meal = meal;
  openSheet(`${sheetTop("Quick add", true)}<form id="new-form">
    <div class="card lines">${keys.map(([k, name, u]) => numberBox("new-" + k, name, u || "cal")).join("")}
    ${box("new-name", "What was it?", "", 'maxlength="80" placeholder="Optional"')}
    <div class="line"><label for="meal">Meal</label>${mealPicker(meal)}</div></div>
    <div class="foot"><p id="new-bad" role="alert"></p><button class="main">Add to ${dayName(view.day).toLowerCase()}</button></div></form>`);
  $("new-kcal").focus();
  $("new-form").onsubmit = (e) => {
    e.preventDefault();
    const nums = readBoxes(keys);
    if (badBoxes(nums)) { $("new-bad").textContent = BAD; return; }
    const each = Object.fromEntries(NUTRIENTS.map(([k], i) => [k, nums[i] ?? null]));
    const entry = { date: view.day, meal: $("meal").value, food: "q:quick", name: $("new-name").value.trim() || "Quick add", brand: "", qty: 1, unit: "1 serving", each };
    closeSheet();
    logEntry(entry);
  };
}

// ---------- the ... button on a meal ----------

export function openMealMenu(meal) {
  const old = entriesOn(addDays(view.day, -1)).filter(([, e]) => e.meal === meal);
  const now = entriesOn(view.day).filter(([, e]) => e.meal === meal);
  const item = (what, ic, name, sub = "") => `<button class="item" ${what}>${icon(ic)}<span>${name}${sub ? `<small>${esc(sub)}</small>` : ""}</span></button>`;
  const names = (some) => some.map(([, e]) => e.name).join(", ");
  openSheet(`${sheetTop(meal)}<div class="card">
    ${item(`data-add="${meal}"`, "search", "Search for a food")}
    ${item(`data-quickadd="${meal}"`, "quick", "Quick add calories")}
    ${old.length ? item(`data-copy="${meal}"`, "copy", `Copy ${meal.toLowerCase()} from the day before`, names(old)) : ""}
    ${now.length ? item(`data-clear="${meal}"`, "close", `Remove everything in ${meal.toLowerCase()}`, names(now)) : ""}</div>`, "low");
}

export function copyMeal(meal) {
  const old = entriesOn(addDays(view.day, -1)).filter(([, e]) => e.meal === meal);
  const ids = [], day = view.day;
  closeSheet();
  save(async () => {
    for (const [, e] of old) {
      const id = store.newId();
      ids.push(id);
      await store.put("log", id, { ...e, date: day, at: Date.now() + ids.length });
    }
    toast(`Copied ${old.length} ${old.length === 1 ? "food" : "foods"}`, async () => {
      for (const id of ids) await store.remove("log", id);
    });
  });
}

export function clearMeal(meal) {
  const old = entriesOn(view.day).filter(([, e]) => e.meal === meal);
  closeSheet();
  save(async () => {
    for (const [id] of old) await store.remove("log", id);
    toast(`Removed ${old.length} ${old.length === 1 ? "food" : "foods"}`, async () => {
      for (const [id, e] of old) await store.put("log", id, e);
    });
  });
}
