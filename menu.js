// menu.js = the dining hall menus, with the filters and sorting
import * as store from "./store.js";
import { data, dayKey } from "./store.js";
import * as foods from "./foods.js";
import { REAL_MEALS, hallText } from "./foods.js";
import { $, page, view, isWeb, icon, esc, round, toDate, dateText, mealNow, MEALS, save, openSheet, sheetTop } from "./helpers.js";
import { foodRow, ALWAYS_NOTE, LOCAL_NOTE, POSTED_NOTE } from "./sheets.js";
import { foodPic } from "./fun.js";

const ALL_DAY = "Always there";
// name, how to compare 2 foods. "station" just keeps umich's order
const SORTS = {
  station: ["By station", null],
  low: ["Fewest calories", (a, b) => a.kcal - b.kcal],
  high: ["Most calories", (a, b) => b.kcal - a.kcal],
  protein: ["Most protein", (a, b) => b.protein - a.protein],
  lean: ["Most protein per calorie", (a, b) => b.protein / Math.max(b.kcal, 20) - a.protein / Math.max(a.kcal, 20)],
  carbs: ["Fewest carbs", (a, b) => a.carbs - b.carbs],
  fat: ["Least fat", (a, b) => a.fat - b.fat],
  name: ["A to Z", (a, b) => a.food.name.localeCompare(b.food.name)],
  hall: ["Dining hall", (a, b) => (a.halls[0] || "~").localeCompare(b.halls[0] || "~")],
};
const DIETS = ["Vegetarian", "Vegan", "Gluten-Free", "Halal", "Kosher"];
const AVOID = { "Wheat/Barley/Rye": "Wheat", Milk: "Milk", Eggs: "Eggs", Soy: "Soy", "Sesame Seed": "Sesame", Peanuts: "Peanuts",
  "Tree Nuts": "Tree nuts", Fish: "Fish", Shellfish: "Shellfish", Pork: "Pork", Beef: "Beef", Alcohol: "Alcohol" };

// every hall calls its bars something a little different, so this groups the same ones together
const BARS = [[/gluten/i, "Gluten free"], [/fruit & yogurt|salad/i, "Salad bar and fruit"], [/bagel|cereal|waffle/i, "Cereal, bagels and waffles"], [/bever/i, "Drinks at the halls"],
  [/condiment/i, "Condiments"], [/deli/i, "Deli"], [/dessert/i, "Dessert"], [/burger/i, "Burger bar"], [/pizza/i, "Pizza bar"], [/taco/i, "Taco bar"], [/always/i, "Kosher to go"]];
const barName = (name) => BARS.find(([words]) => words.test(name))?.[1] || name;

// ur filters get saved, so u only have to pick ur hall once
const filters = () => ({ halls: data.settings.hall ? [data.settings.hall] : [], sort: "station", diet: [], avoid: [], ...data.settings.menu });
function setFilters(change) {
  save(() => store.saveSettings({ ...data.settings, menu: { ...filters(), ...change } })).then(() => { if ($("sheet").open && $("filter-sheet")) openFilters(); });
}
const flip = (list, x) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);

const allHalls = () => [...new Set(foods.menus.map((m) => m[1]))].sort();

// puts together the list for this day, meal and halls. the same dish at 2 halls turns into 1 line
function findDishes() {
  const f = filters(), here = foods.menus.filter((m) => !f.halls.length || f.halls.includes(m[1]));
  const today = here.filter((m) => m[0] === view.menuDay && REAL_MEALS.includes(m[2]));
  const meals = REAL_MEALS.filter((name) => today.some((m) => m[2] === name));
  const tabs = [...meals, ALL_DAY];
  if (!tabs.includes(view.menuTab)) view.menuTab = tabs.includes(mealNow()) ? mealNow() : mealNow() === "Lunch" && tabs.includes("Brunch") ? "Brunch" : tabs[0];
  const always = view.menuTab === ALL_DAY, items = new Map();
  const add = (food, station, hall) => {
    if (!items.has(food.id)) {
      const one = foods.forUnit(food, food.units[0]);
      items.set(food.id, { food, station, halls: [], kcal: one.kcal || 0, protein: one.protein || 0, carbs: one.carbs || 0, fat: one.fat || 0 });
    }
    const item = items.get(food.id);
    if (hall && !item.halls.includes(hall)) item.halls.push(hall);
  };
  if (always) for (const [name, ids] of foods.always) for (const id of ids) add(foods.findFood(id, {}), name);
  for (const [, hall, meal, stations] of always ? here.filter((m) => !REAL_MEALS.includes(m[2])) : today.filter((m) => m[2] === view.menuTab)) {
    for (const [station, ids] of stations) for (const i of ids) add(foods.toFood(foods.umich[i]), always ? barName(meal) : station, hall);
  }
  const words = view.menuText.toLowerCase().split(/\s+/).filter(Boolean);
  const picky = f.diet.length || f.avoid.length;
  let list = [...items.values()].filter(({ food, station }) => {
    if (!words.every((w) => `${food.name} ${station}`.toLowerCase().includes(w))) return false;
    if (picky && food.id[0] !== "u") return false;   // no labels on these, so we cant promise anything
    // umich tags vegan stuff as only vegan, but its vegetarian too
    return f.diet.every((d) => food.tags.includes(d) || (d === "Vegetarian" && food.tags.includes("Vegan"))) && !f.avoid.some((a) => food.allergens.includes(a));
  });
  const compare = SORTS[f.sort]?.[1];
  if (compare) list = list.sort(compare);
  return { f, tabs, always, list, hidden: items.size - list.length, here };
}

