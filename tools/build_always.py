"""makes data/always.json = the stuff thats always there but never on the menu

fountain drinks, ice cream, coffee, plus "build ur own" stuff like burgers and sandwiches.
the numbers are all copied from foods we already have (USDA, brands or UMich), so this file
just says which food to copy and how much of it. to add something, copy a line and change it.

run it after the other two build scripts:
    python3 tools/build_always.py
"""
import json

from build_umich import DATA, write_rows
from split_dish import load_rows

FOOD = load_rows(DATA)

OZ = 29.57   # grams in 1 fl oz of water. drinks are close enough
# ice takes up about a third of the cup, so theres less drink in there
COLD = [["12 oz cup with ice", 8 * OZ], ["12 oz cup, no ice", 12 * OZ], ["16 oz cup with ice", 10.7 * OZ],
        ["16 oz cup, no ice", 16 * OZ], ["20 oz cup with ice", 13.4 * OZ], ["20 oz cup, no ice", 20 * OZ],
        ["1 sip (1 oz)", OZ]]
JUICE = [["8 oz glass", 8 * OZ], ["12 oz glass", 12 * OZ], ["16 oz glass", 16 * OZ], ["4 oz (half glass)", 4 * OZ]]
HOT = [["8 oz cup", 8 * OZ], ["12 oz cup", 12 * OZ], ["16 oz cup", 16 * OZ]]
SCOOP = [["1 scoop (1/2 cup)", 66], ["1 small scoop", 45], ["1 big scoop", 95], ["bowl with 2 scoops", 132], ["bowl with 3 scoops", 198]]
SOFT = [["1 small swirl (1/2 cup)", 80], ["1 big swirl (1 cup)", 160], ["1 bowl (1 1/2 cups)", 240]]

