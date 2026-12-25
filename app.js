// app.js = the pages u see: today, dining, progress and more
//
// how it works: theres one draw function for each page. when something changes we just
// draw that page again. the pop ups are in sheets.js, the dining menus are in menu.js, and the
// website's version of the today page is in web.js
import * as store from "./store.js";
import { data, dayKey, addDays } from "./store.js";
import * as foods from "./foods.js";
import { NUTRIENTS } from "./foods.js";
import { $, page, sheet, view, MEALS, icon, esc, round, small, nice, goals, entriesOn, addUp, toDate, dateText, dayName,
  toast, save, closeSheet, isWeb, onResize } from "./helpers.js";
import * as sheets from "./sheets.js";
import { finder } from "./sheets.js";
import { drawMenu, menuMeal, MENU_CLICKS } from "./menu.js";
import { drawWebToday } from "./web.js";
import { bar, ring, streakPill, timeOfDay, planCard } from "./parts.js";
import { maizey, maizeySays, foodPic, MEAL_PICS, confetti } from "./fun.js";
import { AIMS, showWeight, toLb } from "./plan.js";
import { accountCard, PRIVACY, LOGIN_CLICKS } from "./login.js";
import { needsSetup, openSetup, SETUP_CLICKS } from "./setup.js";

// ---------- today ----------

const MACROS = [["protein", "Protein"], ["carbs", "Carbs"], ["fat", "Fat"]];

function drawDiary() {
  if (isWeb()) return drawWebToday(goDay);
  const list = entriesOn(view.day), total = addUp(list), goal = goals(), left = goal.kcal - total.kcal;
  const logged = new Set(Object.values(data.log).map((e) => e.date));
  const sunday = addDays(view.day, -toDate(view.day).getDay());
  const week = Array.from({ length: 7 }, (_, i) => addDays(sunday, i));
  const [mood, words] = maizeySays({ kcal: total.kcal, goal: goal.kcal, proteinLeft: Math.round(goal.protein - total.protein), isToday: view.day === dayKey() });

  page.innerHTML = `<div class="hero ${timeOfDay()}">
  <div class="top"><label class="date"><h1>${dayName(view.day)}${icon("down")}</h1><input type="date" id="day-pick" value="${view.day}" aria-label="Pick a day"></label>${streakPill()}</div>
  <div class="week">
    <button class="round" data-day="${addDays(view.day, -7)}" aria-label="Week before">${icon("back")}</button>
    ${week.map((d) => `<button class="day ${d === dayKey() ? "today" : ""}" data-day="${d}" ${d === view.day ? 'aria-current="date"' : ""} aria-label="${dateText(d, { weekday: "long", month: "long", day: "numeric" })}${logged.has(d) ? ", logged" : ""}">
      <span>${dateText(d, { weekday: "narrow" })}</span><i class="${logged.has(d) ? "yes" : ""}">${logged.has(d) ? icon("check") : toDate(d).getDate()}</i></button>`).join("")}
    <button class="round" data-day="${addDays(view.day, 7)}" aria-label="Week after">${icon("next")}</button></div>
  <div class="now"><div><p class="left"><b>${round(Math.abs(left))}</b>calories ${left < 0 ? "over" : "left"}</p><p><span id="eaten">${round(total.kcal)} cal</span> of ${round(goal.kcal)}</p></div>${maizey(mood)}</div>
  ${bar("kcal", total.kcal, goal.kcal)}<p class="says">${words}</p></div>
  <button class="rings" data-swap aria-label="${view.showLeft ? "Show how much you ate" : "Show how much is left"}">${MACROS.map(([k, name]) => { const more = goal[k] - total[k];
    return `<span class="card ${k}">${ring(k, total[k], goal[k])}<b>${view.showLeft ? round(Math.abs(more)) : round(total[k])} g</b><small>${name}${view.showLeft ? (more < 0 ? " over" : " left") : ` of ${round(goal[k])}`}</small></span>`; }).join("")}</button>
  ${MEALS.map((meal) => {
    const mine = list.filter(([, e]) => e.meal === meal);
    return `<div class="card meal ${meal}"><div class="meal-top"><span class="pic">${MEAL_PICS[meal]}</span><h2>${meal}${mine.length ? `<small>${round(addUp(mine).kcal)} cal</small>` : ""}</h2>
      ${mine.length || Object.keys(data.meals).length || logged.size ? `<button class="round" data-meal="${meal}" aria-label="More for ${meal.toLowerCase()}">${icon("dots")}</button>` : ""}<button class="plus-meal" data-add="${meal}" aria-label="Log ${meal.toLowerCase()}">${icon("plus")}</button></div>
      ${mine.length ? `<ul>${mine.map(([id, e]) => `<li><button data-entry="${esc(id)}">${foodPic(e.name)}<span>${esc(e.name)}${sheets.tag(e.food)}
        <small>${esc([amount(e), e.note, e.brand].filter(Boolean).join(", "))}</small></span><b>${round(e.each.kcal * e.qty)}</b></button></li>`).join("")}</ul>` : ""}</div>`;
  }).join("")}
  <details class="card more"><summary>All nutrients</summary>
    <dl>${NUTRIENTS.slice(4).map(([k, name, unit]) => `<div><dt>${name}</dt><dd>${round(total[k])} ${unit}</dd></div>`).join("")}</dl>
    <p class="note">Some foods don't list every nutrient, so these can come out low.</p></details>`;
  $("day-pick").onchange = (e) => e.target.value && goDay(e.target.value);
  // some browsers only open the calendar if u hit the tiny icon, so help it out
  $("day-pick").onclick = (e) => { try { e.target.showPicker(); } catch { /* its fine, u can still type */ } };
}

