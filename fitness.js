// fitness.js = the fitness page: ur next workout, cardio, and tips
//
// it doesnt pick days of the week for u. it just knows whats next, so if u miss a day nothing breaks
import * as store from "./store.js";
import { data, dayKey, addDays } from "./store.js";
import { page, view, icon, esc, round, goals, toast, save, openSheet, closeSheet, sheetTop, toDate, mealNow, isWeb } from "./helpers.js";
import { makeWorkouts, CARDIO } from "./workouts.js";
import { tips, proteinFoods } from "./tips.js";
import { finder, openFood } from "./sheets.js";
import * as foods from "./foods.js";
import { progressTabs } from "./friends.js";
import { foodPic } from "./fun.js";
import { all, going, counts, startWorkout, recordsCard, historyCard } from "./gym.js";

const DUMBBELL = icon("lift");
const fit = () => data.settings.fit;
const aim = () => data.settings.plan?.aim || "keep";
const keepFit = (some) => save(() => store.saveSettings({ ...data.settings, fit: { ...fit(), ...some } }));

const weekStart = () => addDays(dayKey(), -((toDate(dayKey()).getDay() + (data.settings.monday ? 6 : 0)) % 7));
const thisWeek = () => all().map(([, w]) => w).filter((w) => w.date >= weekStart());
const lifts = () => new Set(thisWeek().filter((w) => w.kind === "lift").map((w) => w.at)).size;

function nextUp() {
  const list = makeWorkouts(fit(), aim()), mine = all().map(([, w]) => w).filter((w) => w.plan && list.some((x) => x.name === w.plan));
  const did = mine.find((w) => w.date === dayKey())?.plan, last = mine.find((w) => w.date < dayKey())?.plan;
  return { list, now: list[(list.findIndex((w) => w.name === last) + 1) % list.length], did };
}

const SAFE = "Warm up for 5 minutes first. Pick a weight where you could still do 2 or 3 more at the end. Stop if something hurts in a sharp way, and check with a doctor first if you're injured, pregnant or have a health condition.";
const moves = (w) => `<ul class="moves">${w.moves.map((m) => `<li><details><summary><span><b>${m.name}</b><small>${m.works}</small></span><em>${m.sets} × ${m.amount}</em>${icon("down")}</summary><p>${m.how}</p></details></li>`).join("")}</ul>`;

const pick = (key, name, list, now) => `<div class="fit-pick"><h3>${name}</h3><div class="seg wide" role="group" aria-label="${name}">${list.map(([v, text]) => `<button type="button" data-fit="${key}" data-value="${v}" aria-pressed="${String(v) === String(now)}">${text}</button>`).join("")}</div></div>`;
let picked = {};
function openPicker() {
  picked = { days: 3, place: "gym", level: "new", ...fit() };
  drawPicker();
}
function drawPicker() {
  openSheet(`${sheetTop("Your workouts")}<div class="fit-form">${pick("days", "How many days a week?", [[2, "2"], [3, "3"], [4, "4"]], picked.days)}
    ${pick("place", "Where?", [["gym", "Gym"], ["home", "Dorm or home"]], picked.place)}
    ${pick("level", "Have you lifted before?", [["new", "I'm new"], ["used", "Yeah, a while"]], picked.level)}
    <p class="note">${picked.days === 4 ? "4 days splits upper and lower body." : "Every workout covers your whole body."} You can change this any time.</p>
    <div class="foot"><button class="main" data-fitsave>${fit()?.days ? "Save" : "Make my workouts"}</button></div></div>`, "low");
}

function workoutCard() {
  if (going()) return `<div class="card pad fit-start"><span class="fit-pic">${DUMBBELL}</span><h2>${esc(going().name)} is still going</h2><p>Your sets are saved. Pick up where you left off.</p><button class="main" data-resume>Keep going</button></div>`;
  if (!fit()?.days) return `<div class="card pad fit-start"><span class="fit-pic">${DUMBBELL}</span><h2>Get workouts that fit your goal</h2><p>Answer 3 quick questions. It works in the gym or in your dorm with no equipment.</p><button class="main" data-fitopen>Start</button><button class="link" data-startempty>Or build your own workout</button></div>`;
  const { now, did, list } = nextUp(), count = lifts(), w = did ? list.find((x) => x.name === did) : now;
  return `<div class="card pad workout"><div class="workout-top"><span class="fit-pic">${did ? icon("check") : DUMBBELL}</span><div><h2>${did ? `${esc(did)}, done` : `Next: ${w.name}`}</h2><small>About ${w.minutes} minutes</small></div><button class="soft" data-fitopen>Change</button></div>
    <div class="week-dots" role="img" aria-label="${count} of ${fit().days} workouts this week">${Array.from({ length: Math.max(fit().days, count) }, (_, i) => `<i class="${i < count ? "on" : ""}"></i>`).join("")}<span>${count} of ${fit().days} this week</span></div>
    ${did ? `<p>${count >= fit().days ? "That's your week. Rest up!" : "Rest today and you'll be ready for the next one."}</p>` : `${moves(w)}<button class="main" data-begin="${w.name}">Start workout</button>`}
    <div class="between"><button class="link" data-startempty>Build your own</button>${did ? "" : `<button class="link" data-justdone="${w.name}">Just mark it done</button>`}</div>
    ${did ? "" : `<p class="note">${SAFE} When you hit the top number on every set, go a little heavier next time.</p>`}</div>`;
}
function cardioCard() {
  const now = thisWeek().reduce((t, w) => t + counts(w), 0), young = data.settings.me?.age < 18, need = young ? 420 : CARDIO;
  return `<div class="card pad cardio"><h2>Moving this week</h2><div class="big"><span><b>${now}</b> of ${need} minutes</span></div><div class="track"><i style="width:${Math.min(100, (now / need) * 100)}%"></i></div>
    <button class="soft wide-btn" data-activity>${icon("run")}Log an activity</button><p class="note">${young ? "Under 18, the advice is about an hour a day. Sports, walking and playing around all count." : `Brisk walks between classes count, and hard stuff like running counts double.${aim() === "bulk" ? " A bulk still needs some cardio for your heart, and it won't stop you from growing if you eat enough." : ""}`}</p></div>`;
}
const foodList = () => {
  if (!view.foodsReady) return "";
  const some = proteinFoods();
  return some.length ? `<ul class="tip-foods">${some.map(({ food, protein, text }) => `<li><button data-tipfood="${esc(food.id)}">${foodPic(food.name)}<span>${esc(food.name)}<small>${esc(text)}</small></span><b>${round(protein)} g</b></button></li>`).join("")}</ul>` : "";
};
const tipCard = (t) => `<div class="card pad tip"><h3>${icon(t.icon)}${esc(t.title)}</h3><p>${esc(t.text)}</p>${t.foods ? foodList() : ""}${t.tune ? `<button class="soft" data-tune="${t.tune}">Change my goal to ${round(t.tune)}</button>` : ""}</div>`;

