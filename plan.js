// plan.js = the math that turns ur height, weight and goal into calories and macros
//
// where the numbers come from:
//   - calories u burn: the Mifflin-St Jeor formula times how active u are
//   - bulking: gain 0.25% to 0.5% of ur body weight a week, and 1.6 to 2.2 g of protein per kg
//     (https://pubmed.ncbi.nlm.nih.gov/31247944/)
//   - cutting: 1 lb a week at most, which is about 500 calories a day under what u burn
//     (https://www.health.harvard.edu/staying-healthy/calorie-deficit-explained-is-it-a-safe-sustainable-approach-to-weight-loss)

export const LOWEST = 1500;      // it never says to eat less than this. thats something for a doctor, not an app
const HEALTHY_LOW = 18.5;        // under this BMI u count as underweight, so it wont help u cut past it
const KG = 0.45359;              // 1 lb in kg

export const AIMS = {
  bulk: { pic: "💪", name: "Bulk", about: "Gain weight and build muscle" },
  cut: { pic: "🔥", name: "Cut", about: "Lose weight and keep your muscle" },
  keep: { pic: "⚖️", name: "Maintain", about: "Stay about where you are" },
};
export const MOVES = [
  [1.2, "🛋️", "Mostly sitting", "Classes, desk, not many workouts"],
  [1.375, "🚶", "Lightly active", "Walking to class, 1 to 3 workouts a week"],
  [1.55, "🏋️", "Pretty active", "3 to 5 workouts a week"],
  [1.725, "🏃", "Super active", "6 or 7 workouts a week"],
];
export const PACES = {
  bulk: [["slow", "🐢", "Slow and lean"], ["fast", "🐇", "Faster"]],
  cut: [["slow", "🐢", "Easy pace"], ["fast", "🐇", "Faster"]],
};

const meters = (me) => (me.ft * 12 + me.in) * 0.0254;
const bmi = (me, lb = me.lb) => (lb * KG) / meters(me) ** 2;
export const lowestTarget = (me) => Math.ceil((HEALTHY_LOW * meters(me) ** 2) / KG);

// which goals make sense for this person
export function allowed(me, aim) {
  if (aim === "keep") return "";
  if (me.age < 18) return "You're under 18 and still growing, so I'll stick to maintaining. If you want to change your weight, a doctor can help you do it safely.";
  if (aim === "cut" && bmi(me) < HEALTHY_LOW + 0.5) return "You're already near the low end of the healthy range for your height, so I can't set up a cut.";
  return "";
}

const perWeek = (me, aim, pace) => (aim === "bulk" ? me.lb * (pace === "fast" ? 0.005 : 0.0025) : aim === "cut" ? -Math.min(pace === "fast" ? 1 : 0.5, me.lb * 0.01) : 0);

export function makePlan(me, { aim, pace = "slow", target }) {
  const kg = me.lb * KG, cm = meters(me) * 100;
  const rest = 10 * kg + 6.25 * cm - 5 * me.age + { m: 5, f: -161, x: -78 }[me.sex];
  const burn = Math.round((rest * me.move) / 10) * 10;
  // 1 lb is around 3500 calories, so 1 lb a week is 500 a day
  const want = burn + perWeek(me, aim, pace) * 500;
  const kcal = Math.max(LOWEST, Math.round(want / 10) * 10);
  const rate = aim === "keep" ? 0 : (kcal - burn) / 500;      // lb a week u really get, after the 1500 rule

  // protein goes by weight. for heavier people it goes by a middle-of-the-road weight for their height,
  // or it would tell them to eat way too much
  const forProtein = Math.min(kg, 25 * meters(me) ** 2);
  const protein = Math.round(Math.min(forProtein * { bulk: 1.8, cut: 2, keep: 1.4 }[aim], (kcal * 0.35) / 4));
  const fat = Math.round((kcal * 0.28) / 9);
  const carbs = Math.round((kcal - protein * 4 - fat * 9) / 4);   // carbs get whatevers left

  const goingRight = aim === "bulk" ? rate > 0.04 : aim === "cut" ? rate < -0.04 : false;
  const weeks = goingRight ? Math.abs((target - me.lb) / rate) : null;
  return { aim, pace, target: aim === "keep" ? me.lb : target, start: me.lb, burn, rate, weeks, stuck: aim === "cut" && kcal === LOWEST && want < LOWEST,
    goals: { kcal, protein, carbs, fat } };
}

export function targetProblem(me, aim, target) {
  if (!target) return "Type the weight you're going for.";
  if (aim === "bulk" && target <= me.lb) return "For a bulk, pick something heavier than you are now.";
  if (aim === "bulk" && target > me.lb * 1.3) return "That's a big jump. Pick something closer, and you can set a new one when you get there.";
  if (aim === "cut" && target >= me.lb) return "For a cut, pick something lighter than you are now.";
  if (aim === "cut" && target < lowestTarget(me)) return "low";
  return "";
}

// pounds or kilos, whichever u picked. it always gets saved as pounds
export const showWeight = (lb, units) => `${Math.round((units === "kg" ? lb * KG : lb) * 10) / 10} ${units === "kg" ? "kg" : "lb"}`;
export const toLb = (n, units) => (units === "kg" ? n / KG : n);
export const fromLb = (lb, units) => Math.round((units === "kg" ? lb * KG : lb) * 10) / 10;
