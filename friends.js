// friends.js = usernames (only 1 person can have each one), adding friends, and what they can see
//
// friends NEVER see ur weight, what u ate or how many calories. just the 2 things u can turn on (SHARE)
import * as store from "./store.js";
import { data, dayKey, addDays } from "./store.js";
import * as cloud from "./cloud.js";
import { $, page, sheet, icon, esc, goals, toast, save, openSheet, closeSheet, sheetTop, entriesOn, addUp, dayName, dateText, isWeb } from "./helpers.js";
import { draw as drawCharacter, looks, WHO, WEAR } from "./characters.js";
import { streak } from "./streak.js";
import { googleButton, PRIVACY } from "./login.js";

const SITE = "https://goldrail.github.io/mcal/";
const SHARE = [["streak", "My streak", "Days in a row and which days you logged"], ["goals", "How close I am to my goals", "A percent for calories and protein today, never the real numbers"]];
const TAKEN = ["admin", "mcal", "umich", "michigan", "support", "help", "official", "moderator"];

let me = null;          // {username, who, wear}
let people = [];        // everybody ur linked to: {uid, status, mine, username, who, wear, shared}
let state = "new";      // new, loading, ready, off (firebase doesnt have the new rules yet) or broken
let loadedAt = 0, redraw = () => {};
export const onFriends = (tell) => { redraw = tell; };
const off = (e) => e?.code === "permission-denied";

export const requests = () => people.filter((p) => p.status === "asked" && !p.mine);
export const myName = () => me?.username || "";

// what a friend shares was written by their browser, so only numbers, dates and characters we know get through.
// if not, somebody could sneak code into ur page
const num = (n, most) => Math.max(0, Math.min(most, Math.round(Number(n)) || 0));
const day = (d) => (/^\d{4}-\d\d-\d\d$/.test(d) ? d : "");
const clean = (some) => some && {
  streak: some.streak && { count: num(some.streak.count, 9999), total: num(some.streak.total, 9999), skips: num(some.streak.skips, 2), last: day(some.streak.last), days: Array.isArray(some.streak.days) ? some.streak.days.map(day).filter(Boolean) : [] },
  goals: some.goals && { date: day(some.goals.date), kcal: num(some.goals.kcal, 100), protein: num(some.goals.protein, 100) },
};
const cleanLooks = (p) => ({ username: String(p.username), name: String(p.name || "").slice(0, 30), who: Object.hasOwn(WHO, p.who) ? p.who : "chomp", wear: Object.hasOwn(WEAR, p.wear) ? p.wear : "" });

// gets everything again. each friend is 2 reads, and the free plan has 50,000 a day
let going = null;
const load = () => (going ??= getAll().finally(() => { going = null; }));
// waits till we know if u have a username
export const loaded = () => (state === "new" || going ? load() : Promise.resolve());
export const noUsername = () => store.place === "google" && state === "ready" && !me;
export const cantAsk = () => state === "off" || state === "broken";

async function getAll() {
  const first = state === "new";
  state = "loading";
  try {
    const id = cloud.user().uid;
    const [mine, links] = await Promise.all([cloud.person(id), cloud.links()]);
    me = mine;
    people = (await Promise.all(links.map(async (l) => {
      const [who, shared] = await Promise.all([cloud.person(l.uid), l.status === "friends" ? cloud.sharedBy(l.uid).catch(() => null) : null]);
      return who && { ...l, ...cleanLooks(who), shared: clean(shared) };
    }))).filter(Boolean).sort((a, b) => a.username.localeCompare(b.username));
    state = "ready"; loadedAt = Date.now();
    if (first && requests().length) toast(requests().length === 1 ? `@${requests()[0].username} wants to be friends` : `${requests().length} people want to be friends`);
  } catch (e) { console.error(e); state = off(e) ? "off" : "broken"; loadedAt = Date.now(); }
  redraw();
}
// app.js calls this every time it draws. it checks for friend requests once, then keeps what u share up to date
export function checkFriends() {
  if (store.place !== "google") return;
  if (state === "new") load();
  else if (state === "ready" && me) shareSoon();
}

