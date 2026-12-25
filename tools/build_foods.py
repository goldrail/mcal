"""makes the everyday foods and brand name foods files

u dont need to run this normally, the files are already made. its here so u can
see where the numbers came from.

  everyday foods: USDA National Nutrient Database, release 28 (public domain)
                  copied from the npm package "fda-nutrient-database"
  brand foods:    Open Food Facts (openfoodfacts.org), under the ODbL license
                  the full download is en.openfoodfacts.org.products.csv.gz

    python3 tools/build_foods.py FOLDER_WITH_USDA_FILES products.csv.gz
"""
import csv
import gzip
import re
import sys
from pathlib import Path

from build_umich import DATA, write_rows

FIRST_BATCH = 8000   # the most scanned foods, the app loads these right away
SECOND_BATCH = 60000
MOST = 120000        # the rest load in the background, in 2 pieces


# the USDA short file only has 2 sizes per food and leaves out obvious ones like
# "1 medium banana", so these are added by hand (USDA's own weights, in grams)
EXTRA_SIZES = {
    "09040": ["1 medium", 118], "09003": ["1 medium", 182], "09200": ["1 medium", 131],
    "09252": ["1 medium", 178], "09236": ["1 medium", 150], "09037": ["1 avocado", 201],
    "09316": ["1 medium berry", 12], "11529": ["1 medium", 123], "11124": ["1 medium", 61],
    "11282": ["1 medium", 110], "01129": ["1 large", 50], "05064": ["1 half breast", 86],
}


# the plain everyday version of stuff, these go to the top when u search
BASICS = set(EXTRA_SIZES) | {
    "20045", "20037", "15237", "01077", "01079", "14209", "08121", "16098", "18069", "18075", "01123", "01128",
    "01132", "11090", "09050", "09132", "11674", "11508", "23573", "04053", "01001", "01009", "20121", "09326",
    "09266", "09176", "11205", "12061", "10862", "05062", "09206", "18001",
}
KEEP_CAPS = {"BBQ", "KFC", "USA", "MSG", "NFS", "UHT", "BLT", "NLEA", "USDA", "RTE"}


def usda_rows(path):
    """USDA files split things with ^ and put ~ around words"""
    with open(path, encoding="latin1") as f:
        return [[x.strip("~\r\n") for x in line.split("^")] for line in f]


def num(text, digits=1):
    try:
        return round(float(text), digits)
    except (TypeError, ValueError):
        return None   # blank means nobody measured it, which isnt the same as 0


def tidy(name):
    """McDONALD'S, BIG MAC -> McDonald's, Big Mac"""
    def fix(m):
        w = m.group()
        if w.startswith("Mc"):
            return "Mc" + w[2:].capitalize()
        return w if w in KEEP_CAPS else w.capitalize()
    return re.sub(r"(?:Mc)?[A-Z][A-Z']{2,}", fix, name)


def tidy_size(label):
    """".5 cup,  (1 NLEA serving)" -> "0.5 cup (1 serving)\""""
    label = " ".join(label.replace("NLEA ", "").split()).replace(", (", " (")
    return "0" + label if label.startswith(".") else label


def everyday(folder):
    names = {r[0]: r for r in usda_rows(folder / "FOOD_DES.txt")}
    out = []
    for r in usda_rows(folder / "ABBREV.txt"):
        info = names[r[0]]
        if info[1] == "0300":   # baby food
            continue
        portions = [[tidy_size(label), num(g)] for g, label in ((r[48], r[49]), (r[50], r[51])) if num(g) and label]
        if r[0] in EXTRA_SIZES:
            portions.insert(0, EXTRA_SIZES[r[0]])
        # brand stuff like fast food has the company in info[5]
        out.append(["g:" + r[0], tidy(info[2]), tidy(info[5]), 100,
                    num(r[3], 0), num(r[4]), num(r[7]), num(r[5]), num(r[8]), num(r[9]),
                    num(r[15], 0), num(r[44]), portions, 0,
                    2 if r[0] in BASICS else 1 if info[6] == "Y" else 0])   # Y = USDA uses it in their food surveys, so its common
    write_rows(DATA / "everyday.json", out)
    print(f"saved {len(out)} everyday foods")


def looks_right(kcal, protein, carbs, fat, fiber):
    """regular people type in this data, so skip the ones where the math is way off"""
    if None in (kcal, protein, carbs, fat) or min(kcal, protein, carbs, fat) < 0:
        return False
    if kcal > 902 or protein + carbs + fat > 101:
        return False
    # protein and carbs are 4 calories a gram, fat is 9. fiber might count for 0
    high = 4 * protein + 4 * carbs + 9 * fat
    low = high - 4 * (fiber or 0)
    return low * 0.8 - 12 <= kcal <= high * 1.2 + 12


def brands(path):
    csv.field_size_limit(10 ** 9)
    found = {}
    with gzip.open(path, "rt", encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f, delimiter="\t", quoting=csv.QUOTE_NONE):
            add_brand(row, found)
    save_brands(found)


def sold_in_us(code, countries):
    """american barcodes start with 0, or 10 to 13. without this u get a ton of french cookies"""
    if "en:united-states" not in countries:
        return False
    if len(code) == 8:   # the short kind on small cans and stuff
        return code[0] == "0"
    code = code.zfill(13)
    return code[0] == "0" or "10" <= code[:2] <= "13" or countries == "en:united-states"


def add_brand(row, found):
    name = " ".join((row.get("product_name") or "").split())
    brand = (row.get("brands") or "").split(",")[0].strip()
    if name.isupper():
        name = name.title().replace("'S", "'s")   # some people type in all caps
    if brand.isupper() or brand.islower():
        brand = brand.title().replace("'S", "'s")
    scans = num(row.get("unique_scans_n"), 0) or 0
    code = row.get("code") or ""
    if not sold_in_us(code, row.get("countries_tags") or ""):
        return
    if not brand or not 2 < len(name) <= 90 or not code.isdigit() or scans < 1:
        return
    get = lambda key, digits=1: num(row.get(key), digits)
    kcal, protein, carbs, fat = (get("energy-kcal_100g", 0), get("proteins_100g"),
                                 get("carbohydrates_100g"), get("fat_100g"))
    fiber = get("fiber_100g")
    if not looks_right(kcal, protein, carbs, fat, fiber):
        return
    sodium = num(row.get("sodium_100g"), 4)
    grams = get("serving_quantity")
    label = " ".join((row.get("serving_size") or "").split())
    portions = [[label[:40], grams]] if label and grams and 1 <= grams <= 1000 else []
    # same food can be in there a bunch of times, keep the one people scan most
    key = re.sub(r"\W+", "", (brand + name).lower())
    if key in found and found[key][0] >= scans:
        return
    found[key] = (scans, ["b:" + code, name, brand, 100, kcal, protein, carbs, fat, fiber,
                          get("sugars_100g"), None if sodium is None else round(sodium * 1000),
                          get("saturated-fat_100g"), portions, 0])


def save_brands(found):
    best = [row for _, row in sorted(found.values(), key=lambda x: (-x[0], x[1][0]))][:MOST]
    write_rows(DATA / "brands.json", best[:FIRST_BATCH])
    write_rows(DATA / "brands-more.json", best[FIRST_BATCH:SECOND_BATCH])
    write_rows(DATA / "brands-extra.json", best[SECOND_BATCH:])
    print(f"saved {len(best)} brand foods out of {len(found)}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    everyday(Path(sys.argv[1]))
    brands(sys.argv[2])