SODA = "pop soda soft drink fountain"
ICE = "ice cream dessert scoop"
# name, food to copy, sizes, extra words so search finds it
SINGLES = {
    "Fountain drinks": [
        ("Coke", "b:0049000050103", COLD, SODA + " coca cola"),
        ("Diet Coke", "b:04904500", COLD, SODA),
        ("Coke Zero", "b:0049000042566", COLD, SODA + " coca cola sugar"),
        ("Sprite", "b:0049000050158", COLD, SODA + " lemon lime"),
        ("Sprite Zero", "b:04971502", COLD, SODA),
        ("Fanta Orange", "b:0049000014235", COLD, SODA),
        ("Root beer", "g:14157", COLD, SODA + " barqs"),
        ("Dr Pepper", "b:0078000082401", COLD, SODA),
        ("Pibb Xtra", "b:0049000029796", COLD, SODA + " mr pibb"),
        ("Ginger ale", "g:14136", COLD, SODA),
        ("Lemonade", "g:14189", COLD, SODA + " minute maid"),
        ("Fruit punch", "g:14065", COLD, SODA + " hi-c"),
        ("Powerade", "g:14461", COLD, SODA + " sports drink"),
        ("Powerade Zero", "g:14599", COLD, SODA + " sports drink"),
        ("Sweet iced tea", "b:0049000074154", COLD, SODA + " gold peak"),
        ("Unsweetened iced tea", "g:14355", COLD, SODA),
        ("Sparkling water", "g:14121", COLD, SODA + " seltzer club soda"),
        ("Water", "g:14411", COLD, "ice tap"),
    ],
    "Juice and milk": [
        ("Orange juice", "g:09209", JUICE, "oj"),
        ("Apple juice", "g:09016", JUICE, ""),
        ("Cranberry juice", "g:14242", JUICE, "cocktail"),
        ("Grape juice", "g:09135", JUICE, ""),
        ("Fruit smoothie", "g:09530", JUICE, "strawberry banana"),
        ("Skim milk", "g:01085", JUICE, "nonfat fat free"),
        ("2% milk", "g:01079", JUICE, ""),
        ("Whole milk", "g:01077", JUICE, ""),
        ("Chocolate milk", "g:01102", JUICE, ""),
        ("Almond milk, unsweetened", "g:14091", JUICE, "dairy free"),
        ("Vanilla almond milk", "g:14016", JUICE, "dairy free"),
        ("Soy milk, unsweetened", "g:16222", JUICE, "dairy free"),
        ("Oat milk", "b:0818290016980", JUICE, "dairy free oatmilk"),
    ],
    "Coffee and hot drinks": [
        ("Black coffee", "g:14209", HOT, "hot"),
        ("Hot tea, plain", "g:14355", HOT, "green black"),
        ("Hot chocolate", "g:01105", HOT, "cocoa"),
    ],
    "Ice cream": [
        ("Vanilla soft serve", "u:vanilla-soft-serve-1-2-cup", SOFT, ICE + " machine cone"),
        ("Chocolate soft serve", "u:chocolate-soft-serve-1-2-cup", SOFT, ICE + " machine cone"),
        ("Vanilla frozen yogurt", "g:19293", SOFT, ICE + " froyo"),
        ("Vanilla ice cream", "g:19095", SCOOP, ICE),
        ("Chocolate ice cream", "g:19270", SCOOP, ICE),
        ("Strawberry ice cream", "g:19271", SCOOP, ICE),
        ("Cookies and cream ice cream", "b:0077567224828", SCOOP, ICE + " oreo"),
        ("Mint chocolate chip ice cream", "b:0077567254245", SCOOP, ICE),
        ("Cookie dough ice cream", "b:0072830081115", SCOOP, ICE),
        ("Butter pecan ice cream", "b:0011822583244", SCOOP, ICE),
        ("Moose tracks ice cream", "b:0020735161272", SCOOP, ICE),
        ("Coffee ice cream", "b:0074570034000", SCOOP, ICE),
        ("Rainbow sherbet", "b:0011110507563", SCOOP, ICE + " sorbet"),
        ("Cake cone, just the cone", "g:18271", [["1 cone", 4]], ICE),
        ("Sugar cone, just the cone", "g:18272", [["1 cone", 10]], ICE),
        ("Vanilla milkshake", "g:01111", [["12 oz cup", 300], ["16 oz cup", 400]], ICE + " shake"),
        ("Chocolate milkshake", "g:01110", [["12 oz cup", 300], ["16 oz cup", 400]], ICE + " shake"),
    ],
}

