// look.js = light and dark mode, and making the colors fade instead of snapping
//
// this one is saved on the device, not in ur account, cuz u might want dark on ur phone and light on ur laptop
const LOOK = "mcal-look", root = document.documentElement;
const night = matchMedia("(prefers-color-scheme: dark)"), calm = matchMedia("(prefers-reduced-motion: reduce)");
const read = () => { try { return localStorage.getItem(LOOK) || "auto"; } catch { return "auto"; } };
export let look = read();
export const isDark = () => (look === "auto" ? night.matches : look === "dark");

// the browser takes a picture of the old page and fades it into the new one, so everything changes together
export function smoothly(change) {
  if (calm.matches || document.hidden) return change();
  if (document.startViewTransition) {
    // if u tap again halfway it just skips to the end, thats fine
    const fade = document.startViewTransition(change);
    fade.ready.catch(() => {}); fade.finished.catch(() => {});
    return;
  }
  root.classList.add("fading");   // older browsers fade each thing by itself
  change();
  setTimeout(() => root.classList.remove("fading"), 400);
}

// makes the bar at the very top of ur phone match the page
export function paintTop() {
  const dot = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  dot.fillStyle = getComputedStyle(document.body).backgroundColor;
  dot.fillRect(0, 0, 1, 1);
  const color = `rgb(${[...dot.getImageData(0, 0, 1, 1).data].slice(0, 3).join(" ")})`;
  for (const tag of document.querySelectorAll('meta[name="theme-color"]')) tag.content = color;
}

// updates the buttons without drawing the whole panel again
function showPicked() {
  for (const b of document.querySelectorAll('[data-set="look"]')) b.setAttribute("aria-pressed", String(b.dataset.value === look));
  const flip = document.getElementById("flip");
  if (flip) flip.setAttribute("aria-label", isDark() ? "Switch to light mode" : "Switch to dark mode");
  root.dataset.mode = isDark() ? "dark" : "light";
}

export function useLook(now = look, fade = true) {
  look = now;
  try { localStorage.setItem(LOOK, now); } catch { /* private mode. it still works till u close the tab */ }
  const change = () => { root.style.colorScheme = now === "auto" ? "" : now; showPicked(); paintTop(); };
  if (fade) smoothly(change); else change();
}
night.addEventListener("change", () => { if (look === "auto") useLook(); });   // ur computer switched by itself

export const LOOK_CLICKS = { flip: () => useLook(isDark() ? "light" : "dark") };
