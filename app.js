// app.js = the pages u see: today, dining and progress
//
// how it works: theres one draw function for each page. when something changes we just
// draw that page again. the pop ups are in sheets.js, ur account and settings are in account.js, the dining menus are in menu.js, and the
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
import { bar, ring, bigRing, planCard } from "./parts.js";
import { dayNote, foodPic, MEAL_PICS } from "./fun.js";
import { streakPill, streakCard, sayHello, useColor, checkStreak, rememberStreak, STREAK_CLICKS } from "./streak.js";
import { fromLb, showWeight, toLb } from "./plan.js";
import { LOGIN_CLICKS } from "./login.js";
import { says, scene, BUDDY_CLICKS } from "./characters.js";
import { useLook, LOOK_CLICKS } from "./look.js";
import { drawFace, refreshAccount, ACCOUNT_CLICKS } from "./account.js";
import { drawFriends, checkFriends, onFriends, requests, progressTabs, FRIEND_CLICKS } from "./friends.js";
import { drawWorkout, onGym, GYM_CLICKS } from "./gym.js";
import { waterCard, WATER_CLICKS } from "./water.js";
import { lineChart } from "./chart.js";
import { drawFitness, fitCard, FITNESS_CLICKS } from "./fitness.js";
import { needsSetup, openSetup, SETUP_CLICKS } from "./setup.js";

// ---------- today ----------

const MACROS = [["protein", "Protein"], ["carbs", "Carbs"], ["fat", "Fat"]];