// the other side of the menu page: places around campus
function findTown() {
  const f = filters(), words = view.menuText.toLowerCase().split(/\s+/).filter(Boolean);
  let list = [];
  for (const [place, , , ids] of foods.places) for (const id of view.place && view.place !== place ? [] : ids) {
    const food = foods.findFood(id, {}), one = foods.forUnit(food, food.units[0]);
    if (words.every((w) => `${food.name} ${place} ${food.row[14]}`.toLowerCase().includes(w))) list.push({ food, station: place, halls: [place], ...one });
  }
  const compare = SORTS[f.sort]?.[1];
  if (compare) list = list.sort(compare);
  return { f, list, town: true, always: !view.place, hidden: 0, here: [] };
}
const placePills = () => `<div class="chips tabs places">${[["", "All"], ...foods.places].map(([name, , pic]) =>
  `<button data-place="${esc(pic ? name : "")}" aria-pressed="${view.place === (pic ? name : "")}">${pic ? `${pic} ${esc(name)}` : "All places"}</button>`).join("")}</div>`;
const TOWN_NOTE = "Only Sharetea posts nutrition facts. The rest are estimates from each menu and usual portions, so a real plate could easily be 25% higher or lower.";
const whichSide = () => `<div class="seg sides" role="group" aria-label="Which menus">${[["", "Dining halls"], ["1", "Ann Arbor"]].map(([k, name]) =>
  `<button data-town="${k}" aria-pressed="${!!k === !!view.town}">${name}</button>`).join("")}</div>`;

function drawTown() {
  const found = findTown(), { f } = found, where = view.place && foods.address(view.place);
  const search = `<label class="search">${icon("search")}<input id="menu-find" type="search" placeholder="Search Ann Arbor food" value="${esc(view.menuText)}" autocomplete="off" aria-label="Search Ann Arbor food"></label>`;
  const spot = where ? `<p class="place">${icon("pin")}${esc(where)}</p>` : "";
  page.innerHTML = isWeb() ? `<div class="web-menu"><aside>${whichSide()}<h2>Places</h2><div>${tick("place", "", "All places", !view.place)}${foods.places.map(([p]) => tick("place", p, p, view.place === p)).join("")}</div></aside>
    <section><div class="hero menu-top"><div class="web-top"><h1>${esc(view.place || "Ann Arbor")}</h1>${search}</div>${spot}</div><div class="between"><span></span>${sortPicker(f, "By place")}</div><div id="dishes"></div></section></div>`
    : `<div class="top"><h1>Menu</h1></div>${whichSide()}${placePills()}${search}<div class="between">${sortPicker(f, "By place")}</div>${spot}<div id="dishes"></div>`;
  drawDishes(found);
  $("sort").onchange = (e) => setFilters({ sort: e.target.value });
  $("menu-find").oninput = (e) => { view.menuText = e.target.value; drawDishes(findTown()); };
  page.querySelector(".places [aria-pressed='true']")?.scrollIntoView({ block: "nearest", inline: "center" });
}

