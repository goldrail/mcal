"""makes data/local.json = restaurants, boba and bakeries around campus

for small places we take the dish off the menu, write down about how much of each ingredient is
in it, and add up the USDA numbers for those. sharetea and the chains post theirs (see campus.py).
so these are ESTIMATES, and the app says so. a real plate could easily be 25% more or less.

to add a dish: find the place in PLACES, copy a line and change it. run it with:
    python3 tools/build_local.py
"""
import json

import campus
import more_places
from build_umich import DATA, write_rows
from split_dish import load_rows

FOOD = load_rows(DATA)
FOOD.update({row[0]: row for row in json.loads((DATA / "survey.json").read_text(encoding="utf-8"))})

OIL, SUGAR, FISH, SOY = "g:04058", "g:19335", "g:06179", "g:16123"

# every ingredient: group, what to call it, {food to copy: grams}
# group decides which buttons u get, like "just the protein" or "no rice"
PIECES = {
    # protein. 4 oz is about what a normal entree comes with
    "chicken": ("protein", "Chicken (4 oz)", {"g:05065": 113}),
    "beef": ("protein", "Beef (4 oz)", {"g:f21101160": 113}),
    "pork": ("protein", "Pork (4 oz)", {"g:f22210300": 113}),
    "shrimp": ("protein", "Shrimp (4 oz)", {"g:15271": 113}),
    "tofu": ("protein", "Fried tofu (4 oz)", {"g:16129": 100}),
    "soft tofu": ("extra", "Soft tofu", {"g:16127": 200}),
    "crispy pork": ("protein", "Crispy pork belly (4 oz)", {"g:f22708020": 113}),
    "fried chicken": ("protein", "Fried chicken pieces (6 oz)", {"g:21422": 170}),
    "bulgogi": ("protein", "Bulgogi (5 oz)", {"g:f21101160": 125, SUGAR: 10, SOY: 15, OIL: 6}),
    "spicy pork": ("protein", "Spicy pork (5 oz)", {"g:10073": 125, "b:0810075550283": 20, OIL: 6}),
    "bbq chicken": ("protein", "BBQ chicken (5 oz)", {"g:f24150220": 125, SUGAR: 8, SOY: 12, OIL: 5}),
    "short rib": ("protein", "Short rib", {"g:f21304200": 170}),
    "ground pork": ("protein", "Ground pork (3 oz)", {"g:f22002000": 85}),
    "spam": ("protein", "Spam and sausage", {"g:f25230530": 80}),
    "seafood": ("protein", "Seafood mix (4 oz)", {"g:15271": 57, "g:f26213120": 57}),
    # extra = counts as food, but its not what u pick with "which protein?"
    "egg": ("extra", "Egg", {"g:01128": 46}),
    "falafel": ("protein", "Falafel (4)", {"g:16138": 100}),
    "shawarma": ("protein", "Chicken shawarma (5 oz)", {"g:f24150220": 142, OIL: 7}),
    "kafta": ("protein", "Kafta (5 oz)", {"g:f23132000": 71, "g:f21500100": 71}),
    "shish kabob": ("protein", "Beef kabob (5 oz)", {"g:13455": 142, OIL: 5}),
    "grape leaves": ("protein", "Stuffed grape leaves (4)", {"g:f58161510": 224}),
    # taco size
    "taco bulgogi": ("protein", "Bulgogi", {"g:f21101160": 45, SUGAR: 4, SOY: 5, OIL: 2}),
    "taco pork": ("protein", "Spicy pork", {"g:10073": 45, "b:0810075550283": 7, OIL: 2}),
    "taco chicken": ("protein", "Chicken", {"g:f24150220": 45, SUGAR: 2, SOY: 4, OIL: 2}),
    "taco tofu": ("protein", "Fried tofu", {"g:16129": 45}),
    "taco shrimp": ("protein", "Shrimp", {"g:15271": 45, OIL: 3}),
    "taco fish": ("protein", "Fried fish", {"g:f26109140": 55}),
    # burgers and deli
    "frita beef": ("protein", "Beef patty (4 oz)", {"g:f21500310": 113}),
    "frita chorizo": ("protein", "Chorizo patty (4 oz)", {"g:f25220710": 113}),
    "frita chicken": ("protein", "Chicken patty (4 oz)", {"g:05065": 113, OIL: 6}),
    "frita bean": ("protein", "Black bean patty", {"u:black-bean-vegetarian-patty-patty": 113}),
    "frita fish": ("protein", "Fish (4 oz)", {"g:f26109140": 113}),
    "blimpy patty": ("protein", "Small beef patty (1.6 oz raw)", {"g:f21500310": 34}),
    "corned beef": ("protein", "Corned beef (5 oz)", {"g:13347": 142}),
    "pastrami": ("protein", "Pastrami (5 oz)", {"g:f25221215": 142}),
    "deli turkey": ("protein", "Turkey (5 oz)", {"g:07081": 142}),
    "deli chicken": ("protein", "Chicken (5 oz)", {"g:05064": 142}),
    "bacon": ("extra", "Bacon (2 slices)", {"g:10862": 23}),
    # carbs
    "rice noodles": ("carbs", "Rice noodles", {"g:20134": 300}),
    "wide noodles": ("carbs", "Wide rice noodles", {"g:20134": 330}),
    "egg noodles": ("carbs", "Egg noodles", {"g:20110": 260}),
    "glass noodles": ("carbs", "Sweet potato noodles", {"g:f56116990": 300}),
    "white rice": ("carbs", "White rice", {"g:f56205008": 300}),
    "small rice": ("carbs", "White rice", {"g:f56205008": 200}),
    "fried rice": ("carbs", "Rice", {"g:f56205008": 400}),
    "sticky rice": ("carbs", "Sticky rice", {"g:f56205190": 200, "g:f42401010": 40, SUGAR: 18}),
    "potato": ("carbs", "Potato", {"g:f71102980": 120}),
    "rice cakes": ("carbs", "Rice cakes", {"b:8801392037078": 280}),
    "ramen": ("carbs", "Ramen noodles", {"g:20110": 180}),
    "tortilla": ("carbs", "Tortilla", {"g:f52215100": 28}),
    "seaweed rice": ("carbs", "Rice and seaweed", {"g:f56205008": 230, "g:f75232000": 4, OIL: 4}),
    "pita": ("carbs", "Pita", {"g:f51109100": 80}),
    "pilaf": ("carbs", "Rice pilaf", {"g:f56205002": 200}),
    "brioche": ("carbs", "Brioche bun", {"g:f51119010": 80}),
    "bun": ("carbs", "Bun", {"u:hamburger-buns-bun": 50}),
    "shoestring": ("carbs", "Shoestring fries on top", {"g:f71401000": 45}),
    "rye": ("carbs", "Rye bread (2 slices)", {"g:18060": 100, "g:01001": 7}),
    "farm bread": ("carbs", "Bread (2 slices)", {"g:18033": 100, "g:01001": 7}),
    "pizza": ("carbs", "Crust", {"g:18033": 85}),
    # veggies
    "sprouts": ("veg", "Bean sprouts and green onion", {"g:f75101000": 50, "g:11291": 10}),
    "chinese broccoli": ("veg", "Chinese broccoli", {"g:11969": 100}),
    "broccoli": ("veg", "Broccoli", {"g:f99997220": 160}),
    "stir veg": ("veg", "Mixed veggies", {"g:f99997220": 60, "g:f99997310": 40, "g:f99997530": 60, "g:11263": 30}),
    "peppers": ("veg", "Peppers and onions", {"u:sauteed-mixed-peppers-onions-1-oz-serving": 85}),
    "curry veg": ("veg", "Bamboo, peppers and basil", {"g:11028": 70, "u:sauteed-mixed-peppers-onions-1-oz-serving": 40}),
    "pineapple": ("veg", "Pineapple", {"g:f63141010": 80}),
    "mango": ("veg", "Mango", {"g:f63129010": 120}),
    "bibim veg": ("veg", "Veggies", {"g:f99997210": 50, "g:f75101000": 50, "g:f99997310": 40, "g:11263": 30, OIL: 5}),
    "kimchi": ("veg", "Kimchi", {"g:f75502520": 100}),
    "soup veg": ("veg", "Veggies", {"g:f99997530": 80, "g:11291": 15, "g:11263": 30}),
    "slaw": ("veg", "Slaw and cilantro", {"g:f99997530": 25, "g:f75113000": 10}),
    "salad": ("veg", "Side salad", {"g:f75113000": 50, "g:f75111000": 20}),
    "lettuce tomato": ("veg", "Lettuce and tomato", {"g:f75113000": 25, "g:11529": 40}),
    "pickles": ("veg", "Pickles", {"g:f75511100": 30}),
    "kraut": ("veg", "Sauerkraut", {"g:11439": 50}),
    "deli slaw": ("veg", "Coleslaw", {"g:f75141000": 60}),
    "avocado": ("veg", "Avocado", {"g:09037": 50}),
    "tabbouli": ("veg", "Tabbouli", {"g:f58175110": 80}),
    "papaya": ("veg", "Green papaya, carrots and tomato", {"g:11124": 40, "g:11529": 60, "g:09226": 150}),
    "grilled onion": ("veg", "Grilled onions", {"g:f75221021": 40}),
    # sauces. most of the oil and sugar is hiding in here
    "pad thai sauce": ("sauce", "Pad Thai sauce and oil", {OIL: 26, SUGAR: 24, FISH: 25}),
    "soy stir sauce": ("sauce", "Sauce and oil", {OIL: 26, SUGAR: 12, SOY: 20, "g:06176": 20}),
    "light stir sauce": ("sauce", "Sauce and oil", {OIL: 20, SUGAR: 8, SOY: 18, "g:06176": 18}),
    "rice oil": ("sauce", "Oil and sauce", {OIL: 24, SOY: 20, SUGAR: 5}),
    "coconut curry": ("sauce", "Coconut curry sauce", {"g:f42401010": 200, "b:0016229906207": 30, SUGAR: 10, OIL: 5}),
    "thick curry": ("sauce", "Coconut curry sauce", {"g:f42401010": 200, "b:0016229906207": 35, SUGAR: 14, OIL: 8, "g:f42111000": 20}),
    "curry coating": ("sauce", "Curry sauce and oil", {"g:f42401010": 90, "b:0016229906207": 20, SUGAR: 12, OIL: 16, FISH: 10}),
    "peanut sauce": ("sauce", "Peanut sauce", {"g:f42204050": 120}),
    "peanuts": ("sauce", "Crushed peanuts", {"g:f42111000": 15}),
    "cashews": ("sauce", "Cashews", {"g:f42104000": 30}),
    "sweet sauce": ("sauce", "Sweet and spicy sauce", {"g:f91361010": 90, OIL: 8}),
    "honey sauce": ("sauce", "Honey sauce", {"g:19296": 45, SOY: 15}),
    "lime dressing": ("sauce", "Lime dressing", {FISH: 20, SUGAR: 14}),
    "coconut top": ("sauce", "Coconut cream", {"g:f42401010": 40, SUGAR: 6}),
    "crispy noodles": ("carbs", "Crispy noodles on top", {"g:f54336100": 15}),
    "gochujang": ("sauce", "Gochujang sauce", {"b:0810075550283": 30, OIL: 5}),
    "rice cake sauce": ("sauce", "Spicy sauce, fish cake and egg", {SUGAR: 8, "g:01128": 46, "g:06194": 100}),
    "rose sauce": ("sauce", "Rose cream sauce", {"g:01053": 60, "g:01077": 60, "b:0810075550283": 10, "g:01128": 46}),
    "japchae sauce": ("sauce", "Sesame oil and soy sauce", {OIL: 20, SUGAR: 14, SOY: 30}),
    "stew broth": ("sauce", "Spicy broth", {"g:06194": 400, OIL: 10, "b:0810075550283": 12}),
    "clear broth": ("sauce", "Broth", {"g:06194": 500, OIL: 5}),
    "bean broth": ("sauce", "Soybean paste broth", {"g:06194": 400, "g:16112": 40}),
    "korean glaze": ("sauce", "Sweet spicy glaze", {"b:0810075550283": 25, "g:19296": 20}),
    "taco sauce": ("sauce", "Spicy mayo", {"u:mayonnaise-tablespoon": 9}),
    "tahini": ("sauce", "Tahini sauce", {"g:f43103300": 22}),
    "garlic yogurt": ("sauce", "Garlic yogurt", {"g:f11411100": 50, OIL: 4}),
    "cucumber yogurt": ("sauce", "Yogurt and cucumber", {"g:f11440060": 60}),
    "hummus": ("sauce", "Hummus", {"g:f41205070": 80}),
    "baba": ("sauce", "Baba ghanoug", {"g:f75217010": 60, "g:f43103300": 12, OIL: 3}),
    "frita mayo": ("sauce", "Chipotle mayo", {"u:mayonnaise-tablespoon": 20}),
    "russian": ("sauce", "Russian dressing", {"g:f83109000": 40}),
    "pesto": ("sauce", "Pesto", {"g:f81302070": 30}),
    "ranch": ("sauce", "Ranch", {"u:ranch-dressing-1-oz-serving": 40}),
    "mustard": ("sauce", "Mustard", {"g:02046": 15}),
    "marinara": ("sauce", "Tomato sauce", {"u:marinara-sauce-1-2-cup": 45}),
    "swiss": ("cheese", "Swiss cheese", {"g:01040": 42}),
    "muenster": ("cheese", "Cheese", {"g:01026": 42}),
    "pizza cheese": ("cheese", "Cheese", {"g:01027": 45}),
    "white cheese": ("cheese", "Cheeses", {"g:01027": 45, "g:01036": 40}),
    "burger cheese": ("cheese", "Cheese (1 slice)", {"g:f14410110": 21}),
    "mozz": ("cheese", "Mozzarella", {"g:01026": 60}),
    "pepperoni": ("protein", "Pepperoni", {"g:07057": 20}),
    # stuff in drinks
    "boba": ("carbs", "Boba", {"g:20068": 50}),
    "pudding": ("top", "Pudding", {"g:f13210300": 80}),
    "lychee jelly": ("top", "Lychee jelly", {"g:f91501010": 80}),
    "aloe": ("top", "Aloe", {"g:f91501010": 60}),
    "red bean": ("top", "Red bean", {"g:16003": 60}),
    "cream cap": ("top", "Cream cap", {"g:f12140000": 40}),
    "scoop": ("top", "Ice cream scoop", {"g:19095": 66}),
    "milk tea base": ("base", "Tea and creamer", {"g:14355": 350, "g:f12210400": 45}),
    "milk base": ("base", "Tea and milk", {"g:14355": 200, "g:01077": 200}),
    "tea base": ("base", "Tea", {"g:14355": 450}),
    "fruit base": ("base", "Tea and fruit syrup", {"g:14355": 400, SUGAR: 25}),
    "taro base": ("base", "Taro and creamer", {"g:14355": 350, "g:f12210420": 65}),
    "matcha base": ("base", "Matcha and milk", {"b:0810232020178": 4, "g:01077": 300}),
    "slush base": ("base", "Fruit and ice", {"g:f63129010": 150, SUGAR: 25}),
    "drink sugar": ("sugar", "Sugar", {SUGAR: 40}),
    "brown sugar": ("sugar", "Brown sugar", {"g:19334": 45}),
    "latte sugar": ("sugar", "Syrup", {SUGAR: 24}),
    "espresso milk": ("base", "Espresso and milk", {"g:14210": 60, "g:01077": 280}),
    "coffee milk": ("base", "Coffee and milk", {"g:14209": 250, "g:01077": 80}),
    "sesame cream": ("top", "Black sesame cream", {"g:f12140000": 45, "g:f43103300": 10, SUGAR: 6}),
    "coconut cream": ("top", "Coconut cream", {"g:f42402010": 45, "g:f12140000": 20}),
    "biscoff": ("top", "Biscoff cream", {"b:0021788516941": 22, "g:f12140000": 30}),
    "tiramisu cream": ("top", "Tiramisu cream", {"g:f12140000": 45, SUGAR: 6}),
    "thai tea base": ("base", "Thai tea", {"g:14355": 280}),
    "thai coffee base": ("base", "Coffee", {"g:14209": 280}),
    "condensed": ("sugar", "Condensed milk", {"g:01095": 60}),
}
MEATS = ["chicken", "beef", "pork", "shrimp", "tofu"]


