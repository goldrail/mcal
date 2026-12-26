// chart.js = a line chart for stuff like ur weight. tap or hover a dot to see that day
import { icon, esc, dateText } from "./helpers.js";

const kept = {};      // the words for each dot, so hovering can find them
// points look like [{date, n}] from old to new. goal is a dashed line if theres one
export function lineChart(id, points, { show, goal, empty = "" }) {
  if (points.length < 2) return `<p class="note">${empty}</p>`;
  const some = points.slice(-60), nums = some.map((p) => p.n).concat(goal ?? []), low = Math.min(...nums), high = Math.max(...nums), room = (high - low) * 0.12 || 1;
  const t = (d) => Date.parse(d), from = t(some[0].date), to = t(some.at(-1).date), W = 320, H = 130;
  // if its all on 1 day then just space them out evenly
  const x = (p, i) => 6 + (to > from ? (t(p.date) - from) / (to - from) : i / (some.length - 1)) * (W - 12), y = (n) => H - 6 - ((n - low + room) / (high - low + room * 2)) * (H - 12);
  const day = (d) => dateText(d, { month: "short", day: "numeric" });
  kept[id] = some.map((p) => `${day(p.date)}: ${show(p.n)}`);
  return `<div class="line-chart" data-chart="${id}"><p class="chart-now" aria-live="polite">${esc(kept[id].at(-1))}</p>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="From ${esc(kept[id][0])} to ${esc(kept[id].at(-1))}">${goal != null ? `<line class="goal" x1="0" x2="${W}" y1="${y(goal)}" y2="${y(goal)}"/>` : ""}
      <polyline points="${some.map((p, i) => `${x(p, i).toFixed(1)},${y(p.n).toFixed(1)}`).join(" ")}"/>${some.map((p, i) => `<circle cx="${x(p, i).toFixed(1)}" cy="${y(p.n).toFixed(1)}" r="4"/>`).join("")}</svg>
    <div class="ends"><span>${day(some[0].date)}</span>${goal != null ? `<span>Goal ${esc(show(goal))}</span>` : ""}<span>${day(some.at(-1).date)}</span></div></div>`;
}
// finds the closest dot, so u dont have to hit it exactly
function read(e) {
  const box = e.target.closest?.("[data-chart]"), svg = box?.querySelector("svg");
  if (!svg) return;
  const r = svg.getBoundingClientRect(), at = ((e.clientX - r.left) / r.width) * 320, dots = [...svg.querySelectorAll("circle")];
  let near = 0;
  dots.forEach((c, i) => { if (Math.abs(c.cx.baseVal.value - at) < Math.abs(dots[near].cx.baseVal.value - at)) near = i; });
  dots.forEach((c, i) => c.classList.toggle("on", i === near));
  box.querySelector(".chart-now").textContent = kept[box.dataset.chart][near];
}
document.addEventListener("pointermove", read);
document.addEventListener("pointerdown", read);