// ---------- sharing ----------

const share = () => ({ streak: true, goals: false, ...data.settings.share });
function whatToShare() {
  const on = share(), out = {}, today = dayKey();
  if (on.streak) {
    const s = streak(), days = [...s.days].filter((d) => d > addDays(today, -7) && d <= today).sort();
    out.streak = { count: s.count, total: s.total, skips: s.skips, days, last: [...s.days].filter((d) => d <= today).sort().pop() || "" };
  }
  if (on.goals) {
    const total = addUp(entriesOn(today)), goal = goals(), part = (k) => Math.min(100, Math.round((total[k] / goal[k]) * 100)) || 0;
    out.goals = { date: today, kcal: part("kcal"), protein: part("protein") };
  }
  return on.streak || on.goals ? out : null;
}
let sent = "", wait;
function shareSoon() {
  clearTimeout(wait);
  wait = setTimeout(async () => {
    if (!me || store.place !== "google") return;
    const now = whatToShare(), text = JSON.stringify(now), { who, wear } = looks();
    try {
      if (text !== sent) { sent = text; await cloud.saveShared(now); }
      const name = data.settings.name || "";
      if (me.who !== who || me.wear !== wear || (namesOk && (me.name || "") !== name)) await saveMe({ username: me.username, name, who, wear });
    } catch (e) { sent = ""; console.error(e); }
  }, 1500);
}

// ---------- the page ----------

const face = (p, mood = "happy") => `<i class="swatch bear">${drawCharacter(mood, p.wear, p.who)}</i>`;
const toggles = () => `<div class="card lines">${SHARE.map(([k, name, sub]) => `<button type="button" class="line flip" role="switch" aria-checked="${share()[k]}" data-share="${k}"><span>${name}<small>${sub}</small></span><i></i></button>`).join("")}</div>
  <p class="note">Friends never see your weight, your goals in numbers, or what you ate.</p>`;
const HOW_LONG = "3 to 15 letters, numbers or underscores.";
export const userBox = (now = "") => `<label class="numbox name-box"><i>@</i><input id="username" value="${esc(now)}" maxlength="15" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="username" aria-label="Username"><span id="name-mark"></span></label>
  <p id="name-no" class="note" role="status">${HOW_LONG}</p><div id="name-ideas" class="ideas"></div>`;
const called = (p) => esc(p.name || `@${p.username}`);
const both = (p) => (p.name ? `<b>${esc(p.name)}</b><small>@${esc(p.username)}</small>` : `<b>@${esc(p.username)}</b>`);

