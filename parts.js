// parts.js = pieces that the phone app and the website both use
import { data, dayKey, addDays } from "./store.js";
import { icon, dayName } from "./helpers.js";
import { AIMS, showWeight } from "./plan.js";
import { maizey, streak } from "./fun.js";

// remembers how full each bar was, so it moves from the old spot to the new one
const last = {};
function moveFrom(key, part) {
  const from = last[key] ?? 0;
  last[key] = part;
  return `--from:${from};--to:${part}`;
}
export const bar = (key, now, goal) => `<div class="track"><i style="${moveFrom("bar" + key, Math.min(now / goal, 1) || 0)}"></i></div>`;
export const ring = (key, now, goal) => `<svg class="ring" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="24"/><circle class="go" cx="30" cy="30" r="24" pathLength="1" style="${moveFrom("ring" + key, Math.min(now / goal, 1) || 0)}"/>${now >= goal ? '<path d="M21 30.5l6.5 6.5L40 24"/>' : ""}</svg>`;

export function streakPill() {
  const n = streak(data.log, dayKey(), addDays);
  return n > 1 ? `<span class="streak" title="Days in a row you logged food">🔥 ${n} days</span>` : "";
}
// the top changes color through the day
export function timeOfDay() {
  const h = new Date().getHours();
  return h >= 5 && h < 11 ? "morning" : h >= 11 && h < 17 ? "midday" : h >= 17 && h < 21 ? "evening" : "night";
}

// how far u are from ur target weight
export function planCard() {
  const { plan, me } = data.settings;
  if (!plan) return `<div class="card plan-line">${maizey()}<div><h3>Want a plan?</h3><small>Bulk, cut or maintain. I'll work out your calories.</small></div><button class="soft" data-setup="aim">Start</button></div>`;
  const now = Object.values(data.weights).sort((a, b) => b.date.localeCompare(a.date))[0], lb = now?.lb ?? me.lb, w = (x) => showWeight(x, me.units);
  const moved = Math.abs(lb - me.lb) >= 5 ? `<button class="soft" data-refresh>Your weight changed. Update my calories</button>` : "";
  if (plan.aim === "keep") return `<div class="card pad plan-road"><h2>${AIMS.keep.pic} Maintaining ${w(plan.start)}</h2><p>${now ? `${dayName(now.date)}: ${w(lb)}` : ""}</p>${moved}</div>`;
  const part = Math.min(Math.max((lb - plan.start) / (plan.target - plan.start), 0), 1), left = Math.abs(plan.target - lb);
  return `<div class="card pad plan-road"><h2>${AIMS[plan.aim].pic} ${AIMS[plan.aim].name} to ${w(plan.target)}</h2>
    <p>${part >= 1 ? "You made it!" : `<b>${w(left)}</b> to go`}</p>${bar("plan", part, 1)}<div class="ends"><span>${w(plan.start)}</span><span>${w(plan.target)}</span></div>
    ${part >= 1 ? '<button class="soft" data-setup="aim">Pick what\'s next</button>' : moved}</div>`;
}