# the pieces u can build with: group, what to call it, food to copy, grams for 1
PIECES = {
    "beef": ("protein", "Beef patty", "u:hamburger-patty", 85),
    "veggie patty": ("protein", "Black bean patty", "u:black-bean-vegetarian-patty-patty", 82),
    "chicken": ("protein", "Grilled chicken (3 oz)", "u:grilled-chicken-breast-3-oz", 85),
    "turkey": ("protein", "Turkey (2 oz)", "g:07081", 57),
    "ham": ("protein", "Ham (2 oz)", "g:07028", 57),
    "roast beef": ("protein", "Roast beef (2 oz)", "g:07043", 57),
    "tuna": ("protein", "Tuna (2 oz)", "g:15121", 57),
    "bacon": ("protein", "Bacon (1 slice)", "g:10862", 11.5),
    "egg": ("protein", "Fried egg", "g:01128", 46),
    "raw egg": ("protein", "Egg", "g:01128", 46),
    "beans": ("protein", "Black beans (1/4 cup)", "u:black-beans-1-oz-serving", 56),
    "taco beef": ("protein", "Taco beef (1/4 cup)", "u:shredded-beef-taco-1-4-cup", 83),
    "tofu": ("protein", "Tofu (3 oz)", "u:savory-baked-tofu-1-2-cup", 85),
    "peanut butter": ("protein", "Peanut butter (2 tbsp)", "u:creamy-peanut-butter-2-tablespoons", 32),
    "bun": ("carbs", "Bun", "u:hamburger-buns-bun", 35),
    "white": ("carbs", "White bread (1 slice)", "g:18069", 29),
    "wheat": ("carbs", "Wheat bread (1 slice)", "u:100-whole-wheat-bread-slice", 43),
    "bagel": ("carbs", "Bagel", "u:honey-wheat-bagels-bagel", 94),
    "tortilla": ("carbs", "Small tortilla", "u:small-flour-tortillas-tortilla", 23),
    "shell": ("carbs", "Crunchy taco shell", "u:taco-shells-shell", 10),
    "rice": ("carbs", "Rice (1/2 cup)", "g:20545", 79),
    "brown rice": ("carbs", "Brown rice (1/2 cup)", "u:cilantro-lime-brown-rice-1-2-cup", 94),
    "pasta": ("carbs", "Pasta (1/2 cup)", "u:penne-pasta-1-2-cup", 57),
    "waffle": ("carbs", "Waffle", "u:belgian-waffles-waffle", 61),
    "granola": ("carbs", "Granola (1/4 cup)", "u:granola-with-almonds-1-2-cup", 32),
    "croutons": ("carbs", "Croutons (6)", "u:seasoned-croutons-6-croutons", 7),
    "cheerios": ("carbs", "Cereal (1 cup)", "u:honey-nut-almond-cheerios-cups", 37),
    "cone": ("carbs", "Cake cone", "g:18271", 4),
    "lettuce": ("veg", "Lettuce", "g:11252", 20),
    "romaine": ("veg", "Lettuce (2 cups)", "g:11251", 94),
    "tomato": ("veg", "Tomato (1 slice)", "g:11529", 20),
    "onion": ("veg", "Onion", "u:sliced-red-onions-1-oz-serving", 14),
    "peppers": ("veg", "Peppers and onions", "u:sauteed-mixed-peppers-onions-1-oz-serving", 28),
    "mushrooms": ("veg", "Mushrooms", "u:sliced-mushrooms-1-oz-serving", 28),
    "spinach": ("veg", "Spinach", "u:fresh-baby-spinach-1-oz-serving", 24),
    "cucumber": ("veg", "Cucumber", "g:11205", 28),
    "carrots": ("veg", "Carrots", "u:shredded-carrots-1-oz-serving", 28),
    "salsa": ("veg", "Salsa (2 tbsp)", "u:mild-salsa-1-4-cup", 27),
    "avocado": ("veg", "Avocado (1/4)", "g:09037", 50),
    "guac": ("veg", "Guacamole (1 oz)", "u:guacamole-1-oz-serving", 28),
    "banana": ("veg", "Banana", "u:banana-banana", 93),
    "berries": ("veg", "Strawberries (3)", "u:fresh-strawberries-3-strawberries", 77),
    "american": ("cheese", "American cheese (1 slice)", "u:sliced-american-cheese-slice", 14),
    "cheddar": ("cheese", "Cheddar (1 slice)", "u:sliced-cheddar-cheese-slice", 28),
    "shredded": ("cheese", "Shredded cheese (2 tbsp)", "g:01009", 14),
    "parmesan": ("cheese", "Parmesan (1 tbsp)", "g:01032", 5),
    "cream cheese": ("cheese", "Cream cheese (1 packet)", "u:cream-cheese-packet", 28),
    "ketchup": ("sauce", "Ketchup (1 tbsp)", "u:ketchup-tablespoon", 17),
    "mustard": ("sauce", "Mustard (1 tsp)", "g:02046", 5),
    "mayo": ("sauce", "Mayo (1 tbsp)", "u:mayonnaise-tablespoon", 13),
    "ranch": ("sauce", "Ranch (1 oz)", "u:ranch-dressing-1-oz-serving", 29),
    "vinaigrette": ("sauce", "Balsamic dressing (1 oz)", "u:balsamic-vinaigrette-1-oz-serving", 30),
    "bbq": ("sauce", "BBQ sauce (1 tbsp)", "u:bbq-sauce-tablespoon", 16),
    "hot sauce": ("sauce", "Hot sauce (1 tbsp)", "u:frank-s-red-hot-sauce-tablespoon", 14),
    "sour cream": ("sauce", "Sour cream (1 oz)", "u:sour-cream-1-oz-serving", 28),
    "cheese sauce": ("sauce", "Nacho cheese (1/4 cup)", "u:nacho-cheese-sauce-1-4-cup", 60),
    "butter": ("sauce", "Butter (1 pat)", "g:01001", 5),
    "oil": ("sauce", "Olive oil (1 tsp)", "g:04053", 4.5),
    "jelly": ("sauce", "Jelly (1 tbsp)", "u:grape-jelly-tablespoon", 20),
    "syrup": ("sauce", "Syrup (2 tbsp)", "u:maple-syrup-1-4-cup", 39),
    "honey": ("sauce", "Honey (1 tsp)", "u:honey-teaspoon", 7),
    "sugar": ("sauce", "Sugar (1 tsp)", "g:19335", 4.2),
    "creamer": ("sauce", "Vanilla creamer (1 tbsp)", "u:coffee-mate-french-vanilla-creamer-tablespoon", 15),
    "half": ("sauce", "Half and half (1 oz)", "u:half-half-ounce", 28),
    "milk": ("sauce", "2% milk (1/2 cup)", "g:01079", 122),
    "tortilla chips": ("carbs", "Tortilla chips (1 oz)", "u:tortilla-chips-1-oz-serving", 28),
    "oatmeal": ("carbs", "Oatmeal (1 cup)", "g:08121", 234),
    "soy sauce": ("sauce", "Soy sauce (1 tbsp)", "g:16123", 16),
    "teriyaki": ("sauce", "Teriyaki (1 oz)", "u:teriyaki-sauce-ounce", 28),
    "coffee": ("carbs", "Coffee (8 oz)", "g:14209", 237),
    "marinara": ("sauce", "Marinara (1/2 cup)", "u:marinara-sauce-1-2-cup", 113),
    "alfredo": ("sauce", "Alfredo (1/4 cup)", "u:alfredo-sauce-1-4-cup", 85),
    "meat sauce": ("sauce", "Meat sauce (1/2 cup)", "u:meat-sauce-1-2-cup", 123),
    "soft serve": ("cheese", "Vanilla soft serve (1/2 cup)", "u:vanilla-soft-serve-1-2-cup", 80),
    "vanilla": ("cheese", "Vanilla ice cream (1 scoop)", "g:19095", 66),
    "chocolate": ("cheese", "Chocolate ice cream (1 scoop)", "g:19270", 66),
    "fudge": ("sauce", "Chocolate syrup (1 oz)", "u:chocolate-syrup-1-ounce", 28),
    "caramel": ("sauce", "Caramel (2 tbsp)", "u:caramel-syrup-2-tablespoons", 41),
    "sprinkles": ("sauce", "Sprinkles (1 tbsp)", "u:rainbow-sprinkles-1-tablespoon", 7),
    "whipped": ("sauce", "Whipped topping (2 tbsp)", "u:whipped-topping-2-tablespoons", 7),
    "chips": ("sauce", "Chocolate chips (1 oz)", "u:chocolate-chips-1-oz-serving", 28),
    "root beer": ("carbs", "Root beer (8 oz)", "g:14157", 246),
    "yogurt": ("protein", "Greek yogurt (1/2 cup)", "u:plain-greek-yogurt-cups", 113),
}