// their streak ends if they missed more days than they had saved up, even if they havent opened the app since
function liveStreak({ count, skips, last }) {
  if (!last) return 0;
  let missed = 0;
  for (let d = addDays(last, 1); d < dayKey(); d = addDays(d, 1)) if (++missed > skips) return 0;
  return count;
}
// a dot for each of the last 7 days
const weekOf = () => Array.from({ length: 7 }, (_, i) => addDays(dayKey(), i - 6));
const weekDots = (days) => `<span class="week-dots" role="img" aria-label="Logged ${weekOf().filter((d) => days.includes(d)).length} of the last 7 days">${weekOf().map((d) => `<i class="${days.includes(d) ? "on" : ""}"></i>`).join("")}</span>`;
const daysIn = (p) => (p.shared?.streak ? weekOf().filter((d) => p.shared.streak.days.includes(d)).length : -1);
function myCard() {
  const s = streak(), days = weekOf().filter((d) => s.days.has(d)), today = days.includes(dayKey());
  return `<li><div class="friend you">${face(looks(), today ? "yum" : "happy")}<span><b>You</b>${weekDots(days)}<small>${s.count ? `${icon("flame")}${plural(s.count)} in a row${today ? ", logged today" : ""}` : "No streak right now"}</small></span>${today ? "" : '<button class="soft" data-add="">Log food</button>'}</div></li>`;
}
const plural = (n) => `${n} ${n === 1 ? "day" : "days"}`;
function friendCard(p) {
  const { streak: s, goals: g } = p.shared || {}, today = dayKey(), count = s && liveStreak(s), logged = s?.days.includes(today);
  return `<li><button class="friend" data-friend="${esc(p.uid)}">${face(p, logged ? "yum" : "happy")}<span><b>${called(p)}</b>${p.name ? `<em>@${esc(p.username)}</em>` : ""}
    ${s ? weekDots(s.days) : ""}<small>${s ? (count ? `${icon("flame")}${plural(count)} in a row${logged ? ", logged today" : ""}` : "No streak right now") : "Not sharing their streak"}</small>
    ${g?.date === today ? `<span class="bars">${[["kcal", "Calories"], ["protein", "Protein"]].map(([k, name]) => `<span><i class="track"><b class="${k}" style="width:${g[k]}%"></b></i><em>${name} ${g[k]}%</em></span>`).join("")}</span>` : ""}</span>${icon("next")}</button></li>`;
}

// links look like #friends/theirname
const invitedBy = () => { const name = location.hash.split("/")[1] || ""; return /^[a-z0-9_]{3,15}$/.test(name) ? name : ""; };

const box = (title, text, extra = "") => `<div class="card pad empty"><div class="trio">${["acorn", "chomp", "puddle"].map((who) => drawCharacter("yum", "", who)).join("")}</div><h2>${title}</h2><p>${text}</p>${extra}</div>`;
function body() {
  if (window.claude) return box("Friends is on the website", "Usernames and friends need a Google login, so they only work there.", `<a class="main" href="${SITE}#friends" target="_blank" rel="noopener">Open the website</a>`);
  if (store.place !== "google") return box(invitedBy() ? `@${invitedBy()} invited you` : "Keep each other going", "Log in to pick a username and add your friends. You choose what they can see.", `${googleButton()}<p class="note">${PRIVACY}</p>`);
  if (state === "off") return box("Friends isn't switched on yet", "The website is ready, but the new rules still need to go into Firebase.", '<button class="soft" data-refriend>Check again</button>');
  if (state === "broken") return box("Couldn't load your friends", "Check your connection and try again.", '<button class="soft" data-refriend>Try again</button>');
  if (state !== "ready" && !loadedAt) return '<p class="wait">Finding your friends…</p>';
  if (!me) return box("You need a username first", "It's how friends find you. Nobody else can have the same one.", '<button class="main" data-setup="join">Pick a username</button>');
  const friends = people.filter((p) => p.status === "friends"), waiting = people.filter((p) => p.status === "asked" && p.mine), asks = requests();
  const from = invitedBy(), old = people.find((p) => p.username === from);
  const invite = from && from !== me.username && !old ? `<div class="card pad invited">${drawCharacter("yum", "", "chomp")}<div><b>@${from} invited you</b><small>See each other's streaks.</small></div><button class="soft accept" data-addback="${from}">Add</button><button class="round" data-noinvite aria-label="No thanks">${icon("close")}</button></div>` : "";
  return `${invite}<div class="cols"><section><div class="card pad my-name">${face(looks())}<div><b>${called({ ...me, name: data.settings.name })}</b><small>${data.settings.name ? `@${esc(me.username)}, ` : ""}${friends.length === 1 ? "1 friend" : `${friends.length} friends`}</small></div><button class="soft" data-friendset>Edit</button></div>
      <h2>Add a friend</h2><form id="friend-form" class="search"><i>@</i><input id="friend-find" maxlength="16" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="their username" aria-label="Their username"><button class="soft">Add</button></form>
      <button class="link invite" data-invite>${icon("upload")}Send them your link</button>
      ${asks.length ? `<h2>Wants to be friends</h2><ul class="card people">${asks.map((p) => `<li>${face(p)}<div>${both(p)}</div><button class="soft accept" data-accept="${esc(p.uid)}">Accept</button><button class="round" data-unfriend="${esc(p.uid)}" data-how="no" aria-label="Decline @${esc(p.username)}">${icon("close")}</button></li>`).join("")}</ul>` : ""}
      ${waiting.length ? `<h2>Waiting for them</h2><ul class="card people">${waiting.map((p) => `<li>${face(p)}<div>${both(p)}</div><button class="soft" data-unfriend="${esc(p.uid)}" data-how="cancel">Cancel</button></li>`).join("")}</ul>` : ""}</section>
    <section><h2>${friends.length ? "The last 7 days" : "Your friends"}</h2>${friends.length ? `<ul class="card people">${myCard()}${[...friends].sort((a, b) => daysIn(b) - daysIn(a)).map(friendCard).join("")}</ul>` : box("No friends here yet", "Add someone by their username, or send them your link.")}</section></div>`;
}

