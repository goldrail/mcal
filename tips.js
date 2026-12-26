// tips.js = looks at what u logged and works out what might help
//
// rules it always follows: nothing under 1,500 calories, no eating less if ur under 18 or already barely eating,
// and it never tells u to work out to make up for food
import { data, dayKey, addDays } from "./store.js";
import { goals, entriesOn, addUp, round } from "./helpers.js";
import { LOWEST, makePlan } from "./plan.js";
import * as foods from "./foods.js";

// the last 2 weeks, but only days that look finished. half a day would make it look like u barely ate
function fullDays() {
  const days = Array.from({ length: 14 }, (_, i) => addDays(dayKey(), -i - 1)).map(entriesOn);
  return days.filter((list) => new Set(list.map(([, e]) => e.meal)).size >= 3 || addUp(list).kcal >= goals().kcal * 0.8).map(addUp);
}

// how many lb a week ur weight is really moving. it draws the best line through all the dots, cuz 1 weigh in can be off by a lot
export function weightTrend() {
  const { plan, fit } = data.settings, from = [plan?.made, fit?.tuned, addDays(dayKey(), -42)].filter(Boolean).sort().pop();
  const dots = Object.values(data.weights).filter((w) => w.date >= from).map((w) => [Date.parse(w.date) / 864e5, w.lb]).sort((a, b) => a[0] - b[0]);
  if (dots.length < 3 || dots.at(-1)[0] - dots[0][0] < 14) return null;
  const mean = (i) => dots.reduce((t, d) => t + d[i], 0) / dots.length, x = mean(0), y = mean(1);
  return (dots.reduce((t, d) => t + (d[0] - x) * (d[1] - y), 0) / dots.reduce((t, d) => t + (d[0] - x) ** 2, 0)) * 7;
}

// stuff with lots of protein. whats at the dining hall today goes first
const EASY = ["g:b-greek-yogurt", "g:b-chicken-breast", "g:b-tuna--canned", "g:b-protein-shake", "g:b-egg--hard-boiled", "g:b-string-cheese"];
export function proteinFoods(max = 3) {
  const menu = data.settings.menu || {}, diet = menu.diet || [], avoid = menu.avoid || [], halls = menu.halls || (data.settings.hall ? [data.settings.hall] : []), today = dayKey();
  const seen = new Set(), here = [];
  for (const [date, hall, meal, stations] of foods.menus) {
    if (date !== today || !foods.REAL_MEALS.includes(meal) || (halls.length && !halls.includes(hall))) continue;
    for (const [, dishes] of stations) for (const i of dishes) {
      const f = foods.toFood(foods.umich[i]);
      if (seen.has(f.id) || f.incomplete || !(f.n.protein >= 15) || f.n.protein * 4 < f.n.kcal * 0.25) continue;
      if (!diet.every((d) => f.tags.includes(d) || (d === "Vegetarian" && f.tags.includes("Vegan"))) || avoid.some((a) => f.allergens.includes(a))) continue;
      seen.add(f.id); here.push({ food: f, protein: f.n.protein, text: `${hall}, ${meal.toLowerCase()}` });
    }
  }
  here.sort((a, b) => b.protein - a.protein);
  // the everyday foods dont have diet or allergy labels, so leave them out if u use those filters
  const easy = diet.length || avoid.length ? [] : EASY.map((id) => foods.findFood(id, data.foods)).filter(Boolean).map((f) => ({ food: f, protein: foods.forUnit(f, f.units[0]).protein, text: f.units[0].label }));
  return [...here.slice(0, max - (easy.length ? 1 : 0)), ...easy].slice(0, max);
}

