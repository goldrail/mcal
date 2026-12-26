// gym.js = logging workouts and activities, ur history, and ur records
//
// a workout ur in the middle of is called the draft. it lives in localStorage, so closing the app doesnt lose it
import * as store from "./store.js";
import { data, dayKey } from "./store.js";
import { $, page, sheet, icon, esc, toast, save, openSheet, closeSheet, sheetTop, dayName, dateText } from "./helpers.js";
import { toLb, fromLb, showWeight } from "./plan.js";
import { howTo, LIBRARY, typeOf } from "./workouts.js";
import { lineChart } from "./chart.js";

const setCount = (list) => { const n = list.reduce((t, m) => t + m.sets.length, 0); return `${n} set${n === 1 ? "" : "s"}`; };
const units = () => data.settings.me?.units || "lb";
export const all = () => Object.entries(data.workouts).sort((a, b) => b[1].date.localeCompare(a[1].date) || b[1].at - a[1].at);
const sayTime = (m) => (m >= 60 ? `${Math.floor(m / 60)} hr${m % 60 ? ` ${m % 60} min` : ""}` : `${m} min`);

// ---------- the draft ----------
const BOX = "mcal-workout", REST = 90;
let draft = null;
try { draft = JSON.parse(localStorage.getItem(BOX)); } catch { /* no draft then */ }
export const going = () => draft;
function keep() { try { if (draft) localStorage.setItem(BOX, JSON.stringify(draft)); else localStorage.removeItem(BOX); } catch { /* its still in memory */ } }

// what u did last time with this exercise
const lastTime = (name) => { for (const [, w] of all()) { const m = w.list?.find((x) => x.name === name); if (m) return m.sets; } return null; };
function fresh(name, count = 3, amount = "") {
  const before = lastTime(name), many = before ? Math.max(count, before.length) : count;
  return { name, amount, sets: Array.from({ length: many }, (_, i) => { const b = before?.[Math.min(i, before.length - 1)]; return { w: b?.[0] ? String(fromLb(b[0], units())) : "", r: "", hint: b?.[1] || "", ok: false }; }) };
}
export function startWorkout(plan) {
  if (!draft) { draft = { name: plan?.name || "My workout", plan: plan?.name || "", start: Date.now(), unit: units(), list: (plan?.moves || []).map((m) => fresh(m.name, m.sets, m.amount)) }; keep(); }
  if (location.hash === "#workout") redraw(); else location.hash = "workout";
}

const clock = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), two = (n) => String(n).padStart(2, "0"); return h ? `${h}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}` : `${Math.floor(s / 60)}:${two(s % 60)}`; };
const showSet = (type, [lb, r]) => (type === "time" ? `${r} sec` : `${lb ? `${showWeight(lb, units())} × ` : ""}${r}${lb ? "" : " reps"}`);

function moveCard(m, i) {
  const type = typeOf(m.name), before = lastTime(m.name), how = howTo(m.name);
  return `<section class="card pad move"><div class="move-top"><h2>${esc(m.name)}</h2><button class="round" data-dropmove="${i}" aria-label="Take out ${esc(m.name)}">${icon("close")}</button></div>
    <p class="note">${before ? `Last time: ${esc(before.map((s) => showSet(type, s)).join(", "))}` : m.amount ? `Aim for ${m.amount}` : "First time doing this one"}</p>
    ${how ? `<details class="how"><summary>How to do it</summary><p>${how}</p></details>` : ""}
    <div class="sets ${type}"><div class="sets-top"><span>Set</span>${type === "time" ? "" : `<span>${type === "body" ? `Added ${draft.unit}` : draft.unit}</span>`}<span>${type === "time" ? "Seconds" : "Reps"}</span><span></span></div>
      ${m.sets.map((s, j) => `<div class="set ${s.ok ? "ok" : ""}"><b>${j + 1}</b>${type === "time" ? "" : `<input inputmode="decimal" data-cell="w" data-i="${i}" data-j="${j}" value="${esc(s.w)}" placeholder="${type === "body" ? "0" : "–"}" autocomplete="off" maxlength="6" aria-label="${esc(m.name)}, set ${j + 1}, weight">`}
        <input inputmode="numeric" data-cell="r" data-i="${i}" data-j="${j}" value="${esc(s.r)}" placeholder="${esc(s.hint || "–")}" autocomplete="off" maxlength="4" aria-label="${esc(m.name)}, set ${j + 1}, ${type === "time" ? "seconds" : "reps"}">
        <button class="tick" data-tick="${i}" data-j="${j}" aria-pressed="${s.ok}" aria-label="Set ${j + 1} done">${icon("check")}</button></div>`).join("")}</div>
    <div class="between"><button class="link" data-addset="${i}">${icon("plus")}Add set</button>${m.sets.length > 1 ? `<button class="link" data-dropset="${i}">Remove last set</button>` : ""}</div></section>`;
}

