// sw.js = lets the app open even with no wifi
// it always tries the internet first, and only uses the saved copy if that fails
const SAVED = "mcal-20";
const FILES = ["./", "style.css", "app.js", "sheets.js", "menu.js", "web.js", "helpers.js", "store.js", "foods.js", "fun.js", "streak.js", "look.js", "characters.js", "friends.js", "fitness.js", "workouts.js", "tips.js", "gym.js", "chart.js", "water.js", "cloud.js", "login.js", "account.js", "firebase-config.js", "lib/firebase.js", "plan.js", "setup.js", "parts.js", "fonts/bricolage.woff2", "manifest.webmanifest", "icons/icon-192.png",
  "data/umich.json", "data/menus.json", "data/always.json", "data/local.json", "data/basics.json", "data/everyday.json", "data/brands.json", "data/brands-more.json", "data/brands-extra.json", "data/restaurants.json", "data/survey.json"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SAVED).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k !== SAVED).map((k) => caches.delete(k)))));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(SAVED).then((c) => c.put(e.request, copy)); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
});
