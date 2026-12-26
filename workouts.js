// workouts.js = every exercise, and how they get put together into a plan for u
//
// where the advice comes from:
//   - work every big muscle at least 2 times a week, and about 10 sets a week per muscle to grow. u dont have to go
//     till u cant move, and bands or body weight count too (https://acsm.org/resistance-training-guidelines-update-2026/)
//   - 150 minutes a week of brisk walking or something like it (https://www.cdc.gov/physical-activity-basics/guidelines/adults.html)
//   - under 18 its about an hour a day of moving (https://www.cdc.gov/physical-activity-basics/guidelines/children.html)

// each one is [what it works, gym if ur new, gym if ur used to it, no gym]. every exercise is [name, how to do it]
const EXERCISES = {
  squat: ["Legs", ["Goblet squat", "Hold a dumbbell at your chest. Sit down between your knees, then stand back up."], ["Back squat", "Bar on your upper back. Sit down until your thighs are about level, then stand. Use the safety bars."], ["Bodyweight squat", "Feet shoulder width apart. Sit back like there's a chair behind you, then stand up."]],
  hinge: ["Hips and hamstrings", ["Dumbbell Romanian deadlift", "Dumbbells by your thighs. Push your hips back with a flat back until you feel a stretch, then stand."], ["Barbell Romanian deadlift", "Push your hips back and slide the bar down your thighs. Keep your back flat, then stand."], ["Glute bridge", "Lie on your back, knees bent. Push through your heels and lift your hips, then pause at the top."]],
  push: ["Chest", ["Machine chest press", "Handles level with your chest. Press out, then come back slowly."], ["Bench press", "Lower the bar to your chest, then press up. Ask someone to spot you when it's heavy."], ["Push-ups", "Body in a straight line. Put your hands on a desk or your knees down if that's too hard."]],
  row: ["Back", ["Seated cable row", "Sit tall and pull the handle to your belly. Squeeze your shoulder blades."], ["Dumbbell row", "One hand on a bench, flat back. Pull the dumbbell up to your hip."], ["Backpack row", "Fill a backpack with books. Lean forward with a flat back and pull it to your belly."]],
  press: ["Shoulders", ["Dumbbell shoulder press", "Sit with dumbbells at your shoulders. Press them up without arching your back."], ["Overhead press", "Stand with the bar at your collarbone, squeeze your glutes and press straight up."], ["Pike push-ups", "Hips up high so you make an upside down V. Bend your elbows and lower your head toward the floor."]],
  pull: ["Back", ["Lat pulldown", "Pull the bar to the top of your chest, then let it up slowly."], ["Pull-ups", "Hang, then pull until your chin is over the bar. Use the assist machine if you need it."], ["Superman pulls", "Lie on your belly and lift your chest a little. Pull your elbows down to your ribs, then reach out again."]],
  lunge: ["Legs", ["Step-ups", "Step onto a low box, stand all the way up, and step down slowly. Do both legs."], ["Walking lunges", "Take a long step and lower your back knee toward the floor. Do both legs."], ["Reverse lunges", "Step back, lower your knee toward the floor, then stand up. Do both legs."]],
  curl: ["Biceps", ["Dumbbell curl", "Keep your elbows by your sides and curl up without swinging."], ["Dumbbell curl", "Keep your elbows by your sides and curl up without swinging."], ["Backpack curl", "Hold a backpack by the top handle and curl it up without swinging."]],
  dip: ["Triceps", ["Cable pushdown", "Elbows by your sides. Push the bar down until your arms are straight."], ["Cable pushdown", "Elbows by your sides. Push the bar down until your arms are straight."], ["Close push-ups", "Push-ups with your hands under your chest and elbows close to your body."]],
  calf: ["Calves", ["Calf raises", "Stand on the edge of a step. Go up on your toes, then lower slowly."], ["Calf raises", "Stand on the edge of a step. Go up on your toes, then lower slowly."], ["Calf raises", "Stand on the edge of a stair and hold the rail. Go up on your toes, then lower slowly."]],
  core: ["Core", ["Plank", "On your elbows and toes, body in a straight line. Keep breathing."], ["Plank", "On your elbows and toes, body in a straight line. Keep breathing."], ["Plank", "On your elbows and toes, body in a straight line. Keep breathing."]],
};
const HEAVY = ["squat", "hinge", "push", "row", "press", "pull"];   // the main ones get more sets