let redraw = () => {}, ticking = 0;
export const onGym = (tell) => { redraw = tell; };
export function drawWorkout() {
  if (!draft) { location.replace("#fitness"); return; }
  page.innerHTML = `<div class="gym"><div class="gym-top"><button class="round" data-goto="fitness" aria-label="Back, and keep this workout going">${icon("back")}</button><div><h1>${esc(draft.name)}</h1><small id="gym-time">${clock(Date.now() - draft.start)}</small></div><button class="main" data-finish>Finish</button></div>
    ${draft.list.map(moveCard).join("") || '<div class="card pad"><p>Add your first exercise to get going.</p></div>'}
    <button class="soft wide-btn" data-addmove>${icon("plus")}Add an exercise</button><button class="link danger" data-quitworkout>Throw this workout away</button>
    <div id="rest" class="rest" hidden><div><small>Rest</small><b id="rest-time"></b></div><button class="soft" data-rest="30">+30 sec</button><button class="soft" data-rest="0">Skip</button></div></div>`;
  clearInterval(ticking);
  ticking = setInterval(tick, 500); tick();
}
function tick() {
  if (!draft || !$("gym-time")) { clearInterval(ticking); return; }
  $("gym-time").textContent = clock(Date.now() - draft.start);
  const left = (draft.rest || 0) - Date.now();
  $("rest").hidden = left <= 0;
  if (left > 0) $("rest-time").textContent = clock(left + 999);
  else if (draft.rest) { draft.rest = 0; keep(); if (left > -3000) { navigator.vibrate?.(200); toast("Rest's over. Next set!"); } }
}
// typing goes straight into the draft
document.addEventListener("input", (e) => {
  const { cell, i, j } = e.target.dataset || {};
  if (cell && draft) { draft.list[i].sets[j][cell] = e.target.value; keep(); }
});
const number = (text) => { const t = String(text).trim().replace(",", "."); return t === "" ? null : Number(t); };

function finish() {
  const list = draft.list.map((m) => ({ name: m.name, sets: m.sets.filter((s) => s.ok).map((s) => [Math.round(toLb(number(s.w) || 0, draft.unit) * 10) / 10, number(s.r)]) })).filter((m) => m.sets.length);
  if (!list.length) { toast("Check off at least 1 set first"); return; }
  const records = list.filter((m) => { const old = best(m.name); return old && better(top(m.sets), old); });
  const minutes = Math.min(300, Math.max(1, Math.round((Date.now() - draft.start) / 60000)));
  const w = { date: dayKey(new Date(draft.start)), at: draft.start, kind: "lift", name: draft.name, plan: draft.plan, minutes, list };
  save(() => store.put("workouts", store.newId(), w)).then((ok) => {
    if (!ok) return;
    draft = null; keep(); location.hash = "fitness";
    // changing the page closes any pop up, so wait for that first
    setTimeout(() => openSheet(`${sheetTop("")}<div class="pop-up"><div class="prize">${icon(records.length ? "flag" : "check")}</div><h1>${records.length ? "New record!" : "Workout done!"}</h1><p>${sayTime(minutes)}, ${setCount(list)}</p>
      ${records.length ? `<ul class="card records">${records.map((m) => `<li><b>${esc(m.name)}</b><span>${showSet(typeOf(m.name), top(m.sets))}</span></li>`).join("")}</ul>` : ""}<button class="main" data-close>Done</button></div>`, "low"), 60);
  });
}

