// web.js = the today page on the website. the phone app has its own one in app.js
import { data, dayKey, addDays } from "./store.js";
import { NUTRIENTS } from "./foods.js";
import { $, page, view, MEALS, icon, esc, round, small, nice, goals, entriesOn, addUp, dateText, dayName } from "./helpers.js";
import { tag } from "./sheets.js";
import { ring, bigRing } from "./parts.js";
import { streakPill, streakCard } from "./streak.js";
import { waterCard } from "./water.js";
import { fitCard } from "./fitness.js";
import { dayNote, foodPic, MEAL_PICS } from "./fun.js";
import { says, scene } from "./characters.js";

export function drawWebToday(goDay) {
  const list = entriesOn(view.day), total = addUp(list), goal = goals(), left = goal.kcal - total.kcal;
  const width = Math.max(goal.kcal, total.kcal);
  const byMeal = MEALS.map((meal) => [meal, addUp(list.filter(([, e]) => e.meal === meal)).kcal]);
  const macro = ([k, name]) => `<div class="${k}">${ring(k, total[k], goal[k])}<p><b>${round(total[k])} g</b>${name}<br>of ${round(goal[k])}</p></div>`;
  const [mood, words] = dayNote({ kcal: total.kcal, goal: goal.kcal, proteinLeft: Math.round(goal.protein - total.protein), isToday: view.day === dayKey() });
  const rows = (meal) => list.filter(([, e]) => e.meal === meal).map(([id, e]) => `<tr>
    <td><div class="has-pic">${foodPic(e.name)}<div><button data-entry="${esc(id)}">${esc(e.name)}</button>${tag(e.food)}<small>${esc([e.unit === "gram" ? "" : e.unit, e.note, e.brand].filter(Boolean).join(", "))}</small></div></div></td>
    <td><div class="mini"><button data-nudge="${esc(id)}" data-by="-1" aria-label="Less ${esc(e.name)}">${icon("minus")}</button><output>${e.unit === "gram" ? `${small(e.qty)} g` : nice(e.qty)}</output><button data-nudge="${esc(id)}" data-by="1" aria-label="More ${esc(e.name)}">${icon("plus")}</button></div></td>
    <td><b>${round(e.each.kcal * e.qty)}</b></td>${["protein", "carbs", "fat"].map((k) => `<td>${e.each[k] == null ? "?" : round(e.each[k] * e.qty)} g</td>`).join("")}
    <td><button class="round" data-drop="${esc(id)}" aria-label="Delete ${esc(e.name)}">${icon("close")}</button></td></tr>`).join("");

  // stuff u ate lately, so u can add it again with 1 click
  const seen = new Set(), again = [];
  for (const [id, e] of Object.entries(data.log).sort((a, b) => b[1].at - a[1].at)) {
    if (seen.has(e.food + (e.note || "")) || e.food === "q:quick") continue;
    seen.add(e.food + (e.note || "")); again.push([id, e]);
    if (again.length === 8) break;
  }
  const meals = Object.entries(data.meals);
  const quick = (what, name, sub) => `<li><button ${what}>${foodPic(name)}<span>${esc(name)}<small>${esc(sub)}</small></span>${icon("plus")}</button></li>`;

  page.innerHTML = `<div class="web-top"><div class="web-day"><button class="round" data-day="${addDays(view.day, -1)}" aria-label="Day before">${icon("back")}</button>
      <label class="date"><h1>${dayName(view.day)}</h1><input type="date" id="day-pick" value="${view.day}" aria-label="Pick a day"></label>
      <button class="round" data-day="${addDays(view.day, 1)}" aria-label="Day after">${icon("next")}</button>
      ${view.day === dayKey() ? `<span>${dateText(view.day, { weekday: "long", month: "long", day: "numeric" })}</span>` : `<button class="link" data-day="${dayKey()}">Back to today</button>`}</div>${streakPill()}</div>
    <section class="hero sum">${scene()}${bigRing(total.kcal, goal.kcal)}<div class="now"><p class="left"><b id="eaten">${round(Math.abs(left))}</b> calories ${left < 0 ? "over" : "left"}</p><p>${round(total.kcal)} of ${round(goal.kcal)} eaten</p>${says(mood, words)}</div>
      <div class="macro3">${[["protein", "Protein"], ["carbs", "Carbs"], ["fat", "Fat"]].map(macro).join("")}</div>
      <div class="day-bar" role="img" aria-label="${byMeal.map(([m, k]) => `${m} ${round(k)} calories`).join(", ")}">${byMeal.map(([meal, k]) => (k ? `<div class="${meal}" style="width:${(k / width) * 100}%" title="${meal}: ${round(k)} calories"><i></i><span>${meal} ${round(k)}</span></div>` : "")).join("")}</div></section>
    ${view.day === dayKey() ? streakCard() : ""}
    <div class="web-cols"><section class="card scroll"><table class="diary"><thead><tr><th>Food</th><th>Servings</th><th>Cal</th><th>Protein</th><th>Carbs</th><th>Fat</th><th></th></tr></thead>
      ${MEALS.map((meal, i) => `<tbody><tr class="group ${meal}"><th colspan="2">${MEAL_PICS[meal]}${meal}</th><th>${byMeal[i][1] ? round(byMeal[i][1]) : ""}</th><th colspan="4"><button class="soft" data-add="${meal}">Add food</button><button class="round" data-meal="${meal}" aria-label="More for ${meal.toLowerCase()}">${icon("dots")}</button></th></tr>${rows(meal)}</tbody>`).join("")}</table>
      <details class="more"><summary>All nutrients</summary><dl>${NUTRIENTS.slice(4).map(([k, name, unit]) => `<div><dt>${name}</dt><dd>${round(total[k])} ${unit}</dd></div>`).join("")}</dl><p class="note">Some foods don't list every nutrient, so these can come out low.</p></details></section>
    <aside>${waterCard()}${view.day === dayKey() ? fitCard() : ""}${meals.length ? `<h2>Saved meals</h2><ul class="card quick">${meals.map(([id, m]) => quick(`data-usemeal="${esc(id)}"`, m.name, `${round(m.items.reduce((t, e) => t + (e.each.kcal || 0) * e.qty, 0))} cal`)).join("")}</ul>` : ""}
      <h2>Eat again</h2>${again.length ? `<ul class="card quick">${again.map(([id, e]) => quick(`data-again="${esc(id)}"`, e.name, [`${round(e.each.kcal * e.qty)} cal`, e.unit === "gram" ? `${small(e.qty)} g` : `${nice(e.qty)} × ${e.unit.replace(/^1 /, "")}`, e.note].filter(Boolean).join(", "))).join("")}</ul>` : '<p class="note">Foods you log show up here.</p>'}
      <p class="keys"><kbd>/</kbd> to search, <kbd>←</kbd> <kbd>→</kbd> to change days</p></aside></div>`;
  $("day-pick").onchange = (e) => e.target.value && goDay(e.target.value);
  $("day-pick").onclick = (e) => { try { e.target.showPicker(); } catch { /* its fine, u can still type */ } };
}