const amount = (e) => (e.unit === "gram" ? `${small(e.qty)} g` : e.qty === 1 ? e.unit : /^1 /.test(e.unit) ? `${nice(e.qty)} × ${e.unit.slice(2)}` : `${nice(e.qty)} × ${e.unit}`);

function goDay(day) {
  view.day = day;
  draw();
  save(() => store.loadDay(day)).then(() => store.loadDay(addDays(day, -1))).catch(console.error);
}

// ---------- progress ----------

function drawProgress() {
  const goal = goals(), today = dayKey();
  const days = Array.from({ length: view.days }, (_, i) => addDays(today, i - view.days + 1));
  const sums = days.map((d) => { const list = entriesOn(d); return { d, on: list.length > 0, ...addUp(list) }; });
  const logged = sums.filter((s) => s.on);
  const avg = (k) => (logged.length ? logged.reduce((t, s) => t + s[k], 0) / logged.length : 0);
  const units = data.settings.me?.units || "lb";
  const top = Math.max(goal.kcal, ...sums.map((s) => s.kcal)) * 1.12;
  const weights = Object.values(data.weights).sort((a, b) => a.date.localeCompare(b.date));
  const short = (d) => dateText(d, view.days === 7 ? { weekday: "short" } : { month: "numeric", day: "numeric" });

  page.innerHTML = `<div class="top"><h1>Progress</h1><div class="seg" role="group" aria-label="How many days">${[7, 30].map((n) => `<button data-days="${n}" aria-pressed="${n === view.days}">${n} days</button>`).join("")}</div></div>
  <div class="cols"><section>${planCard()}
    <div class="card pad"><h2>Calories</h2>
      <div class="big"><span><b>${logged.length ? round(avg("kcal")) : "0"}</b> a day on average</span></div>
      <p id="readout" aria-live="polite">${logged.length ? `From the ${logged.length} ${logged.length === 1 ? "day" : "days"} you logged` : "Log a day of food to see it here"}</p>
      <div class="chart n${view.days}" style="--goal:${goal.kcal / top}"><em>Goal ${round(goal.kcal)}</em>
      ${sums.map((s, i) => `<button data-bar="${s.d}" aria-label="${esc(dayName(s.d))}: ${s.on ? round(s.kcal) + " calories" : "nothing logged"}">
        <i style="height:${(s.kcal / top) * 100}%"></i><span>${view.days === 7 || i % 7 === 1 ? short(s.d) : ""}</span></button>`).join("")}</div>
      <details class="more"><summary>Show every day as a table</summary><table><tr><th>Day</th><th>Cal</th><th>Carbs</th><th>Fat</th><th>Protein</th></tr>
      ${sums.map((s) => `<tr><td>${esc(dayName(s.d))}</td>${["kcal", "carbs", "fat", "protein"].map((k) => `<td>${s.on ? round(s[k]) : "–"}</td>`).join("")}</tr>`).join("")}</table></details></div>
  </section><section>
    <div class="card pad"><h2>Daily average</h2><dl>${NUTRIENTS.slice(1).map(([k, name, u]) => `<div><dt>${name}</dt><dd>${logged.length ? round(avg(k)) + " " + u : "–"}</dd></div>`).join("")}</dl></div>
    <div class="card pad"><h2>Weight</h2>
      <form id="weight-form"><label class="fill"><input id="weight" inputmode="decimal" placeholder="Today's weight" autocomplete="off" aria-label="Today's weight"><i>${units}</i></label><button class="soft">Save</button></form>
      <ul class="weights">${weights.slice(-8).reverse().map((w) => `<li><span>${esc(dayName(w.date))}</span><b>${esc(showWeight(w.lb, units))}</b><button class="round" data-weight="${esc(w.date)}" aria-label="Delete ${esc(dayName(w.date))}">${icon("close")}</button></li>`).join("")}</ul></div></section></div>`;
  $("weight-form").onsubmit = (e) => {
    e.preventDefault();
    const lb = Math.round(toLb(Number($("weight").value.replace(",", ".")), units) * 10) / 10;
    if (!(lb >= 50 && lb <= 1000)) { toast(`Type your weight, like ${units === "kg" ? 68 : 150}`); return; }
    const day = dayKey(), plan = data.settings.plan;
    const won = plan && ((plan.aim === "bulk" && lb >= plan.target) || (plan.aim === "cut" && lb <= plan.target));
    save(() => store.put("weights", day, { date: day, lb })).then((ok) => { if (ok && won) { confetti(); toast("You hit your target weight!"); } });
  };
  const read = (e) => { const b = e.target.closest("[data-bar]"); if (b) $("readout").textContent = b.getAttribute("aria-label"); };
  const chart = page.querySelector(".chart");
  chart.onpointerover = read; chart.onfocusin = read; chart.onclick = read;
}