export function drawFitness() {
  // drawing it again would close the exercise u opened, so remember which ones were open
  const open = [...page.querySelectorAll(".moves details")].map((d) => d.open);
  const others = fit()?.days ? makeWorkouts(fit(), aim()) : [];
  page.innerHTML = `${isWeb() ? '<div class="top"><h1>Fitness</h1></div>' : progressTabs("fitness")}<div class="cols fitness"><section>${workoutCard()}${cardioCard()}${historyCard()}</section>
    <section><h2>Tips from your diary</h2>${tips().map(tipCard).join("")}
      ${recordsCard()}
      ${others.length ? `<h2>All your workouts</h2>${others.map((w) => `<details class="card more"><summary>${w.name}<small>${w.minutes} min</small></summary>${moves(w)}<button class="soft" data-begin="${w.name}">Start this one</button></details>`).join("")}` : ""}
      <p class="note">These are general suggestions, not medical advice. They follow the <a href="https://acsm.org/resistance-training-guidelines-update-2026/" target="_blank" rel="noopener">American College of Sports Medicine</a> and the <a href="https://www.cdc.gov/physical-activity-basics/guidelines/adults.html" target="_blank" rel="noopener">CDC</a>.</p></section></div>`;
  page.querySelectorAll(".moves details").forEach((d, i) => { if (open[i]) d.open = true; });
}

// the little one on today
export function fitCard() {
  if (going()) return `<div class="fit-card card"><button data-resume><span class="fit-pic">${DUMBBELL}</span><span><b>${esc(going().name)} is still going</b><small>Tap to pick it back up</small></span>${icon("next")}</button></div>`;
  if (data.settings.noFit) return "";
  if (!fit()?.days) return `<div class="fit-card card"><button data-goto="fitness"><span class="fit-pic">${DUMBBELL}</span><span><b>Get workouts for your goal</b><small>Gym or dorm, 3 quick questions</small></span></button><button class="round" data-nofit aria-label="Hide this">${icon("close")}</button></div>`;
  const { now, did } = nextUp(), count = lifts();
  return `<div class="fit-card card"><button data-goto="fitness"><span class="fit-pic">${did ? icon("check") : DUMBBELL}</span><span><b>${did ? `${esc(did)}, done` : now.name}</b><small>${did ? "" : `About ${now.minutes} min, `}${count} of ${fit().days} ${did ? "workouts " : ""}this week</small></span>${icon("next")}</button></div>`;
}

export const FITNESS_CLICKS = {
  fitopen: () => openPicker(),
  fit(d) { picked[d.fit] = d.fit === "days" ? Number(d.value) : d.value; drawPicker(); },
  async fitsave() { const { days, place, level } = picked; if (await keepFit({ days, place, level })) closeSheet(); },
  nofit() { save(() => store.saveSettings({ ...data.settings, noFit: true })); toast("Hidden. It's still under Fitness."); },
  begin: (d) => startWorkout(makeWorkouts(fit(), aim()).find((w) => w.name === d.begin)),
  // for when u did it but dont want to type in every set
  justdone(d) {
    const w = makeWorkouts(fit(), aim()).find((x) => x.name === d.justdone), id = store.newId();
    save(() => store.put("workouts", id, { date: dayKey(), at: Date.now(), kind: "lift", name: w.name, plan: w.name, minutes: w.minutes, list: [] })).then((ok) => ok && toast("Nice work!", () => store.remove("workouts", id)));
  },
  tipfood(d) {
    finder.meal = mealNow(); view.day = dayKey();
    openFood(foods.findFood(d.tipfood, data.foods));
  },
  // more or less calories comes out of carbs, and protein and fat stay the same
  async tune(d) {
    const old = data.settings, g = goals(), kcal = Number(d.tune), carbs = Math.max(50, Math.round(g.carbs + (kcal - g.kcal) / 4));
    if (await save(() => store.saveSettings({ ...old, goals: { ...g, kcal, carbs }, fit: { ...old.fit, tuned: dayKey() } })))
      toast(`Your goal is now ${round(kcal)}`, () => store.saveSettings({ ...data.settings, goals: old.goals, fit: { ...data.settings.fit, tuned: old.fit?.tuned } }));
  },
};
