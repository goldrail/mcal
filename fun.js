// fun.js = the logo, chomp, the little food drawings, and what the app says at the top of ur day

import { data } from "./store.js";

// the logo is an m made of 2 arches
export const logo = () => `<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8.5" fill="#14365f" stroke="none"/><path d="M8 22.500v-7a4 4 0 0 1 8 0v7" stroke="#fff" stroke-width="3.4"/><path d="M16 15.500a4 4 0 0 1 8 0v7" stroke="#ffc72c" stroke-width="3.4"/></svg>`;

// it never gets mad at u for eating
// gives back [chomps mood, what he says]
export function dayNote({ kcal, goal, proteinLeft, isToday }) {
  if (!kcal) return isToday ? ["happy", "Hey! What did you eat today?"] : ["sleepy", "Nothing logged this day."];
  const part = kcal / goal;
  if (part > 1.1) return ["happy", "A bit over today, and that's okay. One day won't change much."];
  if (part >= 0.9) return proteinLeft > 10 ? ["happy", `Almost there! ${proteinLeft} g of protein to go.`] : ["yum", "Nice, you're right around your goal."];
  if (proteinLeft <= 0) return ["yum", "You hit your protein goal. Nice work!"];
  return ["happy", `${part < 0.5 ? "Good start!" : "Looking good!"} ${proteinLeft} g of protein to go.`];
}