def one(id, grams):   # a food we can just copy, like 4 spring rolls
    return {id: grams}


def main_dish(name, *has, meats=MEATS, words="", extra=()):
    """a dish where u pick the protein. it starts with the first one"""
    starts = {**{m: int(i == 0) for i, m in enumerate(meats)}, **dict.fromkeys(has, 1), **dict.fromkeys(extra, 0)}
    return name, words, starts, "1 order"


def dish(name, *has, options=(), words="", unit="1 order", **counts):
    return name, words, {**dict.fromkeys(has, 1), **counts, **dict.fromkeys(options, 0)}, unit


def drink(name, base, *has, sugar="drink sugar", words=""):
    tops = [t for t in ["boba", "pudding", "lychee jelly", "aloe", "red bean", "cream cap"] if t not in has]
    return name, words + " boba bubble tea", {base: 1, **({sugar: 1} if sugar else {}), **dict.fromkeys(has, 1), **dict.fromkeys(tops, 0)}, "cup"


def latte(name, *has, base="espresso milk", sugar="latte sugar"):
    return name, "coffee drink iced hot", {base: 1, sugar: 1, **dict.fromkeys(has, 1)}, "cup"


KOREAN = ["bulgogi", "spicy pork", "bbq chicken", "fried chicken", "tofu"]
TACO = ["taco bulgogi", "taco pork", "taco chicken", "taco tofu", "taco shrimp", "taco fish"]
FRITAS = ["frita beef", "frita chorizo", "frita chicken", "frita bean", "frita fish"]

