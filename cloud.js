// cloud.js = google login, and saving ur diary online so all ur devices match
//
// it uses firebase, which is google's free thing for logins and saving data. its laid out like this:
//   users/<ur id>                   ur settings, saved meals, favorites, weights, workouts, water and foods u made
//   users/<ur id>/days/2026-12-25   everything u ate that day
//   usernames/<name>                whose username that is
//   people/<ur id>                  ur username and character, so friends can find u
//   links/<id>_<id>                 2 people who are friends, or 1 asked the other
//   shared/<ur id>                  what u let ur friends see. never ur weight or what u ate
// each day is 1 document, cuz the free plan counts how many documents get read
import config from "./firebase-config.js";

export const canLogin = !!config && !window.claude;     // claude.ai has its own login
let fb, auth, db, me = null;

async function load() {
  fb = await import("./lib/firebase.js");
  const app = fb.initializeApp(config);
  auth = fb.initializeAuth(app, { persistence: [fb.indexedDBLocalPersistence, fb.browserLocalPersistence], popupRedirectResolver: fb.browserPopupRedirectResolver });
  // the local copy means it still opens with no wifi
  db = fb.initializeFirestore(app, { localCache: fb.persistentLocalCache({ tabManager: fb.persistentMultipleTabManager() }) });
  if (config.practice) {      // for testing on ur own computer with fake accounts
    fb.connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    fb.connectFirestoreEmulator(db, "127.0.0.1", 8080);
  }
  await auth.authStateReady();
  me = auth.currentUser;
  // if u log out in another tab, this one should log out too
  fb.onAuthStateChanged(auth, (user) => { if (me && user?.uid !== me.uid) location.reload(); });
}
export const ready = canLogin ? load() : Promise.resolve();
ready.catch(console.error);

export const user = () => me;
export async function signIn() {
  if (!auth) await ready;
  const ask = new fb.GoogleAuthProvider();
  ask.setCustomParameters({ prompt: "select_account" });
  me = (await fb.signInWithPopup(auth, ask)).user;
  return me;
}

// what to tell people when google says no
export function whyNot(e) {
  const code = e?.code || "";
  if (/popup-closed|cancelled-popup|user-cancelled/.test(code)) return "";
  if (/popup-blocked/.test(code)) return "Your browser blocked the Google window. Allow pop-ups for this site and try again.";
  if (/unauthorized-domain/.test(code)) return "This website isn't on the allowed list in Firebase yet.";
  if (/operation-not-allowed|configuration-not-found/.test(code)) return "Google login isn't turned on in Firebase yet.";
  if (/network/.test(code)) return "Can't reach Google. Check your connection and try again.";
  return "Google login didn't work. Try again in a minute.";
}

const KEPT = ["foods", "favs", "weights", "meals", "workouts", "water"];
const profile = () => fb.doc(db, "users", me.uid);
const dayDoc = (day) => fb.doc(db, "users", me.uid, "days", day);
// firebase doesnt like lists inside of lists, so each thing gets saved as text
const unpack = (map = {}) => Object.fromEntries(Object.entries(map).map(([id, text]) => [id, JSON.parse(text)]));

// tells `tell` every time something changes, on this device or another one
export function listen(since, tell) {
  const watch = (what, use) => new Promise((ok, fail) => {
    let late;
    fb.onSnapshot(what, { includeMetadataChanges: true }, (snap) => {
      use(snap);
      if (!snap.metadata.fromCache) { clearTimeout(late); ok(); }
      else late ??= setTimeout(ok, navigator.onLine ? 6000 : 300);    // no wifi, so use the saved copy
    }, fail);
  });
  return Promise.all([
    watch(profile(), (snap) => {
      const saved = snap.data() || {};
      tell({ settings: saved.settings ? JSON.parse(saved.settings) : {}, ...Object.fromEntries(KEPT.map((k) => [k, unpack(saved[k])])) });
    }),
    watch(fb.query(fb.collection(db, "users", me.uid, "days"), fb.where(fb.documentId(), ">=", since)),
      (snap) => tell({ log: Object.assign({}, ...snap.docs.map((d) => unpack(d.data().entries))) })),
  ]);
}
export const getDay = async (day) => unpack((await fb.getDoc(dayDoc(day))).data()?.entries);