function drawDiary() {
  if (isWeb()) return drawWebToday(goDay);
  const list = entriesOn(view.day), total = addUp(list), goal = goals(), left = goal.kcal - total.kcal;
  const logged = new Set(Object.values(data.log).map((e) => e.date));
  const first = addDays(view.day, -((toDate(view.day).getDay() + (data.settings.monday ? 6 : 0)) % 7));
  const week = Array.from({ length: 7 }, (_, i) => addDays(first, i));
  const [mood, words] = dayNote({ kcal: total.kcal, goal: goal.kcal, proteinLeft: Math.round(goal.protein - total.protein), isToday: view.day === dayKey() });

  page.innerHTML = `<div class="hero">${scene()}
  <div class="top"><label class="date"><h1>${dayName(view.day)}${icon("down")}</h1><input type="date" id="day-pick" value="${view.day}" aria-label="Pick a day"></label>${streakPill()}</div>
  <div class="week">
    <button class="round" data-day="${addDays(view.day, -7)}" aria-label="Week before">${icon("back")}</button>
    ${week.map((d) => `<button class="day ${d === dayKey() ? "today" : ""}" data-day="${d}" ${d === view.day ? 'aria-current="date"' : ""} aria-label="${dateText(d, { weekday: "long", month: "long", day: "numeric" })}${logged.has(d) ? ", logged" : ""}">
      <span>${dateText(d, { weekday: "narrow" })}</span><i class="${logged.has(d) ? "yes" : ""}">${logged.has(d) ? icon("check") : toDate(d).getDate()}</i></button>`).join("")}
    <button class="round" data-day="${addDays(view.day, 7)}" aria-label="Week after">${icon("next")}</button></div>
  <div class="now">${bigRing(total.kcal, goal.kcal)}<div><p class="left"><b>${round(Math.abs(left))}</b>calories ${left < 0 ? "over" : "left"}</p><p><span id="eaten">${round(total.kcal)} cal</span> of ${round(goal.kcal)}</p></div></div>
  ${says(mood, words)}</div>
  ${view.day === dayKey() ? streakCard() : ""}
  <button class="rings" data-swap aria-label="${view.showLeft ? "Show how much you ate" : "Show how much is left"}">${MACROS.map(([k, name]) => { const more = goal[k] - total[k];
    return `<span class="card ${k}">${ring(k, total[k], goal[k])}<b>${view.showLeft ? round(Math.abs(more)) : round(total[k])} g</b><small>${name}${view.showLeft ? (more < 0 ? " over" : " left") : ` of ${round(goal[k])}`}</small></span>`; }).join("")}</button>
  ${MEALS.map((meal) => {
    const mine = list.filter(([, e]) => e.meal === meal);
    return `<div class="card meal ${meal}"><div class="meal-top">${MEAL_PICS[meal]}<h2>${meal}${mine.length ? `<small>${round(addUp(mine).kcal)} cal</small>` : ""}</h2>
      ${mine.length || Object.keys(data.meals).length || logged.size ? `<button class="round" data-meal="${meal}" aria-label="More for ${meal.toLowerCase()}">${icon("dots")}</button>` : ""}<button class="plus-meal" data-add="${meal}" aria-label="Log ${meal.toLowerCase()}">${icon("plus")}</button></div>
      ${mine.length ? `<ul>${mine.map(([id, e]) => `<li><button data-entry="${esc(id)}">${foodPic(e.name)}<span>${esc(e.name)}${sheets.tag(e.food)}
        <small>${esc([amount(e), e.note, e.brand].filter(Boolean).join(", "))}</small></span><b>${round(e.each.kcal * e.qty)}</b></button></li>`).join("")}</ul>` : ""}</div>`;
  }).join("")}
  ${waterCard()}${view.day === dayKey() ? fitCard() : ""}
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

  page.innerHTML = `${isWeb() ? '<div class="top"><h1>Progress</h1>' : `${progressTabs("progress")}<div class="top days-pick"><h2>Your days</h2>`}<div class="seg" role="group" aria-label="How many days">${[7, 30].map((n) => `<button data-days="${n}" aria-pressed="${n === view.days}">${n} days</button>`).join("")}</div></div>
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
      ${lineChart("weight", weights.map((w) => ({ date: w.date, n: fromLb(w.lb, units) })), { show: (n) => `${n} ${units}`, goal: data.settings.plan && data.settings.plan.aim !== "keep" ? fromLb(data.settings.plan.target, units) : null, empty: "Save your weight on 2 days to see a chart." })}
      <ul class="weights">${weights.slice(-8).reverse().map((w) => `<li><span>${esc(dayName(w.date))}</span><b>${esc(showWeight(w.lb, units))}</b><button class="round" data-weight="${esc(w.date)}" aria-label="Delete ${esc(dayName(w.date))}">${icon("close")}</button></li>`).join("")}</ul></div></section></div>`;
  $("weight-form").onsubmit = (e) => {
    e.preventDefault();
    const lb = Math.round(toLb(Number($("weight").value.replace(",", ".")), units) * 10) / 10;
    if (!(lb >= 50 && lb <= 1000)) { toast(`Type your weight, like ${units === "kg" ? 68 : 150}`); return; }
    const day = dayKey(), plan = data.settings.plan;
    const won = plan && ((plan.aim === "bulk" && lb >= plan.target) || (plan.aim === "cut" && lb <= plan.target));
    save(() => store.put("weights", day, { date: day, lb })).then((ok) => { if (ok && won) toast("You hit your target weight!"); });
  };
  const read = (e) => { const b = e.target.closest("[data-bar]"); if (b) $("readout").textContent = b.getAttribute("aria-label"); };
  const chart = page.querySelector(".chart");
  chart.onpointerover = read; chart.onfocusin = read; chart.onclick = read;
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
  ...ACCOUNT_CLICKS,
  ...STREAK_CLICKS,
  ...LOOK_CLICKS,
  ...BUDDY_CLICKS,
  ...FRIEND_CLICKS,
  ...FITNESS_CLICKS,
  ...GYM_CLICKS,
  ...WATER_CLICKS,
  source(d) { finder.source = d.source; finder.group = ""; sheets.drawHits(); },
  group: (d) => sheets.openGroup(d.group),
  make: () => sheets.openMaker(),
  quickadd: (d) => sheets.openQuickAdd(d.quickadd || undefined),
  seeplace(d) { Object.assign(view, { town: true, place: d.seeplace, menuText: "" }); closeSheet(); if (pageName() === "dining") draw(); else location.hash = "dining"; },
  menus() { view.town = false; closeSheet(); location.hash = "dining"; },
  back: () => sheets.openFinder(finder.meal, true),
  close: () => closeSheet(),
  step: (d) => sheets.changeOpen(d),
  ate: (d) => sheets.changeOpen(d),
  short: (d) => sheets.changeOpen(d),
  choose: (d) => sheets.changeOpen(d),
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

const PAGES = { diary: drawDiary, dining: drawMenu, progress: drawProgress, friends: drawFriends, fitness: drawFitness, workout: drawWorkout };
const pageName = () => { const name = location.hash.slice(1).split("/")[0]; return PAGES[name] ? name : "diary"; };

function draw() {
  if (store.place === "loading") return;
  document.querySelectorAll("nav a").forEach((a) => {
    if (a.hash === "#" + (pageName() === "workout" && isWeb() ? "fitness" : ["friends", "fitness", "workout"].includes(pageName()) && !isWeb() ? "progress" : pageName())) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  document.body.dataset.page = pageName();
  useColor();
  drawFace();
  refreshAccount();
  PAGES[pageName()]();
  if (needsSetup()) { if (!sheet.open) openSetup(); } else sayHello();
  checkStreak();
  checkFriends();
  document.body.classList.toggle("asked", requests().length > 0);   // the little dot in the menu
}

onResize(draw);

// when the data changes (like ur phone added something), draw again. but not if ur
// in the middle of typing in a box, cuz that would erase it
function dataChanged() {
  if (pageName() === "workout" && document.activeElement?.dataset.cell) return;
  if (["menu-find", "friend-find", "username"].includes(document.activeElement?.id)) return;
  const keep = $("weight")?.value;
  draw();
  if (keep && $("weight") && !data.weights[dayKey()]) $("weight").value = keep;
}

function begin(saved = {}) {
  Object.assign(view, saved.view, { foodsReady: false });
  setTimeout(rememberStreak, 15000);
  store.start(dataChanged, () => { page.innerHTML = '<p class="wait">Can\'t reach your diary yet. Check your connection. It will open by itself once it connects.</p>'; });
  foods.loadFoods(sheets.drawHits).then(() => {
    view.foodsReady = true;
    if (["dining", "fitness"].includes(pageName())) draw();
    sheets.drawHits();
  }).catch((e) => { console.error(e); toast("The food list didn't load. Refresh the page to try again."); });
}

addEventListener("hashchange", () => { if (sheet.open) closeSheet(); draw(); scrollTo(0, 0); });
onGym(() => draw());
onFriends(() => { if (document.activeElement?.dataset.cell) return; if (["menu-find", "friend-find", "username"].includes(document.activeElement?.id) && pageName() !== "friends") return; draw(); });
useLook(undefined, false);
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
