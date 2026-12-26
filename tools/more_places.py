"""even more places for build_local.py. same idea as campus.py: guess how much of each ingredient
is in it and add up the USDA numbers. NUMBERS at the bottom came from calculator sites, so the app
says nobody checked them
"""
from campus import mix, SUB

OIL = "g:04058"
SAUCES = ["ranch", "buffalo", "sweet wing sauce"]

PIECES = {
    # burgers and bar food
    "patty": ("protein", "Beef patty", {"g:f21500310": 85}),
    "bean patty": ("protein", "Black bean patty", {"u:black-bean-vegetarian-patty-patty": 113}),
    "grilled chicken": ("protein", "Grilled chicken", {"g:05064": 130}),
    "pretzel bun": ("carbs", "Pretzel bun", {"g:f51119010": 90}),
    "bar fries": ("carbs", "Fries", {"g:f71401030": 170}),
    "onion straws": ("veg", "Fried onions", {"g:f75415022": 25}),
    "shrooms": ("veg", "Mushrooms", {"g:11263": 50}),
    "hash patty": ("carbs", "Hash brown patty", {"g:21319": 53}),
    "bbq": ("sauce", "BBQ sauce", {"g:06150": 30}),
    "mayo": ("sauce", "Mayo or aioli", {"u:mayonnaise-tablespoon": 15}),
    "mac": ("carbs", "Mac and cheese", {"g:f58145110": 380}),
    "sour cream": ("sauce", "Sour cream", {"g:01178": 35}),
    "waffles": ("carbs", "Waffles", {"g:f55200010": 130}),
    "pulled pork": ("protein", "Pulled pork", {"g:f22210300": 113, "g:06150": 25}),
    "gravy": ("sauce", "Gravy", {"g:06997": 120}),
    "curds": ("cheese", "Cheese curds", {"g:01009": 60}),
    "sourdough": ("carbs", "Bread (2 slices)", {"g:18033": 90, "g:01001": 14}),
    "3 cheese": ("cheese", "Cheeses", {"g:01026": 75}),
    "caesar mix": ("veg", "Romaine and parmesan", {"g:f75113000": 120, "g:01032": 12}),
    "caesar dressing": ("sauce", "Caesar dressing", {"g:f83102000": 40}),
    # burritos
    "big tortilla": ("carbs", "Flour tortilla", {"g:f52215200": 100}),
    "mex rice": ("carbs", "Mexican rice", {"g:f56205008": 130, OIL: 4}),
    "beans": ("carbs", "Beans", {"g:16015": 100}),
    "pico": ("veg", "Pico de gallo", {"g:f74402110": 50}),
    "jack": ("cheese", "Jack cheese", {"g:01025": 40}),
    "guac": ("extra", "Guacamole", {"g:f63409010": 60}),
    "nacho chips": ("carbs", "Tortilla chips", {"g:f54401075": 100}),
    "steak": ("protein", "Steak", {"g:f21101160": 110}),
    "mex chicken": ("protein", "Chicken", {"g:05064": 110, OIL: 3}),
    "mex ground beef": ("protein", "Ground beef", {"g:f21500310": 100}),
    "roast veg": ("protein", "Roasted veggies", {"u:sauteed-mixed-peppers-onions-1-oz-serving": 100}),
    # pita places
    "sandweech pita": ("carbs", "Pita", {"g:f51109100": 95}),
    "yellow rice": ("carbs", "Rice", {"g:f56205002": 200}),
    "white shawarma": ("protein", "Chicken shawarma", {"g:f24150220": 130, OIL: 5}),
    "gyro meat": ("protein", "Gyro meat", {"g:f21500310": 115}),
    "falafel balls": ("protein", "Falafel", {"g:16138": 90}),
    "crispy chicken": ("protein", "Crispy chicken", {"g:f24198739": 130}),
    "garlic sauce": ("sauce", "Garlic sauce", {"u:mayonnaise-tablespoon": 20}),
    "feta": ("cheese", "Feta", {"g:01019": 28}),
    "kabob": ("protein", "Kabob meat", {"g:13455": 142, OIL: 5}),
    "cauliflower": ("protein", "Fried cauliflower", {"g:f99997220": 130, OIL: 14}),
    # ramen and bao
    "ramen noodles": ("carbs", "Ramen noodles", {"g:20110": 220}),
    "chashu": ("protein", "Pork", {"g:f22708020": 70}),
    "ramen chicken": ("protein", "Chicken", {"g:05065": 85}),
    "duck fat chicken": ("protein", "Fried chicken", {"g:21422": 100}),
    "spicy ground pork": ("protein", "Ground pork", {"g:f22002000": 85}),
    "tonkotsu": ("sauce", "Pork broth", {"g:06194": 420, "g:04002": 18}),
    "shoyu": ("sauce", "Soy broth", {"g:06194": 450, OIL: 10}),
    "miso broth": ("sauce", "Miso broth", {"g:06194": 430, "g:16112": 30, OIL: 12}),
    "sesame broth": ("sauce", "Sesame broth", {"g:06194": 400, "g:f43103300": 30, OIL: 10}),
    "ramen egg": ("extra", "Egg", {"g:01129": 50}),
    "bao bun": ("carbs", "Bao bun", {"g:18033": 45}),
    "bao pork": ("protein", "Pork belly", {"g:f22708020": 40}),
    "bao chicken": ("protein", "Chicken", {"g:21422": 45}),
    "raw salmon": ("protein", "Salmon", {"g:f26137100": 113}),
    "raw tuna": ("protein", "Tuna", {"g:f26153100": 113}),
    # korean, for bopjib
    "black bean sauce": ("sauce", "Black bean sauce", {"g:16112": 35, OIL: 20, "g:20027": 10, "g:06194": 100}),
    "instant ramen": ("carbs", "Ramen and soup", {"g:06583": 110}),
    "mandu": ("protein", "Pork dumplings", {"g:f58111110": 100}),
    # subs and pasta
    "tuna": ("protein", "Tuna salad", {"g:f27450060": 140}),
    "turkey": ("protein", "Turkey", {"g:07081": 110}),
    "eggs 2": ("protein", "Eggs", {"g:01128": 92}),
    "breakfast sausage": ("protein", "Sausage", {"g:07064": 45}),
    "granola fruit": ("top", "Granola and fruit", {"g:08037": 45, "g:09040": 60, "g:09316": 50}),
    "acai": ("base", "Acai and banana blend", {"g:09040": 90, "g:09050": 120, "g:f95342000": 120}),
}

