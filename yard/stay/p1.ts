import { hand } from "./hand.ts";
const A2 = ["ollie", "ollie_180+", "ollie_flip", "brace", "brace", "five_o", "nose_grab", "boneless+", "pebble", "long_rail", "kickflip", "rail_ride", "three_sixty+", "mixtape", "hang_on"];
const t = (extra: string[], more: any = {}) => ({ name: "h", act: 2, hp: 60, maxHp: 70, coin: 90, cards: [...A2, ...extra], ...more });
const wait = (x: string) => [`=brace,brace,rail_ride,nose_grab,${x}`, "brace", "brace", "rail_ride", "nose_grab", "[land]"];
for (const n of [0, 1, 3]) for (const x of ["lunch_money+", "high_five+", "one_of_these_days+", "cover_shot+"]) {
  const k = x.replace("+", "");
  console.log(`== Finders Keepers holds ${x} ${n} turns, then it is played`);
  const go = k === "cover_shot" ? [[`=ollie_180,three_sixty,${k}`, "ollie_180", "three_sixty", k, k, "[land]"]] : k === "one_of_these_days" ? [[`=five_o,ollie_flip,${k}`, k, "ollie_flip", "five_o", "[ride]"], ["=brace", "brace", "[land]"]] : [[`=five_o,ollie_flip,${k}`, "five_o", "ollie_flip", k, "[land]"]];
  hand(t([x], { parts: ["finders_keepers"] }), "a2-trench", [...Array.from({ length: n }, () => wait(k)), ...go], { hp: k === "lunch_money" ? 60 * (n + 1) : 900, solo: true, energy: 4 });
}