const dayPills = (here) => {
  const days = [...new Set(here.filter((m) => REAL_MEALS.includes(m[2])).map((m) => m[0]))].filter((d) => d >= dayKey() || d === view.menuDay);
  return [...new Set([dayKey(), view.menuDay, ...days])].sort().map((d) => `<button data-menuday="${d}" ${d === view.menuDay ? 'aria-current="date"' : ""}><span>${d === dayKey() ? "Today" : dateText(d, { weekday: "short" })}</span><b>${toDate(d).getDate()}</b></button>`).join("");
};
const hallPicker = (f) => `<label class="pick"><select id="hall" aria-label="Dining hall"><option value="">All dining halls</option>${f.halls.length > 1 ? `<option value="some" selected>${f.halls.length} dining halls</option>` : ""}
  ${allHalls().map((h) => `<option ${f.halls.length === 1 && f.halls[0] === h ? "selected" : ""}>${esc(h)}</option>`).join("")}</select>${icon("down")}</label>`;
const sortPicker = (f, first = SORTS.station[0]) => `<label class="pick"><select id="sort" aria-label="Sort by">${Object.entries(SORTS).map(([k, [name]]) => `<option value="${k}" ${k === f.sort ? "selected" : ""}>${k === "station" ? first : name}</option>`).join("")}</select>${icon("down")}</label>`;
const tick = (what, value, name, on) => `<button class="tick" role="checkbox" aria-checked="${on}" data-${what}="${esc(value)}"><i>${on ? icon("check") : ""}</i>${esc(name)}</button>`;
const hallTicks = (f) => `<div>${tick("halls", "", "All dining halls", !f.halls.length)}${allHalls().map((h) => tick("halls", h, h, f.halls.includes(h))).join("")}</div>`;
const dietTicks = (f) => `<div>${DIETS.map((d) => tick("diet", d, d.replace("-F", " f"), f.diet.includes(d))).join("")}</div>`;
const avoidTicks = (f) => `<div>${Object.entries(AVOID).map(([k, name]) => tick("avoid", k, name, f.avoid.includes(k))).join("")}</div>`;
const ALLERGY = "These come from UMich's labels. If you have an allergy, still check with dining staff.";

export function drawMenu() {
  if (!view.foodsReady) { page.innerHTML = '<p class="wait">Loading menus…</p>'; return; }
  if (view.town) return drawTown();
  const found = findDishes(), { f, tabs, here } = found, count = f.diet.length + f.avoid.length;
  const tabRow = `<div class="chips tabs">${tabs.map((t) => `<button data-tab="${t}" aria-pressed="${t === view.menuTab}">${t}</button>`).join("")}</div>`;
  const find = `<label class="search">${icon("search")}<input id="menu-find" type="search" placeholder="Search this menu" value="${esc(view.menuText)}" autocomplete="off" aria-label="Search this menu"></label>`;
  page.innerHTML = isWeb() ? `<div class="web-menu"><aside>${whichSide()}
      <h2>Dining hall</h2>${hallTicks(f)}<h2>Diet</h2>${dietTicks(f)}<h2>Leave out</h2>${avoidTicks(f)}<p class="note">${ALLERGY}</p></aside>
    <section><div class="hero menu-top"><div class="web-top"><h1>Menu</h1>${find}</div><div class="dates">${dayPills(here)}</div></div>
      <div class="between">${tabRow}${sortPicker(f)}</div><div id="dishes"></div></section></div>`
    : `<div class="top"><h1>Menu</h1>${hallPicker(f)}</div>${whichSide()}<div class="dates">${dayPills(here)}</div>${tabRow}${find}
      <div class="between">${sortPicker(f)}<button class="soft" data-filters>${icon("filter")}Filter${count ? ` (${count})` : ""}</button></div><div id="dishes"></div>`;
  drawDishes(found);
  if ($("hall")) $("hall").onchange = (e) => { if (e.target.value !== "some") setFilters({ halls: e.target.value ? [e.target.value] : [] }); };
  $("sort").onchange = (e) => setFilters({ sort: e.target.value });
  $("menu-find").oninput = (e) => { view.menuText = e.target.value; drawDishes(findDishes()); };
  page.querySelector(".dates [aria-current]")?.scrollIntoView({ block: "nearest", inline: "center" });
}

const COLUMNS = [["name", "Dish"], ["hall", "Dining hall"], ["low", "Cal"], ["protein", "Protein"], ["carbs", "Carbs"], ["fat", "Fat"]];
const hallLine = (item) => (item.halls.length ? hallText(item.halls) : "Any hall");