RICE_BOWL = ["white rice", "bibim veg"]
KOREAN = ["bulgogi", "spicy pork", "bbq chicken", "tofu"]


def pick(name, meats, has, unit="1 order", maybe=(), words=""):
    """u pick the protein. starts with the first one"""
    return mix(name, [meats[0], *has], unit, [*meats[1:], *maybe], words)


BTB = ["mex chicken", "steak", "mex ground beef", "roast veg"]
FILL = ["mex rice", "beans", "pico", "jack"]
EXTRA = ["guac", "sour cream", "queso"]
PITA = ["white shawarma", "gyro meat", "crispy chicken", "falafel balls"]
PITA_EXTRA = ["hummus", "tahini", "feta", "tabbouli"]
KABOB = ["white shawarma", "gyro meat", "kabob", "kafta", "falafel balls", "cauliflower"]

PLACES = [
    ("HopCat", "311 Maynard St", "burger", [
        mix("Cosmik Fries", ["bar fries"], maybe=["queso", "bacon"], words="cosmic crack fries"),
        mix("Loaded Cosmik Fries", ["bar fries", "queso", "bacon"], words="cosmic"),
        mix("Signature Double", ["patty 2", "brioche", "burger cheese 2", "russian", "pickles"], "1 burger", ["bacon", "egg", "avocado"], "cheeseburger"),
        mix("Mushroom Swiss Burger", ["patty 2", "pretzel bun", "swiss", "shrooms", "mayo", "onion straws"], "1 burger", ["bacon", "egg"]),
        mix("Rodeo Clown Burger", ["patty 2", "brioche", "burger cheese 2", "bacon", "bbq", "onion straws", "queso"], "1 burger", ["egg"]),
        mix("Hangover Helper Burger", ["patty 2", "pretzel bun", "burger cheese 2", "bacon", "mayo", "hash patty", "egg"], "1 burger"),
        mix("Nashville Hot Chicken Sandwich", ["sando chicken", "brioche", "mayo", "lettuce tomato", "pickles", "buffalo"], "1 sandwich"),
        mix("Crispy Chicken Bacon Wrap", ["sando chicken", "big tortilla", "bacon", "ranch", "jack", "lettuce tomato"], "1 wrap", ["buffalo"]),
        mix("Madtown Grilled Cheese", ["sourdough", "3 cheese", "mayo"], "1 sandwich"),
        mix("Killer Mac", ["mac", "jack"], maybe=["grilled chicken", "bacon", "buffalo"], words="mac and cheese"),
        mix("Buffalo Mac", ["mac", "jack", "grilled chicken", "buffalo"], words="mac and cheese"),
        mix("Chicken Dunkers", ["wing tender 4"], "4 tenders", SAUCES, "tenders"),
        mix("Chicken and Waffles", ["wing tender 3", "waffles", "bacon"], words="maple bourbon"),
        ("Fish and Chips", {"g:36033": 200, "g:f71401030": 170, "g:f75141000": 60}, "1 order"),
    ]),
    ("BTB Burrito", "1140 S University Ave", "burrito", [
        pick("Burrito", BTB, ["big tortilla", *FILL], "1 burrito", EXTRA, "big ten"),
        pick("Burrito Bowl", BTB, FILL, "1 bowl", EXTRA, "big ten"),
        mix("San Diego Burrito", ["steak", "big tortilla", "guac", "fries", "jack", "pico"], "1 burrito", ["sour cream", "queso"], "california"),
        pick("Quesadilla", BTB, ["big tortilla", "jack 2"], "1 quesadilla", ["guac", "sour cream", "peppers"]),
        pick("Chimichanga", BTB, ["big tortilla", *FILL, "fry oil"], "1 chimichanga", EXTRA, "deep fried burrito"),
        pick("Nachos", BTB, ["nacho chips", "queso", "beans", "pico", "jack"], maybe=["guac", "sour cream"]),
        pick("Taco Salad", BTB, ["salad 2", "beans", "pico", "jack"], "1 salad", ["ranch", "guac"], "burrito salad"),
        mix("Chips and Queso", ["nacho chips", "queso"]), mix("Chips and Guacamole", ["nacho chips", "guac"], words="guac"),
        ("Chicken Taquitos", {"g:f58104835": 135}, "3 taquitos"), ("Churro Bites", {"g:f53520200": 90, "g:19348": 20}, "1 order"),
    ]),
    ("Bopjib", "621 Church St", "bowl", [
        pick("Bibimbap", KOREAN, [*RICE_BOWL, "egg", "gochujang"], words="bebimbop dolsot"),
        pick("Stir Fry with Rice", KOREAN, ["white rice", "stir veg", "light stir sauce"], words="bulgogi"),
        mix("Grilled Chicken Teriyaki", ["bbq chicken", "white rice", "salad"]),
        mix("Galbi", ["short rib", "white rice"], words="kalbi beef short ribs"),
        mix("Omurice", ["fried rice", "egg 2", "rice oil"], words="omu rice omelet"),
        mix("Chicken Fried Rice", ["chicken", "fried rice", "egg", "stir veg", "rice oil"]),
        mix("Jajangmyeon", ["egg noodles", "black bean sauce", "egg", "ground pork"], words="jajangmyun black bean noodles"),
        mix("Jjamppong", ["seafood", "egg noodles", "soup veg", "stew broth"], words="jampong spicy seafood noodles"),
        pick("Japchae", ["bulgogi", "bbq chicken", "tofu"], ["glass noodles", "bibim veg", "japchae sauce"], words="glass noodles"),
        mix("Ramen", ["instant ramen", "egg"], "1 bowl", ["mandu", "kimchi", "seafood"], "shin mandu kimchi"),
        mix("Kimchi Jjigae", ["ground pork", "kimchi", "soft tofu", "stew broth"], "1 bowl", ["small rice"], "stew soup"),
        mix("Soontofu Jjigae", ["soft tofu", "ground pork", "egg", "soup veg", "stew broth"], "1 bowl", ["small rice"], "soondubu sundubu tofu stew soup"),
        mix("Budae Jjigae", ["spam", "ramen", "kimchi", "soup veg", "stew broth"], "1 bowl", ["small rice"], "army stew soup"),
        mix("Galbitang", ["short rib", "clear broth"], "1 bowl", ["small rice"], "short rib soup"),
        mix("Ddukboki", ["rice cakes", "rice cake sauce"], words="tteokbokki dukbokki spicy rice cakes"),
        ("Kimbap", {"g:f56205008": 230, "g:f75232000": 4, "g:01128": 45, "g:f99997310": 60, OIL: 5}, "1 roll"),
        ("Yaki Mandu", {"g:f58111110": 175}, "7 dumplings"),
    ]),
    ("Slurping Turtle", "608 E Liberty St", "noodles", [
        mix("Tokyo Shoyu Ramen", ["chashu", "ramen noodles", "shoyu", "ramen egg", "soup veg"], "1 bowl"),
        mix("Hakata Tonkotsu Ramen", ["chashu", "ramen noodles", "tonkotsu", "ramen egg", "soup veg"], "1 bowl"),
        mix("Duck Fat Fried Chicken Miso Ramen", ["duck fat chicken", "ramen noodles", "miso broth", "ramen egg", "soup veg"], "1 bowl", words="dffc"),
        mix("Tan Tan Men", ["spicy ground pork", "ramen noodles", "sesame broth", "soup veg"], "1 bowl", ["ramen egg"], "spicy ramen"),
        mix("Red Curry Ramen", ["ramen chicken", "ramen noodles", "coconut curry", "soup veg"], "1 bowl", ["ramen egg"]),
        mix("Chicken Bao", ["bao bun", "bao chicken", "taco sauce"], "1 bao"), mix("Pork Belly Bao", ["bao bun", "bao pork", "taco sauce"], "1 bao"),
        mix("Duck Fat Fried Chicken", ["duck fat chicken 2"], maybe=["mayo"]),
        pick("Chahan", ["ramen chicken", "chashu", "shrimp"], ["fried rice", "egg", "stir veg", "rice oil"], words="fried rice"),
        mix("Salmon Donburi", ["raw salmon", "white rice", "salad", "avocado", "taco sauce"], "1 bowl", words="poke bowl"),
        mix("Ahi Poke Donburi", ["raw tuna", "white rice", "salad", "avocado", "taco sauce"], "1 bowl", words="tuna poke bowl"),
        ("California Roll", {"g:f58151180": 200}, "1 roll"), ("Salmon and Avocado Roll", {"g:f58151200": 200}, "1 roll"), ("Spicy Tuna Roll", {"g:f58151220": 190, "u:mayonnaise-tablespoon": 10}, "1 roll"),
        ("Gyoza", {"g:f58111110": 125}, "5 pieces"), ("Edamame", {"g:11212": 120}, "1 order"),
    ]),
    ("Pita Way", "500 E William St", "pita", [
        pick("Sandweech", PITA, ["sandweech pita", "lettuce tomato", "pickles", "garlic sauce"], "1 sandwich", [*PITA_EXTRA, "fries"], "pitaway sandwich wrap shawarma"),
        pick("Rice Bowl", PITA, ["yellow rice", "salad", "pickles", "garlic sauce"], "1 bowl", PITA_EXTRA, "pitaway shawarma"),
        pick("Fattoush Salad", PITA, ["salad 2", "lettuce tomato", "lime oil"], "1 salad", PITA_EXTRA, "pitaway"),
        mix("Buffalo Chicken Wrap", ["white shawarma", "sandweech pita", "buffalo", "garlic sauce", "burger cheese", "pickles"], "1 wrap"),
        mix("Fries", ["fries"], maybe=["garlic sauce", "feta"], words="dill fries"),
        mix("Chicken Tenders and Fries", ["wing tender 2", "fries"], maybe=SAUCES),
        ("Falafel Appetizer", {"g:16138": 120, "g:f43103300": 20, "g:f51109100": 30}, "6 falafel"), ("Hummus", {"g:f41205070": 85}, "1 side"),
    ]),
    ("Pita Kabob Grill", "619 E William St", "pita", [
        pick("Shawarma or Kabob Pita", KABOB, ["pita", "lettuce tomato", "pickles", "garlic sauce"], "1 pita", PITA_EXTRA, "sandwich wrap falafel"),
        pick("Rice Bowl", KABOB, ["pilaf", "salad", "pickles", "garlic sauce", "pita"], "1 bowl", PITA_EXTRA, "plate shawarma"),
        pick("Hummus Bowl", KABOB, ["hummus 2", "salad", "pita"], "1 bowl", ["feta", "tahini"], "shawarma"),
        mix("Gyro Pita", ["gyro meat", "pita", "lettuce tomato", "cucumber yogurt"], "1 pita", ["feta", "fries"], "greek lamb"),
        mix("Beef Burger with Fries", ["frita beef", "bun", "lettuce tomato", "fries"], "1 order", ["burger cheese"]),
        mix("Spicy Fries", ["fries"], words="cajun"),
        ("Crushed Lentil Soup", {"g:f41603010": 300}, "1 bowl"), ("Falafel", {"g:16138": 50}, "2 pieces"), ("Spinach Pie", {"g:f58124250": 110}, "1 pie"),
        ("Baklava", {"g:f53441110": 60}, "1 piece"),
    ]),
    ("Bodega Bros", "715 N University Ave", "sandwich", [
        mix("Bacon, Egg and Cheese", ["eggs 2 1", "bacon", "burger cheese 2", "brioche"], "1 sandwich", ["hash patty", "breakfast sausage", "avocado"], "bec breakfast"),
        mix("Philly Cheesesteak", ["philly steak", "sub roll", "sub cheese", "peppers"], SUB, ["mayo"]),
        mix("Chicken Parm Sub", ["parm chicken", "sub roll", "sub cheese", "sub sauce"], SUB),
        mix("Tuna Melt", ["tuna", "farm bread", "burger cheese 2"], "1 sandwich"), mix("Pastrami Sandwich", ["pastrami", "rye", "mustard", "swiss"], "1 sandwich", ["kraut"]),
        mix("Turkey Club", ["turkey", "farm bread", "bacon", "lettuce tomato", "mayo"], "1 sandwich", ["burger cheese", "avocado"]),
        mix("Chicken Caesar Wrap", ["grilled chicken", "big tortilla", "caesar mix", "caesar dressing"], "1 wrap"),
        mix("Cheeseburger", ["frita beef", "bun", "burger cheese", "lettuce tomato"], "1 burger", ["bacon", "fries"]),
        pick("Quesadilla", ["mex chicken", "steak", "roast veg"], ["big tortilla", "jack 2"], "1 quesadilla", ["sour cream", "guac"]),
        mix("Acai Bowl", ["acai", "granola fruit"], "1 bowl", words="smoothie bowl"), mix("Mozzarella Sticks", ["mozz sticks"], "6 sticks", ["sub sauce"]),
        mix("Fries", ["fries"]), mix("Milkshake", ["shake base"], "1 shake", ["whip", "chocolate syrup"]),
    ]),
    ("Ashley's", "338 S State St", "beer", [
        mix("Smash Burger", ["patty 2", "bun", "burger cheese 2", "pickles", "russian"], "1 burger", ["bacon"]),
        mix("Badger Burger", ["frita beef", "brioche", "sub cheese", "bacon", "lettuce tomato", "mayo"], "1 burger", ["egg"]),
        mix("Big Texan Burger", ["frita beef", "farm bread", "bacon", "burger cheese 2", "onion straws", "bbq"], "1 burger"),
        mix("Black Bean Burger", ["bean patty", "bun", "burger cheese", "guac", "ranch"], "1 burger", words="vegetarian"),
        mix("The Bomb Chicken Sandwich", ["sando chicken", "brioche", "mayo", "pickles"], "1 sandwich", ["buffalo"], "fried"),
        mix("Buffalo Chicken Wrap", ["sando chicken", "big tortilla", "buffalo", "jack", "lettuce tomato"], "1 wrap", ["ranch"]),
        mix("Philly Cheesesteak", ["philly steak", "sub roll", "queso", "peppers"], "1 sandwich"),
        mix("Popcorn Chicken", ["fried chicken", "korean glaze"], words="korean"), mix("Pulled Pork Nachos", ["pulled pork", "nacho chips", "queso", "pico"]),
        mix("Poutine", ["bar fries", "curds", "gravy"]), mix("Bacon Cheddar Fries", ["bar fries", "jack", "bacon", "ranch"]),
        mix("Caesar Salad", ["caesar mix", "caesar dressing"], "1 salad", ["grilled chicken", "steak"]), mix("Wings", ["wing 8"], "8 wings", SAUCES, "buffalo"),
        ("Soft Pretzel Sticks", {"g:25024": 170, "g:01164": 60}, "1 order"), ("Chili", {"g:f27111410": 380}, "1 bowl"),
    ]),
]

