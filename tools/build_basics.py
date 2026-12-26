"""makes data/basics.json = the plain version of everyday foods, like just "Pizza"

the USDA list has 185 kinds of pizza and every one has a long name. so this picks the normal one,
gives it a short name and sizes people actually say, and puts it in a category for the search page.
the numbers are still the USDA's.

to add a food: copy a line. its
    "Name": ("usda id", [("size", grams), ...], "other words people might type")
then run it with:
    python3 tools/build_basics.py
"""
import json

from build_umich import DATA, write_rows
from split_dish import load_rows

FOOD = load_rows(DATA)
FOOD.update({row[0]: row for row in json.loads((DATA / "survey.json").read_text(encoding="utf-8"))})

SLICE = [("1 slice", 119), ("1 small slice", 85), ("1 big slice, like NY style", 170), ("1 whole 14 inch pizza", 950)]

CATEGORIES = {
    "Eggs, cereal and pancakes": {
        "Egg, fried": ("g:f31105005", [("1 egg", 50)], "eggs over easy sunny side up"),
        "Egg, hard boiled": ("g:f31103010", [("1 egg", 50)], "eggs soft boiled poached"),
        "Scrambled eggs": ("g:f32129990", [("2 eggs", 120), ("1 egg", 60), ("1 cup", 135)], "egg omelet omelette"),
        "Bacon": ("g:f22600100", [("1 slice", 8), ("3 slices", 24)], "crispy"),
        "Sausage patty": ("g:f25221405", [("1 patty", 35), ("1 link", 20)], "breakfast link"),
        "Pancakes": ("g:f55100005", [("1 pancake", 40), ("3 pancakes", 120)], "flapjack hotcake"),
        "Waffle": ("g:f55200010", [("1 waffle", 75), ("1 big Belgian waffle", 150)], "belgian eggo"),
        "French toast": ("g:f55300010", [("1 slice", 65), ("2 slices", 130)], ""),
        "Oatmeal": ("g:f56202960", [("1 cup", 240)], "oats porridge"),
        "Cereal": ("g:f57100100", [("1 cup", 35), ("1 big bowl", 70)], "no milk"),
        "Granola": ("g:08037", [("1/2 cup", 61)], ""),
        "Yogurt": ("g:f11400000", [("1 container", 150), ("1 cup", 245)], ""),
        "Greek yogurt": ("g:f11400010", [("1 container", 150), ("1 cup", 245)], "chobani fage plain"),
        "Bagel": ("g:f51180010", [("1 bagel", 105)], ""),
        "Bagel with cream cheese": ({"g:f51180010": 105, "g:01017": 30}, [("1 bagel", 135)], ""),
        "Toast": ("g:18070", [("1 slice", 28), ("2 slices", 56)], "bread white toasted"),
        "Hash browns": ("g:f71404000", [("1 patty", 55), ("1 cup", 155)], "hashbrown potato"),
    },
    "Pizza, pasta and noodles": {
        "Pizza": ("g:f58106225", SLICE, "plain cheese pizza"),
        "Pepperoni pizza": ("g:f58106555", [(n, round(g * 1.04)) for n, g in SLICE], ""),
        "Veggie pizza": ("g:f58106325", [(n, round(g * 1.12)) for n, g in SLICE], "vegetable"),
        "Meat pizza": ("g:f58106610", [(n, round(g * 1.1)) for n, g in SLICE], "meat lovers sausage"),
        "Pasta with tomato sauce": ("g:f58146222", [("1 cup", 250), ("1 plate", 400)], "spaghetti marinara penne"),
        "Spaghetti and meatballs": ("g:f58304010", [("1 plate", 400), ("1 cup", 250)], "pasta spagetti"),
        "Pasta, plain": ("g:f56130000", [("1 cup, cooked", 140)], "noodles spaghetti penne"),
        "Fettuccine alfredo": ({"g:f56130000": 210, "g:f14650160": 130}, [("1 plate", 340)], "pasta cream sauce"),
        "Mac and cheese": ("g:f58145110", [("1 cup", 230)], "macaroni kraft"),
        "Lasagna": ("g:f58130011", [("1 piece", 232)], "lasagne"),
        "Ravioli": ("g:f58131110", [("1 plate, 8 pieces", 300), ("1 piece", 38)], "cheese"),
        "Ramen": ("g:f58407030", [("1 packet, cooked", 494), ("1 cup", 233)], "instant noodles maruchan top ramen"),
        "Lo mein": ("g:f58136110", [("1 cup", 200), ("1 takeout box", 450)], "chow mein noodles"),
        "Pad Thai": ("g:f58137210", [("1 cup", 200), ("1 takeout box", 450)], "noodles"),
        "Pho": ("g:f28310330", [("1 bowl", 700), ("1 cup", 244)], "noodle soup"),
    },
    "Burgers, sandwiches and tacos": {
        "Hamburger": ("g:f27510521", [("1 burger", 175), ("1 small burger", 115)], "burger beef patty bun"),
        "Cheeseburger": ("g:f27510155", [("1 burger", 190), ("1 small burger", 125)], "burger with cheese beef patty hamburger"),
        "Veggie burger": ("g:f41901010", [("1 burger", 160)], "vegetarian impossible beyond"),
        "Burger patty": ("g:f21500310", [("1 patty, 1/4 lb raw", 85), ("1 patty, 1/3 lb raw", 113)], "beef no bun"),
        "Chicken sandwich": ("g:f27540132", [("1 sandwich", 190)], "crispy fried"),
        "Hot dog": ("g:f27564000", [("1 hot dog with bun", 102)], "hotdog frank"),
        "Grilled cheese": ("g:f14640100", [("1 sandwich", 116)], "sandwich"),
        "Turkey sandwich": ("g:f27540010", [("1 sandwich", 170)], "deli sub"),
        "Ham and cheese sandwich": ({"g:f27520210": 135, "g:f14410110": 21}, [("1 sandwich", 155)], "deli sub"),
        "BLT": ("g:f27520610", [("1 sandwich", 165)], "bacon lettuce tomato sandwich"),
        "Peanut butter and jelly": ("g:f42302010", [("1 sandwich", 112)], "pbj pb&j sandwich"),
        "Taco": ("g:f58102000", [("1 taco", 105), ("3 tacos", 315)], "beef hard soft shell"),
        "Burrito": ("g:f58102300", [("1 burrito", 330), ("1 small burrito", 220), ("1 big burrito,", 510)], "wrap"),
        "Quesadilla": ("g:f58104700", [("1 quesadilla", 140)], "cheese"),
        "Nachos": ("g:f58104105", [("1 order", 250)], "chips cheese"),
        "Gyro": ("g:f27516010", [("1 gyro", 300)], "pita lamb"),
        "Breakfast sandwich": ("g:f34001400", [("1 sandwich", 150)], "egg croissant bacon"),
    },
    "Chicken, meat and fish": {
        "Chicken breast": ("g:f24120120", [("1 breast", 170), ("4 oz", 113), ("3 oz", 85)], "grilled skinless"),
        "Chicken thigh": ("g:f24150220", [("1 thigh", 100), ("4 oz", 113)], "grilled"),
        "Rotisserie chicken": ("g:f24102050", [("1 cup", 135), ("4 oz", 113)], ""),
        "Fried chicken": ("g:21471", [("1 piece", 120), ("3 pieces", 360)], "drumstick"),
        "Chicken nuggets": ("g:f24198729", [("6 nuggets", 96), ("10 nuggets", 160), ("1 nugget", 16)], "nugget"),
        "Chicken tenders": ("g:f24198739", [("3 tenders", 150), ("1 tender", 50)], "strips fingers"),
        "Chicken wings": ("g:f24160110", [("6 wings", 210), ("1 wing", 35)], "buffalo"),
        "Steak": ("g:f21001000", [("6 oz", 170), ("8 oz", 227), ("4 oz", 113)], "beef sirloin ribeye"),
        "Ground beef": ("g:f21500100", [("4 oz, cooked", 113), ("3 oz, cooked", 85)], "hamburger meat"),
        "Pork chop": ("g:f22101000", [("1 chop", 140)], ""),
        "Pulled pork": ("g:f27120030", [("1 cup", 240), ("1/2 cup", 120)], "bbq barbecue"),
        "Ham": ("g:f22311000", [("1 slice", 60)], ""),
        "Turkey": ("g:f24201000", [("4 oz", 113), ("1 slice", 60)], "roast"),
        "Deli turkey": ("g:07081", [("2 oz", 56), ("4 oz", 113)], "lunch meat"),
        "Salmon": ("g:15237", [("1 fillet", 170), ("4 oz", 113)], "fish"),
        "Tuna, canned": ("g:f26155110", [("1 can", 113), ("1/2 cup", 68)], "fish"),
        "Shrimp": ("g:f26319110", [("4 oz", 113), ("1 big shrimp", 15)], "prawns"),
        "Sushi roll": ("g:f58151100", [("1 roll, 8 pieces", 240), ("1 piece", 30)], "california maki"),
        "Tofu": ("g:16127", [("1/2 cup", 124), ("4 oz", 113)], "bean curd"),
    },
    "Rice, bowls and soup": {
        "White rice": ("g:f56205001", [("1 cup, cooked", 163)], "steamed jasmine"),
        "Brown rice": ("g:f56205011", [("1 cup, cooked", 196)], ""),
        "Fried rice": ("g:f58150310", [("1 cup", 198), ("1 takeout box", 450)], ""),
        "Quinoa": ("g:f56204000", [("1 cup, cooked", 170)], ""),
        "Burrito bowl": ("g:f58102700", [("1 bowl", 510), ("1 small bowl", 270)], "rice"),
        "Orange chicken": ("g:f27146350", [("1 cup", 252)], "chinese"),
        "General Tso's chicken": ("g:f27445150", [("1 cup", 146), ("1 takeout box", 450)], "chinese tso"),
        "Black beans": ("g:16015", [("1/2 cup", 86), ("1 cup", 172)], ""),
        "Refried beans": ("g:f41205010", [("1/2 cup", 130)], ""),
        "Chicken noodle soup": ("g:06018", [("1 bowl", 360), ("1 cup", 243)], ""),
        "Tomato soup": ("g:f74602010", [("1 bowl", 360), ("1 cup", 244)], ""),
        "Chili": ("g:f27111410", [("1 bowl", 380), ("1 cup", 254)], "con carne beef beans"),
        "Miso soup": ("g:f41601070", [("1 cup", 240)], ""),
        "Dumplings": ("g:f58111110", [("6 dumplings", 150), ("1 dumpling", 25)], "potstickers gyoza wonton"),
        "Egg roll": ("g:f58110130", [("1 egg roll", 85)], "spring roll"),
    },
    "Fruits and veggies": {
        "Apple": ("g:f63101000", [("1 apple", 200), ("1 small apple", 165)], ""),
        "Banana": ("g:f63107010", [("1 banana", 126)], ""),
        "Orange": ("g:f61119010", [("1 orange", 154)], "clementine"),
        "Strawberries": ("g:f63223020", [("1 cup", 150), ("1 strawberry", 18)], "berries"),
        "Blueberries": ("g:f63203010", [("1 cup", 150)], "berries"),
        "Grapes": ("g:f63123000", [("1 cup", 150)], ""),
        "Watermelon": ("g:f63149010", [("1 cup", 150)], "melon"),
        "Pineapple": ("g:09266", [("1 cup", 165)], ""),
        "Mango": ("g:f63129010", [("1 cup", 165)], ""),
        "Avocado": ("g:f63105010", [("1/2 avocado", 75), ("1 avocado", 150)], ""),
        "Side salad": ("g:f75143000", [("1 bowl", 100)], "lettuce garden greens no dressing"),
        "Caesar salad": ({"g:f72116150": 160, "g:f83102000": 30}, [("1 bowl", 190)], "romaine dressing"),
        "Broccoli": ("g:f72201220", [("1 cup, cooked", 160)], ""),
        "Carrots": ("g:f73101010", [("1 cup", 120), ("10 baby carrots", 100)], "baby"),
        "Green beans": ("g:f75205030", [("1 cup", 135)], ""),
        "Corn": ("g:11168", [("1 cup", 165), ("1 ear", 100)], "on the cob"),
        "Baked potato": ("g:f71100100", [("1 potato", 230)], ""),
        "Mashed potatoes": ("g:f71501000", [("1 cup", 210), ("1/2 cup", 105)], "potato"),
        "Sweet potato": ("g:f73401000", [("1 potato", 130)], "yam baked"),
        "French fries": ("g:f71401030", [("1 medium order", 117), ("1 small order", 75), ("1 large order", 154)], "fry chips potato"),
    },
    "Snacks and sweets": {
        "Potato chips": ("g:f71200010", [("1 small bag", 28), ("1 big handful", 28)], "lays crisps"),
        "Tortilla chips": ("g:f54401075", [("1 oz, about 12 chips", 28)], "tostitos"),
        "Popcorn": ("g:f54403001", [("3 cups", 33), ("1 bag", 80)], ""),
        "Pretzels": ("g:f54408000", [("1 oz", 28)], ""),
        "Crackers": ("g:f54001000", [("5 crackers", 16)], "ritz saltines"),
        "Hummus": ("g:f41205070", [("2 tablespoons", 30)], "dip"),
        "Guacamole": ("g:f63409010", [("1/4 cup", 58)], "avocado dip"),
        "Almonds": ("g:12061", [("1 oz, about 23", 28)], "nuts"),
        "Trail mix": ("g:f42500000", [("1/4 cup", 38)], "nuts"),
        "Peanut butter": ("g:f42202000", [("2 tablespoons", 32), ("1 tablespoon", 16)], "pb"),
        "String cheese": ("g:01028", [("1 stick", 28)], "mozzarella"),
        "Granola bar": ("g:f53712100", [("1 bar", 40)], "cereal nature valley"),
        "Protein bar": ("g:f53729000", [("1 bar", 60)], "quest kind"),
        "Cookie": ("g:f53206000", [("1 cookie", 30), ("1 big bakery cookie", 85)], "chocolate chip"),
        "Brownie": ("g:f53204000", [("1 brownie", 60)], ""),
        "Cake": ("g:f53100100", [("1 slice", 100), ("1 cupcake", 65)], "cupcake birthday"),
        "Donut": ("g:f53520000", [("1 donut", 75)], "doughnut"),
        "Muffin": ("g:f52301000", [("1 muffin", 130), ("1 small muffin", 70)], "blueberry"),
        "Croissant": ("g:f51166000", [("1 croissant", 57)], ""),
        "Milk chocolate": ("g:19120", [("1 bar", 43)], "candy hershey"),
        "Ice cream": ("g:f13110000", [("1 scoop", 66), ("1 cup", 135)], "icecream"),
        "Ice cream cone": ("g:f13120740", [("1 cone", 125)], "icecream"),
        "Apple pie": ("g:f53301000", [("1 slice", 150)], ""),
        "Cheesecake": ("g:f53104500", [("1 slice", 125)], "cake"),
    },
    "Drinks": {
        "Coffee, black": ("g:f92101000", [("12 oz", 355), ("16 oz", 473)], "plain"),
        "Latte": ("g:f92101900", [("12 oz", 360), ("16 oz", 480)], "coffee cafe"),
        "Iced latte": ("g:f92102500", [("16 oz", 480)], "coffee"),
        "Cappuccino": ("g:f92161000", [("12 oz", 360)], "coffee"),
        "Water": ("g:f94000100", [("1 cup", 237), ("1 bottle", 500)], "tap bottled"),
        "Tea": ("g:14355", [("1 cup", 240)], "hot plain"),
        "Milk": ("g:01079", [("1 cup", 244)], "2% two percent"),
        "Whole milk": ("g:f11111000", [("1 cup", 244)], ""),
        "Orange juice": ("g:f61210000", [("1 cup", 248)], "oj"),
        "Lemonade": ("g:f92510955", [("12 oz", 372)], ""),
        "Soda": ("g:f92410310", [("1 can", 372), ("20 oz bottle", 620)], "coke pepsi cola pop"),
        "Diet soda": ("g:f92410320", [("1 can", 360)], "coke zero pepsi pop"),
        "Sports drink": ("g:f95321000", [("20 oz bottle", 620)], "gatorade powerade"),
        "Energy drink": ("g:f95311000", [("16 oz can", 496), ("8 oz can", 248)], "monster red bull celsius"),
        "Fruit smoothie": ("g:f11553100", [("16 oz", 450), ("1 cup", 216)], ""),
        "Milkshake": ("g:f11542100", [("1 small", 300), ("1 medium", 405)], "shake chocolate"),
        "Protein shake": ("g:f95120010", [("1 bottle", 330)], "fairlife premier"),
        "Protein powder": ("g:f95230030", [("1 scoop", 30)], "whey"),
        "Beer": ("g:f93101000", [("1 can", 360), ("1 pint", 480)], ""),
        "Light beer": ("g:f93102000", [("1 can", 360)], "bud miller coors"),
        "Wine": ("g:14084", [("1 glass", 148)], "red white"),
    },
}