const FULL = [["Full body A", ["squat", "push", "row", "curl", "core"]], ["Full body B", ["hinge", "press", "pull", "lunge", "core"]], ["Full body C", ["squat", "push", "pull", "dip", "calf"]]];
const SPLIT = [["Upper body A", ["push", "row", "press", "curl", "dip"]], ["Lower body A", ["squat", "hinge", "calf", "core"]], ["Upper body B", ["pull", "push", "row", "press", "curl"]], ["Lower body B", ["hinge", "squat", "lunge", "core"]]];
export const CARDIO = 150;      // minutes a week

// fit is what u picked: {days, place, level}. aim is bulk, cut or keep
export function makeWorkouts({ days, place, level }, aim) {
  const which = place === "home" ? 3 : level === "used" ? 2 : 1;
  return (days >= 4 ? SPLIT : FULL.slice(0, days)).map(([name, list]) => {
    const moves = list.map((key) => {
      const sets = (level === "used" ? 3 : 2) + (HEAVY.includes(key) && aim === "bulk" ? 1 : 0);
      const amount = key === "core" ? "20 to 45 seconds" : place === "home" || key === "calf" ? "10 to 20 reps" : HEAVY.includes(key) && level === "used" ? "6 to 10 reps" : "8 to 12 reps";
      return { key, works: EXERCISES[key][0], name: EXERCISES[key][which][0], how: EXERCISES[key][which][1], sets, amount };
    });
    const sets = moves.reduce((t, m) => t + m.sets, 0);
    return { name, moves, minutes: Math.round((5 + sets * 2.5) / 5) * 5 };   // 5 to warm up, then about 2 and a half per set with rest
  });
}

// everything u can add by hand: [name, what it works, type, how]. type is "body" if u can do it with no weight, or "time" for seconds
const BODY = ["Bodyweight squat", "Glute bridge", "Push-ups", "Pike push-ups", "Pull-ups", "Superman pulls", "Reverse lunges", "Close push-ups", "Calf raises", "Step-ups", "Walking lunges"];
const MORE = [["Deadlift", "Back and legs"], ["Front squat", "Legs"], ["Leg press", "Legs"], ["Leg extension", "Legs"], ["Leg curl", "Hamstrings"], ["Bulgarian split squat", "Legs", "body"], ["Hip thrust", "Glutes"], ["Kettlebell swing", "Glutes"],
  ["Incline dumbbell press", "Chest"], ["Dumbbell bench press", "Chest"], ["Chest fly", "Chest"], ["Dips", "Chest and triceps", "body"], ["Barbell row", "Back"], ["Chin-ups", "Back and biceps", "body"], ["Face pull", "Shoulders"], ["Lateral raise", "Shoulders"], ["Shrugs", "Traps"],
  ["Hammer curl", "Biceps"], ["Barbell curl", "Biceps"], ["Skull crusher", "Triceps"], ["Triceps extension", "Triceps"], ["Seated calf raise", "Calves"], ["Crunches", "Core", "body"], ["Hanging knee raise", "Core", "body"], ["Russian twist", "Core", "body"], ["Side plank", "Core", "time"], ["Wall sit", "Legs", "time"], ["Burpees", "Whole body", "body"], ["Mountain climbers", "Core", "body"]];
export const LIBRARY = [...new Map([...Object.values(EXERCISES).flatMap(([works, ...three]) => three.map(([name, how]) => [name, works, name === "Plank" ? "time" : BODY.includes(name) ? "body" : "", how])), ...MORE].map((x) => [x[0], x])).values()].sort((a, b) => a[0].localeCompare(b[0]));
export const howTo = (name) => LIBRARY.find((x) => x[0] === name)?.[3] || "";
export const typeOf = (name) => LIBRARY.find((x) => x[0] === name)?.[2] || "lift";
