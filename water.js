// water.js = how many cups of water u drank today
import * as store from "./store.js";
import { data, dayKey } from "./store.js";
import { icon, save, view } from "./helpers.js";

export const cupGoal = () => data.settings.cups || 8;
export const waterCard = () => {
  const now = data.water[view.day]?.cups || 0, goal = cupGoal();
  return `<div class="card water"><span class="fit-pic">${icon("drop")}</span><div><b>Water</b><small>${now} of ${goal} cups${now >= goal ? ", nice" : ""}</small><div class="cups" aria-hidden="true">${Array.from({ length: goal }, (_, i) => `<i class="${i < now ? "on" : ""}"></i>`).join("")}</div></div>
    <button class="round" data-cup="-1" aria-label="1 cup less" ${now ? "" : "disabled"}>${icon("minus")}</button><button class="plus-meal" data-cup="1" aria-label="1 cup more">${icon("plus")}</button></div>`;
};
export const WATER_CLICKS = {
  cup(d) {
    const date = view.day, cups = Math.min(30, Math.max(0, (data.water[date]?.cups || 0) + Number(d.cup)));
    save(() => (cups ? store.put("water", date, { date, cups }) : store.remove("water", date)));
  },
};