# stuff from the other lists that goes in the same categories
ALSO = {
    "Fountain drinks": "Drinks", "Juice and milk": "Drinks", "Coffee and hot drinks": "Drinks", "Ice cream": "Snacks and sweets",
}
BUILDS = {
    "Eggs, cereal and pancakes": ["breakfast-sandwich", "oatmeal-bowl", "omelet-built-your-way", "waffle-with-toppings", "toast", "bagel", "cereal-with-milk", "yogurt-parfait"],
    "Pizza, pasta and noodles": ["pasta-bowl-built-your-way"],
    "Burgers, sandwiches and tacos": ["burger-built-your-way", "chicken-sandwich-built-your-way", "deli-sandwich-built-your-way", "quesadilla", "nachos",
                                       "grilled-cheese", "peanut-butter-and-jelly", "tacos-built-your-way"],
    "Rice, bowls and soup": ["stir-fry-built-your-way", "burrito-bowl-built-your-way"],
    "Fruits and veggies": ["salad-built-your-way"],
    "Snacks and sweets": ["ice-cream-sundae", "ice-cream-cone"],
    "Drinks": ["coffee-with-cream-and-sugar", "root-beer-float"],
}


def main(show=False):
    always = json.loads((DATA / "always.json").read_text(encoding="utf-8"))
    groups = dict(always[1])
    known = {row[0] for row in always[0]}
    rows, words, cats = [], {}, []
    for category, foods in CATEGORIES.items():
        ids = []
        for name, (source, sizes, more) in foods.items():
            id = "g:b-" + "".join(c if c.isalnum() else "-" for c in name.lower())
            if isinstance(source, dict):
                total = sum(source.values())
                nums = [round(sum((FOOD[k][4 + i] or 0) * g / FOOD[k][3] for k, g in source.items()) / total * 100, 2) for i in range(8)]
                used = " + ".join(FOOD[k][1] for k in source)
            else:
                food = FOOD[source]
                nums, used = food[4:12], food[1]
            rows.append([id, name, "", 100, *nums, [list(s) for s in sizes], 0, 3])
            words[id] = more
            ids.append(id)
            if show:
                print(f"{name:26} {nums[0] * sizes[0][1] / 100:5.0f} cal {sizes[0][0]:22} p{(nums[1] or 0) * sizes[0][1] / 100:4.0f}  <- {used[:70]}")
        build = ["a:" + b for b in BUILDS.get(category, [])]
        assert set(build) <= known, set(build) - known
        dining = [i for group, where in ALSO.items() if where == category for i in groups[group]]
        cats.append([category, build, ids, dining])
    write_rows(DATA / "basics.json", [rows, cats, words])
    print(f"saved {len(rows)} foods in {len(cats)} categories")


if __name__ == "__main__":
    import sys
    main("show" in sys.argv)
