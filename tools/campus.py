"""more places for build_local.py: the michigan union, pierpont, and the chains near campus

chains post their numbers, so for those we use the list in restaurants.json. for the rest its
the same as build_local.py: guess how much of each ingredient is in it and add up the USDA numbers.
"""
OIL = "g:04058"

# ingredients that only these places use
PIECES = {
    # wing snob
    "wing": ("protein", "Wing", {"g:f24160110": 35}),
    "boneless wing": ("protein", "Boneless wing", {"g:f24198739": 28}),
    "wing tender": ("protein", "Tender", {"g:f24198739": 50}),
    "slider": ("protein", "Fried chicken", {"g:f24198739": 60}),
    "slider bun": ("carbs", "Slider bun", {"u:hamburger-buns-bun": 30}),
    "sando chicken": ("protein", "Fried chicken", {"g:f24198739": 130}),
    "buffalo": ("sauce", "Buffalo sauce", {"g:01001": 8, "g:06168": 15}),
    "sweet wing sauce": ("sauce", "BBQ or sweet sauce", {"g:06150": 35}),
    "garlic parm": ("sauce", "Garlic parmesan sauce", {"g:01001": 14, "g:01032": 8}),
    "fries": ("carbs", "Fries", {"g:f71401030": 150}),
    "queso": ("cheese", "Cheese sauce", {"g:01164": 60}),
    # pizza by the slice, calzones and subs
    "ny crust": ("carbs", "Crust", {"g:18033": 95}),
    "deep crust": ("carbs", "Crust", {"g:18033": 110, OIL: 6}),
    "sausage": ("protein", "Sausage", {"g:f25221405": 30}),
    "ham bits": ("protein", "Ham", {"g:f22311000": 35}),
    "buffalo chicken": ("protein", "Buffalo chicken", {"g:05064": 45, "g:01001": 5}),
    "slice veg": ("veg", "Veggies", {"u:sauteed-mixed-peppers-onions-1-oz-serving": 40, "g:11260": 15}),
    "calzone dough": ("carbs", "Dough", {"g:18033": 190}),
    "calzone cheese": ("cheese", "Mozzarella and ricotta", {"g:01027": 85, "g:01036": 85}),
    "sub roll": ("carbs", "Sub roll", {"g:18033": 150}),
    "philly steak": ("protein", "Steak", {"g:f21101160": 150}),
    "sub cheese": ("cheese", "Cheese", {"g:01035": 50}),
    "parm chicken": ("protein", "Breaded chicken", {"g:f24198739": 170}),
    "meatballs": ("protein", "Meatballs", {"g:f21500100": 150}),
    "italian meats": ("protein", "Ham and pepperoni", {"g:f22311000": 70, "g:07057": 45}),
    "sub sauce": ("sauce", "Tomato sauce", {"u:marinara-sauce-1-2-cup": 90}),
    # coffee shop
    "shake base": ("base", "Ice cream and milk", {"g:19095": 180, "g:01077": 120}),
    "cream ice": ("base", "Cream, milk and ice", {"g:01049": 60, "g:01077": 150}),
    "whip": ("top", "Whipped cream", {"g:01054": 20}),
    "chai base": ("base", "Tea and milk", {"g:14355": 150, "g:01077": 200}),
    "cocoa milk": ("base", "Chocolate and milk", {"g:01077": 300, "g:19348": 40}),
    "chocolate syrup": ("top", "Chocolate", {"g:19348": 30}),
    "caramel": ("top", "Caramel", {"g:19364": 25}),
}


CUP = "1 cup, about 16 oz"


def mix(name, has, unit="1 order", maybe=(), words=""):
    """has = whats in it. a number after the name means that many, like "wing 10" """
    pieces = {}
    for x in has:
        word, _, last = x.rpartition(" ")
        pieces.update({word: int(last)} if last.isdigit() else {x: 1})
    return name, words, {**pieces, **dict.fromkeys(maybe, 0)}, unit


def coffee(name, *has, base="espresso milk", sugar="latte sugar"):
    return mix(name, [base, sugar, *has], CUP, [] if "whip" in has else ["whip"], "coffee drink hot iced")