# place, address, picture, what restaurants.json calls it
CHAINS = [
    ("Starbucks", "222 S State St", "coffee", "Starbucks"),
    ("Jimmy John's", "929 E Ann St and 600 Packard St", "sandwich", "Jimmy John's"),
]

# name: calories, protein, carbs, fat. insomnia is from bowlmacros.com and dunkin is from caloriedetails.com
NUMBERS = [
    ("Insomnia Cookies", "1229 S University Ave", "sweet", {
        "Chocolate Chunk Cookie": (240, 3, 33, 11), "Classic with M&M's Cookie": (230, 3, 34, 10), "Cookies and Cream Cookie": (240, 3, 34, 10),
        "Double Chocolate Chunk Cookie": (230, 3, 33, 11), "Double Chocolate Mint Cookie": (240, 3, 31, 11), "Oatmeal Raisin Cookie": (220, 3, 33, 9),
        "Peanut Butter Chip Cookie": (260, 4, 28, 16), "Snickerdoodle Cookie": (180, 2, 25, 9), "Sugar Cookie": (190, 2, 24, 10),
        "White Chocolate Macadamia Cookie": (250, 3, 30, 14), "Vegan Chocolate Chunk Cookie": (230, 3, 33, 11), "Vegan Birthday Cake Cookie": (230, 3, 35, 9),
        "Peanut Butter Cup Deluxe Cookie": (510, 6, 67, 24), "Confetti Deluxe Cookie": (510, 6, 67, 24), "Salted Caramel Deluxe Cookie": (500, 5, 69, 24),
        "S'mores Deluxe Cookie": (480, 5, 70, 21), "Triple Chocolate Deluxe Cookie": (500, 6, 69, 25), "Chocolate Chip Brownie": (500, 5, 62, 28),
        "Chocolate Chunk Blondie": (510, 5, 69, 27), "Brookie": (490, 6, 67, 24), "Vanilla Ice Cream Scoop": (120, 2, 12, 7), "Chocolate Ice Cream Scoop": (110, 2, 12, 7),
    }),
    ("Dunkin'", "342 S State St", "coffee", {
        "Glazed Donut": (240, 4, 33, 11), "Boston Kreme Donut": (270, 5, 39, 11), "Chocolate Glazed Donut": (370, 4, 41, 23), "Munchkin": (60, 1, 7, 3),
        "Wake-Up Wrap": (180, 7, 14, 10), "Stuffed Bagel Minis": (240, 7, 32, 10),
        "Egg and Cheese Bagel": (460, 19, 66, 13), "Bacon, Egg and Cheese Bagel": (520, 23, 67, 18), "Sausage, Egg and Cheese Bagel": (680, 26, 68, 34),
        "Turkey, Egg and Cheese Sandwich": (470, 23, 39, 25), "Sourdough Breakfast Sandwich": (650, 31, 58, 32), "Hash Browns": (110, 1, 13, 6),
        "Coffee, black, medium": (5, 1, 0, 0), "Iced Coffee, black": (5, 1, 0, 0), "Latte, medium": (170, 9, 14, 9), "Cappuccino, medium": (120, 6, 10, 6),
        "Matcha Latte, medium": (180, 11, 34, 0), "Chai Latte, medium": (290, 9, 43, 9), "Hot Chocolate, medium": (330, 3, 59, 10), "Frozen Coffee, medium": (410, 5, 88, 4.5),
    }),
]
PIECES.update({
    "fry oil": ("sauce", "Oil from frying", {OIL: 18}), "lime oil": ("sauce", "Fattoush dressing", {OIL: 14}),
    "mozz sticks": ("cheese", "Mozzarella sticks", {"g:f14660200": 170}),
})
