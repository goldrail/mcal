"""turns the scraper's dishes.db into the food files the app reads

run this after u run the scraper, so the app gets the new dishes:
    python3 tools/build_umich.py ~/Downloads/mcal-scraper/dishes.db
"""
import json
import re
import sqlite3
import sys
from pathlib import Path

from split_dish import load_usda, split, split_with_real_ones, without_oil

DATA = Path(__file__).resolve().parent.parent / "data"


def write_rows(path, rows):
    """saves a list as json, one row per line so its easy to look at"""
    def short(x):   # 43.0 -> 43, saves space
        if isinstance(x, float) and x.is_integer():
            return int(x)
        return [short(y) for y in x] if isinstance(x, (list, tuple)) else x
    lines = ",\n".join(json.dumps(short(r), ensure_ascii=False, separators=(",", ":")) for r in rows)
    path.write_text("[\n" + lines + "\n]\n", encoding="utf-8")


def number(text):
    """pulls the number out of stuff like "12g". "< 1g" counts as 0.5"""
    found = re.search(r"[\d.]+", text or "")
    if not found:
        return None
    value = float(found.group())
    return value / 2 if "<" in text else value


def main(db_path):
    db = sqlite3.connect(db_path)
    foods, recipes = [], []
    for (id, name, serving, grams, kcal, protein, carbs, fat, incomplete,
         nutrition, allergens, tags, ingredients) in db.execute(
            "SELECT id, name, serving, serving_g, calories, protein_g, carbs_g, fat_g, "
            "incomplete, nutrition, allergens, tags, ingredients FROM dishes ORDER BY name"):
        facts = json.loads(nutrition)
        # these are tags for the dining staff's ratings, the app only wants the food ones
        tags = [t for t in json.loads(tags) if not t.startswith(("carbon", "MHealthy"))]
        foods.append([
            # the id uses the name + serving, cuz the db's own ids could change if u rebuild it
            "u:" + re.sub(r"[^a-z0-9]+", "-", (name + " " + serving).lower()).strip("-"),
            name, "", grams or 0,
            kcal, protein, carbs, fat,
            number(facts.get("Dietary Fiber")), number(facts.get("Sugars")),
            number(facts.get("Sodium")), number(facts.get("Saturated Fat")),
            [[serving, grams or 0]], incomplete, json.loads(allergens), tags,
        ])
        foods[-1].append(id)
        recipes.append(ingredients or "")

    ids = {row.pop(): i for i, row in enumerate(foods)}  # db id -> which line its on
    # the last thing in each row is the parts: how much is chicken, how much is rice, etc
    usda = load_usda(DATA / "everyday.json")
    alone = {}   # stuff that gets served by itself, like just a patty
    for row, recipe in zip(foods, recipes):
        only = without_oil(recipe)
        if len(only) == 1 and row[4]:
            alone.setdefault(only[0], row[4:12])
    for row, recipe in zip(foods, recipes):
        real = split_with_real_ones(recipe, row[4:12], alone)
        row.append(real or split(row[1], recipe, row[4:12], usda))
        row.append(1 if real else 0)   # 1 = real numbers, 0 = a guess
    assert len({f[0] for f in foods}) == len(foods), "two dishes ended up with the same id"

    menus = {}
    for date, hall, meal, station, dish in db.execute(
            "SELECT date, hall, meal, station, dish_id FROM menu_items ORDER BY date, hall, meal, rowid"):
        menus.setdefault((date, hall, meal), {}).setdefault(station, []).append(ids[dish])
    write_rows(DATA / "umich.json", foods)
    write_rows(DATA / "menus.json", [[*key, list(st.items())] for key, st in menus.items()])
    print(f"saved {len(foods)} dishes and {len(menus)} menus")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("tell me where dishes.db is, like: python3 tools/build_umich.py ~/Downloads/mcal-scraper/dishes.db")
    main(sys.argv[1])
