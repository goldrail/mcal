// characters.js = chomp and the other characters, the stuff they wear, and the backgrounds that move
//
// u unlock all of it by logging food (REWARDS in streak.js)
import { data } from "./store.js";

// everybodys face is in the same spot, so every hat fits every character.
// line = the color of closed eyes. back goes behind the head. nose is the bottom of the face
const HEAD = "M50 17c24 0 40 15 40 36 0 20-17 33-40 33S10 73 10 53c0-21 16-36 40-36z";
const muzzle = (color) => `<ellipse cx="50" cy="69" rx="18" ry="13" fill="${color}"/>`;
const nose = '<path d="M43.500 61q6.500-3.500 13 0-1 6-6.500 6.500-5.500-.5-6.500-6.500z" fill="#2a1a12"/>';
const head = (color) => `<path d="${HEAD}" fill="${color}"/>`;
export const WHO = {
  chomp: { line: "#fff", back: '<circle cx="21" cy="29" r="12" fill="#5a3925"/><circle cx="79" cy="29" r="12" fill="#5a3925"/><circle cx="22" cy="30" r="6" fill="#d9a873"/><circle cx="78" cy="30" r="6" fill="#d9a873"/>',
    face: `${head("#5a3925")}<path d="M50 24c14 0 25 5 31 14-8-3-15-2-20 1-4 2-7 3-11 3s-7-1-11-3c-5-3-12-4-20-1 6-9 17-14 31-14z" fill="#e3b680"/>${muzzle("#f0d3a8")}${nose}` },
  acorn: { line: "#5b2d10", back: '<g class="tail"><path d="M74 88c18 2 31-9 31-27 0-13-9-17-8-29 1-9 8-12 8-12-17-5-29 8-27 26 1 12 6 18 2 27z" fill="#c9763a"/><path d="M82 82c10-2 15-9 14-20-1-9-8-15-7-27-6 8-5 17-1 26 3 8 1 15-6 21z" fill="#e8a468"/></g><path d="M16 34L17 6l21 16zM84 34L83 6 62 22z" fill="#b8652c"/><path d="M21 27l1-11 10 8zM79 27l-1-11-10 8z" fill="#f0c39a"/>',
    face: `${head("#b8652c")}<path d="M50 60c20-10 36-2 36 6-4 13-18 20-36 20s-32-7-36-20c0-8 16-16 36-6z" fill="#fbe6cd"/><path d="M45.500 73h4v7h-4zM50.500 73h4v7h-4z" fill="#fff"/><path d="M45 61.500q5-3 10 0-1 5-5 5t-5-5z" fill="#4a2513"/>` },
  puddle: { line: "#6b4a00", back: '<path class="tuft" d="M50 20C44 12 38 9 40 3c5 0 8 4 10 9 1-6 5-11 11-11 1 7-5 12-11 19z" fill="#f2b61f"/>', mouths: {
      happy: '<path d="M29 66c5-7 13-8 21-8s16 1 21 8c-5 7-13 9-21 9s-16-2-21-9z" fill="#f08a24"/><path d="M31 66.500q19 7 38 0" stroke="#b85c0c" stroke-width="2.200" fill="none"/>',
      yum: '<path d="M29 63c5-6 13-7 21-7s16 1 21 7q-21 7-42 0z" fill="#f08a24"/><path d="M32 66q18 5 36 0c-3 9-10 13-18 13s-15-4-18-13z" fill="#c9530f"/><path d="M40 74q10-6 20 0-4 5-10 5t-10-5z" fill="#f59a8b"/>' },
    face: `${head("#ffd34d")}<circle cx="23" cy="63" r="6" fill="#ffb84a"/><circle cx="77" cy="63" r="6" fill="#ffb84a"/>` },
  clover: { line: "#6a5a66", back: '<g class="ears"><path d="M37 27C22 15 19-10 27-14s19 14 20 37zM63 27C78 15 81-10 73-14S54 0 53 23z" fill="#efe6ea"/><path d="M37 19C29 9 26-5 29-7s11 11 12 25zM63 19C71 9 74-5 71-7S60 4 59 18z" fill="#f3b6c4"/></g>',
    face: `${head("#efe6ea")}<circle cx="24" cy="64" r="6" fill="#f8c9d3"/><circle cx="76" cy="64" r="6" fill="#f8c9d3"/>${muzzle("#fff")}<path d="M45 62q5-3 10 0-1 5-5 5t-5-5z" fill="#e27f95"/>` },
  rusty: { line: "#5c2208", back: '<path d="M13 42L12 3l29 18zM87 42L88 3 59 21z" fill="#e4682b"/><path d="M19 28l-1-15 14 10zM81 28l1-15-14 10z" fill="#3b2219"/>',
    face: `${head("#e4682b")}<path d="M50 58c10 0 14-12 38-10 5 24-15 38-38 38S7 72 12 48c24-2 28 10 38 10z" fill="#fff3e4"/>${nose}` },
  bao: { line: "#fff", back: '<circle cx="20" cy="27" r="13" fill="#25272d"/><circle cx="80" cy="27" r="13" fill="#25272d"/>',
    face: `${head("#fbfaf7")}<ellipse cx="33" cy="52" rx="13" ry="14.500" transform="rotate(24 33 52)" fill="#25272d"/><ellipse cx="67" cy="52" rx="13" ry="14.500" transform="rotate(-24 67 52)" fill="#25272d"/>${muzzle("#fbfaf7")}${nose}` },
  bolt: { line: "#7ff0e4", back: '<path d="M50 20V4" stroke="#8b98a9" stroke-width="4"/><circle class="light" cx="50" cy="2" r="6" fill="#ff6b57"/><rect x="3" y="44" width="12" height="22" rx="5" fill="#8b98a9"/><rect x="85" y="44" width="12" height="22" rx="5" fill="#8b98a9"/>', eye: "#7ff0e4", mouths: {
      happy: '<path d="M40 70q10 7 20 0" stroke="#7ff0e4" stroke-width="3" fill="none" stroke-linecap="round"/>', yum: '<path d="M39 68h22q-2 10-11 10t-11-10z" fill="#7ff0e4"/>' },
    face: '<rect x="11" y="18" width="78" height="68" rx="20" fill="#c3ccd8"/><rect x="19" y="33" width="62" height="47" rx="14" fill="#1d2a3a"/>' },
  ember: { line: "#fff", back: '<path d="M24 28C14 22 11 8 15-2c5 9 12 14 22 19zM76 28c10-6 13-20 9-30-5 9-12 14-22 19z" fill="#f2d9a0"/><path d="M4 60L-2 42l14 5zM96 60l6-18-14 5z" fill="#1f7a72"/>',
    face: `${head("#2a9c90")}<path d="M50 14l6 11-6 7-6-7z" fill="#f4b740"/><ellipse cx="50" cy="69" rx="23" ry="13" fill="#8ddccb"/><circle cx="43" cy="62.500" r="2.200" fill="#17544e"/><circle cx="57" cy="62.500" r="2.200" fill="#17544e"/>`,
    front: '<g class="fire"><path d="M70 74c8-9 20-9 31-3-5 1-6 3-4 6-6-1-8 1-9 5-7-1-13-3-18-8z" fill="#f47a2a"/><path d="M73 74.500c5-4 11-4 17-2-6 2-7 4-8 6-4-1-7-2-9-4z" fill="#ffd34d"/></g>' },
};
const eyes = (mood, w) => {
  if (mood === "happy" && w.eye) return `<g class="eyes" fill="${w.eye}"><rect x="29" y="44" width="10" height="14" rx="4"/><rect x="61" y="44" width="10" height="14" rx="4"/></g>`;
  if (mood === "happy") return '<g class="eyes"><circle cx="34" cy="51" r="7.200" fill="#fff"/><circle cx="66" cy="51" r="7.200" fill="#fff"/><circle cx="35" cy="51.500" r="4.900" fill="#1c130d"/><circle cx="65" cy="51.500" r="4.900" fill="#1c130d"/><circle cx="36.800" cy="49.600" r="1.600" fill="#fff"/><circle cx="66.800" cy="49.600" r="1.600" fill="#fff"/></g>';
  return `<path d="${mood === "yum" ? "M27 53q7-9 14 0M59 53q7-9 14 0" : "M27 51q7 6 14 0M59 51q7 6 14 0"}" stroke="${w.line}" stroke-width="3.500" fill="none" stroke-linecap="round"/>`;
};
const MOUTHS = {
  happy: '<path d="M43 71q3.500 4 7 0 3.500 4 7 0" stroke="#3a2418" stroke-width="2.600" fill="none" stroke-linecap="round"/>',
  yum: '<path d="M42 70h16q-1 9-8 9t-8-9z" fill="#3a2418"/><path d="M46 77q4-3.500 8 0-1.500 2-4 2t-4-2z" fill="#f08a7a"/>',
  sleepy: '<path d="M46 72.500q4 2 8 0" stroke="#3a2418" stroke-width="2.600" fill="none" stroke-linecap="round"/>',
};
// stuff they can wear. u unlock it by logging (REWARDS in streak.js)
export const WEAR = {
  beanie: '<path d="M17 37C17 13 33 5 50 5s33 8 33 32z" fill="#2f6fb5"/><path d="M34 9c-5 7-7 15-7 24M50 5v28M66 9c5 7 7 15 7 24" stroke="#245a96" stroke-width="2.500" fill="none"/><rect x="13" y="29" width="74" height="12" rx="6" fill="#ffc72c"/><circle cx="50" cy="4" r="7" fill="#ffc72c"/>',
  shades: '<path d="M18 44h64v4H18z" fill="#15181d"/><path d="M21 44h27v7a12 12 0 0 1-12 11h-3a12 12 0 0 1-12-11zM52 44h27v7a12 12 0 0 1-12 11h-3a12 12 0 0 1-12-11z" fill="#15181d"/><path d="M27 49l6 0M58 49l6 0" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".7"/>',
  headphones: '<path d="M11 50C9 22 27 7 50 7s41 15 39 43" stroke="#e8e9ec" stroke-width="6" fill="none"/><rect x="3" y="42" width="15" height="25" rx="7" fill="#e2573f"/><rect x="82" y="42" width="15" height="25" rx="7" fill="#e2573f"/>',
  chef: '<path d="M27 32c-14-2-15-21 0-22C31-2 45-3 50 3c6-6 20-5 23 7 15 1 14 20 0 22z" fill="#fff"/><path d="M40 14v12M50 12v14M60 14v12" stroke="#d5d8de" stroke-width="2.500" stroke-linecap="round"/><rect x="25" y="25" width="50" height="11" rx="4" fill="#e9ebef"/>',
  party: '<path d="M50-9l19 40q-19 7-38 0z" fill="#8f5fd0"/><path d="M42 8l19 7M36 21l30 11" stroke="#ffc72c" stroke-width="4"/><circle cx="50" cy="-8" r="6" fill="#f47e64"/>',
  grad: '<path d="M27 19h46v14q-23 9-46 0z" fill="#232a36"/><path d="M50-1l43 16-43 16L7 15z" fill="#343d4d"/><path d="M50 15l33 6v15" stroke="#ffc72c" stroke-width="3" fill="none"/><circle cx="83" cy="38" r="4.500" fill="#ffc72c"/>',
  crown: '<path d="M24 32L19 5l16 11L50-3l15 19L81 5l-5 27z" fill="#ffc72c"/><path d="M24 32q26 6 52 0l1-7q-27 6-54 0z" fill="#eba90c"/><circle cx="50" cy="19" r="4" fill="#e2573f"/><circle cx="33" cy="22" r="3" fill="#3f8fd2"/><circle cx="67" cy="22" r="3" fill="#3f8fd2"/>',
};