SAUCES = ["buffalo", "sweet wing sauce", "garlic parm", "ranch"]
SLICE = ["ny crust", "marinara", "pizza cheese"]
SUB = "1 sub, 12 inch"
PLACES = [
    ("Wing Snob", "Michigan Union, 530 S State St", "wing", [
        mix("Bone-in Wings", ["wing 10"], "10 wings", SAUCES, "traditional chicken"),
        mix("Boneless Wings", ["boneless wing 10"], "10 wings", SAUCES, "chicken"),
        mix("Chicken Tenders", ["wing tender 3"], "3 tenders", SAUCES, "strips"),
        mix("Chicken Slider", ["slider bun", "slider", "pickles"], "1 slider", SAUCES),
        mix("Chicken Sando", ["brioche", "sando chicken", "pickles", "frita mayo"], "1 sandwich", ["buffalo", "burger cheese"], "sandwich"),
        mix("Fries", ["fries"], maybe=["ranch"]),
        mix("Loaded Fries", ["fries", "queso", "bacon", "ranch"]),
        ("Mac and Cheese", {"g:f58145110": 230}, "1 side"),
    ]),
    ("Sweetwaters", "Michigan Union and Pierpont Commons", "coffee", [
        mix("Dragon Eye", ["coffee milk", "condensed"], CUP, words="iced coffee condensed milk"),
        coffee("Latte"), coffee("Creme Caramel", "caramel", "whip"), coffee("Mocha", "chocolate syrup", "whip"),
        coffee("Caramel Mocha", "chocolate syrup", "caramel", "whip"), coffee("Chai", base="chai base"),
        coffee("Thai Iced Tea", base="chai base", sugar="condensed"),
        coffee("Coffee Ice Dragon", "whip", base="cream ice"), coffee("Mocha Ice Dragon", "chocolate syrup", "whip", base="cream ice"),
        coffee("Caramel Ice Dragon", "caramel", "whip", base="cream ice"),
        mix("Frappe", ["shake base", "whip"], CUP, ["chocolate syrup"], "shake milkshake"),
        mix("Hot Chocolate", ["cocoa milk", "whip"], CUP, words="cocoa"),
        ("Americano", {"g:14209": 355}, "1 cup"), ("Hot Tea", {"g:14355": 355}, "1 cup"),
        ("Bagel", {"g:f51180010": 105}, "1 bagel"), ("Muffin", {"g:f52301000": 130}, "1 muffin"), ("Cookie", {"g:f53206000": 85}, "1 cookie"),
    ]),
    ("The Great Greek", "Pierpont Commons, 2101 Bonisteel Blvd", "pita", "greek"),
    ("NYPD Pizza", "605 E William St", "pizza", [
        mix("Cheese Slice", SLICE, "1 slice", ["pepperoni", "sausage", "slice veg"], "pizza new york pizza depot"),
        mix("Pepperoni Slice", SLICE + ["pepperoni"], "1 slice", words="pizza"),
        mix("Buffalo Chicken Slice", ["ny crust", "pizza cheese", "buffalo chicken"], "1 slice", ["ranch"], "pizza"),
        mix("Hawaiian Slice", SLICE + ["ham bits", "pineapple"], "1 slice", words="pizza"),
        mix("Supreme Slice", SLICE + ["pepperoni", "sausage", "slice veg"], "1 slice", words="pizza"),
        mix("White Slice", ["ny crust", "white cheese"], "1 slice", words="pizza ricotta"),
        mix("Cheese Calzone", ["calzone dough", "calzone cheese"], "1 calzone", ["pepperoni", "ham bits", "sausage", "sub sauce"]),
        mix("Pepperoni Calzone", ["calzone dough", "calzone cheese", "pepperoni 2"], "1 calzone", ["sub sauce"]),
        mix("Philly Cheesesteak Sub", ["sub roll", "philly steak", "sub cheese", "peppers"], SUB),
        mix("Chicken Parm Sub", ["sub roll", "parm chicken", "sub cheese", "sub sauce"], SUB, words="parmigiana"),
        mix("Meatball Parm Sub", ["sub roll", "meatballs", "sub cheese", "sub sauce"], SUB, words="parmigiana"),
        mix("Italian Sub", ["sub roll", "italian meats", "sub cheese", "lettuce tomato"], SUB),
        ("Garlic Knots", {"g:f51183990": 120}, "3 knots"),
        ("Fettuccine Alfredo", {"g:f56130000": 300, "g:f14650160": 180}, "1 order"),
    ]),
    ("Pizza House", "618 Church St", "pizza", [
        mix("Cheese Pizza Slice", ["pizza", "marinara", "pizza cheese"], "1 slice", ["pepperoni", "sausage", "slice veg"]),
        mix("Pepperoni Pizza Slice", ["pizza", "marinara", "pizza cheese", "pepperoni"], "1 slice"),
        mix("Chicago Deep Dish Slice", ["deep crust", "sub sauce", "mozz"], "1 slice", ["pepperoni", "sausage", "slice veg"], "pizza"),
        mix("Philly Cheesesteak", ["sub roll", "philly steak", "sub cheese", "peppers"], "1 sub"),
        mix("Cheeseburger", ["bun", "frita beef", "burger cheese", "lettuce tomato"], "1 burger", ["bacon"], "black angus"),
        ("Spaghetti and Meatballs", {"g:f56130000": 280, "u:marinara-sauce-1-2-cup": 180, "g:f21500100": 115}, "1 order"),
        ("Lasagna", {"g:f58130011": 400}, "1 order"), ("Mac and Cheese", {"g:f58145110": 350}, "1 order"),
        ("Fettuccine Alfredo", {"g:f56130000": 280, "g:f14650160": 170}, "1 order"),
        ("Boneless Wings", {"g:f24198739": 200}, "8 wings"), ("Breadsticks", {"g:f51184200": 86}, "2 sticks"),
        ("Fries", {"g:f71401030": 150}, "1 order"), ("Chocolate Milkshake", {"g:f11542100": 405}, "1 shake"),
    ]),
]