// ---------- records ----------
// heavier beats lighter, and with the same weight more reps wins
const better = (a, b) => a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]);
const top = (sets) => sets.reduce((x, s) => (better(s, x) ? s : x));
const best = (name) => { const every = all().flatMap(([, w]) => (w.list || []).filter((m) => m.name === name).flatMap((m) => m.sets)); return every.length ? top(every) : null; };

export function recordsCard() {
  const names = [...new Set(all().flatMap(([, w]) => (w.list || []).map((m) => m.name)))].slice(0, 8);
  return names.length ? `<h2>Your best sets</h2><ul class="card records">${names.map((n) => `<li><button data-record="${esc(n)}"><b>${esc(n)}</b><span>${showSet(typeOf(n), best(n))}</span>${icon("next")}</button></li>`).join("")}</ul>` : "";
}
function openRecord(name) {
  const type = typeOf(name), done = all().filter(([, w]) => w.list?.some((m) => m.name === name)).reverse();
  const tops = done.map(([, w]) => ({ date: w.date, set: top(w.list.find((m) => m.name === name).sets) })), heavy = type !== "time" && tops.some((t) => t.set[0]);
  const show = (n) => (type === "time" ? `${n} sec` : heavy ? `${n} ${units()}` : `${n} reps`);
  openSheet(`${sheetTop(esc(name))}<div class="card pad">${lineChart("record", tops.map((t) => ({ date: t.date, n: heavy ? fromLb(t.set[0], units()) : t.set[1] })), { show, empty: "Do this one again to see a chart." })}</div>
    <ul class="card records">${tops.slice(-12).reverse().map((t) => `<li><b>${esc(dayName(t.date))}</b><span>${showSet(type, t.set)}</span></li>`).join("")}</ul>`, "low");
}

// ---------- activities ----------
// [name, counts double cuz its hard, has a distance]
const ACTIVITIES = [["Walk", 0, 1], ["Run", 1, 1], ["Bike", 0, 1], ["Swim", 1, 0], ["Basketball", 1, 0], ["Soccer", 1, 0], ["Volleyball", 0, 0], ["Tennis or pickleball", 0, 0], ["Climbing", 0, 0], ["Yoga", 0, 0], ["Dance", 0, 0], ["Elliptical", 0, 0], ["Rowing", 0, 1], ["Stairs", 1, 0], ["Hike", 0, 1], ["Skating or hockey", 1, 0], ["Something else", 0, 0]];
// how many minutes it counts for, out of the 150. lifting isnt cardio so it doesnt count
export const counts = (w) => (w.kind === "lift" ? 0 : w.minutes * (w.hard ? 2 : 1));

