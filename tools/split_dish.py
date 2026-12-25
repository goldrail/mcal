"""guesses how much of a dish is chicken, how much is veggies, how much is sauce, etc

umich only gives numbers for the whole dish. but they also list the ingredients with
the heaviest one first. so this tries out different amounts of each ingredient till the
calories, protein, carbs and fat add up to what umich says. its like working a recipe
backwards. its a GUESS, a pretty good one, but the app always says "about"
"""
import json
import re

# (words to look for, what to call it, what group its in, USDA food number)
# it goes down the list and stops at the first match, so the picky ones go first
SKIP = r"^nf |paper|liner|pan coating|^spice(?! rub)|salt|pepper(?!s|oni|jack| jack)|paprika|seasoning|masala mix|extract|" \
       r"drain|^hot$|boiling|julienne$|^sliced|chopped|cut into|bay leaves|vinegar|wine|lemon|lime|parsley|basil$|" \
       r"cilantro$|chives|oregano|rosemary|thyme|yeast|baking|niacin|iron|soup base|starter|ice cubes|tea bags|powder|mustard"
INGREDIENTS = [(re.compile(words), label, group, usda) for words, label, group, usda in [
    # sauces and stuff that has a food name in it, so check these before the food
    (r"mayo", "Sauce", "sauce", "04025"),
    (r"dressing|vinaigrette", "Sauce", "sauce", "04120"),
    (r"sauce soy|tamari|worcester|fish sauce|oyster sauce", "Sauce", "sauce", "16124"),
    (r"alfredo|sauce cheese|nacho", "Sauce", "sauce", "06930"),
    (r"teriyaki", "Sauce", "sauce", "06112"),
    (r"bbq|barbecue|ketchup|sweet & sour|plum|hoisin|chili sweet|glaze", "Sauce", "sauce", "11935"),
    (r"tikka|tandoori|marinara|sauce tomato|puree tomato|crushed tomato|paste tomato|juice tomato", "Sauce", "sauce", "06931"),
    (r"salsa|pico|chutney|sriracha|sambal|tabasco|cholula|hot sauce|chipotle in adobo", "Sauce", "sauce", "06164"),
    (r"coconut", "Sauce", "sauce", "12118"),
    (r"tahini|sesame", "Sauce", "sauce", "12166"),
    (r"^oil|\boil\b", "Oil", "sauce", "04582"),
    (r"butter unsalted|^butter|margarine|butter cup", "Oil", "sauce", "01145"),
    # protein
    (r"morningstar|veggie patt|burger veg|patty veg|patt.*(vegetarian|vegan|quinoa|black bean|veggie|cauliflower)|"
     r"(vegetarian|vegan|quinoa|black bean|veggie|cauliflower|garden).*(patt|burger)", "Veggie patty", "protein", "16147"),
    (r"pepperoni", "Pepperoni", "protein", "07057"),
    (r"salami", "Salami", "protein", "07072"),
    (r"chorizo", "Chorizo", "protein", "07019"),
    (r"sausage|andouille", "Sausage", "protein", "07036"),
    (r"bacon", "Bacon", "protein", "10862"),
    (r"frankfurter|hot dog(?!.*bun)(?<!bun metro hot dog)", "Hot dog", "protein", "07022"),
    (r"^ham |\bham\b", "Ham", "protein", "07029"),
    (r"chicken.*wing", "Chicken", "protein", "05100"),
    (r"chicken.*(breast|tender)", "Chicken", "protein", "05062"),
    (r"chicken.*(drum|10 cut)", "Chicken", "protein", "05066"),
    (r"chicken", "Chicken", "protein", "05096"),
    (r"turkey ground|patties turkey", "Turkey", "protein", "05305"),
    (r"turkey", "Turkey", "protein", "07081"),
    (r"beef patt|beef ground|ground beef", "Beef", "protein", "23572"),
    (r"corned", "Corned beef", "protein", "13347"),
    (r"beef|steak(?! fries)", "Beef", "protein", "13803"),
    (r"pork (rib|belly)", "Pork", "protein", "10088"),
    (r"pork", "Pork", "protein", "10072"),
    (r"lamb", "Lamb", "protein", "17224"),
    (r"shrimp", "Shrimp", "protein", "15149"),
    (r"scallop", "Scallops", "protein", "15172"),
    (r"salmon", "Salmon", "protein", "15236"),
    (r"tuna", "Tuna", "protein", "15126"),
    (r"cod |redfish|tilapia|catfish|fish", "Fish", "protein", "15261"),
    (r"^egg (deb|shell|whole)|^eggs?$|egg whites", "Egg", "protein", "01123"),
    (r"tofu", "Tofu", "protein", "16159"),
    (r"tempeh", "Tempeh", "protein", "16114"),
    (r"seitan", "Seitan", "protein", "48052"),
    (r"edamame", "Edamame", "protein", "11212"),
    (r"lentil", "Lentils", "protein", "16069"),
    (r"garbanzo|chickpea", "Chickpeas", "protein", "16359"),
    (r"beans?.*(dried|dry)", "Beans", "protein", "16042"),
    (r"bean.*(black|kidney|navy|northern|pinto|red|refried|lima)|(black|kidney|lima) beans", "Beans", "protein", "16018"),
    # cheese and dairy
    (r"parmesan|asiago", "Cheese", "cheese", "01032"),
    (r"cream cheese|cheese cream", "Cheese", "cheese", "01017"),
    (r"feta|queso fresco", "Cheese", "cheese", "01019"),
    (r"blend five|mozzarella|paneer|provolone|ricotta", "Cheese", "cheese", "01026"),
    (r"cheese", "Cheese", "cheese", "01009"),
    (r"cream sour", "Sauce", "sauce", "01056"),
    (r"cream(?!er)", "Sauce", "sauce", "01053"),
    (r"half & half|milk", "Sauce", "sauce", "01077"),
    (r"yogurt", "Sauce", "sauce", "01256"),
    # bread, rice, pasta, potatoes
    (r"pizza crust|crust pizza|pizza dough", "Crust", "carbs", "18029"),
    (r"\bbun\b", "Bun", "carbs", "18350"),
    (r"tortilla|taco shell|wrap", "Tortilla", "carbs", "18364"),
    (r"pita|naan", "Flatbread", "carbs", "18041"),
    (r"crumbs|crouton|panko", "Breading", "carbs", "18079"),
    (r"bread|toast|ciabatta|baguette|croissant|english muffin|roll ", "Bread", "carbs", "18029"),
    (r"noodle|ramen|soba", "Noodles", "carbs", "20120"),
    (r"pasta|macaroni|spaghetti|penne", "Pasta", "carbs", "20120"),
    (r"^rice(?! wine)", "Rice", "carbs", "20444"),
    (r"quinoa", "Quinoa", "carbs", "20035"),
    (r"couscous", "Couscous", "carbs", "20028"),
    (r"bulgur|barley|farro", "Grains", "carbs", "20012"),
    (r"potato sweet|sweet potato", "Sweet potato", "carbs", "11507"),
    (r"fries|tots|puffs tater|hash brown", "Potatoes", "carbs", "11359"),
    (r"potato", "Potatoes", "carbs", "11352"),
    (r"flour|corn starch|cornmeal", "Flour", "sauce", "20081"),
    # veggies and fruit
    (r"corn(?! syrup)", "Veggies", "veg", "11167"),
    (r"peas(?! sugar)|green peas", "Veggies", "veg", "11304"),
    (r"onion|shallot|leek|scallion", "Veggies", "veg", "11282"),
    (r"garlic|ginger", "Veggies", "sauce", "11215"),
    (r"carrot", "Veggies", "veg", "11124"),
    (r"tomato", "Veggies", "veg", "11529"),
    (r"pepper|jalapeno|chiles|poblano", "Veggies", "veg", "11821"),
    (r"broccoli|vegetable blend|brussel", "Veggies", "veg", "11090"),
    (r"kale|greens|collard|bok choy", "Veggies", "veg", "11233"),
    (r"avocado|guacamole", "Avocado", "veg", "09037"),
    (r"olive", "Veggies", "veg", "09195"),
    (r"butternut|pumpkin|beet", "Veggies", "veg", "11485"),
    (r"celery|zucchini|squash|spinach|lettuce|romaine|cabbage|cauliflower|eggplant|mushroom|cucumber|green beans|"
     r"pea pods|peas sugar|bamboo|chestnut|fennel|okra|slaw|kim chi|capers|pickle|pepperoncini", "Veggies", "veg", "11477"),
    (r"pineapple|mango|apple|peach|pear|orange|grape|berr|raisin|cherr|banana", "Fruit", "veg", "09266"),
    (r"peanut|seeds|nuts|almond|pecan|walnut", "Nuts", "sauce", "16087"),
    (r"sugar|honey|syrup|molasses|preserves|marmalade", "Sauce", "sauce", "19335"),
]]
# baked stuff and drinks. nobody eats "just the flour" out of a cookie
NOT_THESE = re.compile(
    r"cookie|cake|muffin|brownie|blondie|donut|danish|\bpie\b|crisp$|cobbler|pudding|bagel|bread(?!ed)|roll\b|scone|"
    r"pancake|waffle|french toast|cereal|granola|oatmeal|cheesecake|foster|dressing|vinaigrette|sauce$|mayonnaise|"
    r"torte|\bbuns?$|relish|topping|thai sauce|chips|butter|milk|juice|coffee|tea$|cocoa|chocolate|bar$|bars$|treat|dip$|gravy|hummus|salsa|syrup|pesto|guacamole", re.I)