# name, extra search words, {piece: how many it starts with}. 0 = its on the list but not added yet
BUILDS = [
    ("Burger, built your way", "hamburger cheeseburger double triple patty patties bacon", {
        "beef": 1, "veggie patty": 0, "bun": 1, "american": 1, "bacon": 0, "egg": 0, "lettuce": 1, "tomato": 1, "onion": 0,
        "avocado": 0, "ketchup": 1, "mustard": 0, "mayo": 0, "bbq": 0}),
    ("Chicken sandwich, built your way", "grilled", {
        "chicken": 1, "bun": 1, "american": 0, "bacon": 0, "lettuce": 1, "tomato": 1, "avocado": 0, "mayo": 1, "ranch": 0, "bbq": 0, "hot sauce": 0}),
    ("Deli sandwich, built your way", "sub turkey ham roast beef tuna", {
        "turkey": 1, "ham": 0, "roast beef": 0, "tuna": 0, "bacon": 0, "wheat": 2, "white": 0, "cheddar": 1, "lettuce": 1, "tomato": 1,
        "onion": 0, "avocado": 0, "mayo": 1, "mustard": 0}),
    ("Breakfast sandwich", "egg bagel bacon", {
        "egg": 1, "bacon": 0, "ham": 0, "bagel": 0, "bun": 0, "wheat": 2, "avocado": 0, "tomato": 0, "american": 1, "cheddar": 0, "ketchup": 0, "hot sauce": 0}),
    ("Quesadilla", "tortilla cheese", {"chicken": 0, "taco beef": 0, "beans": 0, "tortilla": 2, "peppers": 0, "shredded": 3, "salsa": 0, "guac": 0, "sour cream": 0}),
    ("Nachos", "chips tortilla", {"taco beef": 0, "chicken": 0, "beans": 1, "tortilla chips": 2, "salsa": 1, "guac": 0, "cheese sauce": 1, "shredded": 0, "sour cream": 0}),
    ("Stir fry, built your way", "rice wok asian", {
        "chicken": 1, "tofu": 0, "egg": 0, "rice": 2, "brown rice": 0, "peppers": 2, "mushrooms": 1, "carrots": 1, "spinach": 0, "soy sauce": 1, "teriyaki": 0, "oil": 2}),
    ("Oatmeal bowl", "oats porridge breakfast", {
        "peanut butter": 0, "oatmeal": 1, "granola": 0, "banana": 0, "berries": 0, "milk": 0, "butter": 0, "honey": 0, "sugar": 1, "chips": 0}),
    ("Grilled cheese", "sandwich", {"white": 2, "american": 2, "cheddar": 0, "ham": 0, "bacon": 0, "tomato": 0, "butter": 2}),
    ("Peanut butter and jelly", "pbj pb&j sandwich", {"peanut butter": 1, "white": 2, "wheat": 0, "banana": 0, "jelly": 1, "honey": 0}),
    ("Tacos, built your way", "taco soft crunchy", {
        "taco beef": 1, "chicken": 0, "beans": 0, "tortilla": 2, "shell": 0, "lettuce": 1, "salsa": 1, "guac": 0, "shredded": 1, "sour cream": 0, "cheese sauce": 0}),
    ("Burrito bowl, built your way", "rice mexican", {
        "chicken": 1, "taco beef": 0, "tofu": 0, "beans": 1, "rice": 2, "brown rice": 0, "peppers": 1, "lettuce": 1, "salsa": 1, "guac": 0,
        "shredded": 1, "sour cream": 0, "hot sauce": 0}),
    ("Salad, built your way", "bar", {
        "chicken": 0, "tofu": 0, "egg": 0, "beans": 0, "tuna": 0, "bacon": 0, "croutons": 1, "romaine": 1, "spinach": 0, "tomato": 2, "cucumber": 1,
        "carrots": 1, "onion": 0, "peppers": 0, "avocado": 0, "shredded": 0, "parmesan": 0, "ranch": 1, "vinaigrette": 0, "oil": 0}),
    ("Pasta bowl, built your way", "noodles spaghetti", {
        "chicken": 0, "tofu": 0, "pasta": 3, "mushrooms": 0, "spinach": 0, "peppers": 0, "parmesan": 1, "marinara": 1, "meat sauce": 0, "alfredo": 0, "oil": 0}),
    ("Omelet, built your way", "eggs omelette", {
        "raw egg": 2, "ham": 0, "bacon": 0, "mushrooms": 0, "spinach": 0, "tomato": 0, "peppers": 1, "shredded": 1, "salsa": 0, "oil": 1}),
    ("Waffle with toppings", "belgian", {
        "peanut butter": 0, "waffle": 1, "berries": 0, "banana": 0, "butter": 1, "syrup": 1, "fudge": 0, "whipped": 0, "chips": 0}),
    ("Toast", "bread butter", {"peanut butter": 0, "egg": 0, "wheat": 1, "white": 0, "avocado": 0, "cream cheese": 0, "butter": 1, "jelly": 0, "honey": 0}),
    ("Bagel", "cream cheese", {"egg": 0, "bacon": 0, "peanut butter": 0, "bagel": 1, "avocado": 0, "cream cheese": 1, "american": 0, "butter": 0, "jelly": 0}),
    ("Cereal with milk", "bowl", {"cheerios": 1, "granola": 0, "banana": 0, "berries": 0, "milk": 1, "sugar": 0}),
    ("Yogurt parfait", "granola fruit", {"yogurt": 1, "granola": 1, "berries": 1, "banana": 0, "honey": 0, "chips": 0}),
    ("Coffee with cream and sugar", "creamer latte iced", {"coffee": 1, "half": 1, "creamer": 0, "milk": 0, "sugar": 1, "fudge": 0, "caramel": 0, "whipped": 0}),
    ("Ice cream sundae", ICE + " toppings", {
        "cone": 0, "banana": 0, "berries": 0, "vanilla": 2, "chocolate": 0, "soft serve": 0, "fudge": 1, "caramel": 0, "sprinkles": 0, "whipped": 1, "chips": 0}),
    ("Ice cream cone", ICE + " soft serve", {"cone": 1, "soft serve": 1, "vanilla": 0, "chocolate": 0, "sprinkles": 0, "fudge": 0}),
    ("Root beer float", ICE + " soda", {"root beer": 1, "vanilla": 1, "whipped": 0}),
]
# what shows up under "add extras" on any food. first word is which kind of food it goes with
EXTRAS = ["beef", "chicken", "bacon", "egg", "bun", "white", "rice", "avocado", "american", "cheddar", "shredded", "sour cream", "ketchup",
          "mayo", "mustard", "ranch", "bbq", "hot sauce", "cheese sauce", "butter", "oil", "syrup", "honey", "peanut butter", "sugar",
          "vanilla", "fudge", "sprinkles", "whipped"]


