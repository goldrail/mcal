// fun.js = the stuff that makes it less boring: Maizey the wolverine, food pictures and confetti

// ---------- maizey ----------
// shes a wolverine. mood can be happy, sleepy (nothing logged), yum (eating) or full
export function maizey(mood = "happy") {
  const fur = "#5a3d2e", dark = "#3b271e", tan = "#d9a86c", cream = "#f3d7ae";
  const eyes = { sleepy: '<path stroke="#f3d7ae" d="M39 52q6 5 12 0M69 52q6 5 12 0"/>', full: '<path stroke="#f3d7ae" d="M39 53q6-8 12 0M69 53q6-8 12 0"/>' }[mood]
    || '<g class="eyes" stroke="none"><circle cx="45" cy="51" r="7" fill="#fff"/><circle cx="75" cy="51" r="7" fill="#fff"/><circle cx="46" cy="52" r="4.3" fill="#1d1410"/><circle cx="74" cy="52" r="4.3" fill="#1d1410"/><circle cx="47.6" cy="50.2" r="1.5" fill="#fff"/><circle cx="75.6" cy="50.2" r="1.5" fill="#fff"/></g>';
  const fangs = '<path d="M53 71.5l2 4 2-3.6M63 71.9l2 3.6 2-4" fill="#fff" stroke="none"/>';
  const mouth = { sleepy: '<ellipse cx="60" cy="73" rx="3" ry="3.6" fill="#1d1410" stroke="none"/>', yum: `<path d="M49 70q11 4 22 0q-1 13-11 13T49 70z" fill="#8f2b2b"/><path d="M54 79q6-5 12 0q-2 4-6 4t-6-4z" fill="#ff8a80" stroke="none"/>${fangs}` }[mood] || `<path d="M49 69q5 6 11 1q6 5 11-1"/>${fangs}`;
  const arms = mood === "yum" ? '<path d="M35 96Q20 92 17 78M85 96q15-4 18-18"/>' : '<path d="M36 96q-6 8 6 12M84 96q6 8-6 12"/>';
  return `<svg class="maizey ${mood}" viewBox="0 0 120 120" aria-hidden="true">
    <ellipse cx="60" cy="115" rx="36" ry="4" fill="#14365f" opacity=".18" stroke="none"/>
    <g class="body"><path class="tail" d="M84 104q26 4 24-20" stroke="${dark}" stroke-width="13"/>
    <path d="M32 114c-3-24 8-36 28-36s31 12 28 36z" fill="#14365f" stroke="none"/><path d="M33.5 101q26.5 7 53 0" stroke="#ffc72c" stroke-width="7" stroke-linecap="butt"/>
    <g stroke="#14365f" stroke-width="12">${arms}</g>${mood === "yum" ? `<g fill="${dark}" stroke="none"><circle cx="16.5" cy="75" r="7"/><circle cx="103.5" cy="75" r="7"/></g>` : `<g fill="${dark}" stroke="none"><circle cx="45" cy="108" r="6.5"/><circle cx="75" cy="108" r="6.5"/></g>`}
    <g stroke="none"><circle cx="29" cy="25" r="12" fill="${dark}"/><circle cx="91" cy="25" r="12" fill="${dark}"/><circle cx="30" cy="26" r="6" fill="${tan}"/><circle cx="90" cy="26" r="6" fill="${tan}"/>
      <path d="M60 13c25 0 41 14 41 35 0 8 5 11 3 16-5 1-6 5-10 9-8 9-20 14-34 14s-26-5-34-14c-4-4-5-8-10-9-2-5 3-8 3-16 0-21 16-35 41-35z" fill="${fur}"/>
      <path d="M24 38c8-13 20-14 29-7-9 3-18 10-20 22-1 9 2 16 7 22-9-3-17-11-18-20-1-6 0-12 2-17zM96 38c-8-13-20-14-29-7 9 3 18 10 20 22 1 9-2 16-7 22 9-3 17-11 18-20 1-6 0-12-2-17z" fill="${tan}"/>
      <ellipse cx="60" cy="69" rx="18" ry="14.5" fill="${cream}"/><path d="M52 58h16q3 0 1.5 3-3 6-9.5 6t-9.5-6Q49 58 52 58z" fill="#1d1410"/>
      <g fill="#ff8f7a" opacity=".55"><circle cx="35" cy="65" r="5"/><circle cx="85" cy="65" r="5"/></g></g>
    <g stroke="#1d1410" stroke-width="2.8">${eyes}${mouth}</g></g></svg>`;
}

// what maizey says. shes never mad at u for eating
export function maizeySays({ kcal, goal, proteinLeft, isToday }) {
  if (!kcal) return ["sleepy", isToday ? "*yawn* What'd you eat today?" : "Nothing logged this day."];
  const part = kcal / goal;
  if (part > 1.1) return ["full", "I'm stuffed! One big day is no big deal."];
  if (part >= 0.9) return ["full", proteinLeft > 10 ? `Almost there. ${proteinLeft} g of protein would top it off.` : "Right around your goal. Nice."];
  if (proteinLeft <= 0) return ["yum", "You hit your protein!"];
  return ["yum", part < 0.35 ? "Good start. Keep it coming." : `${proteinLeft} g of protein to go.`];
}

// ---------- food pictures ----------
// it looks for these words in the food's name. the first match wins, so the picky ones go on top
const PICS = [
  [/ice cream|soft serve|gelato|sundae|frozen yogurt|sherbet/, "🍦"], [/milkshake|\bshake\b|smoothie|frapp/, "🥤"], [/bubble tea|boba/, "🧋"],
  [/pizza|calzone/, "🍕"], [/hot dog|bratwurst|frank/, "🌭"], [/burger|whopper|big mac|slider/, "🍔"], [/\bfries\b|french fr|tater tot|potato tot/, "🍟"],
  [/burrito|wrap\b|quesadilla|enchilada/, "🌯"], [/taco|nacho/, "🌮"], [/sushi|california roll|sashimi/, "🍣"], [/ramen|pho\b|noodle|lo mein|pad thai/, "🍜"],
  [/spaghetti|pasta|penne|lasagna|macaroni|mac and cheese|mac & cheese|ravioli|alfredo|linguine/, "🍝"], [/dumpling|gyoza|potsticker|pierogi/, "🥟"], [/curry|tikka|masala/, "🍛"],
  [/soup|chili\b|stew|broth|chowder|bisque/, "🍲"], [/pancake|crepe/, "🥞"], [/waffle/, "🧇"], [/donut|doughnut/, "🍩"], [/cookie|oreo/, "🍪"], [/cupcake|muffin/, "🧁"], [/\bpie\b|cobbler/, "🥧"],
  [/cake|brownie/, "🍰"], [/candy|gummy|skittles/, "🍬"], [/chocolate(?! milk)|m&m|snickers/, "🍫"], [/popcorn/, "🍿"], [/pretzel/, "🥨"], [/croissant|danish/, "🥐"], [/bagel/, "🥯"],
  [/salad(?! dressing)|lettuce|spinach|kale|greens|arugula/, "🥗"], [/sandwich|\bsub\b|panini|blt|grilled cheese|hoagie/, "🥪"], [/pita|gyro|falafel|shawarma/, "🥙"],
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