export function drawFriends() {
  if (store.place === "google" && state !== "loading" && state !== "new" && Date.now() - loadedAt > 30000) load();
  page.innerHTML = `${isWeb() ? '<div class="top"><h1>Friends</h1></div>' : progressTabs("friends")}<div class="friends">${body()}</div>`;
  hookUp();
}
// phones dont have room for a friends button at the bottom, so its a tab on progress
export const progressTabs = (now) => `<div class="top"><h1>${{ progress: "Progress", fitness: "Fitness", friends: "Friends" }[now]}</h1></div>
  <div class="seg sides" role="group" aria-label="Progress, fitness or friends">${[["progress", "Progress"], ["fitness", "Fitness"], ["friends", "Friends"]].map(([k, name]) => `<button data-goto="${k}" aria-pressed="${k === now}">${name}${k === "friends" && requests().length ? `<em class="count">${requests().length}</em>` : ""}</button>`).join("")}</div>`;

// after u join
export function showNext() {
  const { who, wear } = looks();
  openSheet(`${sheetTop("")}<div class="pop-up"><div class="prize">${drawCharacter("yum", wear, who)}</div><h1>You're in, ${esc(data.settings.name || "@" + me.username)}!</h1>
    <p>You're @${esc(me.username)}. Send friends your link and you can see each other's streaks.</p><button class="main" data-invite>Send your link</button>
    <button class="soft" data-goto="friends">Add a friend by username</button><button class="link" data-close>Done</button></div>`, "low");
}

