// sheets.js = everything that pops up: searching, picking how much u ate, making ur own food
import * as store from "./store.js";
import { data, dayKey, addDays } from "./store.js";
import * as foods from "./foods.js";
import { NUTRIENTS, FROM } from "./foods.js";
import { foodPic, placePic } from "./fun.js";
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
    <label class="search">${icon("search")}<input id="find" type="search" placeholder="Food, brand or restaurant" autocomplete="off" enterkeyhint="search" aria-label="Search for a food, brand or barcode number"></label>
    <div class="chips" role="group" aria-label="Where to look">${[["", ["All"]], ...Object.entries(FROM)].map(([k, [name]]) =>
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

// a little label so u can tell its from a umich dining hall
export function tag(id) {
  const near = foods.nearCampus(id);
  if (id[0] === "u") return ' <em class="tag">UMich dining</em>';
  return id[0] === "a" ? ' <em class="tag plain">Dining hall basic</em>' : near ? ` <em class="tag plain">${near[4]}</em>` : "";
}

// one line in a list of foods. tap it to pick how much u ate
export function foodRow(f, place = foods.where(f.id, dayKey())?.text, showTag = true) {
  const u = f.units[0], grams = u.label === "gram", one = foods.forUnit(f, u);
  const kcal = f.local === "estimate" ? `about ${round(one.kcal / 10) * 10}` : round(one.kcal * (grams ? 100 : 1));
  return `<li><button class="food" data-food="${esc(f.id)}">${foodPic(f.name)}<span>${esc(f.name)}${showTag ? tag(f.id) : ""}<small>${esc([`${kcal} cal`, grams ? "100 g" : f.build ? "pick what's in it" : u.label, f.brand]
    .filter(Boolean).join(", "))}</small>${place ? `<small class="place">${icon("pin")}${esc(place)}</small>` : ""}</span><i class="add">${icon("plus")}</i></button></li>`;
}
const list = (some) => `<ul class="card foods">${some.map((f) => foodRow(f)).join("")}</ul>`;
const pick = (ids) => ids.map((id) => foods.findFood(id, data.foods)).filter(Boolean);

export function drawHits() {
  const box = $("hits");
  if (!box) return;
  sheet.querySelectorAll("[data-source]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.source === finder.source));
  if (!view.foodsReady) { box.innerHTML = "<p>Loading foods…</p>"; return; }
  const text = finder.text.trim(), only = finder.source;
  if (text.length < 2) { box.innerHTML = finder.group ? groupList(finder.group) : usuals(only); return; }
  const { best, groups } = foods.search(text, data.foods, only, only ? 60 : 4, lately());
  const part = (title, some, more = "") => `<div class="head"><h3>${title}</h3>${more}</div>${list(some)}`;
  box.innerHTML = (best.length ? part("Best matches", best) : "") + groups.filter(([, some]) => some.length).map(([k, some]) =>
    part(FROM[k][0], some, !only && some.length === 4 ? `<button class="link" data-source="${k}">See all</button>` : "")).join("") ||
    `<p>Nothing matches “${esc(text)}”${only ? ` in ${FROM[only][0]}` : ""}. ${foods.brandsLoading ? "More foods are still loading, so give it a few seconds." : "Try fewer words, or add it yourself."}</p>
    <div class="row"><button class="soft" data-make>Make a food</button><button class="soft" data-quickadd>Quick add calories</button></div>`;
}
// ids of what u ate, newest first
const lately = () => [...new Set(Object.values(data.log).sort((a, b) => b.at - a.at).map((e) => e.food))].slice(0, 40);

const TOO_MANY = 60;
function groupList(name) {
  const place = foods.places.find((p) => p[0] === name), top = `<div class="head"><h3>${esc(name)}</h3><button class="link" data-group="">Back</button></div>`;
  if (place) {
    const some = pick(place[3].slice(0, TOO_MANY)), more = place[3].length - TOO_MANY;
    return `${top}<p class="place">${icon("pin")}${esc(place[1])}</p><ul class="card foods">${some.map((f) => foodRow(f, "", false)).join("")}</ul>
      ${more > 0 ? `<button class="soft" data-seeplace="${esc(name)}">See the other ${more}</button>` : ""}<p class="note">${placeNote(name)}</p>`;
  }
  const [, build, basics, dining] = foods.categories.find((c) => c[0] === name) || ["", [], [], []];
  const part = (title, ids) => (ids.length ? `<div class="head"><h3>${title}</h3></div><ul class="card foods">${pick(ids).map((f) => foodRow(f, "", false)).join("")}</ul>` : "");
  return top + part("Basics", basics) + part("Build your own", build) + part("Always at the dining halls", dining) + (dining.length ? `<p class="note">${ALWAYS_NOTE}</p>` : "");
}
export const LOCAL_NOTE = "We couldn't find nutrition facts for this place, so these are estimates from its menu and usual portions. A real plate could easily be 25% higher or lower.";
export const POSTED_NOTE = "These are Sharetea's own numbers for a large with 100% sugar. Medium cups, less sugar and toppings are estimates.";
const UNCHECKED = "Nobody has checked these against the restaurant's own nutrition guide, so treat them as a rough guess.";
export function placeNote(name) {
  const ids = foods.places.find((p) => p[0] === name)?.[3] || [], kinds = new Set(pick(ids).map((f) => f.local || f.from));
  if (name === "Sharetea") return POSTED_NOTE;
  if (kinds.has("estimate")) return LOCAL_NOTE;
  return kinds.has("unchecked") ? `Some of these numbers haven't been checked against ${esc(name)}'s own nutrition guide. The food's page says which.` : `These come from ${esc(name)}'s own nutrition guide.`;
}
export const ALWAYS_NOTE = "UMich doesn't post these on its menus, so the numbers are standard ones. Your hall might not have every flavor.";

const TYPE_PICS = { "Eggs, cereal and pancakes": "breakfast", "Pizza, pasta and noodles": "pizza", "Burgers, sandwiches and tacos": "burger", "Chicken, meat and fish": "chicken",
  "Rice, bowls and soup": "bowl", "Fruits and veggies": "fruit", "Snacks and sweets": "sweet", "Drinks": "drink" };
// before u type anything it shows shortcuts, ur favorites and what u ate lately
function usuals(only) {
  if (only === "c") {
    const mine = pick(Object.keys(data.foods));
    return (mine.length ? list(mine) : "<p>Foods you make show up here.</p>") + '<button class="soft" data-make>Make a food</button>';
  }
  const ofKind = (ids) => pick(ids).filter((f) => !only || FROM[only][1].includes(f.id[0]));
  const favs = ofKind(Object.keys(data.favs));
  const recent = ofKind(lately())
    .filter((f) => !data.favs[f.id]).slice(0, 12);
  const tile = (name, pic, sub = "") => `<button data-group="${esc(name)}">${pic}<span>${esc(name)}${sub ? `<small>${esc(sub)}</small>` : ""}</span></button>`;
  const act = (what, ic, name) => `<button ${what}>${icon(ic)}${name}</button>`;
  const acts = only ? "" : `<div class="acts">${act("data-quickadd", "quick", "Quick add")}${act("data-make", "make", "Make a food")}${act("data-menus", "menu", "Dining menus")}</div>`;
  // breakfast food goes first in the morning meal and near the end for the other ones
  const [eggs, ...rest] = foods.categories, types = finder.meal === "Breakfast" ? foods.categories : [...rest.slice(0, 5), eggs, ...rest.slice(5)].filter(Boolean);
  const kinds = !only || only === "g" ? `<div class="head"><h3>Browse by type</h3></div><div class="tiles">${types.map(([name]) => tile(name, placePic(TYPE_PICS[name]))).join("")}</div>` : "";
  const near = !only || only === "r" ? ["On campus", "Near campus"].map((area) => `<div class="head"><h3>${area}</h3></div><div class="tiles">${foods.places.filter((p) => p[4] === area).map(([name, where, pic]) =>
    tile(name, placePic(pic), area === "On campus" ? where.split(",")[0].replace("Michigan Union", "Union").replace("Pierpont Commons", "Pierpont") : "")).join("")}</div>`).join("") : "";
  const part = (name, some) => (some.length ? `<div class="head"><h3>${name}</h3></div>${list(some)}` : "");
  const saved = only ? [] : Object.entries(data.meals);
  const meals = saved.length ? `<div class="head"><h3>Saved meals</h3></div><ul class="card foods">${saved.map(([id, m]) => `<li><button class="food" data-usemeal="${esc(id)}">${foodPic(m.items[0]?.name)}<span>${esc(m.name)}
    <small>${round(m.items.reduce((t, e) => t + (e.each.kcal || 0) * e.qty, 0))} cal, ${esc(m.items.map((e) => e.name).join(", "))}</small></span><i class="add">${icon("plus")}</i></button>
    <button class="round" data-dropmeal="${esc(id)}" aria-label="Delete ${esc(m.name)}">${icon("close")}</button></li>`).join("")}</ul>` : "";
  return acts + meals + part("Favorites", favs) + part("Recent", recent.slice(0, 6)) + kinds + near || `<p>Type a food to search ${FROM[only][0]}.</p>`;
}

export function openGroup(name) { finder.group = name; finder.text = ""; if ($("find")) $("find").value = ""; drawHits(); sheet.scrollTop = 0; }

// ---------- one food ----------

let open = null;   // the food thats open, and how much of each part u ate

export function openFood(food, { entryId, entry, back } = {}) {
  let start = food.units.findIndex((u) => u.label === entry?.unit);
  if (start < 0) start = 0;
  open = { food, entryId, back, unit: start, last: entryId ? null : lastTime(food), ...amountFrom(food, entry) };
  if (!entry) open.qty = isGrams() ? 100 : 1;
  const place = food.local ? { text: foods.address(food.brand) } : foods.where(food.id, dayKey());
  openSheet(`${sheetTop(entryId ? "Edit food" : "Add food", back)}
    <form id="add-form">
    <div class="title">${foodPic(food.name)}<h1>${esc(food.name)}</h1><p>${food.local ? `${esc(food.brand)}${food.local === "estimate" ? ' <em class="tag plain">Estimate</em>' : ""}` : tag(food.id) || esc([food.brand, food.id[0] === "r" || food.id[0] === "l" ? "" : foods.fromName(food.id)].filter(Boolean).join(", "))}</p>
      ${place ? `<p class="place">${icon("pin")}${esc(place.text)}</p>` : ""}</div>
    <div class="card totals" id="totals"></div>
    <div class="halves"><div>
      <div class="card serve"><div class="line"><label for="qty" id="qty-name"></label>${stepper("qty", '<input id="qty" inputmode="decimal" autocomplete="off">')}</div>
        <div class="amounts" id="amounts" role="group" aria-label="Quick amounts"></div>
        ${open.last ? `<button type="button" class="link" data-last>${icon("again")}Same as last time (${esc(open.last.text)})</button>` : ""}</div>
      <div class="card lines">
        <div class="line"><label for="unit">1 serving is</label><span class="pick"><select id="unit">${food.units.map((u, i) => `<option value="${i}">${esc(u.label)}${u.g && u.label !== "gram" && !/\d\s?(g|ml)\b/i.test(u.label) ? ` (${small(u.g)} g)` : ""}</option>`).join("")}</select>${icon("down")}</span></div>
        <div class="line"><label for="meal">Meal</label>${mealPicker(entry?.meal || finder.meal)}</div>
        <div class="line"><label for="when">Day</label><input type="date" id="when" value="${entry?.date || view.day}" required></div>
      </div></div>
    <div id="parts"></div></div>
    <details class="card more"><summary>Nutrition facts</summary><dl id="numbers"></dl></details>
    ${notes(food)}
    <div class="row"><button type="button" class="link" data-fav>${data.favs[food.id] ? "Remove from favorites" : "Add to favorites"}</button>
      ${entryId ? '<button type="button" class="link" data-delete>Delete</button>' : ""}
      ${food.id[0] === "c" && !entryId ? '<button type="button" class="link" data-forget>Delete this food</button>' : ""}</div>
    <div class="foot"><p id="bad" role="alert"></p><div>${back && !entryId ? '<button class="soft" value="more">Add, then pick another</button>' : ""}<button class="main" id="go"></button></div></div></form>`);
  $("qty").oninput = () => { open.qty = readNumber($("qty").value); drawNumbers(); };
  $("unit").onchange = (e) => {
    const was = isGrams();
    open.unit = Number(e.target.value);
    if (was !== isGrams()) open.qty = isGrams() ? Math.round(food.units[0].g) || 100 : 1;   // 1 gram isnt what anybody means
    drawParts();
  };
  $("meal").onchange = $("when").onchange = drawNumbers;
  $("add-form").onsubmit = (e) => { e.preventDefault(); addOpenFood(e.submitter?.value === "more"); };
  drawParts();
}

const isGrams = () => open.food.units[open.unit].label === "gram";
// turns something from ur diary back into how much of everything u had
function amountFrom(food, entry) {
  const extras = { ...entry?.extras };
  // diary stuff from before dec 25 saved extras for the whole thing, not for each serving
  if (entry && !entry.per && entry.unit !== "gram") for (const id in extras) extras[id] /= entry.qty;
  return { qty: entry?.qty || 1, extras, parts: entry?.parts?.length === food.parts.length ? [...entry.parts] : food.parts.map((p) => p.start) };
}
function lastTime(food) {
  const e = Object.values(data.log).filter((x) => x.food === food.id).sort((a, b) => b.at - a.at)[0];
  const unit = e ? food.units.findIndex((u) => u.label === e.unit) : -1;
  if (unit < 0 || (e.qty === 1 && !unit && !e.note)) return null;   // same as normal, no point showing it
  return { entry: e, unit, text: [e.unit === "gram" ? `${small(e.qty)} g` : nice(e.qty), e.note].filter(Boolean).join(", ") };
}

const stepper = (key, middle) => `<div class="step"><button type="button" data-step="${key}" data-by="-1" aria-label="Less">${icon("minus")}</button>
  ${middle}<button type="button" data-step="${key}" data-by="1" aria-label="More">${icon("plus")}</button></div>`;

function notes(food) {
  const out = [];
  if (food.id[0] === "u") {
    if (food.incomplete) out.push("UMich says some numbers for this dish are missing, so the real total may be higher.");
    if (food.id.includes("-juice-") && food.n.kcal < 40) out.push("UMich's number for this looks too low. The juice in the Drinks list is probably closer.");
    if (food.tags.length) out.push(`Labels: ${food.tags.join(", ")}.`);
    out.push(`Allergens listed: ${food.allergens.join(", ") || "none"}. Check with dining staff if you have an allergy.`);
  }
  if (food.id[0] === "a") out.push(ALWAYS_NOTE);
  if (food.local) out.push(food.local === "unchecked" ? UNCHECKED : food.local === "estimate" ? LOCAL_NOTE : food.brand === "Sharetea" ? POSTED_NOTE : `These come from ${food.brand}'s own nutrition guide.`);
  if (/^g:(21|36)\d/.test(food.id)) out.push("Restaurant numbers here are from about 2015, so the current recipe may differ.");
  if (food.from === "official") out.push(`These come from ${food.brand}'s own nutrition guide.`);
  if (/^20/.test(food.from)) out.push(`These are ${food.brand}'s numbers from ${food.from}, so the current recipe may differ.`);
  if (food.from === "unchecked") out.push(`Nobody has checked these against ${food.brand}'s own guide, so treat them as a rough guess.`);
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
// at restaurants u can switch the protein, so "just the ___" goes with whatever u picked
function shortcuts(food) {
  const swapped = food.local && food.parts.some((p, i) => p.group === "protein" && open.parts[i]);
  const normal = food.parts.map((p, i) => (swapped && p.group === "protein" ? (open.parts[i] ? p.start || 1 : 0) : p.start));
  const keep = (test) => normal.map((n, i) => (test(food.parts[i].group) ? n : 0));
  const of = (g) => food.parts.filter((p, i) => p.group === g && normal[i]);
  const only = (g) => keep((x) => x === g);
  const meat = of("protein"), carbs = of("carbs"), veg = of("veg"), out = [["All of it", normal]];
  if (meat.length && meat.length < food.parts.length) out.push([`Just the ${meat.length === 1 ? lower(short(meat[0].name)) : "protein"}`, only("protein")]);
  if (veg.length && veg.length < food.parts.length) out.push([`Just the ${veg.length === 1 ? lower(veg[0].name) : "veggies"}`, only("veg")]);
  if (carbs.length && carbs.length < food.parts.length) out.push([`No ${carbs.length === 1 ? lower(carbs[0].name) : "carbs"}`, keep((g) => g !== "carbs")]);
  if (meat.length === 1) out.push([`Double ${lower(short(meat[0].name))}`, normal.map((n, i) => (food.parts[i].group === "protein" ? n * 2 : n))]);
  return out;
}

// for ann arbor food: pick a different protein, or how sweet ur tea is. this leaves the other parts alone
function swaps(food) {
  if (!food.local) return [];
  const set = (group, count) => open.parts.map((n, i) => (food.parts[i].group === group ? count(food.parts[i], i) : n));
  if (food.parts.some((p) => p.group === "sugar")) return [100, 70, 50, 30, 0].map((n) => [n ? `${n}% sugar` : "No sugar", set("sugar", () => n / 100)]);
  const meats = food.parts.filter((p) => p.group === "protein");
  if (meats.length < 2 || meats.filter((p) => p.start).length > 1) return [];
  return [...meats.map((m) => [short(m.name), set("protein", (p) => (p === m ? 1 : 0))]), ["No protein", set("protein", () => 0)]];
}

function drawParts() {
  const { food, parts, extras } = open;
  $("unit").value = open.unit;
  $("qty").value = small(open.qty);
  const line = (key, name, n, count, each) => `<div class="line ${count ? "" : "off"}"><span>${esc(name)}<small>${round(n)} cal${each}</small></span>
    ${stepper(key, `<output>${count ? nice(count) : "None"}</output>`)}</div>`;
  const chip = (key, name) => `<button type="button" data-step="${key}" data-by="1">${icon("plus")}${esc(short(name))}</button>`;
  const shown = food.parts.map((p, i) => ({ p, i })).filter(({ p, i }) => p.group !== "sugar" && (p.start || parts[i]));
  const hidden = food.parts.map((p, i) => ({ p, i })).filter(({ p, i }) => !p.start && !parts[i]);
  const mine = foods.extras.filter(([key]) => extras[key]);
  let html = "";
  if (food.parts.length) {
    const same = (a) => a.every((n, i) => n === parts[i]);
    const swap = swaps(food), sweet = food.parts.some((p) => p.group === "sugar");
    if (swap.length) html += `<div class="head"><h3>${sweet ? "How sweet?" : "Which protein?"}</h3></div>
      <div class="chips">${swap.map(([name, set], i) => `<button type="button" data-choose="${i}" aria-pressed="${same(set)}">${esc(name)}</button>`).join("")}</div>`;
    const drink = food.parts.some((p) => p.group === "base");
    html += `<div class="head"><h3>${drink ? "What's in it" : food.build ? "What's in it" : "Which parts did you eat?"}</h3></div>
      ${food.build || drink ? "" : `<div class="chips">${shortcuts(food).map(([name, set], i) => `<button type="button" data-short="${i}" aria-pressed="${same(set)}">${esc(name)}</button>`).join("")}</div>`}
      <div class="card lines">${shown.map(({ p, i }) => line("p" + i, p.name, p.n[0] * scale(), parts[i], food.build ? " each" : "")).join("")}</div>
      ${food.build || food.local ? `<div class="chips wrap" aria-label="Add to it">${hidden.filter(({ p }) => p.group !== "sugar").map(({ p, i }) => chip("p" + i, p.name)).join("")}</div>`
        : `<p class="note">${food.exact ? "UMich serves these on their own too, so these are its real numbers." : "UMich only gives numbers for the whole dish. These are estimates based on its ingredient list."}</p>`}`;
  }
  if (!food.build && !food.parts.some((p) => p.group === "base")) {   // nobody puts a beef patty in boba
    html += `<div class="head"><h3>Add extras</h3></div>
      ${mine.length ? `<div class="card lines">${mine.map(([key, , name, kcal]) => line("x" + key, name, kcal, extras[key], " each")).join("")}</div>` : ""}
      <div class="chips wrap">${foods.extras.filter(([key]) => !extras[key]).slice(0, open.showExtras ? 99 : 7).map(([key, , name]) => chip("x" + key, name)).join("")}
      ${open.showExtras ? "" : '<button type="button" data-extras>See all</button>'}</div>`;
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
  const count = open.qty, by = scale(), total = {};
  NUTRIENTS.forEach(([key], k) => {
    let n = one[key];
    if (n != null) {
      food.parts.forEach((p, i) => { n += (parts[i] - p.start) * p.n[k] * by; });
      n = Math.max(n, 0) * count;
    }
    for (const [id, , , ...nums] of foods.extras) if (extras[id]) n = (n || 0) + nums[k] * extras[id] * (isGrams() ? 1 : count);
    total[key] = n;
  });
  return total;
}

function drawNumbers() {
  const total = sumOpen();
  $("totals").innerHTML = `<div class="big"><b>${round(total.kcal)}</b><span>cal</span></div>
    ${[["carbs", "Carbs"], ["fat", "Fat"], ["protein", "Protein"]].map(([k, name]) => `<div class="${k}"><b>${total[k] == null ? "?" : `${round(total[k])} g`}</b><span>${name}</span></div>`).join("")}`;
  $("numbers").innerHTML = NUTRIENTS.map(([k, name, u]) => `<div><dt>${name}</dt><dd>${total[k] == null ? "not listed" : `${small(Math.round(total[k] * 10) / 10)} ${u}`}</dd></div>`).join("");
  $("qty-name").textContent = isGrams() ? "How many grams?" : "How many servings?";
  $("amounts").innerHTML = (isGrams() ? [50, 100, 150, 200, 300] : [0.25, 0.5, 0.75, 1, 1.5, 2, 3])
    .map((n) => `<button type="button" data-ate="${n}" aria-pressed="${n === open.qty}">${nice(n)}</button>`).join("");
  const day = $("when").value && $("when").value !== dayKey() ? `, ${dayName($("when").value)}` : "";
  $("go").textContent = open.entryId ? "Save changes" : `Add to ${$("meal").value.toLowerCase()}${day}`;
  $("bad").textContent = "";
}

export function changeOpen(d) {
  if (d.ate) { open.qty = Number(d.ate); $("qty").value = small(open.qty); return drawNumbers(); }
  if ("last" in d) { Object.assign(open, amountFrom(open.food, open.last.entry), { unit: open.last.unit }); return drawParts(); }
  if ("extras" in d) { open.showExtras = true; return drawParts(); }
  if (d.choose) { open.parts = swaps(open.food)[d.choose][1]; return drawParts(); }
  if (d.short) { open.parts = shortcuts(open.food)[d.short][1]; return drawParts(); }
  const by = Number(d.by), id = d.step.slice(1);
  if (d.step === "qty") {
    const jump = isGrams() ? 10 : open.qty + by * 0.5 < 1 ? 0.25 : 0.5;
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
    if (parts[i] !== p.start && p.group === "sugar") out.push(parts[i] ? `${Math.round(parts[i] * 100)}% sugar` : "no sugar");
    else if (parts[i] !== p.start) out.push(!parts[i] ? `no ${lower(short(p.name))}` : (p.start ? "" : "+ ") + amount(parts[i], p.name));
  });
  for (const [id, , name] of foods.extras) if (extras[id]) out.push("+ " + amount(extras[id], name));
  return out.join(", ");
}

async function addOpenFood(more) {
  const { food, entryId, extras, parts, qty } = open, unit = food.units[open.unit], old = data.log[entryId];
  if (!qty) { $("bad").textContent = "Type an amount above 0, like 1 or 1/2."; $("qty").focus(); return; }
  if (food.parts.length && !parts.some(Boolean) && !Object.keys(extras).length) { $("bad").textContent = "Everything is set to none. Add at least one part."; return; }
  const total = sumOpen(), meal = $("meal").value;
  // we copy the numbers into the diary, so ur old days dont change if the food gets updated later
  const each = Object.fromEntries(NUTRIENTS.map(([k]) => [k, total[k] == null ? null : total[k] / qty]));
  const entry = { date: $("when").value, meal, food: food.id, name: food.name, brand: food.brand, qty, unit: unit.label, each, at: old?.at || Date.now() };
  const note = food.note ?? describe();
  if (note) entry.note = note;
  if (food.parts.length) entry.parts = parts;
  if (Object.keys(extras).length) Object.assign(entry, { extras, per: 1 });
  if (more) { Object.assign(finder, { text: "", group: "" }); openFinder(meal, true); } else closeSheet();
  if (!entryId) return logEntry(entry);
  if (await save(() => store.put("log", entryId, entry))) toast("Saved", () => store.put("log", entryId, old));
}

// the - and + in the website's diary
export function nudge(id, by) {
  const e = data.log[id], jump = e.unit === "gram" ? 10 : e.qty + by * 0.5 < 0.5 ? 0.25 : 0.5;
  const qty = Math.round((e.qty + by * jump) * 100) / 100;
  if (qty > 0) save(() => store.put("log", id, { ...e, qty }));
}
export function dropEntry(id) {
  const old = data.log[id];
  save(() => store.remove("log", id)).then((ok) => ok && toast(`Deleted ${old.name}`, () => store.put("log", id, old)));
}
// adds something from before again, with the same amount and parts
export function logAgain(id) {
  const { at, ...e } = data.log[id];
  return logEntry({ ...e, date: view.day, meal: mealNow() }, `Added ${e.name} to ${mealNow().toLowerCase()}`);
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
    ${now.length ? item(`data-savemeal="${meal}"`, "save", "Save these foods as a meal", names(now)) : ""}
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

// ---------- saved meals, for stuff u eat all the time ----------

export function openSaveMeal(meal) {
  const items = entriesOn(view.day).filter(([, e]) => e.meal === meal).map(([, { at, date, meal: m, ...e }]) => e);
  openSheet(`${sheetTop("Save a meal")}<form id="new-form"><div class="card lines">${box("new-name", "Name", "", `required maxlength="60" value="My usual ${meal.toLowerCase()}"`)}</div>
    <p class="note">${esc(items.map((e) => e.name).join(", "))}. It will show up when you log food, and one tap adds all of it.</p>
    <div class="foot"><button class="main">Save meal</button></div></form>`, "low");
  $("new-form").onsubmit = async (e) => {
    e.preventDefault();
    const name = $("new-name").value.trim();
    closeSheet();
    if (await save(() => store.put("meals", store.newId(), { name, items }))) toast(`Saved ${name}`);
  };
}
export function useMeal(id) {
  const { name, items } = data.meals[id], ids = [], date = view.day, meal = sheet.open ? finder.meal : mealNow();
  if (sheet.open) closeSheet();
  save(async () => {
    for (const e of items) {
      const id = store.newId();
      ids.push(id);
      await store.put("log", id, { ...e, date, meal, at: Date.now() + ids.length });
    }
    toast(`Added ${name}`, async () => { for (const id of ids) await store.remove("log", id); });
  });
}
export async function dropMeal(id) {
  const old = data.meals[id];
  if (await save(() => store.remove("meals", id))) {
    if (sheet.open) drawHits();
    toast(`Deleted ${old.name}`, () => store.put("meals", id, old));
  }
}