// where something lives. food u ate goes by day, the rest is all in the 1 profile document
const spot = (list, value) => (list === "log" ? [dayDoc(value.date), "entries"] : [profile(), list]);
const put1 = (batch, list, id, value) => {
  const [where, field] = spot(list, value);
  batch.set(where, { [field]: { [id]: JSON.stringify(value) } }, { mergeFields: [new fb.FieldPath(field, id)] });
};
const remove1 = (batch, list, id, old) => {
  const [where, field] = spot(list, old);
  batch.set(where, { [field]: { [id]: fb.deleteField() } }, { merge: true });
};
export function put(list, id, value, old) {
  const batch = fb.writeBatch(db);
  if (list === "log" && old && old.date !== value.date) remove1(batch, list, id, old);     // u moved it to another day
  put1(batch, list, id, value);
  return batch.commit();
}
export function remove(list, id, old) {
  const batch = fb.writeBatch(db);
  remove1(batch, list, id, old);
  return batch.commit();
}
export const saveSettings = (value) => fb.setDoc(profile(), { settings: JSON.stringify(value) }, { mergeFields: ["settings"] });

// puts a whole diary in ur account, for when u used mcal before logging in
export async function moveIn(mine, now) {
  const todo = [];
  for (const list of ["log", ...KEPT]) {
    for (const [id, value] of Object.entries(mine[list] || {})) if (!now[list][id]) todo.push([list, id, value]);
  }
  for (let i = 0; i < todo.length; i += 200) {
    const batch = fb.writeBatch(db);
    for (const [list, id, value] of todo.slice(i, i + 200)) put1(batch, list, id, value);
    await batch.commit();
  }
  if (!now.settings.plan && (mine.settings?.plan || mine.settings?.goals)) await saveSettings({ ...now.settings, ...mine.settings });
}

// ---------- friends ----------
// whos allowed to see what is decided by tools/firebase/firestore.rules, not by this code
const at = (...path) => fb.doc(db, ...path);
const pair = (a, b) => (a < b ? [a, b] : [b, a]);
const linkTo = (uid) => at("links", pair(me.uid, uid).join("_"));
const read = async (...path) => (await fb.getDoc(at(...path))).data() || null;
export const person = (uid) => read("people", uid);
export const sharedBy = (uid) => read("shared", uid);
export const whoIs = async (name) => (await read("usernames", name))?.uid || null;
export function savePerson(now, old) {
  const batch = fb.writeBatch(db);
  if (old?.username !== now.username) {
    if (old) batch.delete(at("usernames", old.username));
    batch.set(at("usernames", now.username), { uid: me.uid });
  }
  batch.set(at("people", me.uid), now);
  return batch.commit();
}
export const links = async () => (await fb.getDocs(fb.query(fb.collection(db, "links"), fb.where("members", "array-contains", me.uid)))).docs
  .map((d) => ({ ...d.data(), uid: d.data().members.find((id) => id !== me.uid), mine: d.data().from === me.uid }));
export const askFriend = (uid) => fb.setDoc(linkTo(uid), { members: pair(me.uid, uid), from: me.uid, status: "asked" });
export const acceptFriend = (uid) => fb.setDoc(linkTo(uid), { status: "friends" }, { merge: true });
export const blockFriend = (uid) => fb.setDoc(linkTo(uid), { status: "blocked", from: me.uid }, { merge: true });
const erase = (where) => { const batch = fb.writeBatch(db); batch.delete(where); return batch.commit(); };
export const dropFriend = (uid) => erase(linkTo(uid));
export const saveShared = (some) => (some ? fb.setDoc(at("shared", me.uid), some) : erase(at("shared", me.uid)));

async function forgetFriends() {
  const mine = await person(me.uid), batch = fb.writeBatch(db);
  for (const l of await links()) if (l.status !== "blocked" || l.mine) batch.delete(linkTo(l.uid));
  batch.delete(at("shared", me.uid));
  if (mine) { batch.delete(at("usernames", mine.username)); batch.delete(at("people", me.uid)); }
  await batch.commit();
}

// also erases the copy on this device, in case its a shared computer
export async function leave() {
  await Promise.race([fb.waitForPendingWrites(db), new Promise((ok) => setTimeout(ok, 4000))]);
  me = null;
  await fb.signOut(auth);
  await fb.terminate(db);
  await fb.clearIndexedDbPersistence(db).catch(console.error);     // another tab might have it open
}

// google wants to be sure its really u before deleting, so the window pops up again
export async function deleteAccount() {
  await fb.reauthenticateWithPopup(me, new fb.GoogleAuthProvider(), fb.browserPopupRedirectResolver);
  // the friends part isnt there if the new rules arent in firebase yet, so theres nothing to delete then
  await forgetFriends().catch((e) => { if (e.code !== "permission-denied") throw e; });
  const days = (await fb.getDocs(fb.collection(db, "users", me.uid, "days"))).docs;
  for (let i = 0; i < days.length; i += 400) {
    const batch = fb.writeBatch(db);
    days.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
  const batch = fb.writeBatch(db);
  batch.delete(profile());
  await batch.commit();
  const gone = me;
  me = null;
  await fb.deleteUser(gone);
  await fb.terminate(db);
  await fb.clearIndexedDbPersistence(db).catch(console.error);
}