GROUPS = ["protein", "carbs", "veg", "cheese", "sauce"]
# how close each number should get. smaller = try harder to match it
CLOSE = [8, 0.7, 1, 0.7, 0.8, 1, None, 0.6]   # calories, protein, carbs, fat, fiber, sugar, (skip sodium), sat fat


def top_ingredients(text):
    """splits the list on commas, but ignores the stuff inside ( )"""
    parts, depth, word = [], 0, ""
    for letter in text + ",":
        if letter == "(":
            depth += 1
        elif letter == ")":
            depth = max(depth - 1, 0)
        elif depth == 0 and letter == ",":
            if word.strip():
                parts.append(word.strip())
            word = ""
        elif depth == 0:
            word += letter
    return parts


def look_up(name):
    name = name.lower()
    if re.search(SKIP, name) and not re.search(r"peppers|pepperoni|pepper jack|unsalted|baking.*choc|garlic roasted", name):
        return None
    for words, label, group, usda in INGREDIENTS:
        if words.search(name):
            return label, group, usda
    return None


def without_oil(ingredients):
    """the main things in a dish, skipping the oil they spray on the grill"""
    return [x for x in top_ingredients(ingredients) if not x.lower().startswith(("oil", "pan coating", "nf ", "water"))]


def split_with_real_ones(ingredients, numbers, alone):
    """some dishes are 2 things umich ALSO serves by themself, like a patty and a bun.
    then we dont have to guess, we can just use the real numbers for each one"""
    pieces = [(look_up(x), alone.get(x)) for x in without_oil(ingredients)]
    if len(pieces) < 2 or not all(what and own for what, own in pieces):
        return []
    total = sum(own[0] for _, own in pieces)
    if abs(total - numbers[0]) > numbers[0] * 0.3:
        return []
    sums = [sum(own[k] or 0 for _, own in pieces) for k in range(8)]
    out = []
    for (label, group, _), own in pieces:
        out.append([group, label] + [round((numbers[k] or 0) * (own[k] or 0) / sums[k], 1) if sums[k]
                                     else round((numbers[k] or 0) * own[0] / sums[0], 1) for k in range(8)])
    return out


