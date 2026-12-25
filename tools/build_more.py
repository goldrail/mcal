"""makes data/restaurants.json and data/survey.json = restaurant food and normal cooked meals

u dont need to run this normally, the files are already made. where it all comes from:

  survey.json       USDA's FNDDS 2019-2020 (public domain). its what the government uses when they
                    ask people what they ate, so its full of real meals like burrito bowls and pho
  restaurants.json  1. Snackly's US Restaurant Chains dataset, github.com/liadeliyahu11/us-restaurant-nutrition-dataset (CC BY 4.0)
                    2. fast food (2018) and Starbucks drinks (2021) from github.com/rfordatascience/tidytuesday (CC0)

    python3 tools/build_more.py survey.json coach-score-items.csv fastfood_calories.csv starbucks.csv
"""
import csv
import json
import re
import sys

from build_umich import DATA, write_rows

# the last thing in each restaurant row says where the numbers are from, so the app can tell u
OFFICIAL, OLD, UNCHECKED = "official", "2018", "unchecked"
SAME = {"Mcdonalds": "McDonald's", "Chick Fil-A": "Chick-fil-A", "Arbys": "Arby's", "Sonic": "Sonic Drive-In"}
MILK = {"0": "", "1": "nonfat milk", "2": "2% milk", "3": "soy milk", "4": "coconut milk", "5": "whole milk"}


def num(text):
    try:
        return round(float(text), 1)
    except (TypeError, ValueError):
        return None


def adds_up(kcal, protein, carbs, fat, drink=False):
    """4 calories for each gram of protein and carbs, 9 for fat. if its way off somebody typed it wrong"""
    if None in (kcal, protein, carbs, fat):
        return False
    real = 4 * protein + 4 * carbs + 9 * fat
    return abs(real - kcal) <= max(30, kcal * 0.22) or (drink and real < kcal)   # alcohol has calories too


def simple(chain, name):
    return re.sub(r"\W+", "", (chain + name).lower())


def restaurants(snackly, fastfood, starbucks):
    rows, seen = [], set()

    def add(chain, name, size, numbers, how):
        key = simple(chain, name)
        if key in seen or not name:
            return
        seen.add(key)
        rows.append(["r:" + re.sub(r"[^a-z0-9]+", "-", f"{chain} {name}".lower()).strip("-"), name, chain, 0, *numbers, [[size, 0]], 0, how])

    with open(snackly, encoding="utf-8", newline="") as f:
        items = list(csv.DictReader(f))
    # official ones go first, so if something is in there twice we keep the good one
    for x in sorted(items, key=lambda x: x["source"] != "official"):
        main = [num(x[k]) for k in ("calories", "protein_g", "carbs_g", "fat_g")]
        if x["source"] == "openfoodfacts" or not adds_up(*main):
            continue
        add(x["chain"], x["item"].strip(), "1 order", [*main, num(x["fiber_g"]), None, num(x["sodium_mg"]), None],
            OFFICIAL if x["source"] == "official" else UNCHECKED)

    done = {x["chain"] for x in items if x["source"] == "official"}
    with open(fastfood, encoding="utf-8", newline="") as f:
        for x in csv.DictReader(f):
            chain = SAME.get(x["restaurant"], x["restaurant"])
            main = [num(x[k]) for k in ("calories", "protein", "total_carb", "total_fat")]
            if chain in done or not adds_up(*main):
                continue
            add(chain, x["item"].strip(), "1 order", [*main, num(x["fiber"]), num(x["sugar"]), num(x["sodium"]), num(x["sat_fat"])], OLD)

    with open(starbucks, encoding="utf-8", newline="") as f:
        for x in csv.DictReader(f):
            # this file doesnt have protein, so its blank unless theres no milk in it
            kcal, carbs, fat = num(x["calories"]), num(x["total_carbs_g"]), num(x["total_fat_g"])
            if None in (kcal, carbs, fat):
                continue
            extra = [MILK.get(x["milk"], ""), "whipped cream" if x["whip"] == "1" else ""]
            name = x["product_name"].strip()
            name = ", ".join([name[0].upper() + name[1:], x["size"].strip()] + [e for e in extra if e])
            protein = 0 if MILK.get(x["milk"], "") == "" else None
            add("Starbucks", name, f"1 {x['size'].strip()} ({x['serv_size_m_l']} ml)" if x["serv_size_m_l"] not in ("0", "") else "1 " + x["size"].strip(),
                [kcal, protein, carbs, fat, num(x["fiber_g"]), num(x["sugar_g"]), num(x["sodium_mg"]), num(x["saturated_fat_g"])], "2021")
    write_rows(DATA / "restaurants.json", rows)
    print(f"saved {len(rows)} restaurant foods from {len({r[2] for r in rows})} places")


# USDA's number for each nutrient, in the same order the app uses
CODES = ["208", "203", "205", "204", "291", "269", "307", "606"]
SKIP = re.compile(r"baby|formula|human milk", re.I)


def survey(path):
    with open(path, encoding="utf-8") as f:
        foods = json.load(f)["SurveyFoods"]
    rows = []
    for x in foods:
        if SKIP.search(x["wweiaFoodCategory"]["wweiaFoodCategoryDescription"]) or SKIP.search(x["description"]):
            continue
        have = {n["nutrient"]["number"]: n.get("amount") for n in x["foodNutrients"]}
        numbers = [num(have.get(c)) for c in CODES]
        if None in numbers[:4]:
            continue
        sizes = [[p["portionDescription"], round(p["gramWeight"], 1)] for p in sorted(x["foodPortions"], key=lambda p: p["sequenceNumber"])
                 if p["gramWeight"] and "not specified" not in p["portionDescription"].lower()]
        # nobody drinks 1 fl oz, so that size goes last
        sizes.sort(key=lambda s: "fl oz" in s[0] and s[1] < 40)
        # NFS and NS are USDA shorthand for "they didnt say what kind"
        name = re.sub(r",? (NFS|NS as to [^,]*)", "", x["description"]).strip(" ,")
        rows.append(["g:f" + x["foodCode"], name, "", 100, *numbers, sizes[:6], 0, 1 if "NFS" in x["description"] else 0])
    write_rows(DATA / "survey.json", rows)
    print(f"saved {len(rows)} cooked meals and basics")


if __name__ == "__main__":
    if len(sys.argv) != 5:
        sys.exit(__doc__)
    survey(sys.argv[1])
    restaurants(*sys.argv[2:])