let nameWait;
export function hookName() {
  if (!me) showIdeas(ideasFor(data.settings.name));
  if ($("username")) $("username").oninput = (e) => {
    e.target.value = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "");
    const name = e.target.value;
    clearTimeout(nameWait);
    if (name.length < 3 || name === me?.username) { say(HOW_LONG); return; }
    say("Checking…");
    nameWait = setTimeout(async () => {
      let owner;
      try { owner = TAKEN.includes(name) || await cloud.whoIs(name); } catch { if ($("username")?.value === name) say("Couldn't check that name. Try again."); return; }
      if ($("username")?.value !== name) return;     // they kept typing
      if (owner) sayTaken(name); else say(`@${name} is free`, "good");
    }, 400);
  };
}
function hookUp() {
  if ($("friend-form")) $("friend-form").onsubmit = add;
}
function say(text, how = "") {      // how is good, bad or nothing
  if (!$("name-no")) return;
  $("name-no").textContent = text;
  $("name-no").className = `note ${how}`;
  $("name-mark").innerHTML = how ? icon(how === "good" ? "check" : "close") : "";
  $("name-mark").className = how;
}
function sayTaken(name) {
  say(`@${name} is taken`, "bad");
  const n = () => 10 + Math.floor(Math.random() * 90);
  showIdeas([`${name.slice(0, 13)}${n()}`, `the_${name}`.slice(0, 15), `${name.slice(0, 10)}_eats`, `${name.slice(0, 12)}_${n()}`]);
}
// names nobody has yet, so u can just tap one
const FIRST = ["hungry", "snacky", "cozy", "lucky", "speedy", "sunny", "mellow", "golden", "crispy", "sleepy"], SECOND = ["fox", "panda", "otter", "duck", "bunny", "noodle", "waffle", "taco", "mango", "bagel"];
const any = (list) => list[Math.floor(Math.random() * list.length)];
function ideasFor(name = "") {
  const mine = name.normalize("NFD").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 9), random = Array.from({ length: 4 }, () => `${any(FIRST)}_${any(SECOND)}`);
  return mine.length < 2 ? random : [...(mine.length > 2 ? [mine] : []), `${mine}_eats`, `${mine}_${any(SECOND)}`.slice(0, 15), ...random];
}
async function showIdeas(list) {
  const box = $("name-ideas"), names = [...new Set(list)];
  const taken = await Promise.all(names.map((n) => cloud.whoIs(n).catch(() => "?")));
  if (!box?.isConnected) return;
  const free = names.filter((n, i) => !taken[i]).slice(0, 3);
  box.innerHTML = free.length ? `<span>Try</span>${free.map((n) => `<button type="button" data-idea="${n}">${n}</button>`).join("")}` : "";
}

// gets u a username (or swaps ur old one). gives back "ok", "no" (pick another one) or "broken" (couldnt save), and says why
// 2 people cant get the same one even if they tap at the same time, cuz firebase only lets the first one through
export async function takeName(name) {
  if (!/^[a-z0-9_]{3,15}$/.test(name)) { say(`Use ${HOW_LONG}`, "bad"); return "no"; }
  if (name === me?.username) return "ok";
  try {
    if (TAKEN.includes(name) || await cloud.whoIs(name)) { sayTaken(name); return "no"; }
    await saveMe({ username: name, name: data.settings.name || "", ...justLooks() });
    redraw(); shareSoon();
    return "ok";
  } catch (err) {
    console.error(err);
    say(off(err) ? `Couldn't get @${name}. Someone may have just taken it.` : "That didn't save. Try again.", "bad");
    return "broken";
  }
}
const justLooks = () => { const { who, wear } = looks(); return { who, wear }; };
let namesOk = true;     // false if firebase has the older rules that dont know about names
async function saveMe(next) {
  try { await cloud.savePerson(next, me); } catch (e) {
    if (!off(e)) throw e;
    const { name, ...rest } = next;
    await cloud.savePerson(rest, me);
    namesOk = false;
  }
  me = next;
}

function add(e) {
  e.preventDefault();
  return ask($("friend-find").value.trim().toLowerCase().replace(/^@/, ""));
}
async function ask(name) {
  if (!name) return;
  if (name === me.username) { toast("That's you!"); return; }
  const known = people.find((p) => p.username === name);
  if (known?.status === "friends") { toast(`You're already friends with @${name}`); return; }
  if (known?.status === "asked") { if (known.mine) toast(`You already asked @${name}`); else await go(() => cloud.acceptFriend(known.uid), `You and @${name} are friends`); return; }
  await go(async () => {
    const uid = /^[a-z0-9_]{3,15}$/.test(name) && await cloud.whoIs(name);
    if (!uid) { toast(`Nobody has the username @${name}`); return false; }
    if (known) await cloud.dropFriend(uid);        // u blocked them before, so this unblocks them
    await cloud.askFriend(uid);
    if (location.hash.includes("/")) history.replaceState(null, "", "#friends");
  }, `Asked @${name} to be friends`, `Couldn't add @${name}`);
}

// does something online, then gets the list again
async function go(work, done, oops = "That didn't work. Try again.") {
  try {
    if (await work() === false) return;
    toast(done);
    await load();
  } catch (e) { console.error(e); toast(oops); }
}

