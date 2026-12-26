# mcal app

A calorie tracker with UMich dining hall dishes, everyday foods and brand foods. It's a website that also works like an app on a phone. Nothing to install, just HTML, CSS and JavaScript.

## Run it on your Mac

1. Press Command + Space, type `Terminal`, and press Return.
2. Paste this and press Return:

   ```
   cd ~/Downloads/mcal-app && python3 -m http.server 8000
   ```

   This turns your Mac into a tiny web server. The window will sit there, and that's normal.
3. Open <http://localhost:8000> in your browser.
4. When you're done, go back to Terminal and press Control + C.

Double-clicking `index.html` won't work, because browsers block pages opened that way from loading the food files.

If you change some code, save the file and refresh the page to see it.

This copy keeps its own diary in your browser. It doesn't share with the claude.ai version.

## The files

| File | What it does |
|---|---|
| `index.html` | The skeleton of the page |
| `style.css` | Colors, sizes and layout. Change the colors at the top |
| `app.js` | Draws the phone pages and handles clicks |
| `web.js` | The Today page on a computer, which looks different from the phone one |
| `setup.js` | Joining: your name, your username, then the health questions |
| `plan.js` | The math that turns your answers into calories and macros. All the numbers are at the top |
| `fun.js` | The logo and the little food drawings |
| `characters.js` | The characters, what they wear, and the moving backgrounds |
| `streak.js` | Streaks, days off, the hello pop up and the rewards you unlock. The rewards list is at the top |
| `parts.js` | The rings, bars and plan card that the phone and website both use |
| `account.js` | The panel that slides in from the side: your account, goals and settings |
| `look.js` | Light and dark mode, and the smooth fade between them |
| `menu.js` | The dining hall menus, with the filters and sorting |
| `sheets.js` | The pop-ups: searching, picking how much you ate, making a food |
| `helpers.js` | Small tools the other files share, plus the icons |
| `foods.js` | Loads the foods and does the searching |
| `store.js` | Saves your diary |
| `cloud.js` | Google login, and saving your diary online with Firebase |
| `fitness.js` | The Fitness page and the workout card on Today |
| `workouts.js` | Every exercise, and how they turn into a plan. Sources are at the top |
| `gym.js` | Logging a workout or activity, the rest timer, history and your best sets |
| `chart.js` | The line charts |
| `water.js` | The water card on Today |
| `tips.js` | Looks at what you logged and picks up to 3 tips |
| `friends.js` | Usernames (only one person can have each), adding friends, and what they can see |
| `login.js` | The Google button, logging out and deleting an account |
| `firebase-config.js` | Says which Firebase project is yours. The Google button only shows up once this is filled in |
| `lib/firebase.js` | Google's Firebase code, squished into one file. Don't edit this one |
| `sw.js` | Lets the app open without wifi once it's on its own website |
| `manifest.webmanifest`, `icons/` | The name and icon for a phone's home screen |
| `fonts/` | Bricolage Grotesque, the font for titles. It's free to use, and its license is in there |
| `data/` | All the food |
| `tools/` | Scripts that make the files in `data/` |

Start with `app.js`, then `sheets.js`. Each page is one function, like `drawDiary` and `drawProgress`. The page switches from the phone look to the website look when the window is at least 900 pixels wide.

## How it picks your calories

`plan.js` works out what your body burns with the Mifflin-St Jeor formula and how active you are. A bulk adds enough to gain 0.25% or 0.5% of your weight a week. A cut takes off enough to lose about half a pound or 1 pound a week. It never goes under 1,500 calories, won't set a target below a healthy weight for your height, and only lets people under 18 maintain.

To see the first-time questions again, open your account and press Your plan.

## How Google login works

It uses Firebase, which is Google's free service for logins and saving data. `tools/firebase/firestore.rules` is a copy of the rules that make sure people can only open their own diary, and that only friends see what you share. If you change it, paste it into Firestore > Rules in the [Firebase console](https://console.firebase.google.com/) too.

Friends can see your streak and, if you turn it on, a percent of today's calorie and protein goals. They never get your weight or what you ate, because that isn't in the part they can open.

`lib/firebase.js` is made from `tools/firebase/entry.js`. You only need this if you want a newer version of Firebase, and it needs Node.js:

```
npm i firebase esbuild && npx esbuild tools/firebase/entry.js --bundle --minify --format=esm --target=es2020 --legal-comments=eof --outfile=lib/firebase.js
```

## Add new UMich dishes

After you run the scraper, paste this in Terminal:

```
cd ~/Downloads/mcal-app && python3 tools/build_umich.py ~/Downloads/mcal-scraper/dishes.db
```

To add a drink, an ice cream flavor or a build-your-own meal, edit the lists in `tools/build_always.py` and run:

```
cd ~/Downloads/mcal-app && python3 tools/build_always.py
```

To add a restaurant or a dish around Ann Arbor, edit the lists in `tools/build_local.py`, `tools/campus.py` or `tools/more_places.py` and run:

```
cd ~/Downloads/mcal-app && python3 tools/build_local.py
```

To change the plain foods or the categories, edit `tools/build_basics.py` and run:

```
cd ~/Downloads/mcal-app && python3 tools/build_basics.py
```

## How streaks work

Logging any food counts for that day. Every 7 days in a row saves up a day off (you can hold 2), and a missed day uses one instead of ending your streak. Colors unlock by how many days you've logged in total, so you never lose them. Nothing is ever earned for eating less.

## How it knows how much of a dish is chicken

UMich only gives numbers for the whole dish, but it lists the ingredients with the heaviest first. `tools/split_dish.py` tries different amounts of each ingredient until the calories, protein, carbs and fat match UMich's totals. That works for 187 of the 863 dishes. Most of those are estimates. For things UMich also serves on their own, like a burger patty and a bun, it uses UMich's real numbers.

## Where the food comes from

- **UMich dishes:** MyNutrition, through the scraper. The numbers are approximate.
- **Always there:** fountain drinks, ice cream and build-your-own meals. UMich doesn't list most of these on its menus, so they're copied from the other sources, and your hall might not have every one.
- **On and near campus:** chains like Panda Express and Panera use the restaurant data below. Qdoba, The Great Greek and Insomnia Cookies come from bowlmacros.com and Dunkin' comes from caloriedetails.com, and the app marks them as unchecked. Sharetea's numbers are from its own nutrition chart (large, 100% sugar), read through zolthealth.com. For places that don't post numbers, `tools/build_local.py`, `tools/campus.py` and `tools/more_places.py` take the dishes off their menus and add up typical amounts of each ingredient. They're estimates, and the app says so.
- **Basics:** the plain versions, like "Pizza" and "Egg, fried", are USDA foods with simpler names and sizes. The list is in `tools/build_basics.py`.
- **Everyday foods:** USDA National Nutrient Database, release 28. It's from 2015, so its restaurant items are dated. Cooked meals like burrito bowls and pho come from the USDA's FNDDS 2019-2020.
- **Restaurants:** [Snackly's US restaurant dataset](https://caloaiapp.com/coach-score-index), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), with rows that don't add up left out. More fast food (2018) and Starbucks drinks (2021) come from [TidyTuesday](https://github.com/rfordatascience/tidytuesday). The app says when a number is old or unchecked. Keep this credit too.
- **Brand foods:** [Open Food Facts](https://world.openfoodfacts.org), under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). Volunteers type these in. Products where the calories don't match the protein, carbs and fat are left out. If you publish the app, keep the credit on the More page.
