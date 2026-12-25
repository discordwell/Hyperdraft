import { hand } from "./hand.ts";
import { lineS } from "./lib.ts";
const S = ["ollie", "ollie", "ollie", "ollie_180", "ollie_flip", "brace", "brace", "five_o", "nose_grab", "boneless", "pebble"];
const s = hand({ name: "h", act: 1, hp: 62, maxHp: 70, coin: 90, cards: [...S, "high_five+"] }, "a1-pilgrims", [["=ollie_180,ollie_flip,brace,five_o,high_five,ollie,nose_grab", "ollie_180", "ollie_flip", "ollie", "five_o", "nose_grab", "high_five", "[land]"]], { solo: true, hp: 400, energy: 6 });
console.log(JSON.stringify(s.run.deck).slice(0, 1500)); console.log(lineS(s).longest);