# place, address, picture, foods. a food is either one of the helpers above,
# or (name, {food: grams}, how its sold) for stuff thats just 1 thing
PLACES = [
    ("No Thai!", "1300 S University Ave", "🍜", [
        main_dish("Pad Thai", "rice noodles", "egg", "sprouts", "pad thai sauce", "peanuts"),
        main_dish("Pad See Ew", "wide noodles", "egg", "chinese broccoli", "soy stir sauce", words="pad seeyu"),
        main_dish("Drunken Noodles", "wide noodles", "peppers", "stir veg", "soy stir sauce", words="pad kee mao"),
        main_dish("Pad Thai Curry", "rice noodles", "egg", "sprouts", "curry coating", "peanuts"),
        main_dish("Pad Prik", "white rice", "peppers", "light stir sauce", words="pepper stir fry"),
        main_dish("Pad Cashew", "white rice", "peppers", "cashews", "light stir sauce", words="cashew chicken"),
        main_dish("Pad Kana", "white rice", "broccoli", "light stir sauce", words="broccoli"),
        main_dish("Pad Pak", "white rice", "stir veg", "light stir sauce", words="mixed vegetables"),
        main_dish("Pad Basil", "white rice", "peppers", "light stir sauce", words="thai basil"),
        main_dish("Green Curry", "white rice", "curry veg", "coconut curry"),
        main_dish("Gang Ped (red curry)", "white rice", "curry veg", "coconut curry"),
        main_dish("Gang Pak (veggie curry)", "white rice", "stir veg", "coconut curry"),
        main_dish("Potato Curry", "white rice", "potato", "thick curry"),
        dish("Sweet & Spicy Chicken", "fried chicken", "white rice", "peppers", "sweet sauce"),
        main_dish("No Thai Fried Rice", "fried rice", "egg", "stir veg", "rice oil"),
        main_dish("Curry Fried Rice", "fried rice", "egg", "stir veg", "rice oil"),
        main_dish("Drunken Fried Rice", "fried rice", "egg", "peppers", "rice oil"),
        ("Veggie Spring Roll", one("g:f58110110", 64), "1 roll"),
        ("Crab Wonton", {"g:f58111110": 18, "g:01017": 8}, "1 piece"),
    ]),
    ("Eat Thai", "332 S Main St", "🍛", [
        main_dish("Pad Thai", "rice noodles", "egg", "sprouts", "pad thai sauce", "peanuts"),
        main_dish("Drunken Noodle", "wide noodles", "peppers", "stir veg", "soy stir sauce", words="pad kee mao"),
        main_dish("Pad See-ew", "wide noodles", "egg", "chinese broccoli", "soy stir sauce", words="pad see ew"),
        main_dish("Pad Thai Curry", "rice noodles", "egg", "sprouts", "curry coating", "peanuts"),
        main_dish("Khao Soi", "egg noodles", "coconut curry", "crispy noodles", words="curry noodle soup"),
        main_dish("Thai Fried Rice", "fried rice", "egg", "stir veg", "rice oil"),
        main_dish("Basil Fried Rice", "fried rice", "egg", "peppers", "rice oil"),
        main_dish("Pineapple Fried Rice", "fried rice", "egg", "pineapple", "cashews", "rice oil"),
        main_dish("Curry Fried Rice", "fried rice", "egg", "stir veg", "rice oil"),
        main_dish("Red Curry", "white rice", "curry veg", "coconut curry"),
        main_dish("Green Curry", "white rice", "curry veg", "coconut curry"),
        main_dish("Massaman Curry", "white rice", "potato", "thick curry"),
        main_dish("Yellow Curry", "white rice", "potato", "coconut curry"),
        main_dish("Mango Curry", "white rice", "mango", "peppers", "coconut curry"),
        main_dish("Panang Curry", "white rice", "peppers", "thick curry"),
        main_dish("Peanut Curry", "white rice", "broccoli", "thick curry"),
        main_dish("Hot Basil", "white rice", "peppers", "light stir sauce"),
        main_dish("Ginger Stir Fry", "white rice", "stir veg", "light stir sauce"),
        main_dish("Garlic Stir Fry", "white rice", "broccoli", "light stir sauce"),
        main_dish("Cashew Nut Stir Fry", "white rice", "peppers", "cashews", "light stir sauce"),
        main_dish("Broccoli Stir Fry", "white rice", "broccoli", "light stir sauce"),
        main_dish("Sweet and Sour", "white rice", "peppers", "pineapple", "sweet sauce"),
        dish("Honey Chicken", "fried chicken", "white rice", "honey sauce"),
        dish("Hot Basil Crispy Pork", "crispy pork", "white rice", "peppers", "light stir sauce"),
        ("Pho", one("g:f28310330", 900), "1 bowl"),
        main_dish("Tom Yum Soup", "soup veg", "clear broth", words="hot and sour", extra=["white rice"]),
        main_dish("Coconut Soup", "soup veg", "coconut curry", words="tom kha", extra=["white rice"]),
        ("Wonton Soup", one("g:f58408010", 480), "1 bowl"),
        dish("Papaya Salad", "papaya", "lime dressing", "peanuts", words="som tum"),
        dish("Grilled Beef Salad", "beef", "salad", "peppers", "lime dressing"),
        ("Veggie Spring Roll", one("g:f58110110", 64), "1 roll"),
        ("Summer Roll", {"g:20134": 50, "g:15271": 20, "g:f75113000": 20, "g:20061": 8}, "1 roll"),
        ("Crab Rangoon", {"g:f58111110": 18, "g:01017": 8}, "1 piece"),
        ("Roti Canai with curry dip", {"g:f51300175": 90, OIL: 10, "g:f81312100": 80}, "1 order"),
        ("Fried Calamari", one("g:f26213140", 170), "1 order"),
        ("Steamed Dumplings", one("g:f58112510", 25), "1 dumpling"),
        ("Fried Pork Belly", one("g:f22708020", 150), "1 order"),
        ("Tofu Triangles", one("g:16129", 150), "1 order"),
        ("Chicken Wing", one("g:f24167230", 55), "1 wing"),
        dish("Mango Sticky Rice", "sticky rice", "mango", "coconut top", words="dessert"),
        ("Fried Banana with ice cream", {"g:09040": 120, "g:f54336100": 30, OIL: 12, "g:19095": 66}, "1 order"),
        ("Thai Iced Tea", ["thai tea base", "condensed"], "cup"),
        ("Thai Iced Coffee", ["thai coffee base", "condensed"], "cup"),
    ]),
    ("Hola Seoul", "715 N University Ave", "🌮", [
        *[(f"{n} Taco", "korean taco", {**dict.fromkeys(["tortilla", "slaw", "taco sauce"], 1), **{t: int(t == k) for t in TACO}}, "1 taco")
          for n, k in [("Bulgogi", "taco bulgogi"), ("Spicy Pork", "taco pork"), ("Chicken", "taco chicken"), ("Tofu", "taco tofu"), ("Shrimp", "taco shrimp"), ("Fish", "taco fish")]],
        main_dish("Cup Bap", "white rice", "salad", "gochujang", meats=KOREAN, words="cupbap rice bowl", extra=["egg", "kimchi"]),
        main_dish("Bibimbap", "white rice", "bibim veg", "egg", "gochujang", meats=KOREAN),
        ("Kimbap", {"g:f56205008": 230, "g:f75232000": 4, "g:01128": 35, "g:f99997310": 30, "g:f21101160": 40, OIL: 6}, "1 roll"),
        main_dish("Bento Box", "small rice", "japchae side", "salad", "kimchi", meats=KOREAN, words="lunch box"),
        ("Korean Fried Chicken Wing", {"g:f24167230": 55, "b:0810075550283": 5, "g:19296": 4}, "1 wing"),
        dish("Boneless Korean Fried Chicken", "fried chicken", "korean glaze"),
        dish("Popcorn Chicken", "fried chicken", options=["korean glaze"]),
        dish("Dukbokki", "rice cakes", "rice cake sauce", words="tteokbokki spicy rice cakes"),
        dish("Rose Dukbokki", "rice cakes", "rose sauce", words="tteokbokki cream rice cakes"),
        dish("Japchae", "glass noodles", "bibim veg", "japchae sauce", options=["bulgogi", "tofu"], words="glass noodles"),
        ("Fried Dumplings", one("g:f58111110", 25), "1 dumpling"),
        ("Korean Corn Dog", {"g:f27560300": 130, SUGAR: 6}, "1 corn dog"),
        ("Kimchi Fries", {"g:f71401000": 220, "g:f75502520": 80, "u:mayonnaise-tablespoon": 20, "g:01009": 28}, "1 order"),
        ("Honey Butter Fries", {"g:f71401000": 220, "g:19296": 15, "g:01001": 12}, "1 order"),
    ]),
    ("The Seoul", "620 E Liberty St", "🍲", [
        main_dish("Bento", "small rice", "japchae side", "salad", "kimchi", meats=KOREAN, words="lunch box bulgogi"),
        main_dish("Bibimbap", "white rice", "bibim veg", "egg", "gochujang", meats=KOREAN),
        dish("Kimchi Fried Rice", "fried rice", "kimchi", "egg", "rice oil", options=["bulgogi", "spam", "tofu"]),
        dish("Japchae", "glass noodles", "bibim veg", "japchae sauce", options=["bulgogi", "tofu"], words="glass noodles"),
        dish("Kimchi Jjigae", "ground pork", "kimchi", "soft tofu", "stew broth", "small rice", words="stew soup"),
        dish("Budae Jjigae", "spam", "ramen", "kimchi", "soup veg", "stew broth", options=["small rice"], words="army stew soup"),
        dish("Soondobu", "soft tofu", "egg", "soup veg", "stew broth", "small rice", options=["seafood", "beef", "pork"], words="soft tofu stew sundubu jjigae"),
        dish("Yukgaejang", "beef", "soup veg", "stew broth", "small rice", words="spicy beef soup"),
        dish("Kalbi Tang", "short rib", "clear broth", "small rice", words="galbitang short rib soup"),
        dish("Bulgogi Ttukbaegi", "bulgogi", "soup veg", "clear broth", "small rice", words="hot pot"),
        dish("Doenjang Jjigae", "soft tofu", "soup veg", "bean broth", "small rice", words="soybean stew"),
        ("Dumpling Soup", {"g:f58112510": 200, "g:06194": 450, "g:01128": 30}, "1 bowl"),
        ("Seafood Pancake", {"g:20081": 90, "g:15271": 60, "g:f26213120": 40, "g:11291": 60, "g:01128": 46, OIL: 30}, "whole pancake"),
        ("Kimchi Pancake", {"g:20081": 90, "g:f75502520": 120, "g:01128": 46, OIL: 30}, "whole pancake"),
        ("Tang Soo Yook", {"g:f22210300": 200, "g:20027": 50, OIL: 35, "g:f91361010": 150}, "1 order"),
        dish("Duk-bok-ki", "rice cakes", "rice cake sauce", words="dukbokki tteokbokki spicy rice cakes"),
        dish("Rose Duk Bok Ki", "rice cakes", "rose sauce", words="dukbokki tteokbokki cream rice cakes"),
        dish("Popcorn Chicken", "fried chicken", options=["korean glaze"]),
        ("Steamed Egg", {"g:01129": 150, "g:06194": 120, OIL: 3}, "1 bowl"),
        ("Bossam", {"g:f22708020": 220, "g:f75502520": 100, "g:f75113000": 50}, "1 order"),
        dish("Spicy Seafood Myun", "seafood", "egg noodles", "soup veg", "stew broth", words="jjamppong noodle soup"),
    ]),
    ("Ondo Bakery", "324 S State St", "🥐", [
        ("Matcha Cream Donut", {"g:f53521110": 65, "g:f12140000": 40, "g:f13210300": 20, SUGAR: 8}, "1 donut"),
        ("Earl Grey New York Roll", {"g:f51166000": 90, "g:f13210300": 35, "g:f12140000": 20, SUGAR: 10}, "1 roll"),
        ("Fruit Cream Danish", {"g:f53510000": 75, "g:f12140000": 30, "g:09316": 40, SUGAR: 6}, "1 danish"),
        ("Croissant", one("g:f51166000", 67), "1 croissant"),
        latte("Latte", sugar="latte sugar"),
        latte("Biscoff Latte", "biscoff"),
        latte("Black Sesame Cream Latte", "sesame cream"),
        latte("Coconut Cream Latte", "coconut cream"),
        latte("Tiramisu Latte", "tiramisu cream"),
        latte("Raspberry Matcha Latte", base="matcha base"),
    ]),
    ("Sharetea", "310 S State St", "🧋", "chart"),
    ("Any boba shop", "UniTea, Quickly, CoCo, Jasmine, Moge Tee and others", "🧋", [
        drink("Milk tea with boba", "milk tea base", "boba", words="pearl black green oolong unitea quickly coco jasmine moge tee"),
        drink("Milk tea with fresh milk", "milk base", words="unitea quickly coco jasmine moge tee"),
        drink("Brown sugar boba milk", "milk base", "boba", sugar="brown sugar", words="tiger unitea quickly coco jasmine moge tee"),
        drink("Taro milk tea", "taro base", "boba", words="unitea quickly coco jasmine moge tee"),
        drink("Thai milk tea", "milk tea base", "boba", words="unitea quickly coco jasmine moge tee"),
        drink("Matcha latte", "matcha base", words="green tea unitea quickly coco jasmine moge tee"),
        drink("Fruit tea", "fruit base", words="mango peach passion lychee strawberry unitea quickly coco jasmine moge tee"),
        drink("Plain iced tea", "tea base", words="black green oolong jasmine unitea quickly coco moge tee"),
        drink("Fruit slush", "slush base", words="smoothie mango strawberry unitea quickly coco jasmine moge tee"),
    ]),
    ("Frita Batidos", "117 W Washington St", "🍔", [
        main_dish("Frita", "brioche", "shoestring", "frita mayo", meats=FRITAS, words="cuban burger", extra=["burger cheese", "egg", "avocado", "bacon"]),
        ("Garlic Cilantro Fries", {"g:f71401000": 200, OIL: 8}, "1 order"),
        ("Twice Fried Plantains", one("g:09446", 180), "1 order"),
        ("Churros", one("g:f53520200", 45), "1 churro"),
        ("Batido", {"g:19095": 130, "g:01077": 150, "g:01095": 40, "g:f63129010": 60}, "1 shake"),
    ]),
    ("Jerusalem Garden", "314 E Liberty St", "🥙", [
        dish("Falafel Sandwich", "falafel", "pita", "lettuce tomato", "tahini", options=["hummus", "cucumber yogurt", "baba"]),
        dish("Chicken Shawarma Sandwich", "shawarma", "pita", "pickles", "garlic yogurt", options=["hummus"]),
        dish("Kafta Kabob Sandwich", "kafta", "pita", "hummus", "lettuce tomato"),
        dish("Beef Shish Kabob Sandwich", "shish kabob", "pita", "hummus", "peppers"),
        dish("Hummus Sandwich", "pita", "lettuce tomato", "tahini", hummus=2),
        dish("Falafel Plate", "falafel", "pilaf", "hummus", "salad", options=["pita", "tabbouli"]),
        dish("Chicken Shawarma Plate", "shawarma", "pilaf", "garlic yogurt", "salad", options=["hummus", "pita", "tabbouli"]),
        dish("Kafta Kabob Plate", "kafta", "pilaf", "baba", "salad", options=["hummus", "pita", "tabbouli"]),
        dish("Shish Kabob Plate", "shish kabob", "pilaf", "hummus", "peppers", options=["pita", "tabbouli"]),
        dish("Stuffed Grape Leaves Plate", "grape leaves", "pilaf", "hummus", "salad", options=["pita", "tabbouli"]),
        ("Falafel", one("g:16138", 25), "1 piece"),
        ("Hummus", one("g:f41205070", 120), "1 side"),
        ("Tabbouli", one("g:f58175110", 150), "1 side"),
        ("Rice Pilaf", one("g:f56205002", 160), "1 side"),
        ("Lentil Soup", one("g:06620", 300), "1 bowl"),
        ("Baklava", one("g:f53441110", 60), "1 piece"),
        ("Rice Pudding", one("g:f13210410", 150), "1 cup"),
    ]),
    ("Joe's Pizza", "1107 S University Ave", "🍕", [
        dish("Cheese Slice", "pizza", "marinara", "pizza cheese", options=["pepperoni"], unit="1 slice"),
        dish("Pepperoni Slice", "pepperoni", "pizza", "marinara", "pizza cheese", unit="1 slice"),
        dish("Fresh Mozzarella Slice", "pizza", "marinara", "mozz", options=["pepperoni"], unit="1 slice"),
        dish("White Cheese Slice", "pizza", "white cheese", unit="1 slice", words="ricotta"),
        ("Sicilian Square Slice", {"g:18033": 120, "u:marinara-sauce-1-2-cup": 50, "g:01027": 50, OIL: 6}, "1 slice"),
    ]),
    ("Blimpy Burger", "304 S Ashley St", "🍔", [
        *[dish(f"{n} Burger", "bun", options=["burger cheese", "grilled onion", "bacon", "egg", "lettuce tomato", "pickles"], words="krazy jims", unit="1 burger", **{"blimpy patty": c})
          for n, c in [("Double", 2), ("Triple", 3), ("Quad", 4), ("Quint", 5)]],
        ("Steak Fries", one("g:f71401000", 180), "1 order"),
        ("Onion Rings", one("g:f75415022", 130), "1 order"),
        ("Fried Mushrooms", one("g:f75414030", 135), "1 order"),
    ]),
    ("Zingerman's Deli", "422 Detroit St", "🥪", [
        dish("#2 Zingerman's Reuben", "corned beef", "rye", "kraut", "russian", "swiss"),
        dish("#48 Binny's Brooklyn Reuben", "pastrami", "rye", "kraut", "russian", "swiss"),
        dish("#18 Georgia Reuben", "deli turkey", "rye", "deli slaw", "russian", "swiss"),
        dish("#13 Sherman's Sure Choice", "corned beef", "rye", "deli slaw", "russian", "swiss"),
        dish("#73 Tarb's Tenacious Tenure", "deli turkey", "farm bread", "avocado", "russian", "muenster"),
        dish("#74 Dave's Open Road", "deli chicken", "bacon", "farm bread", "lettuce tomato", "ranch", "muenster"),
        dish("#84 Benno's Birdie", "deli chicken", "farm bread", "pesto", "mozz"),
        dish("#55 Gemini Rocks the House", "farm bread", "lettuce tomato", "pesto", "mozz"),
        ("Potato Salad", one("g:22971", 170), "1 side"),
        ("Coleslaw", one("g:f75141000", 170), "1 side"),
        ("Potato Chips", one("g:f71200010", 42), "small bag"),
    ]),
]
PIECES["japchae side"] = ("carbs", "Side of japchae", {"g:f56116990": 80, OIL: 5, SUGAR: 4, SOY: 8})

