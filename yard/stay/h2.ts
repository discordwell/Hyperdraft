import { hand } from "./hand.ts";
const A2 = ["ollie", "ollie_180+", "ollie_flip", "brace", "brace", "five_o", "nose_grab", "boneless+", "pebble", "long_rail", "kickflip", "rail_ride", "three_sixty+", "mixtape", "hang_on"];
const t = (extra: string[], more: any = {}) => ({ name: "h", act: 2, hp: 300, maxHp: 400, coin: 90, cards: [...A2, ...extra], ...more });
const o = { hp: 900, solo: true as const, energy: 6 };
const wait = (x: string) => [`=brace,brace,rail_ride,nose_grab,${x}`, "brace", "brace", "rail_ride", "nose_grab", "[land]"];
for (const x of ["photo_incentive", "salad_grind", "lunch_money"]) {
  console.log(`== Finders Keepers holds ${x}+ three turns, then it is played each turn it is there`);
  hand(t([x + "+"], { parts: ["finders_keepers"] }), "a2-gravy", [wait(x), wait(x), wait(x), [`=five_o,ollie_180,ollie_flip,nose_grab,${x}`, "five_o", "ollie_180", "ollie_flip", "nose_grab", x, "[land]"], ["five_o", "ollie_180", x, "[land]"], ["ollie_flip", x, "[land]"]], { ...o });
}
console.log("== Salad Grind+ then Ghost Ride, ridden");
hand(t(["salad_grind+", "ghost_ride"], { hp: 20 }), "a2-gravy", [["=ollie_180,ollie_flip,salad_grind,ghost_ride,nose_grab", "ollie_180", "ollie_flip", "nose_grab", "salad_grind", "ghost_ride", "[ride]"], ["=brace,brace,rail_ride", "brace", "brace", "[ride]"], ["=brace,brace", "brace", "brace", "[ride]"], ["=brace,brace", "brace", "brace", "[ride]"], ["=brace,brace", "brace", "brace", "[land]"]], { ...o, energy: 6 });
console.log("== Salad Grind+ and Stunt Double, ridden");
hand(t(["salad_grind+", "stunt_double"], { hp: 200 }), "a2-gravy", [["=stunt_double,ollie_180,ollie_flip,nose_grab,salad_grind", "stunt_double", "ollie_180", "ollie_flip", "nose_grab", "salad_grind", "[ride]"], ["=brace,brace", "brace", "[ride]"], ["=brace,brace", "brace", "[ride]"]], { ...o, energy: 9 });