def solve(columns, target, rounds=400):
    """finds amounts (never negative) that make the columns add up close to the target"""
    n = len(columns)
    grid = [[sum(a * b for a, b in zip(columns[i], columns[j])) for j in range(n)] for i in range(n)]
    goal = [sum(a * b for a, b in zip(columns[i], target)) for i in range(n)]
    amount = [0.0] * n
    for _ in range(rounds):
        moved = 0
        for i in range(n):
            pull = goal[i] - sum(grid[i][j] * amount[j] for j in range(n))
            new = max(0.0, amount[i] + pull / (grid[i][i] + 1e-4))
            moved = max(moved, abs(new - amount[i]))
            amount[i] = new
        if moved < 1e-5:
            break
    return amount


def split(name, ingredients, numbers, usda):
    """gives back a list like [["protein", "Chicken", calories, protein, carbs, ...], ...]

    numbers = the 8 numbers for one serving. gives back [] when splitting doesnt make sense
    """
    if NOT_THESE.search(name) and not re.search(r"sandwich|burger|pizza|on .*bun|wrap|taco|pasta|chicken|beef|pork|tofu|paneer|shepherd|pot pie|"
            r"red beans|vegetable.*(noodle|rice)", name, re.I):
        return []
    if None in numbers[:4] or numbers[0] < 30:
        return []
    found = [x for x in map(look_up, top_ingredients(ingredients)) if x]
    if len({(g, l) for l, g, _ in found}) < 2 or found[0][0] == "Flour":
        return []

    def per_gram(code):
        return [(usda[code][k] or 0) / 100 for k in range(8)]

    # oil can be anywhere in the list cuz fryer oil gets listed but most of it isnt eaten.
    # everything else has to weigh at least as much as whatever comes after it, so instead of
    # solving for amounts we solve for the steps between them
    ordered = [f for f in found if f[0] != "Oil"]
    oils = [f for f in found if f[0] == "Oil"][:1]
    used = [k for k in range(8) if CLOSE[k]]
    grams = [per_gram(code) for _, _, code in ordered]
    steps = []
    for j in range(len(ordered)):
        steps.append([sum(g[k] for g in grams[:j + 1]) / CLOSE[k] for k in used])
    steps += [[per_gram(code)[k] / CLOSE[k] for k in used] for _, _, code in oils]
    target = [(numbers[k] or 0) / CLOSE[k] for k in used]
    answer = solve(steps, target)
    weight = [sum(answer[i:len(ordered)]) for i in range(len(ordered))] + answer[len(ordered):]

    parts = {}
    for (label, group, code), w in zip(ordered + oils, weight):
        key = (group, label if group in ("protein", "carbs") or label in ("Fruit", "Avocado") else {"veg": "Veggies", "cheese": "Cheese", "sauce": "Sauce and oil"}[group])
        have = parts.setdefault(key, [0.0] * 9)
        for k, x in enumerate(per_gram(code)):
            have[k] += x * w
        have[8] += w
    total = sum(p[0] for p in parts.values())
    if not total or abs(total - numbers[0]) > max(25, numbers[0] * 0.15):
        return []   # couldnt get close, so dont pretend we know

    # anything tiny gets mixed in with the sauce
    heavy = sum(p[8] for p in parts.values())
    for key in list(parts):
        small = parts[key][0] < total * 0.05 and not (key[0] == "veg" and parts[key][8] > max(heavy * 0.08, 5))
        if small and key[0] != "sauce":
            rest = parts.setdefault(("sauce", "Sauce and oil"), [0.0] * 9)
            for i, x in enumerate(parts.pop(key)):
                rest[i] += x
    if ("sauce", "Sauce and oil") in parts and parts["sauce", "Sauce and oil"][0] < 3:
        del parts["sauce", "Sauce and oil"]
    if len(parts) < 2 or not any(g in ("protein", "veg", "carbs") for g, _ in parts):
        return []

    # if the only other part is cooking oil theres nothing u could actually leave off
    if len([1 for g, _ in parts if g != "sauce"]) < 2 and not any(label == "Sauce" for label, _, _ in found):
        return []

    # stretch it so the parts add up to exactly what umich says
    out = []
    sums = [sum(p[k] for p in parts.values()) for k in range(8)]
    for (group, label), p in sorted(parts.items(), key=lambda x: GROUPS.index(x[0][0])):
        row = [group, label]
        for k in range(8):
            by = k if sums[k] > 0 and k != 6 else 0   # salt goes everywhere, so split it like calories
            row.append(round((numbers[k] or 0) * p[by] / sums[by], 1) if sums[by] else 0)
        out.append(row)
    return out


def load_rows(folder):
    """every food we have, so u can look one up by its id"""
    rows = {}
    for name in ["umich", "everyday", "brands", "brands-more", "brands-extra"]:
        for row in json.loads((folder / f"{name}.json").read_text(encoding="utf-8")):
            rows[row[0]] = row
    return rows


def load_usda(path):
    return {row[0][2:]: row[4:12] for row in json.loads(path.read_text(encoding="utf-8"))}