function openActivity() {
  const last = all().find(([, w]) => w.kind !== "lift")?.[1].name;
  openSheet(`${sheetTop("Log an activity")}<form id="act-form"><div class="card lines"><div class="line"><label for="act-name">What did you do?</label><span class="pick"><select id="act-name">${ACTIVITIES.map(([n]) => `<option ${n === last ? "selected" : ""}>${n}</option>`).join("")}</select>${icon("down")}</span></div>
      <label class="line"><span>How long?</span><span class="fill"><input id="act-min" inputmode="numeric" autocomplete="off" placeholder="30"><i>min</i></span></label>
      <label class="line" id="act-far"><span>Distance<small>If you know it</small></span><span class="fill"><input id="act-miles" inputmode="decimal" autocomplete="off" placeholder="0"><i>${units() === "kg" ? "km" : "mi"}</i></span></label>
      <label class="line"><span>When?</span><input type="date" id="act-date" value="${dayKey()}" max="${dayKey()}"></label>
      <label class="line"><span>It was hard<small>Too out of breath to talk much, so it counts double</small></span><input type="checkbox" id="act-hard"></label></div>
      <div class="foot"><p id="act-no" role="alert"></p><button class="main">Save</button></div></form>`, "low");
  const pick = () => { const a = ACTIVITIES.find(([n]) => n === $("act-name").value); $("act-hard").checked = !!a[1]; $("act-far").hidden = !a[2]; };
  $("act-name").onchange = pick; pick();
  $("act-form").onsubmit = async (e) => {
    e.preventDefault();
    const minutes = Math.round(number($("act-min").value) || 0), far = $("act-far").hidden ? 0 : number($("act-miles").value) || 0, date = $("act-date").value;
    if (!(minutes >= 1 && minutes <= 600)) { $("act-no").textContent = "Type how many minutes, from 1 to 600."; return; }
    if (!(far >= 0 && far <= 300)) { $("act-no").textContent = "Check the distance."; return; }
    if (!date || date > dayKey()) { $("act-no").textContent = "Pick today or a day before it."; return; }
    const w = { date, at: Date.now(), kind: "move", name: $("act-name").value, minutes, hard: $("act-hard").checked, miles: Math.round((units() === "kg" ? far / 1.609344 : far) * 100) / 100 };
    if (await save(() => store.put("workouts", store.newId(), w))) { closeSheet(); toast(`${w.name} logged`); }
  };
}
function distance(w) {
  if (!w.miles) return "";
  const km = units() === "kg", far = km ? w.miles * 1.609344 : w.miles, pace = w.minutes / far;
  return `${Math.round(far * 100) / 100} ${km ? "km" : "mi"}${["Run", "Walk"].includes(w.name) ? `, ${clock(pace * 60000)} per ${km ? "km" : "mile"}` : ""}`;
}

// ---------- history ----------
let showAll = false;
const about = (w) => [dayName(w.date), sayTime(w.minutes), w.kind === "lift" ? (w.list?.length ? setCount(w.list) : "") : distance(w)].filter(Boolean).join(", ");
export function historyCard() {
  const list = all();
  if (!list.length) return "";
  return `<h2>History</h2><ul class="card records history">${list.slice(0, showAll ? 200 : 6).map(([id, w]) => `<li><button data-past="${esc(id)}"><span class="fit-pic">${icon(w.kind === "lift" ? "lift" : "run")}</span><span><b>${esc(w.name)}</b><small>${esc(about(w))}</small></span>${icon("next")}</button></li>`).join("")}</ul>${list.length > 6 && !showAll ? '<button class="link" data-allpast>Show more</button>' : ""}`;
}
function openPast(id) {
  const w = data.workouts[id];
  openSheet(`${sheetTop(esc(w.name))}<p class="ask">${esc([dateText(w.date, { weekday: "long", month: "long", day: "numeric" }), sayTime(w.minutes), distance(w)].filter(Boolean).join(", "))}</p>
    ${w.list?.length ? `<ul class="card records">${w.list.map((m) => `<li><b>${esc(m.name)}</b><span>${esc(m.sets.map((s) => showSet(typeOf(m.name), s)).join(", "))}</span></li>`).join("")}</ul>` : ""}
    <div class="stack">${w.list?.length ? `<button class="main" data-repeat="${esc(id)}">Do this one again</button>` : ""}<button class="link danger" data-droppast="${esc(id)}">Delete</button></div>`, "low");
}