def numbers(id, grams):
    """the 8 nutrition numbers for that many grams of a food. blank ones stay blank"""
    row = FOOD[id]
    out = [None if n is None else round(n * grams / row[3], 2) for n in row[4:12]]
    if id == "b:0020735161272":
        out[4] = None   # somebody typed 22.9g of fiber for ice cream. nope
    return out


def slug(name):
    return "a:" + "-".join("".join(c if c.isalnum() else " " for c in name.lower()).split())


def main():
    rows, groups = [], []
    builds = []
    for name, words, pieces in BUILDS:
        parts = []
        for key, count in pieces.items():
            group, label, id, grams = PIECES[key]
            parts.append([group, label, *[x or 0 for x in numbers(id, grams)], count])
        total = [round(sum(p[2 + k] * p[10] for p in parts), 1) for k in range(8)]
        rows.append([slug(name), name, "", 0, *total, [["1 serving", 0]], 0, words, "build", parts])
        builds.append(rows[-1][0])
    groups.append(["Build your own", builds])
    for group, foods in SINGLES.items():
        ids = []
        for name, id, sizes, words in foods:
            rows.append([slug(name), name, "", 100, *numbers(id, 100), [[label, round(g, 1)] for label, g in sizes], 0, words, "", None])
            ids.append(rows[-1][0])
        groups.append([group, ids])
    extras = [[key, *PIECES[key][:2], *[x or 0 for x in numbers(PIECES[key][2], PIECES[key][3])]] for key in EXTRAS]
    write_rows(DATA / "always.json", [rows, groups, extras])
    print(f"saved {len(rows)} always-there foods and {len(extras)} extras")


if __name__ == "__main__":
    main()