PIECES.update({**campus.PIECES, **more_places.PIECES})
# the emoji just says what kind of place it is, so the app can draw its own picture
KIND = {"🍜": "noodles", "🍛": "bowl", "🍲": "soup", "🌮": "taco", "🍕": "pizza", "🧋": "boba", "🍔": "burger", "🥪": "sandwich", "🥐": "bakery", "🥙": "pita"}

# sharetea's own numbers for a large with 100% sugar: calories, protein, carbs, fat, sugar, sodium.
# they dont say how much is boba and how much is sugar, so we estimate that part
SHARETEA = """
Classic Pearl Black Milk Tea|807|4|153|19.9|42|166
Classic Pearl Green Milk Tea|808|4|154|19.6|45|164
Classic Pearl Oolong Milk Tea|808|4|154|19.6|45|164
Honey Pearl Milk Tea|892|4|175|19.6|64|164
Coffee Creama|768|2|99|40.4|52|471
Coffee Milk Tea with Coffee Jelly|584|4|92|22.2|59|145
Hokkaido Pearl Milk Tea|758|4|150|15.8|46|314
Thai Pearl Milk Tea|980|4|202|17.3|85|152
Taro Pearl Milk Tea|964|4|182|24.4|52|186
Mango Green Milk Tea|602|4|114|14.4|92|83
Golden Retriever|753|0|144|19.7|75|172
Coconut Pearl Black Milk Tea|781|4|160|13.9|57|110
Coconut Pearl Green Milk Tea|781|4|160|13.9|57|110
Black Tea|216|0|54|0|50|
Green Tea|216|0|54|0||
Oolong Tea|216|0|54|0||
Honey Black Tea|262|0|66|0||
Honey Green Tea|262|0|66|0||
Honey Oolong Tea|262|0|66|0||
Mango Green Tea|400|0|100|0||
Passion Chess|543|0|135|0||
Berry Lychee Burst|404|0|101|0||
Peach Tea with Honey Jelly|468|0|117|0||
Mango Passion Fruit Tea|472|0|118|0||
Honey Lemonade|282|0|72|0||
Tiger Boba|713|6|145|12|56|
Strawberry Coconut|568|2|98|19||
Strawberry Coconut Ice Blended|518|2|113|6||
Halo-Halo|768|4|158|13||
Halo-Halo Ice Blended|799|4|158|17||
Wintermelon Lemonade|377|0|96|0||
Wintermelon Lemonade Ice Blended|497|0|126|0||
Matcha Pearl Milk Tea|822|4|167|15||
Matcha with Fresh Milk|402|7|79|6||
Strawberry Matcha with Fresh Milk|532|7|111|7||
Mango Matcha with Fresh Milk|557|7|117|7||
Matcha Ice Blended|635|4|120|15||
Oreo Ice Blended with Pearl|990|2|186|26||
Taro Ice Blended with Pudding|654|2|115|21||
Thai Tea Ice Blended with Pearl|803|0|173|12||
Coffee Ice Blended with Ice Cream|635|3|102|24||
Mango Ice Blended with Ice Cream|553|3|119|7||
Strawberry Ice Blended with Lychee Jelly and Ice Cream|515|3|109|7||
Peach Tea Ice Blended with Lychee Jelly|526|0|131|0||
Lava Flow|395|0|99|0||
"""