// ---------- picking an exercise ----------
function openMoves() {
  openSheet(`${sheetTop("Add an exercise")}<div class="search">${icon("search")}<input id="move-find" placeholder="Search or type your own" autocomplete="off" maxlength="40" aria-label="Search exercises"></div><div id="move-hits"></div>`);
  const show = () => {
    const text = $("move-find").value.replace(/\s+/g, " ").trim(), mine = all().flatMap(([, w]) => (w.list || []).map((m) => m.name));
    const names = [...new Set([...mine, ...LIBRARY.map((x) => x[0])])], hits = names.filter((n) => text.toLowerCase().split(" ").every((t) => `${n} ${LIBRARY.find((x) => x[0] === n)?.[1] || ""}`.toLowerCase().includes(t)));
    const exact = names.some((n) => n.toLowerCase() === text.toLowerCase());
    $("move-hits").innerHTML = `<ul class="card records">${text && !exact ? `<li><button data-picked="${esc(text)}"><b>Add "${esc(text)}"</b>${icon("plus")}</button></li>` : ""}${hits.slice(0, 60).map((n) => `<li><button data-picked="${esc(n)}"><b>${esc(n)}</b><span>${LIBRARY.find((x) => x[0] === n)?.[1] || "Yours"}</span>${icon("plus")}</button></li>`).join("")}</ul>`;
  };
  $("move-find").oninput = show; show();
}

const change = (work) => { work(); keep(); redraw(); };
export const GYM_CLICKS = {
  startempty: () => startWorkout(),
  resume: () => startWorkout(),
  activity: () => openActivity(),
  tick(d) {
    const m = draft.list[d.tick], s = m.sets[d.j], type = typeOf(m.name);
    if (!s.ok) {
      if (s.r === "" && s.hint) s.r = String(s.hint);
      const r = number(s.r), w = number(s.w) ?? 0;
      if (!(Number.isInteger(r) && r >= 1 && r <= 3600)) { toast(type === "time" ? "Type how many seconds" : "Type how many reps you did"); page.querySelector(`[data-cell="r"][data-i="${d.tick}"][data-j="${d.j}"]`).focus(); return; }
      if (!(w >= 0 && w <= 2000)) { toast("Check the weight"); return; }
      // fill the next set in with the same weight, cuz thats usually what u do
      const next = m.sets[Number(d.j) + 1];
      if (next && !next.ok && next.w === "") next.w = s.w;
      if (next && !next.hint) next.hint = r;
    }
    change(() => { s.ok = !s.ok; draft.rest = s.ok ? Date.now() + REST * 1000 : 0; });
    page.querySelector(`[data-tick="${d.tick}"][data-j="${d.j}"]`)?.focus({ preventScroll: true });
  },
  rest(d) { change(() => { draft.rest = Number(d.rest) ? draft.rest + d.rest * 1000 : 0; }); },
  addset: (d) => change(() => { const s = draft.list[d.addset].sets, last = s.at(-1); s.push({ w: last?.w || "", r: "", hint: last?.r || last?.hint || "", ok: false }); }),
  dropset: (d) => change(() => draft.list[d.dropset].sets.pop()),
  dropmove(d) {
    const [gone] = draft.list.splice(d.dropmove, 1), at = Number(d.dropmove);
    change(() => {}); toast(`Took out ${gone.name}`, () => { if (draft) change(() => draft.list.splice(at, 0, gone)); });
  },
  addmove: () => openMoves(),
  picked(d) { closeSheet(); change(() => draft.list.push(fresh(d.picked))); page.querySelector(".move:last-of-type")?.scrollIntoView({ block: "center" }); },
  finish: () => finish(),
  quitworkout() { const old = draft; draft = null; keep(); location.hash = "fitness"; setTimeout(() => toast("Workout thrown away", () => { draft = old; keep(); location.hash = "workout"; }), 60); },
  record: (d) => openRecord(d.record),
  past: (d) => openPast(d.past),
  allpast() { showAll = true; redraw(); },
  repeat(d) {
    const w = data.workouts[d.repeat];
    if (sheet.open) closeSheet();
    if (draft) toast("You already have a workout going");
    startWorkout({ name: w.name, moves: w.list.map((m) => ({ name: m.name, sets: m.sets.length, amount: "" })) });
  },
  droppast(d) {
    const old = data.workouts[d.droppast];
    closeSheet();
    save(() => store.remove("workouts", d.droppast)).then((ok) => ok && toast("Deleted", () => store.put("workouts", d.droppast, old)));
  },
};
