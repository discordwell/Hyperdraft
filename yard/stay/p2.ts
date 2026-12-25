import { hand } from "./hand.ts";
const A2 = ["ollie", "ollie_180+", "ollie_flip", "brace", "brace", "five_o", "nose_grab", "boneless+", "pebble", "long_rail", "kickflip", "rail_ride", "three_sixty+", "mixtape", "hang_on"];
const t = (extra: string[], more: any = {}) => ({ name: "h", act: 2, hp: 60, maxHp: 70, coin: 90, cards: [...A2, ...extra], ...more });
const wait = (x: string) => [`=brace,brace,${x}`, "brace", "brace", "[ride]"];
for (const x of ["lunch_money", "lunch_money+", "salad_grind+", "photo_incentive+"]) for (const n of [0, 1, 3]) {
  const k = x.replace("+", "");
  console.log(`== Finders Keepers holds ${x} ${n} turns, then it wins`);
  hand(t([x], { parts: ["finders_keepers"], hp: 40 }), "a2-trench", [...Array.from({ length: n }, () => wait(k)), [`=five_o,ollie_flip,${k}`, "five_o", "ollie_flip", k, "[land]"]], { hp: 12, solo: true, energy: 4 });
}
