// fun.js = the stuff that makes it less boring: Mac the bowl, food pictures and confetti

// ---------- mac ----------
// hes a bowl of mac and cheese. full = how much of ur goal u ate, from 0 to 1
export function mac(full = 0.5, mood = "happy") {
  const up = 26 - Math.min(Math.max(full, 0), 1) * 26;     // how far down the noodles are hiding
  const noodle = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-9 5a9 9 0 0 1 18 0" stroke="#e08a00" stroke-width="9"/><path d="M-9 5a9 9 0 0 1 18 0" stroke="#ffc72c" stroke-width="6"/></g>`;
  const eyes = { sleepy: '<path d="M42 78q5 4 10 0M68 78q5 4 10 0"/>', full: '<path d="M42 79q5-6 10 0M68 79q5-6 10 0"/>' }[mood]
    || '<g class="eyes" fill="#fff" stroke="none"><circle cx="47" cy="77" r="4.6"/><circle cx="73" cy="77" r="4.6"/></g>';
  const mouth = { sleepy: '<circle cx="60" cy="87" r="2.4"/>', yum: '<path d="M51 84h18a9 9 0 0 1-18 0z" fill="#ff7a6b"/>', full: '<path d="M53 85q7 7 14 0"/>' }[mood] || '<path d="M52 84q8 9 16 0"/>';
  return `<svg class="mac ${mood}" viewBox="0 0 120 120" aria-hidden="true">
    <ellipse cx="60" cy="113" rx="34" ry="4" fill="#14365f" opacity=".16" stroke="none"/>
    <g class="body">${mood === "sleepy" ? "" : '<path class="steam" d="M46 20q-5-6 0-11M61 15q-5-6 0-11M76 20q-5-6 0-11" stroke="#fff" stroke-width="3.5"/>'}
    <clipPath id="over"><path d="M0 0h120v61H0z"/></clipPath><g clip-path="url(#over)"><g transform="translate(0 ${up})">
      <ellipse cx="60" cy="58" rx="43" ry="17" fill="#ffb300" stroke="none"/>${noodle(33, 47, -20)}${noodle(87, 47, 24)}${noodle(47, 39, 12)}${noodle(73, 38, -14)}${noodle(60, 48, 4)}${noodle(60, 31, -6)}</g></g>
    <path d="M12 58h96c0 27-17 50-48 50S12 85 12 58z" fill="#1f5fbf" stroke="none"/><path d="M20 72c5 21 19 31 40 32" stroke="#4b8bea" stroke-width="4" opacity=".7"/>
    <rect x="8" y="54" width="104" height="10" rx="5" fill="#14365f" stroke="none"/>
    <g fill="#ff8fa3" stroke="none" opacity=".85"><circle cx="37" cy="86" r="4.5"/><circle cx="83" cy="86" r="4.5"/></g>
    <g stroke="#fff" stroke-width="3.2">${eyes}${mouth}</g></g></svg>`;
}

// what mac says. hes never mad at u for eating
export function macSays({ kcal, goal, proteinLeft, isToday }) {
  if (!kcal) return ["sleepy", isToday ? "I'm empty! What'd you eat?" : "Nothing logged this day."];
  const part = kcal / goal;
  if (part > 1.1) return ["full", "Stuffed! One big day is no big deal."];
  if (part >= 0.9) return ["full", proteinLeft > 10 ? `Nearly full. ${proteinLeft} g of protein would top it off.` : "Right around your goal. Nice."];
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