function drawDishes({ f, always, list, hidden, here, town }) {
  const groups = f.sort === "station" ? [...new Set(list.map((x) => x.station))].map((s) => [s, list.filter((x) => x.station === s)]) : [["", list]];
  const now = f.sort === "high" ? "low" : f.sort;
  const row = (x) => `<tr data-food="${esc(x.food.id)}"><td><div class="has-pic">${foodPic(x.food.name)}<div><button data-food="${esc(x.food.id)}">${esc(x.food.name)}</button><small>${esc(x.food.build ? "Pick what's in it" : x.food.units[0].label + (x.food.local === "estimate" ? ", estimate" : ""))}</small></div></div></td>
    <td title="${esc(x.halls.join(", "))}">${esc(hallLine(x))}</td><td><b>${round(x.kcal)}</b></td><td>${round(x.protein)} g</td><td>${round(x.carbs)} g</td><td>${round(x.fat)} g</td>
    <td><button class="soft" data-food="${esc(x.food.id)}" aria-label="Add ${esc(x.food.name)}">Add</button></td></tr>`;
  const noMeals = !here.some((m) => m[0] === view.menuDay && REAL_MEALS.includes(m[2]));
  const about = noMeals && !town ? `<p class="card text">${f.halls.length ? esc(hallText(f.halls)) : "UMich"} had no daily meals posted for this day when we last checked. That's normal during breaks. This is what's usually always out.</p>` : "";
  const empty = `<p class="card text">Nothing here matches${hidden ? ". Try fewer filters or a different search" : ""}.</p>`;
  $("dishes").innerHTML = about + (!list.length ? empty : isWeb()
    ? `<div class="card scroll"><table class="dishes"><thead><tr>${COLUMNS.map(([k, title]) => [k, town && k === "hall" ? "Place" : title]).map(([k, name]) => `<th ${now === k ? `aria-sort="${["protein", "high"].includes(f.sort) ? "descending" : "ascending"}"` : ""}><button data-sort="${k}">${name}${now === k ? icon("down") : ""}</button></th>`).join("")}<th></th></tr></thead>
      ${groups.map(([name, some]) => `<tbody>${name ? `<tr class="group"><th colspan="7">${esc(name)}</th></tr>` : ""}${some.map(row).join("")}</tbody>`).join("")}</table></div>`
    : `<div class="stations">${groups.map(([name, some]) => {
      const rows = `<ul class="foods ${always && name ? "" : "card"}">${some.map((x) => foodRow(x.food, town ? "" : hallLine(x), false)).join("")}</ul>`;
      return !name ? rows : always ? `<details class="card fold" ${view.menuText ? "open" : ""}><summary>${esc(name)}</summary>${rows}</details>` : `<section><h2>${esc(name)}</h2>${rows}</section>`;
    }).join("")}</div>`)
    + (town ? `<p class="note">${view.place === "Sharetea" ? POSTED_NOTE : view.place ? LOCAL_NOTE : TOWN_NOTE}</p>`
      : always ? `<p class="note">Any hall: ${ALWAYS_NOTE}${f.diet.length || f.avoid.length ? " Those are hidden while a filter is on, because they have no diet or allergy labels." : ""}</p>` : "");
}

export function openFilters() {
  const f = filters(), sheet = $("sheet"), spot = $("filter-sheet") ? sheet.scrollTop : 0;   // so ticking a box doesnt jump u to the top
  openSheet(`${sheetTop("Filter")}<div id="filter-sheet"><h2>Dining halls</h2><div class="card">${hallTicks(f)}</div><h2>Diet</h2><div class="card">${dietTicks(f)}</div>
    <h2>Leave out</h2><div class="card">${avoidTicks(f)}</div><p class="note">${ALLERGY}</p><div class="foot"><button class="main" data-close>Show dishes</button></div></div>`);
  sheet.scrollTop = spot;
}

// brunch counts as lunch in the diary
export const menuMeal = () => (view.menuTab === "Brunch" ? "Lunch" : MEALS.includes(view.menuTab) ? view.menuTab : mealNow());

export const MENU_CLICKS = {
  filters: () => openFilters(),
  halls: (d) => setFilters({ halls: d.halls ? flip(filters().halls, d.halls) : [] }),
  diet: (d) => setFilters({ diet: flip(filters().diet, d.diet) }),
  avoid: (d) => setFilters({ avoid: flip(filters().avoid, d.avoid) }),
  // clicking calories twice flips it around
  sort: (d) => setFilters({ sort: d.sort === "low" && filters().sort === "low" ? "high" : filters().sort === d.sort ? "station" : d.sort }),
  town(d) { view.town = !!d.town; view.menuText = ""; drawMenu(); },
  place(d) { view.place = d.place; drawMenu(); scrollTo(0, 0); },
  menuday(d) { view.menuDay = d.menuday; drawMenu(); },
  tab(d) { view.menuTab = d.tab; drawMenu(); },
};