let now = { who: "chomp", wear: "", scene: "plain" };
export const setLook = (some) => { now = { ...now, ...some }; };
export const looks = () => now;
// the one u picked. draws nothing if u turned them off in settings
export const buddy = (mood) => (data.settings.noChomp ? "" : draw(mood, now.wear, now.who));
export function draw(mood = "happy", wear = "", who = "chomp") {
  const w = WHO[who] || WHO.chomp, mouth = w.mouths ? w.mouths[mood] || w.mouths.happy : MOUTHS[mood];
  return `<svg class="buddy ${who}" viewBox="0 0 100 100" stroke="none" aria-hidden="true">${w.back}${w.face}${eyes(mood, w)}${mouth}
    <path d="M22 80q28 15 56 0l3 8q-31 16-62 0z" fill="#ffc72c"/><path d="M62 88l10-3 4 12-9 1z" fill="#efb310"/>${w.front || ""}${WEAR[wear] || ""}</svg>`;
}

// what they say when u tap them
const SAYS = ["Hey, that tickles!", "Drink some water today?", "You're doing great.", "What's for dinner?", "Snack break?", "One day at a time.", "I like your style.", "Thanks for stopping by!"];
export const BUDDY_CLICKS = {
  poke(d, b) {
    const text = b.parentElement.querySelector("p");
    const pick = SAYS.filter((t) => t !== text.textContent);
    text.textContent = pick[Math.floor(Math.random() * pick.length)];
    b.classList.remove("jump"); void b.offsetWidth; b.classList.add("jump");   // the middle part lets it play again
  },
};
export const says = (mood, words) => `<div class="says">${buddy(mood) && `<button data-poke aria-label="Say hi">${buddy(mood)}</button>`}<p>${words}</p></div>`;

// ---------- backgrounds ----------
// each one is a bunch of little dots, and style.css says how they look and move. these are [left %, top %, size, seconds]
const DOTS = [[4, 12, 1, 9], [12, 62, .7, 12], [19, 30, 1.2, 8], [27, 80, .8, 11], [35, 18, .9, 13], [43, 50, 1.1, 9.5], [51, 8, .7, 12.5], [58, 70, 1, 10], [66, 34, .8, 8.5], [73, 88, 1.2, 11.500], [80, 22, 1, 9], [87, 56, .7, 13], [94, 40, 1.1, 10.500], [9, 90, .9, 10], [48, 92, .8, 9], [70, 10, .9, 12], [23, 48, .7, 14], [90, 78, 1, 8]];
export function scene(key = now.scene) {
  if (!key || key === "plain") return "";
  // --t is how long the page has been open, so it doesnt start over every time the page gets drawn again
  return `<div class="scene ${key}" style="--t:${-(performance.now() / 1000).toFixed(2)}s" aria-hidden="true">${DOTS.map(([x, y, size, secs], i) => `<i style="--x:${x}%;--y:${y}%;--s:${size};--d:${secs}s;--n:${i}"></i>`).join("")}</div>`;
}