// ---------- chomp ----------
// hes a wolverine cub. mood is happy, yum or sleepy. u can turn him off in settings
const EYES = {
  happy: '<g class="eyes"><circle cx="34" cy="51" r="7.2" fill="#fff"/><circle cx="66" cy="51" r="7.2" fill="#fff"/><circle cx="35" cy="51.5" r="4.9" fill="#1c130d"/><circle cx="65" cy="51.5" r="4.9" fill="#1c130d"/><circle cx="36.8" cy="49.6" r="1.6" fill="#fff"/><circle cx="66.8" cy="49.6" r="1.6" fill="#fff"/></g>',
  yum: '<path d="M27 53q7-9 14 0M59 53q7-9 14 0" stroke="#fff" stroke-width="3.6"/>',
  sleepy: '<path d="M27 51q7 6 14 0M59 51q7 6 14 0" stroke="#fff" stroke-width="3.4"/>',
};
const MOUTHS = {
  happy: '<path d="M43 71q3.500 4 7 0 3.500 4 7 0" stroke="#3a2418" stroke-width="2.600"/>',
  yum: '<path stroke="none" d="M42 70h16q-1 9-8 9t-8-9z" fill="#3a2418"/><path d="M46 77q4-3.500 8 0-1.500 2-4 2t-4-2z" fill="#f08a7a"/>',
  sleepy: '<path d="M46 72.500q4 2 8 0" stroke="#3a2418" stroke-width="2.600"/>',
};
// stuff chomp can wear. u unlock it by logging (REWARDS in streak.js)
const WEAR = {
  beanie: '<path d="M17 37C17 13 33 5 50 5s33 8 33 32z" fill="#2f6fb5"/><path d="M34 9c-5 7-7 15-7 24M50 5v28M66 9c5 7 7 15 7 24" stroke="#245a96" stroke-width="2.500" fill="none"/><rect x="13" y="29" width="74" height="12" rx="6" fill="#ffc72c"/><circle cx="50" cy="4" r="7" fill="#ffc72c"/>',
  shades: '<path d="M18 44h64v4H18z" fill="#15181d"/><path d="M21 44h27v7a12 12 0 0 1-12 11h-3a12 12 0 0 1-12-11zM52 44h27v7a12 12 0 0 1-12 11h-3a12 12 0 0 1-12-11z" fill="#15181d"/><path d="M27 49l6 0M58 49l6 0" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".7"/>',
  headphones: '<path d="M11 50C9 22 27 7 50 7s41 15 39 43" stroke="#e8e9ec" stroke-width="6" fill="none"/><rect x="3" y="42" width="15" height="25" rx="7" fill="#e2573f"/><rect x="82" y="42" width="15" height="25" rx="7" fill="#e2573f"/>',
  chef: '<path d="M27 32c-14-2-15-21 0-22C31-2 45-3 50 3c6-6 20-5 23 7 15 1 14 20 0 22z" fill="#fff"/><path d="M40 14v12M50 12v14M60 14v12" stroke="#d5d8de" stroke-width="2.500" stroke-linecap="round"/><rect x="25" y="25" width="50" height="11" rx="4" fill="#e9ebef"/>',
  party: '<path d="M50-9l19 40q-19 7-38 0z" fill="#8f5fd0"/><path d="M42 8l19 7M36 21l30 11" stroke="#ffc72c" stroke-width="4"/><circle cx="50" cy="-8" r="6" fill="#f47e64"/>',
  grad: '<path d="M27 19h46v14q-23 9-46 0z" fill="#232a36"/><path d="M50-1l43 16-43 16L7 15z" fill="#343d4d"/><path d="M50 15l33 6v15" stroke="#ffc72c" stroke-width="3" fill="none"/><circle cx="83" cy="38" r="4.500" fill="#ffc72c"/>',
  crown: '<path d="M24 32L19 5l16 11L50-3l15 19L81 5l-5 27z" fill="#ffc72c"/><path d="M24 32q26 6 52 0l1-7q-27 6-54 0z" fill="#eba90c"/><circle cx="50" cy="19" r="4" fill="#e2573f"/><circle cx="33" cy="22" r="3" fill="#3f8fd2"/><circle cx="67" cy="22" r="3" fill="#3f8fd2"/>',
};
let on = "";
export const setWear = (key) => { on = key; };
export const chomp = (mood) => (data.settings.noChomp ? "" : drawChomp(mood, on));
export const drawChomp = (mood = "happy", wear = "") => `<svg class="chomp" viewBox="0 0 100 100" stroke="none" aria-hidden="true">
  <circle cx="21" cy="29" r="12" fill="#5a3925"/><circle cx="79" cy="29" r="12" fill="#5a3925"/><circle cx="22" cy="30" r="6" fill="#d9a873"/><circle cx="78" cy="30" r="6" fill="#d9a873"/>
  <path d="M50 17c24 0 40 15 40 36 0 20-17 33-40 33S10 73 10 53c0-21 16-36 40-36z" fill="#5a3925"/>
  <path d="M50 24c14 0 25 5 31 14-8-3-15-2-20 1-4 2-7 3-11 3s-7-1-11-3c-5-3-12-4-20-1 6-9 17-14 31-14z" fill="#e3b680"/>
  <ellipse cx="50" cy="69" rx="18" ry="13" fill="#f0d3a8"/><path d="M43.500 61q6.500-3.500 13 0-1 6-6.500 6.500-5.500-.5-6.500-6.500z" fill="#2a1a12"/>
  ${EYES[mood].replace("<path", '<path fill="none" stroke-linecap="round"')}<g fill="none" stroke-linecap="round">${MOUTHS[mood]}</g>
  <path d="M22 80q28 15 56 0l3 8q-31 16-62 0z" fill="#ffc72c"/><path d="M62 88l10-3 4 12-9 1z" fill="#efb310"/>${WEAR[wear] || ""}</svg>`;

