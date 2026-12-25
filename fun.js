// fun.js = the stuff that makes it less boring: Chomp the wolverine, food pictures and confetti

// ---------- chomp ----------
// hes a wolverine. mood can be happy, sleepy (nothing logged), yum (eating) or full
// i only draw the right half of his face, then flip it for the left half so both sides match
const both = (half) => `${half}<g transform="matrix(-1 0 0 1 120 0)">${half}</g>`;
export function chomp(mood = "happy") {
  const fur = "#40291d", dark = "#1f130e", light = "#6b4631", blond = "#d9ad72", pale = "#efd3a4", navy = "#0b2341", bone = "#fff7e6";
  const head = "M59 23L75 21 85 26 91 18 100 20 103 30 100 40 107 51 115 67 105 66 109 81 98 79 98 92 88 89 80 99 69 104H59z";
  const eye = {
    sleepy: `<path d="M65 59.500l16.500-4-1 3-6 4.500z" fill="#ffc72c"/>`,
    full: `<path d="M65 61l6-6.500 6-1.500 6 3-6-.3-5 1.300z" fill="${blond}"/>`,
  }[mood] || `<path d="M65 60l5-6.500 13-5.500-1.500 8-6 4.500z" fill="#ffc72c"/><path d="M71.500 53l4.600-2 .6 6.500-3 2.300z" fill="${dark}"/>`;
  const mouth = mood === "yum"
    ? `<path d="M59 82h4l18-5 1 9-6 10-8 5h-9z" fill="#6d1620"/><path d="M59 92l6-1 4 5-4 5h-6z" fill="#d9525a"/><path d="M66.500 81.500l3.500 13 4.500-14.500zM60 82l2 4.500 2.300-4.800z" fill="${bone}"/><path d="M68 101l2-7.500 3.500 5z" fill="${bone}"/>`
    : `<path d="M59 80h2l1 4.500 8 1.500 7-3 7-7-3 9-8 5.500-11-1h-3z" fill="${dark}"/><path d="M67.500 87l3 8.500 4-9.500z" fill="${bone}"/>`;
  return `<svg class="chomp ${mood}" viewBox="0 0 120 120" aria-hidden="true">
    ${both(`<path d="${head}" fill="#fff" stroke="#fff" stroke-width="9"/>`)}${both(`<path d="${head}" fill="${navy}" stroke="${navy}" stroke-width="5"/>`)}
    ${both(`<path d="${head}" fill="${fur}"/><path d="M91 22l6 1 2 7-3 7-8-7z" fill="${dark}"/><path d="M92.500 25l3 .8.8 4-2 3-3.600-3.500z" fill="${blond}"/>
      <path d="M67 31l10-5 12 7 9 15 8 14-9-2 4 14-9-3-1 10-6-6 1-14 1-13-9-7-11 1z" fill="${blond}"/><path d="M69 33l8-4 9 6 7 12-6-5-9-6z" fill="${pale}"/>
      <path d="M59 26l5 4 1 14-3 10h-3z" fill="${light}"/>
      <path d="M61 56l8-8 18-7-2 17-9 8-13-1z" fill="${dark}"/>
      <path d="M59 58l6 6 9 4 9 10-1 8-8 8-10 4h-6z" fill="${light}"/><path d="M74 68l8 10-1 8-5-9z" fill="${fur}"/>`)}
    ${both(eye + mouth + `<path d="M59 64h9l5 4-2 6-7 6h-5z" fill="${dark}"/>`)}<path d="M53 66.500h14l2 2H51z" fill="#77675f"/>
    <path d="M60 23L45 21 35 26 29 18 20 20 17 30 20 40 13 51 5 67 15 66 11 81 22 79 22 92 32 89 40 99 51 104h9z" fill="#000" opacity=".13"/></svg>`;
}

// what chomp says. hes never mad at u for eating
export function chompSays({ kcal, goal, proteinLeft, isToday }) {
  if (!kcal) return ["sleepy", isToday ? "What'd you eat today?" : "Nothing logged this day."];
  const part = kcal / goal;
  if (part > 1.1) return ["full", "I'm stuffed! One big day is no big deal."];
  if (part >= 0.9) return ["full", proteinLeft > 10 ? `Almost there. ${proteinLeft} g of protein would top it off.` : "Right around your goal. Nice."];
  if (proteinLeft <= 0) return ["yum", "You hit your protein!"];
  return ["yum", part < 0.35 ? "Good start. Keep it coming." : `${proteinLeft} g of protein to go.`];
}