# place, address, picture, what restaurants.json calls it
CHAINS = [
    ("Panda Express", "Michigan Union and Pierpont Commons", "bowl", "Panda Express"),
    ("Qdoba", "Michigan Union, 530 S State St", "burrito", "Qdoba Mexican Eats"),
    ("Panera Bread", "Michigan Union and 777 N University Ave", "sandwich", "Panera Bread"),
    ("Chipotle", "235 S State St", "burrito", "Chipotle Mexican Grill"),
    ("Raising Cane's", "1116 S University Ave", "chicken", "Raising Cane's"),
    ("Sweetgreen", "311 S State St", "salad", "Sweetgreen"),
    ("Noodles & Company", "320 S State St", "noodles", "Noodles & Company"),
    ("Buffalo Wild Wings", "205 S State St", "wing", "Buffalo Wild Wings"),
]
ON_CAMPUS = ["Panda Express", "Qdoba", "Panera Bread", "Wing Snob", "Sweetwaters", "The Great Greek"]

# calories, protein, carbs, fat. the greek and qdoba ones came from a calculator site and not the
# restaurant, so the app says nobody checked them
GREEK = {
    "Great Greek Gyro, beef and lamb": (810, 29, 54, 53), "Great Greek Gyro, chicken": (590, 46, 47, 24),
    "Traditional Gyro, beef and lamb": (830, 29, 55, 55), "Traditional Gyro, chicken": (550, 44, 47, 21),
    "Falafel Pita": (620, 21, 81, 25), "Athenian Burger": (880, 55, 51, 48), "Greek Salad Wrap": (650, 21, 64, 34),
}
QDOBA = [  # group, name, numbers, how many it starts with
    ("carbs", "Cilantro lime rice", (190, 3, 38, 3), 1), ("carbs", "Brown rice", (170, 4, 36, 2), 0),
    ("carbs", "Black beans", (140, 9, 24, 1), 1), ("carbs", "Pinto beans", (130, 8, 23, 1), 0),
    ("protein", "Chicken", (190, 19, 2, 12), 1), ("protein", "Steak", (360, 20, 5, 28), 0), ("protein", "Ground beef", (180, 16, 4, 11), 0),
    ("protein", "Pork carnitas", (110, 14, 0, 5), 0), ("protein", "Brisket birria", (140, 15, 3, 7), 0), ("protein", "Impossible", (170, 13, 8, 9), 0),
    ("cheese", "Queso (2 oz)", (80, 3, 3, 8), 0), ("cheese", "Shredded cheese", (110, 7, 1, 9), 1), ("sauce", "Sour cream", (50, 1, 3, 5), 0),
    ("sauce", "Guacamole (2 oz)", (80, 1, 5, 8), 0), ("veg", "Fajita veggies", (40, 1, 3, 3), 0),
    ("veg", "Pico de gallo", (5, 0, 1, 0), 1), ("veg", "Corn salsa", (25, 1, 5, 0), 0),
]
CHIPOTLE = [  # group, id in restaurants.json, short name, how many it starts with
    ("carbs", "cilantro-lime-white-rice", "White rice", 1), ("carbs", "cilantro-lime-brown-rice", "Brown rice", 0),
    ("carbs", "black-beans", "Black beans", 1), ("carbs", "pinto-beans", "Pinto beans", 0),
    ("protein", "chicken", "Chicken", 1), ("protein", "steak", "Steak", 0), ("protein", "barbacoa", "Barbacoa", 0),
    ("protein", "carnitas", "Carnitas", 0), ("protein", "sofritas", "Sofritas", 0),
    ("cheese", "cheese", "Cheese", 1), ("cheese", "queso-blanco-entre", "Queso", 0), ("sauce", "sour-cream", "Sour cream", 0),
    ("sauce", "guacamole-topping-side", "Guacamole", 0), ("veg", "fajita-vegetables", "Fajita veggies", 0),
    ("veg", "fresh-tomato-salsa", "Tomato salsa", 1), ("veg", "roasted-chili-corn-salsa", "Corn salsa", 0),
    ("sauce", "tomatillo-green-chili-salsa", "Green salsa", 0), ("sauce", "tomatillo-red-chili-salsa", "Red salsa", 0), ("veg", "romaine-lettuce", "Lettuce", 0),
]
PANDA = [
    ("carbs", "chow-mein-side", "Chow mein"), ("carbs", "fried-rice-side", "Fried rice"), ("carbs", "white rice", "White rice"), ("carbs", "super-greens-side", "Super greens"),
    ("protein", "orange-chicken", "Orange chicken"), ("protein", "grilled-teriyaki-chicken", "Teriyaki chicken"), ("protein", "broccoli-beef", "Broccoli beef"),
    ("protein", "beijing-beef", "Beijing beef"), ("protein", "kung-pao-chicken", "Kung pao chicken"), ("protein", "mushroom-chicken", "Mushroom chicken"),
    ("protein", "string-bean-chicken-breast", "String bean chicken"),
]