function openFriend(uid) {
  const p = people.find((x) => x.uid === uid), { streak: s, goals: g } = p.shared || {};
  const week = weekOf();
  openSheet(`${sheetTop(called(p))}<div class="pop-up"><div class="prize">${drawCharacter("yum", p.wear, p.who)}</div>${p.name ? `<p class="at">@${esc(p.username)}</p>` : ""}
    ${s ? `<h1>${plural(liveStreak(s))} in a row</h1><p>${plural(s.total)} logged in total</p><div class="card pad"><div class="days7">${week.map((d) => { const yes = s.days.includes(d); return `<span class="${yes ? "yes" : ""}" aria-label="${dayName(d)}: ${yes ? "logged" : "not logged"}">${dateText(d, { weekday: "narrow" })}<i>${yes ? icon("check") : ""}</i></span>`; }).join("")}</div></div>` : "<p>They aren't sharing their streak.</p>"}
    ${g?.date === dayKey() ? `<p>Today: ${g.kcal}% of their calorie goal and ${g.protein}% of their protein goal.</p>` : ""}
    <button class="soft" data-unfriend="${esc(uid)}" data-how="remove">Remove friend</button><button class="link danger" data-block="${esc(uid)}">Block</button></div>`, "low");
}

function openEdit() {
  const blocked = people.filter((p) => p.status === "blocked" && p.mine);
  openSheet(`${sheetTop("Your friend settings")}<div class="edit-me"><h2>Name and username</h2><div class="card"><button class="item" data-account="profile">${icon("person")}<span><b>${called({ ...me, name: data.settings.name })}</b><small>@${esc(me.username)}</small></span>${icon("next")}</button></div><h2>What friends can see</h2>${toggles()}
    ${blocked.length ? `<h2>Blocked</h2><ul class="card people">${blocked.map((p) => `<li>${face(p)}<div>${both(p)}</div><button class="soft" data-unfriend="${esc(p.uid)}" data-how="unblock">Unblock</button></li>`).join("")}</ul>` : ""}</div>`, "low");
}

const nameOf = (uid) => people.find((p) => p.uid === uid)?.username || "them";
export const FRIEND_CLICKS = {
  goto: (d) => { if (sheet.open) closeSheet(); location.hash = d.goto; },
  idea(d) { $("username").value = d.idea; $("username").dispatchEvent(new Event("input")); },
  addback: (d) => ask(d.addback),
  noinvite: () => { history.replaceState(null, "", "#friends"); redraw(); },
  refriend: () => load(),
  friend: (d) => openFriend(d.friend),
  friendset: () => openEdit(),
  accept: (d) => go(() => cloud.acceptFriend(d.accept), `You and @${nameOf(d.accept)} are friends`),
  block(d) { const name = nameOf(d.block); closeSheet(); go(() => cloud.blockFriend(d.block), `Blocked @${name}`); },
  unfriend(d) {
    const name = nameOf(d.unfriend), text = { no: "Request declined", cancel: "Request canceled", remove: `Removed @${name}`, unblock: `Unblocked @${name}` }[d.how];
    if (sheet.open) closeSheet();
    go(() => cloud.dropFriend(d.unfriend), text);
  },
  share(d, b) {
    const next = !share()[d.share];
    b.setAttribute("aria-checked", String(next));
    save(() => store.saveSettings({ ...data.settings, share: { ...share(), [d.share]: next } }));
  },
  async invite() {
    const url = `${SITE}#friends/${me.username}`;
    try {
      if (navigator.share && !isWeb()) await navigator.share({ title: "mcal", text: `Add me on mcal, I'm @${me.username}`, url });
      else { await navigator.clipboard.writeText(url); toast("Link copied"); }
    } catch (e) { if (e.name !== "AbortError") toast(url); }
  },
};