// ---------- food pictures ----------
// it looks for these words in the food's name. the first match wins, so the picky ones go on top
const PICS = [
  [/^pad (?!thai|see)|^gang |^hot basil|stir fry$|papaya salad/, "🥘"], 
  [/ice cream|soft serve|gelato|sundae|frozen yogurt|sherbet/, "🍦"], [/milkshake|\bshake\b|smoothie|frapp/, "🥤"], [/bubble tea|boba|milk tea|halo-halo|thai (iced )?tea|ice blended/, "🧋"],
  [/pizza|calzone| slice$/, "🍕"], [/hot dog|bratwurst|frank/, "🌭"], [/burger|whopper|big mac|slider/, "🍔"], [/\bfries\b|french fr|tater tot|potato tot/, "🍟"],
  [/burrito|wrap\b|quesadilla|enchilada/, "🌯"], [/taco|nacho/, "🌮"], [/sushi|california roll|sashimi/, "🍣"], [/ramen|pho\b|noodle|lo mein|pad thai|^pad see|khao soi|japchae|myun/, "🍜"],
  [/spaghetti|pasta|penne|lasagna|macaroni|mac and cheese|mac & cheese|ravioli|alfredo|linguine/, "🍝"], [/kimbap/, "🍙"], [/fried rice|bibimbap|cup bap/, "🍚"], [/bento/, "🍱"], [/^frita$/, "🍔"], [/^batido/, "🥤"], [/dumpling|gyoza|potsticker|pierogi|rangoon|wonton$|spring roll|summer roll/, "🥟"], [/curry|tikka|masala/, "🍛"],
  [/jjigae|soondobu|yukgaejang|kalbi tang|ttukbaegi|duk-?\s?bok/, "🍲"], [/soup|chili\b|stew|broth|chowder|bisque/, "🍲"], [/pancake|crepe/, "🥞"], [/waffle/, "🧇"], [/donut|doughnut/, "🍩"], [/cookie|oreo/, "🍪"], [/cupcake|muffin/, "🧁"], [/\bpie\b|cobbler/, "🥧"],
  [/cake|brownie/, "🍰"], [/candy|gummy|skittles/, "🍬"], [/chocolate(?! milk)|m&m|snickers/, "🍫"], [/popcorn/, "🍿"], [/pretzel/, "🥨"], [/croissant|danish/, "🥐"], [/bagel/, "🥯"],
  [/salad(?! dressing)|lettuce|spinach|kale|greens|arugula/, "🥗"], [/reuben|sherman's|tarb's|dave's|benno's|gemini/, "🥪"], [/sandwich|\bsub\b|panini|blt|grilled cheese|hoagie/, "🥪"], [/pita|gyro|falafel|shawarma/, "🥙"],
  [/coffee|latte|espresso|cappuccino|macchiato|mocha|americano|cold brew/, "☕"], [/\btea\b|matcha|chai/, "🍵"], [/beer|\bale\b|lager/, "🍺"], [/\bwine\b/, "🍷"],
  [/coke|cola|pepsi|sprite|soda|fanta|root beer|mountain dew|dr\.? pepper|energy drink|red bull|gatorade|powerade|lemonade|fountain/, "🥤"], [/juice/, "🧃"], [/\bwater\b(?!melon)/, "💧"],
  [/\bribs?\b|pork|beef|steak|brisket|lamb/, "🥩"], [/bacon/, "🥓"], [/chicken|turkey|wings?\b|nugget|tender/, "🍗"], [/shrimp|prawn|lobster|crab/, "🍤"], [/salmon|tuna|fish|tilapia|cod\b/, "🐟"],
  [/\beggs?\b|omelet|frittata/, "🍳"], [/cereal|oatmeal|\boats\b|granola|cheerios/, "🥣"], [/yogurt/, "🥣"], [/peanut|almond|cashew|nuts?\b|pistachio/, "🥜"],
  [/apple/, "🍎"], [/banana/, "🍌"], [/orange|clementine|tangerine/, "🍊"], [/strawberr/, "🍓"], [/blueberr|berries|berry/, "🫐"], [/grape/, "🍇"], [/watermelon/, "🍉"], [/pineapple/, "🍍"], [/mango/, "🥭"], [/peach/, "🍑"], [/\bpears?\b/, "🍐"], [/cherr/, "🍒"], [/lemon|lime/, "🍋"], [/fruit|melon/, "🍉"],
  [/avocado|guac/, "🥑"], [/broccoli|cauliflower/, "🥦"], [/carrot/, "🥕"], [/corn\b/, "🌽"], [/tomato|salsa|marinara|ketchup/, "🍅"], [/potato/, "🥔"], [/pepper/, "🫑"], [/mushroom/, "🍄"], [/onion/, "🧅"], [/cucumber|pickle/, "🥒"], [/bean|lentil|hummus|chickpea|tofu|edamame/, "🫘"],
  [/\brice\b|risotto/, "🍚"], [/bread|toast|\broll\b|\bbun\b|naan|baguette/, "🍞"], [/cheese|parmesan|cheddar|mozzarella/, "🧀"], [/butter/, "🧈"], [/honey|syrup/, "🍯"], [/milk|cream/, "🥛"],
  [/chips|cracker/, "🥨"], [/sauce|dressing|mayo|mustard|aioli|oil\b/, "🥄"], [/vegetable|veggie|zucchini|squash|asparagus/, "🥦"], [/\bham\b|sausage|salami|deli|meat/, "🥩"], [/protein|\bbar\b/, "💪"],
];
export function foodPic(name) {
  const words = String(name).toLowerCase();
  return `<span class="pic" aria-hidden="true">${PICS.find(([look]) => look.test(words))?.[1] || "🍽️"}</span>`;
}
export const MEAL_PICS = { Breakfast: "🍳", Lunch: "🥪", Dinner: "🍝", Snacks: "🍎" };

// ---------- streak and confetti ----------
export function streak(log, today, addDays) {
  const days = new Set(Object.values(log).map((e) => e.date));
  let n = 0, day = days.has(today) ? today : addDays(today, -1);     // today isnt over yet so it cant break it
  while (days.has(day)) { n++; day = addDays(day, -1); }
  return n;
}

const COLORS = ["#ffc72c", "#ff6b5e", "#2f80ed", "#1fb58a", "#9b6bff"];
export function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = document.createElement("div");
  box.className = "confetti";
  box.innerHTML = Array.from({ length: 70 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${COLORS[i % 5]};--x:${Math.random() * 160 - 80}px;--turn:${Math.random() * 900 - 450}deg;animation-delay:${Math.random() * 0.35}s;animation-duration:${1.5 + Math.random()}s"></i>`).join("");
  (document.querySelector("dialog[open]") || document.body).append(box);
  setTimeout(() => box.remove(), 3200);
}
