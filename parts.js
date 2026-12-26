// parts.js = pieces that the phone app and the website both use
import { data } from "./store.js";
import { icon, dayName } from "./helpers.js";
import { AIMS, showWeight } from "./plan.js";

// remembers how full each bar was, so it moves from the old spot to the new one
const last = {};
function moveFrom(key, part) {
  const from = last[key] ?? 0;
  last[key] = part;
  return `--from:${from};--to:${part}`;
}
export const bar = (key, now, goal) => `<div class="track"><i style="${moveFrom("bar" + key, Math.min(now / goal, 1) || 0)}"></i></div>`;
export const ring = (key, now, goal) => `<svg class="ring" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="24"/><circle class="go" cx="30" cy="30" r="24" pathLength="1" style="${moveFrom("ring" + key, Math.min(now / goal, 1) || 0)}"/>${now >= goal ? '<path d="M21 30.5l6.5 6.5L40 24"/>' : ""}</svg>`;

// the big one at the top. it fills up as u eat
export const bigRing = (now, goal) => `<svg class="big-ring" viewBox="0 0 120 120" role="img" aria-label="${Math.round((now / goal) * 100) || 0}% of today's calories"><circle cx="60" cy="60" r="50"/><circle class="go" cx="60" cy="60" r="50" pathLength="1" style="${moveFrom("big", Math.min(now / goal, 1) || 0)}"/><text x="60" y="61">${Math.round((now / goal) * 100) || 0}%</text></svg>`;

// how far u are from ur target weight
export function planCard() {
  const { plan, me } = data.settings;
  if (!plan) return `<div class="card plan-line"><div><h3>Want a plan?</h3><small>Bulk, cut or maintain. Get calories and macros that fit you.</small></div><button class="soft" data-setup="aim">Start</button></div>`;
  const now = Object.values(data.weights).sort((a, b) => b.date.localeCompare(a.date))[0], lb = now?.lb ?? me.lb, w = (x) => showWeight(x, me.units);
  const moved = Math.abs(lb - me.lb) >= 5 ? `<button class="soft" data-refresh>Your weight changed. Update my calories</button>` : "";
  if (plan.aim === "keep") return `<div class="card pad plan-road"><h2>Maintaining ${w(plan.start)}</h2><p>${now ? `${dayName(now.date)}: ${w(lb)}` : ""}</p>${moved}</div>`;
  const part = Math.min(Math.max((lb - plan.start) / (plan.target - plan.start), 0), 1), left = Math.abs(plan.target - lb);
  return `<div class="card pad plan-road"><h2>${AIMS[plan.aim].name} to ${w(plan.target)}</h2>
    <p>${part >= 1 ? "You made it!" : `<b>${w(left)}</b> to go`}</p>${bar("plan", part, 1)}<div class="ends"><span>${w(plan.start)}</span><span>${w(plan.target)}</span></div>
    ${part >= 1 ? '<button class="soft" data-setup="aim">Pick what\'s next</button>' : moved}</div>`;
}