export function tips() {
  const { plan, me } = data.settings, goal = goals(), days = fullDays(), out = [], young = me?.age < 18;
  const avg = (k) => days.reduce((t, d) => t + d[k], 0) / days.length, kcal = avg("kcal"), aim = plan?.aim || "keep";
  if (days.length < 3) return [{ icon: "make", title: "Log a few full days", text: `Tips come from what you eat, so they need 3 days with most of your meals logged. You have ${days.length} so far.` }];

  // eating way too little comes before everything else
  const low = days.length >= 4 && (kcal < 1200 || kcal < goal.kcal * 0.6);
  if (low) out.push({ icon: "info", title: "Your logs look low", text: `You're averaging ${round(kcal)} calories a day. If you forgot to log some food, no problem. If that's really all you're eating, it's not enough, so try adding a meal or snack and go easy on workouts. If eating feels stressful, University Health and Counseling can help.` });

  const trend = weightTrend();
  if (trend != null && plan && me && !low) {
    const want = makePlan({ ...me, lb: plan.start }, plan).rate, unit = me.units === "kg" ? "kg" : "lb", show = (n) => `${Math.round(Math.abs(n) * (unit === "kg" ? 0.45359 : 1) * 10) / 10} ${unit}`;
    const way = Math.abs(trend) < 0.1 ? "holding steady" : `${trend > 0 ? "going up" : "going down"} about ${show(trend)} a week`;
    // 150 calories is a small change on purpose. then it waits 2 more weeks to see what happens
    let by = 0;
    if (aim === "bulk") by = trend < want * 0.5 ? 150 : trend > want * 2 && trend > 0.5 ? -150 : 0;
    if (aim === "cut") by = trend < Math.min(want * 1.75, -1.25) ? 150 : trend > want * 0.5 ? -150 : 0;
    if (aim === "keep") by = trend < -0.4 ? 150 : trend > 0.4 ? -150 : 0;
    if (by < 0 && young) by = 0;
    const next = Math.max(LOWEST, goal.kcal + by);
    // if u arent close to the goal u have now, changing the goal wont do anything
    const close = Math.abs(kcal - goal.kcal) < goal.kcal * 0.12;
    if (by < 0 && next >= goal.kcal) out.push({ icon: "target", title: "Your weight is " + way, text: "Your calories are already as low as mcal goes. Walking a bit more or giving it more time is a better next step." });
    else if (by && close) out.push({ icon: "target", title: "Your weight is " + way, text: `${aim === "keep" ? "You're going for steady" : `Your plan is about ${show(want)} a week`}, so try ${by > 0 ? "a little more" : "a little less"} food and check again in 2 weeks.`, tune: next });
    else if (!by && young && Math.abs(trend) > 0.4) out.push({ icon: "check", title: "Your weight is " + way, text: trend > 0 ? "You're still growing, so that's normal." : "You're still growing, so talk to a doctor if you didn't mean to lose weight." });
    else if (!by) out.push({ icon: "check", title: "Your weight is on track", text: `It's ${way}, which fits your plan. Keep doing what you're doing.` });
  }

  const short = goal.protein - avg("protein");
  if (short > goal.protein * 0.12) out.push({ icon: "Dinner", title: `You're about ${round(short)} g short on protein`, text: `You average ${round(avg("protein"))} g a day and your goal is ${round(goal.protein)} g. ${aim === "cut" ? "Protein helps you keep muscle while you cut." : "It's what your muscles are built from."} One of these would help:`, foods: true });
  else out.push({ icon: "check", title: "You're getting enough protein", text: `You average ${round(avg("protein"))} g a day. Nice.` });

  if (!low && aim === "bulk" && kcal < goal.kcal * 0.9) out.push({ icon: "plus", title: "Eat a bit more to bulk", text: `You average ${round(kcal)} calories and your goal is ${round(goal.kcal)}. Easy adds are milk with meals, peanut butter, trail mix, or an extra scoop of rice.` });
  if (!young && aim === "cut" && kcal > goal.kcal * 1.1) out.push({ icon: "swap", title: "One small swap could help", text: `You average ${round(kcal)} calories and your goal is ${round(goal.kcal)}. Water or diet soda in place of a sugary drink is usually the easiest place to start.` });
  return out.slice(0, 3);
}