def add_up(recipe):
    """adds up the 8 nutrition numbers for {food: grams}"""
    total = [0] * 8
    for id, grams in recipe.items():
        row = FOOD[id]
        for k, n in enumerate(row[4:12]):
            total[k] += (n or 0) * grams / row[3]
    return total


def slug(*names):
    return "l:" + "-".join("".join(c if c.isalnum() else " " for c in " ".join(names).lower()).split())


def cups(grams):   # nobody posts cup sizes, so these are just the usual ones
    return [["Large cup (about 700 ml)", grams], ["Medium cup (about 500 ml)", round(grams * 5 / 7)]]


def from_pieces(place, name, words, pieces, unit):
    parts, total, grams = [], [0] * 8, 0
    for key, count in pieces.items():
        group, label, recipe = PIECES[key]
        nums = add_up(recipe)
        parts.append([group, label, *[round(n, 1) for n in nums], count])
        total = [t + n * count for t, n in zip(total, nums)]
        grams += sum(recipe.values()) * count
    grams = round(grams)
    units = cups(grams) if unit == "cup" else [[unit, grams]]
    return [slug(place, name), name, place, grams, *[round(n, 1) for n in total], units, 0, words, "estimate", parts]


def sharetea(line):
    name, *nums = line.split("|")
    kcal, protein, carbs, fat, sugar, sodium = [float(n) if n else None for n in nums]
    total = [kcal, protein, carbs, fat, None, sugar, sodium, None]
    parts, left = [], [kcal, protein, carbs, fat, 0, sugar or 0, sodium or 0, 0]

    def take(group, label, nums, count):
        parts.append([group, label, *[round(n, 1) for n in nums], count])
        if count:
            for k in range(8):
                left[k] -= nums[k]
    blended = "Blended" in name or "Halo" in name or name in ("Coffee Creama", "Lava Flow")
    if not blended:
        syrup = min(54, sugar or (carbs * 0.93 if carbs <= 72 else 54 if not fat else 40))
        take("sugar", "Sugar", [syrup * 4, 0, syrup, 0, 0, syrup, 0, 0], 1)
    for key in ["boba", "pudding", "lychee jelly", "aloe", "red bean", "cream cap", "scoop"]:
        group, label, recipe = PIECES[key]
        take(group, label, add_up(recipe), int(key == "boba" and ("Pearl" in name or "Boba" in name)))
    assert min(left[:4]) > -2, (name, left)
    parts.insert(0, ["base", "The drink", *[round(max(n, 0), 1) for n in left], 1])
    return [slug("Sharetea", name), name, "Sharetea", 700, *total, cups(700), 0, "share tea boba bubble tea", "posted", parts]