// ---------- goals ----------

function drawGoals() {
  const goal = goals(), { plan, me } = data.settings;
  const line = (label, box, unit = "") => `<label class="line"><span>${label}</span><span class="fill">${box}${unit ? `<i>${unit}</i>` : ""}</span></label>`;
  const num = (id, value) => `<input id="${id}" inputmode="decimal" value="${esc(value)}" autocomplete="off" required>`;
  page.innerHTML = `<div class="top"><h1>More</h1></div>
  <div class="cols"><section>
    ${accountCard()}<h2>Your plan</h2>
    ${plan ? `<div class="card plan-line"><span class="pic">${AIMS[plan.aim].pic}</span><div><h3>${AIMS[plan.aim].name}</h3><small>${plan.aim === "keep" ? `Staying around ${showWeight(plan.start, me.units)}` : `${showWeight(plan.start, me.units)} to ${showWeight(plan.target, me.units)}`}</small></div><button class="soft" data-setup="aim">Change</button></div>`
      : `<div class="card plan-line">${maizey()}<div><h3>Want a plan?</h3><small>Tell me about you and I'll work out your calories and macros.</small></div><button class="soft" data-setup="aim">Start</button></div>`}
    <h2>Daily goals</h2>
    <form id="goal-form" class="card lines">${NUTRIENTS.slice(0, 4).map(([k, name, u]) => line(name, num("goal-" + k, goal[k]), u || "cal")).join("")}
      <div class="end"><button class="main">Save goals</button></div></form>
    <p class="note">${data.settings.goals ? "Type your own numbers here if you'd rather not use the plan's." : "These are the standard amounts from US nutrition labels until you set up a plan or type your own."}</p>
  </section><section>
    <h2>About</h2>
    <div class="card text">
      <p>${store.place === "account" ? "Your diary is saved to your Claude account, so it matches on every device you sign in on. Only you can see it." : store.place === "google" ? PRIVACY.replace("Logging in saves your diary online", "Your diary is saved online") : "Your diary is saved on this device only."}</p>
      <p>UMich dishes come from MyNutrition. Everyday foods come from the USDA. Restaurant foods come from <a href="https://caloaiapp.com/coach-score-index">Snackly's restaurant dataset</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, some rows left out) and <a href="https://github.com/rfordatascience/tidytuesday">TidyTuesday</a>. Brand foods come from <a href="https://world.openfoodfacts.org">Open Food Facts</a>, where volunteers type in labels, under the <a href="https://opendatacommons.org/licenses/odbl/1-0/">Open Database License</a>. If a number looks off, trust the package.</p>
      <p>If counting starts to feel stressful, take a break from it. University Health and Counseling at UMich has dietitians and counselors who can help.</p>
      <p>mcal is a student project and isn't run by the University of Michigan.</p>
      <p>Plans use the Mifflin-St Jeor formula, <a href="https://pubmed.ncbi.nlm.nih.gov/31247944/">this review</a> for bulking and protein, and <a href="https://www.health.harvard.edu/staying-healthy/calorie-deficit-explained-is-it-a-safe-sustainable-approach-to-weight-loss">Harvard Health's advice</a> on losing weight. They're estimates, not medical advice.</p>
      ${store.place === "device" && !window.claude ? '<div class="row"><button class="soft" data-backup>Download a backup</button><label class="soft">Load a backup<input type="file" id="restore" accept=".json" hidden></label></div>' : ""}
    </div></section></div>`;

  $("goal-form").onsubmit = async (e) => {
    e.preventDefault();
    const set = Object.fromEntries(["kcal", "protein", "carbs", "fat"].map((k) => [k, Math.round(Number($("goal-" + k).value.replace(/,/g, "")))]));
    if (!(set.kcal >= 800 && set.kcal <= 10000) || ![set.protein, set.carbs, set.fat].every((n) => n >= 1 && n <= 2000)) {
      toast("Calories should be 800 to 10,000, and the others 1 to 2,000 grams"); return;
    }
    if (await save(() => store.saveSettings({ ...data.settings, goals: set }))) toast("Goals saved");
  };
  if ($("restore")) $("restore").onchange = async (e) => {
    try { store.restore(await e.target.files[0].text()); toast("Backup loaded"); } catch { toast("That file isn't a mcal backup"); }
  };
}

// ---------- clicks ----------
// one listener for everything. buttons have a data-something that says what they do

const CLICKS = {
  add: (d) => sheets.openFinder(d.add),
  meal: (d) => sheets.openMealMenu(d.meal),
  copy: (d) => sheets.copyMeal(d.copy),
  clear: (d) => sheets.clearMeal(d.clear),
  entry: (d) => sheets.openEntry(d.entry),
  food(d, b) {
    const inSheet = sheet.contains(b);
    if (!inSheet) { finder.meal = menuMeal(); view.day = view.menuDay; }   // from the dining page
    sheets.openFood(foods.findFood(d.food, data.foods), { back: inSheet });
  },
  nudge: (d) => sheets.nudge(d.nudge, Number(d.by)),
  drop: (d) => sheets.dropEntry(d.drop),
  again: (d) => sheets.logAgain(d.again),
  savemeal: (d) => sheets.openSaveMeal(d.savemeal),
  usemeal: (d) => sheets.useMeal(d.usemeal),
  dropmeal: (d) => sheets.dropMeal(d.dropmeal),
  last: (d) => sheets.changeOpen(d),
  ...MENU_CLICKS,
  ...SETUP_CLICKS,
  ...LOGIN_CLICKS,
  source(d) { finder.source = d.source; finder.group = ""; sheets.drawHits(); },
  group: (d) => sheets.openGroup(d.group),
  make: () => sheets.openMaker(),
  quickadd: (d) => sheets.openQuickAdd(d.quickadd || undefined),
  menus() { closeSheet(); location.hash = "dining"; },
  back: () => sheets.openFinder(finder.meal, true),
  close: () => closeSheet(),
  step: (d) => sheets.changeOpen(d),
  ate: (d) => sheets.changeOpen(d),
  short: (d) => sheets.changeOpen(d),
  extras: (d) => sheets.changeOpen(d),
  fav: (d, b) => sheets.toggleFav(b),
  delete: () => sheets.deleteOpen(),
  forget: () => sheets.forgetOpen(),
  day: (d) => goDay(d.day),
  swap() { view.showLeft = !view.showLeft; drawDiary(); },
  days(d) { view.days = Number(d.days); drawProgress(); },
  weight(d) {
    const old = data.weights[d.weight];
    save(() => store.remove("weights", d.weight)).then((ok) => ok && toast("Weight deleted", () => store.put("weights", old.date, old)));
  },
  backup() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([store.backup()], { type: "application/json" }));
    a.download = `mcal-backup-${dayKey()}.json`;
    a.click();
  },
};
document.addEventListener("click", (e) => {
  const b = e.target.closest("button, tr[data-food]");   // on the website u can click the whole row
  const what = b && Object.keys(CLICKS).find((k) => k in b.dataset);
  if (what) CLICKS[what](b.dataset, b);
});

// keyboard shortcuts for the website
document.addEventListener("keydown", (e) => {
  if (sheet.open || e.metaKey || e.ctrlKey || e.altKey || e.target.matches("input, select, textarea")) return;
  if (e.key === "/") { e.preventDefault(); sheets.openFinder(""); }
  if (pageName() === "diary" && e.key === "ArrowLeft") goDay(addDays(view.day, -1));
  if (pageName() === "diary" && e.key === "ArrowRight") goDay(addDays(view.day, 1));
});

// ---------- start ----------

const PAGES = { diary: drawDiary, dining: drawMenu, progress: drawProgress, goals: drawGoals };
const pageName = () => (PAGES[location.hash.slice(1)] ? location.hash.slice(1) : "diary");

function draw() {
  if (store.place === "loading") return;
  document.querySelectorAll("nav a").forEach((a) => {
    if (a.hash === "#" + pageName()) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  document.body.dataset.page = pageName();
  PAGES[pageName()]();
  if (needsSetup() && !sheet.open) openSetup();
  cheer();
}

// confetti when u hit ur protein for the day, but only the moment it happens
let before = null;
function cheer() {
  const now = { day: dayKey(), hit: addUp(entriesOn(dayKey())).protein >= goals().protein, goal: goals().protein };
  if (before && !before.hit && now.hit && before.day === now.day && before.goal === now.goal) confetti();
  before = now;
}
onResize(draw);

// when the data changes (like ur phone added something), draw again. but not if ur
// in the middle of typing in a box, cuz that would erase it
function dataChanged() {
  if (page.contains(document.activeElement) && document.activeElement.matches("input:not([type=date])")
    && pageName() === "goals") return;
  if (document.activeElement?.id === "menu-find") return;
  const keep = $("weight")?.value;
  draw();
  if (keep && $("weight") && !data.weights[dayKey()]) $("weight").value = keep;
}

function begin(saved = {}) {
  Object.assign(view, saved.view, { foodsReady: false });
  store.start(dataChanged, () => { page.innerHTML = '<p class="wait">Can\'t reach your diary yet. Check your connection. It will open by itself once it connects.</p>'; });
  foods.loadFoods(sheets.drawHits).then(() => {
    view.foodsReady = true;
    if (pageName() === "dining") draw();
    sheets.drawHits();
  }).catch((e) => { console.error(e); toast("The food list didn't load. Refresh the page to try again."); });
}

addEventListener("hashchange", () => { if (sheet.open) closeSheet(); draw(); scrollTo(0, 0); });
// if u leave the app open overnight, go to the new day when u come back
let lastToday = dayKey();
document.addEventListener("visibilitychange", () => {
  const now = dayKey();
  if (document.hidden || now === lastToday) return;
  if (view.day === lastToday) view.day = now;
  if (view.menuDay === lastToday) view.menuDay = now;
  lastToday = now;
  if (!sheet.open) draw();
});

const hot = window.claude?.hot;   // keeps ur spot when claude puts up a new version
hot?.snapshot?.(() => ({ view: { day: view.day, hall: view.hall, menuDay: view.menuDay, days: view.days, menuTab: view.menuTab } }));
if (hot?.ready) hot.ready(begin); else begin(hot?.data);

// lets the app open with no wifi once its on ur own website. claude.ai doesnt allow it
if ("serviceWorker" in navigator && !window.claude) navigator.serviceWorker.register("sw.js").catch(console.error);