// ---------- food drawings ----------
// [color, the lines]. the color is just what kind of food it is: grain, meat, veg, drink, sweet or other
const ART = {
  plate: ["other", '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/>'],
  pizza: ["grain", '<path d="M3.5 7c5.5-3.5 11.5-3.5 17 0L12 21zM5.5 10.300c4.5-2.5 8.5-2.5 13 0"/><path d="M10 13.500h.01M13.8 13h.01M12 16.800h.01" stroke-width="2.6"/>'],
  burger: ["grain", '<path d="M4 10.500a8 6 0 0 1 16 0zM3.5 14c1.5 0 2 1.2 4 1.200S10 14 12 14s2.5 1.2 4.5 1.2 2.5-1.2 4-1.200M4.5 18h15a2.5 2.5 0 0 1-2.5 2.500H7A2.5 2.5 0 0 1 4.5 18z"/>'],
  sandwich: ["grain", '<path d="M3 11l9-6 9 6zM3 11v2.500h18V11M4 13.500c1.5 2 3 2 4 0 1.3 2 2.7 2 4 0 1.3 2 2.7 2 4 0 1 2 2.5 2 4 0M3.5 16.500v2.500h17v-2.5"/>'],
  taco: ["grain", '<path d="M3 18a9 9 0 0 1 18 0zM5.5 11.500C6 8.5 8 9 9 7c1.5 1.2 3 .5 4-.5 1 1.5 3 1 4 2.5 1.5.5 1.5 1.5 2 3"/><path d="M9 14.500h.01M13 13h.01M16 15.500h.01" stroke-width="2.4"/>'],
  burrito: ["grain", '<path d="M8 21L4 9c-.5-2 1-4 3-4.500l5-1.500c2-.5 3.5.5 4 2.500l3.5 11.500c.5 2-.5 3-2 3.500zM4.5 10.500l12-3.500M6.5 16l12-3.5"/>'],
  hotdog: ["grain", '<path d="M5 16a3.5 3.5 0 0 1-1-5L11 4a3.5 3.5 0 0 1 5 1M8 19a3.5 3.5 0 0 0 5 1l7-7a3.5 3.5 0 0 0-1-5M4.5 19.500a2 2 0 0 1 0-3l12-12a2 2 0 0 1 3 3l-12 12a2 2 0 0 1-3 0z"/>'],
  noodles: ["grain", '<path d="M3 12h18a9 8 0 0 1-5.5 7v1.500h-7V19A9 8 0 0 1 3 12zM7 12V5M10.5 12V4.500M14 12V4M4.5 5.500L20.5 3"/>'],
  bowl: ["grain", '<path d="M3 12h18a9 8 0 0 1-5.5 7v1.500h-7V19A9 8 0 0 1 3 12zM5.5 12c0-3 2-4.5 4-4 1-2 4.5-2 5.5 0 2-.3 3.5 1.5 3.5 4"/>'],
  soup: ["grain", '<path d="M3 12h18a9 8 0 0 1-5.5 7v1.500h-7V19A9 8 0 0 1 3 12zM8 8.500c0-2 1.5-2 1.5-4M13.5 8.500c0-2 1.5-2 1.5-4"/>'],
  bread: ["grain", '<path d="M6 20.500V12a4 4 0 0 1 1-7.500h10A4 4 0 0 1 18 12v8.500z"/>'],
  breakfast: ["grain", '<path d="M4 15.500h16M5 19h14M6 12a6 2.5 0 0 1 12 0 6 2.5 0 0 1-12 0zM6 12v3.500M18 12v3.500M10.5 8.500h3v2h-3z"/>'],
  chicken: ["meat", '<path d="M13.5 14.500c-3 1-6-1.5-5-5C9.5 6 13 3 16.5 3.5 20 4 21 7.5 20 10.500c-1 2.5-3.5 3.5-6.5 4zM9.5 13.500l-4 4M6.5 16.500c-1.5-1-3.5.5-2.5 2 .3.5.8.5 1.2.6 0 .5.2 1 .6 1.3 1.5 1 3-1 2-2.5"/>'],
  meat: ["meat", '<path d="M14 4c4 0 7 3 7 7 0 5-4 5-6 7s-4 2.5-7 2.500S3 18 3 15c0-5 6-11 11-11z"/><circle cx="15" cy="9.5" r="2"/>'],
  fish: ["meat", '<path d="M3 12c3.5-6 11-6 14 0-3 6-10.5 6-14 0zM17 12l4-4v8zM7.5 11h.01"/>'],
  sushi: ["meat", '<ellipse cx="12" cy="8.5" rx="8" ry="4.5"/><path d="M4 8.500v7c0 2.5 3.5 4.5 8 4.500s8-2 8-4.500v-7"/><ellipse cx="12" cy="8.5" rx="3" ry="1.5"/>'],
  egg: ["other", '<path d="M12 3c4 0 7 6 7 10.500a7 7 0 0 1-14 0C5 9 8 3 12 3z"/>'],
  cheese: ["other", '<path d="M3 13L15 5a6 6 0 0 1 6 6v8H3zM3 13h18M8 16.500h.01M15.5 16h.01"/>'],
  beans: ["other", '<path d="M8 4c5-1.5 9 2 8.5 6-.5 3-3 2.5-3.5 5s-2 5-5 5c-3.5 0-4.5-4-3-7 1-2 2.5-2.5 2-5-.2-1.5-.3-3.3 1-4z"/>'],
  salad: ["veg", '<path d="M3 12.500h18a9 8 0 0 1-18 0zM6 12.500c-1.5-3 1-5 3-4 0-3 4-4 5.5-1.5 2.5-1 5 1.5 3.5 5.500M12 12.500V9"/>'],
  veg: ["veg", '<path d="M14.5 9.500c2 2 1 4-1 6L5 20.500c-1 .5-2-.5-1.5-1.500l5-8.500c2-2 4-3 6-1zM15 9l5.5-1M15 9l1-5.500M15 9l4.5-4.500M9 12l2 2"/>'],
  fruit: ["veg", '<path d="M12 8c-2-2-7-1.5-7 4 0 5 3 9 5 9 1 0 1-.5 2-.5s1 .5 2 .5c2 0 5-4 5-9 0-5.5-5-6-7-4zM12 8c0-2 1-4 3-5"/>'],
  sauce: ["other", '<path d="M10 3h4l.5 4C17 8.5 17 10 17 12v7.500a1.5 1.5 0 0 1-1.5 1.500h-7A1.5 1.5 0 0 1 7 19.500V12c0-2 0-3.5 2.5-5zM7 13h10"/>'],
  snack: ["other", '<path d="M6 3h12l-1 3 1 12-1 3H7l-1-3L7 6zM7 6h10M6.5 18h11"/><circle cx="12" cy="12" r="2.5"/>'],
  sweet: ["sweet", '<path d="M12 3a9 9 0 1 0 9 9 4 4 0 0 1-4.5-4.500A4 4 0 0 1 12 3z"/><path d="M8.5 10.500h.01M12.5 14h.01M9 15.500h.01M15.5 16h.01" stroke-width="2.4"/>'],
  cake: ["sweet", '<path d="M5 12l1.5 8.500h11L19 12M4 12a3 3 0 0 1 2.5-4.5 5.5 5 0 0 1 11 0A3 3 0 0 1 20 12zM9.5 15.500l.5 2.500M14.5 15.500l-.5 2.5"/>'],
  icecream: ["sweet", '<path d="M7 11a5 5 0 1 1 10 0M6 11h12l-6 11zM9 11l4.5 8M15 11l-4.5 8"/>'],
  coffee: ["drink", '<path d="M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 11h1.500a2.3 2.3 0 0 1 0 4.500H16M5 21.500h11M9 3v2.500M12.5 3v2.5"/>'],
  drink: ["drink", '<path d="M6 8h12l-1.5 13h-9zM5 8h14M12 8l1.5-5H17M7 13h10"/>'],
  boba: ["drink", '<path d="M6 8h12l-1.5 13h-9zM5 8h14M12 8l1-5.5"/><path d="M9.5 17.800h.01M12.2 18.300h.01M14.7 17.500h.01M11 15h.01" stroke-width="2.5"/>'],
  milk: ["drink", '<path d="M8 3h8v4l2 4v10H6V11l2-4zM8 7h8M6 14h12"/>'],
  beer: ["drink", '<path d="M5 8h11v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM16 10.500h2.500a1.5 1.5 0 0 1 1.5 1.500v4a1.5 1.5 0 0 1-1.5 1.500H16M5 8a2.5 2.5 0 0 1 2.5-4 3.5 3.5 0 0 1 6 0A2.5 2.5 0 0 1 16 8M9 12v5M12 12v5"/>'],
};
// words in a food's name -> which drawing. the first match wins, so the picky ones go on top
const WORDS = [
  [/ice cream|soft serve|gelato|sundae|frozen yogurt|sherbet|cone\b/, "icecream"], [/bubble tea|boba|milk tea|halo-halo/, "boba"],
  [/shake\b|smoothie|frapp|slush|ice blended|batido|ice dragon/, "drink"], [/salad dressing|vinaigrette|(pizza|pasta|burger|taco|chicken|fish|steak|noodle) sauce/, "sauce"], [/hot dog|bratwurst|corn dog/, "hotdog"],
  [/pizza|calzone| slice$/, "pizza"], [/burger|whopper|big mac|slider|^frita$/, "burger"], [/breakfast (sandwich|burrito)|mcmuffin/, "sandwich"],
  [/burrito bowl|cup bap|bibimbap|fried rice|poke\b|bento|stir fry|curry|teriyaki/, "bowl"], [/burrito|wrap\b|quesadilla|enchilada|egg roll|spring roll|gyro|pita\b|shawarma|falafel/, "burrito"],
  [/taco|nacho/, "taco"], [/sushi|california roll|sashimi|kimbap/, "sushi"], [/soup|chili\b|stew|broth|chowder|bisque|jjigae|soondobu|kalbi tang|yukgaejang/, "soup"],
  [/ramen|\bpho\b|noodle|lo mein|chow mein|pad thai|pad see|khao soi|japchae|spaghetti|pasta|penne|lasagna|macaroni|mac (and|&) cheese|ravioli|alfredo|linguine|rigatoni|udon/, "noodles"],
  [/sandwich|\bsub\b|panini|\bblt\b|grilled cheese|hoagie|reuben|cheesesteak|sando/, "sandwich"], [/pancake|waffle|french toast|crepe/, "breakfast"],
  [/cereal|oatmeal|\boats\b|granola(?! bar)|cheerios|parfait|yogurt/, "bowl"], [/cake|brownie|muffin|\bpie\b|pastry|danish|scone|croissant/, "cake"],
  [/cookie|oreo|donut|doughnut|candy|gummy|chocolate(?! milk)|m&m|snickers|churro/, "sweet"], [/chips|popcorn|pretzel|cracker|trail mix|almond(?! milk)|cashew|peanut|\bnuts?\b|pistachio|\bbar\b/, "snack"],
  [/salad|lettuce|kale|spinach|greens\b|arugula|cabbage|slaw/, "salad"], [/latte|coffee|espresso|cappuccino|macchiato|mocha|americano|cold brew|hot chocolate|\bcocoa\b|\btea\b|matcha|chai/, "coffee"],
  [/beer|\bale\b|lager|\bwine\b|vodka|whiskey|cocktail|margarita/, "beer"], [/\bmilk\b|creamer/, "milk"],
  [/coke|cola|pepsi|sprite|soda|soft drink|fanta|mountain dew|dr\.? pepper|energy drink|red bull|gatorade|powerade|lemonade|juice|punch|ginger ale|\bwater\b(?!melon)|agua fresca|sports drink/, "drink"],
  [/sauce|ketchup|mustard|mayo|ranch|syrup|honey|\bjam\b|jelly|dressing|gravy|salsa|\boil\b|hummus|guac|\bdip\b|butter|seasoning/, "sauce"],
  [/wings?\b|chicken|turkey|nugget|tenders?\b/, "chicken"], [/beef|steak|pork|bacon|sausage|\bham\b|\bribs?\b|brisket|lamb|meat|pepperoni|bulgogi|carnitas|barbacoa/, "meat"],
  [/fish|salmon|tuna|tilapia|\bcod\b|shrimp|prawn|crab|lobster/, "fish"], [/\beggs?\b|omelet|frittata/, "egg"], [/cheese|parmesan|cheddar|mozzarella|queso/, "cheese"],
  [/tofu|beans?\b|lentil|chickpea|edamame/, "beans"], [/apple|banana|orange|berr|grape|melon|pineapple|mango|peach|\bpears?\b|fruit|cherr|kiwi|lemon|lime\b/, "fruit"],
  [/broccoli|cauliflower|carrot|\bcorn\b|tomato|potato|fries\b|pepper|mushroom|onion|cucumber|pickle|vegetable|veggie|asparagus|zucchini|squash|avocado|\bpeas\b|kimchi/, "veg"],
  [/\brice\b|risotto|quinoa|bowl/, "bowl"], [/bread|toast|\brolls?\b|\bbuns?\b|naan|baguette|bagel|biscuit|tortilla/, "bread"],
];
export const art = (kind) => { const [color, lines] = ART[kind] || ART.plate; return `<span class="pic ${color}"><svg viewBox="0 0 24 24" aria-hidden="true">${lines}</svg></span>`; };
export function foodPic(name) {
  const low = String(name || "").toLowerCase();
  return art(WORDS.find(([words]) => words.test(low))?.[1]);
}
// restaurants and categories pick theirs by hand
const PLACES = { wing: "chicken", pita: "burrito", bakery: "cake" };
export const placePic = (kind) => art(PLACES[kind] || kind);
export const MEAL_PICS = { Breakfast: art("breakfast"), Lunch: art("sandwich"), Dinner: art("bowl"), Snacks: art("fruit") };