def main():
    rows, places = [], []
    menu = {row[0]: row for row in json.loads((DATA / "restaurants.json").read_text(encoding="utf-8"))}
    rice = [round(n, 1) for n in add_up({"g:f56205001": 312})]
    for place, address, picture, brand in campus.CHAINS + more_places.CHAINS:
        made = campus.builders(place, menu, slug, rice)
        rows += made
        # the rest are just links to restaurants.json, so theyre not saved twice
        links = sorted((r for r in menu.values() if r[2] == brand), key=lambda r: r[1])
        places.append([place, address, picture, [r[0] for r in made + links]])
    for place, address, picture, foods in PLACES + campus.PLACES + more_places.PLACES + more_places.NUMBERS:
        if foods == "chart":
            made = [sharetea(line) for line in SHARETEA.strip().splitlines()]
        elif foods == "greek" or isinstance(foods, dict):   # numbers that are already done, nothing to add up
            done = campus.GREEK if foods == "greek" else foods
            made = [[slug(place, n), n, place, 0, *campus.four(nums), [["1 order", 0]], 0, "", "unchecked", None] for n, nums in done.items()]
        else:
            made = []
            for food in foods:
                if len(food) == 4:
                    made.append(from_pieces(place, *food))
                elif isinstance(food[1], list):
                    made.append(from_pieces(place, food[0], "", dict.fromkeys(food[1], 1), food[2]))
                else:
                    name, recipe, unit = food
                    grams = round(sum(recipe.values()))
                    made.append([slug(place, name), name, place, grams, *[round(n, 1) for n in add_up(recipe)], [[unit, grams]], 0, "", "estimate", None])
        rows += made
        places.append([place, address, KIND.get(picture, picture), [r[0] for r in made]])
    places = [[*p, "On campus" if p[0] in campus.ON_CAMPUS else "Near campus"] for p in places]
    places.sort(key=lambda p: p[4] != "On campus")
    assert len({r[0] for r in rows}) == len(rows), "2 foods have the same id"
    write_rows(DATA / "local.json", [rows, places])
    print(f"saved {len(rows)} foods from {len(places)} places")


if __name__ == "__main__":
    main()
