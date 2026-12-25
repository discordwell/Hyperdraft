import { hand } from "./hand.ts";
import { gameOnDeal } from "./deal.ts";
const S = ["ollie", "ollie", "ollie", "ollie_180", "ollie_flip", "brace", "brace", "five_o", "nose_grab", "boneless", "pebble"];
const A2 = ["ollie", "ollie_180+", "ollie_flip", "brace", "brace", "five_o", "nose_grab", "boneless+", "pebble", "long_rail", "kickflip", "rail_ride", "three_sixty+", "mixtape", "hang_on"];
const a1 = (extra: string[] = [], more: any = {}) => ({ name: "h", act: 1, hp: 62, maxHp: 70, coin: 90, cards: [...S, ...extra], ...more });
const a2 = (extra: string[] = [], more: any = {}) => ({ name: "h", act: 2, hp: 62, maxHp: 70, coin: 90, cards: [...A2, ...extra], ...more });
const ask = (process.argv[2] ?? "").split(",");
const on = (n: string) => ask[0] === "" || ask.includes(n);
if (on("ten")) { console.log("== The Same Ten, starter, one Sister left"); hand(a1(), "a1-pilgrims", Array.from({ length: 8 }, () => ["=brace,brace,nose_grab,five_o,ollie", "brace", "brace", "nose_grab", "five_o", "ollie", "[land]"]), { solo: true, hp: 400, g: gameOnDeal("the-same-ten") }); }
if (on("high")) { console.log("== High Five+: a line one longer than any before"); hand(a1(["high_five+", "high_five+"]), "a1-pilgrims", [["=brace,ollie,nose_grab,five_o,high_five", "brace", "five_o", "ollie", "high_five", "[land]"], ["=ollie_180,ollie_flip,brace,nose_grab,high_five", "brace", "ollie_180", "ollie_flip", "nose_grab", "high_five", "[land]"], ["=ollie_180,ollie_flip,brace,nose_grab,high_five,ollie", "brace", "ollie_180", "ollie_flip", "ollie", "nose_grab", "high_five", "[land]"], ["=ollie_180,ollie_flip,brace,five_o,high_five,ollie,nose_grab", "brace", "ollie_180", "ollie_flip", "ollie", "five_o", "nose_grab", "high_five", "[land]"]], { solo: true, hp: 400, energy: 6 }); }
if (on("stamp")) { console.log("== Stamp of Approval: small, bigger, small, bigger"); hand(a2(["frontside_180+"], { parts: ["stamp_of_approval"] }), "a2-gravy", Array.from({ length: 4 }, () => [["=ollie,brace,brace", "ollie", "[land]"], ["=ollie_180,ollie_flip,ollie,three_sixty,brace", "ollie", "ollie_flip", "three_sixty", "[land]"], ["=pebble,brace,five_o", "five_o", "[land]"], ["=pebble,five_o,brace,nose_grab,long_rail", "pebble", "five_o", "long_rail", "[land]"]]).flat().slice(0, 8), { solo: true, hp: 900, energy: 4 }); }
if (on("days")) { console.log("== One of These Days+"); hand(a2(["one_of_these_days+"]), "a2-gravy", [["=one_of_these_days,ollie_180,ollie_flip,five_o,nose_grab", "one_of_these_days", "ollie_180", "ollie_flip", "five_o", "[ride]"], ["=ollie,brace,rail_ride,kickflip,three_sixty", "ollie", "brace", "rail_ride", "kickflip", "[ride]"], ["=brace,brace", "[land]"]], { solo: true, hp: 900, energy: 5 }); }
if (on("wagon")) {
  for (const [x, parts] of [["lunch_money+", []], ["lunch_money", ["notched_deck"]]] as const) {
    console.log(`== Pay Wagon with ${x} ${parts}`);
    const turn = ["=brace,brace,ollie_180,five_o,lunch_money", "brace", "brace", "five_o", "ollie_180", "lunch_money", "[land]"];
    hand(a1([x], { parts }), "a1-boss", Array.from({ length: 8 }, () => turn), {});
  }
}
if (on("no")) { console.log("== Old No with Lunch Money+ and Notched Deck"); hand(a1(["lunch_money+"], { parts: ["notched_deck"] }), "a1-under-last", Array.from({ length: 8 }, () => ["=brace,brace,five_o,ollie_180,lunch_money", "brace", "brace", "five_o", "ollie_180", "lunch_money", "[land]"]), {}); }
if (on("hat")) { console.log("== Hat on the Ground"); hand(a2(["broken_record+"], { parts: ["hat_on_the_ground"] }), "a2-gravy", [["=broken_record,ollie,brace,brace,five_o", "brace", "broken_record", "ollie", "[land]"], ...Array.from({ length: 5 }, () => ["=brace,brace,five_o", "brace", "brace", "five_o", "[land]"])], { solo: true }); }
if (on("cover")) { console.log("== Cover Shot: a 720 a turn"); hand(a2(["cover_shot+", "carve+", "five_forty+", "frontside_180+"]), "a2-gravy", [["=cover_shot,ollie_180,three_sixty,five_forty,brace", "cover_shot", "ollie_180", "three_sixty", "five_forty", "[land]"], ["=cover_shot,ollie_180,three_sixty,five_forty,brace", "cover_shot", "ollie_180", "three_sixty", "five_forty", "[land]"], ["=cover_shot,ollie_180,three_sixty,five_forty,brace", "cover_shot", "ollie_180", "three_sixty", "five_forty", "[land]"]], { solo: true, hp: 900, energy: 9 }); }