def four(nums):   # some places only give calories, protein, carbs and fat
    return [*nums, None, None, None, None]


def whole(slug, place, name, parts, source, unit="1 order"):
    """adds up the parts into 1 food"""
    total = [None if any(p[2 + k] is None for p in parts) else round(sum(p[2 + k] * p[10] for p in parts), 1) for k in range(8)]
    parts = [[p[0], p[1], *[n or 0 for n in p[2:10]], p[10]] for p in parts]
    return [slug(place, name), name, place, 0, *total, [[unit, 0]], 0, "build your own", source, parts]


def builders(place, menu, slug, rice):
    """the ones u put together urself, like a chipotle bowl"""
    if place == "Panda Express":
        nums = lambda id: rice if id == "white rice" else menu["r:panda-express-" + id][4:12]
        meal = lambda name, *has: whole(slug, place, name, [[g, n, *nums(i), int(n in has)] for g, i, n in PANDA], "unchecked")
        return [meal("Bowl, 1 side and 1 entree", "Chow mein", "Orange chicken"), meal("Plate, 1 side and 2 entrees", "Chow mein", "Orange chicken", "Broccoli beef"),
                meal("Bigger Plate, 1 side and 3 entrees", "Chow mein", "Orange chicken", "Broccoli beef", "Teriyaki chicken")]
    if place == "Qdoba":
        parts, source = [[g, n, *four(nums), start] for g, n, nums, start in QDOBA], "unchecked"
        wrap = ["carbs", "Big tortilla", *four((300, 8, 52, 7)), 1]
    elif place == "Chipotle":
        nums = lambda id: menu["r:chipotle-mexican-grill-" + id][4:12]
        parts, source = [[g, n, *nums(i), start] for g, i, n, start in CHIPOTLE], "posted"
        wrap = ["carbs", "Tortilla", *nums("flour-tortilla-burrito"), 1]
    else:
        return []
    return [whole(slug, place, "Burrito bowl, built your way", parts, source, "1 bowl"), whole(slug, place, "Burrito, built your way", [wrap, *parts], source, "1 burrito")]
