// Act 3, The Deep End (unit acts, T4 round 1): its foes at the T3 simulation's numbers (`sim7.py` `F`; content/keys.ts
// `FOES`, each with its `sim` key), its fights on the story's page (content/keys.ts `FIGHTS` of act 3: each case keyed
// by its page key, its foes the simulation's nearest case of the same party and spot, its `mech.line.spot` and its
// `marks`, LN361), its boss, and its leads and act as a map run names them. The builders are content/act2.ts's, whose
// header says how a move is written.
//
// Where the pack is not the simulation, and why:
// - The Levy hit 1 harder for each other trooper standing, through core's count, and take coin by the hit word `loot`
//   (as in Act 2).
// - The Forewarned's second hit is 8. The simulation's also took a card off her next hand; the page's table (4.1) gives
//   them only their hiding, and the contract has no word for it. Their hiding is the line's (`intentHidden`, by party),
//   and a trait on each says it where its intent would stand.
// - The Oathless hand her *Sign Here* through the debt's `sign` (types.ts `DebtFoeEv`). Their hits are the simulation's
//   bases; the debt puts its Dues on them, 3 for each debt she owes (mechanics/debt/fight.ts `DUES_PER_DEBT`, by party).
// - *The Bailiffs* (a3-early) fight the pack's one Bailiff (content/keys.ts `bailiff`, content/act1.ts), three of him,
//   as the simulation's case does, at his face's size; collecting no debt, each wears the debt's Dues, 2 for each debt
//   she owes, and felling one pays none.
// - Lord Alabaster's last act is "Off the floor, please" at 16 and 4 more each time he says it (round 2's boss acts),
//   each its own action showing its number, and a trait says it on him, as the Cook's cleaver; no other hit of his grows
//   (promise 30). His Attendant comes in one at a time (T5 fixer: four at once walled every starter run).

import type { NonEmpty } from "../../../packages/core/src/index.ts";
import type { ActPack, FoeKey } from "./keys.ts";
import { LEVY } from "./act1.ts";
import type { Foe } from "./act2.ts";
import { actPackOf, castName, hit, move, onDebt, onLine, block, summon } from "./act2.ts";

/** What a Forewarned foe shows where its intent would stand (core trait, rule 188): its move is hidden while her line rides. */
const FOREWARNED = { id: "forewarned", name: "Forewarned", says: "Its move is hidden while your line rides. Land, and the next turn shows it." } as const;

/** Act 3's six, at the simulation's numbers but where the header says. */
export const FOES3: readonly Foe[] = [
  // sim `attendant3`: 44 health; polish 8 (two tricks), rope 9, a hit of 11. T5 fixer (finding 1): 40, and 7, 8, 10.
  {
    key: "deep_attendant", name: "Gallery Attendant", hp: 40, data: { party: "keepers" },
    cycle: [move("Polish", "club", [hit(7), onLine("polish", 2)]), move("Rope It Off", "club", [hit(8), onLine("rope")]), move("Sweep", "club", [hit(10)])],
  },
  // sim `mummer`: 38 health; the cue (8, bails a riding line through Block), Block 12, a hit of 10. T5 fixer: 34, 7, 9.
  {
    key: "mummer", name: "Mummer", hp: 34, data: { party: "troupe" },
    cycle: [move("Your Cue", "club", [hit(7, { flags: ["cue"] })]), move("Take a Bow", null, [block(12)]), move("Slapstick", "club", [hit(9)])],
  },
  // sim `forewarned`: 48 health, hidden while her line rides; 12, then 8. T5 fixer (finding 1): 42, 10, 7.
  {
    key: "seer", name: "Long Mask", hp: 42, data: { party: "seers" }, traits: [FOREWARNED],
    cycle: [move("Foreseen", "knife", [hit(10)]), move("Turn Back", "reach", [hit(7)])],
  },
  // sim `trooper3`: 30 health; 8 taking coin, then 11, each 1 more for each other trooper standing. T5 fixer (finding
  // 1): 26 health, 5 and 7; three of them at the Long Way hit for 30 and more a turn and ended every starter run there.
  {
    key: "deep_trooper", name: "Footsore Trooper", hp: 26, data: { party: "conscripts" }, traits: [LEVY("Footsore Trooper")],
    cycle: [move("Snatch the Bag", "knife", [hit(5, { flags: ["loot"], perOwn: true })]), move("Bayonet", "knife", [hit(7, { perOwn: true })])],
  },
  // sim `oathless`: 150 health; the offer (Sign Here into her hand), 22, 16. T5 fixer (finding 1): 110, 18, 14.
  // T5 r2 (looker-rules finding 5, band fights.safe-wait, LN180): the great swing is 3 more each time.
  {
    key: "oathless", name: "Oathless Knight", hp: 110, data: { party: "turncoats" },
    // T5 r2 (looker-rules finding 9): his Dues grow his hits as she owes more, Sign Here at once; the trait says so.
    traits: [
      { id: "oathbreaker", name: "Oathbreaker", says: "His Great Swing hits 3 more each time he swings it." },
      { id: "sworn", name: "Sworn to Collect", says: "His hits are 3 more for each debt you owe, Sign Here's too." },
    ],
    cycle: [move("Offer the Pen", null, [onDebt("sign")]), move("Great Swing", "club", [hit(18)], 3), move("Backswing", "club", [hit(14)])],
  },
  // sim `lord` (round 2's boss acts): 240 health; the floor heaves for 9 (two tricks off a riding line), sand for 6 that
  // takes 6 off her next landing, an Attendant comes in, "Off the floor, please" for 16 and 4 more each time. T5 fixer
  // (finding 1): 125 health and one Attendant at a time; at 240 with four no starter run passed him, and a 720 deck
  // fells him in two or three turns at either size.
  {
    key: "lord", name: castName("boss-3"), hp: 125, data: { party: "keepers", role: "boss" },
    traits: [{ id: "patience", name: "Patience", says: "Each time he says \"Off the floor, please\" it hits 4 more." }],
    cycle: [
      move("The Floor Heaves", "earth", [hit(9), onLine("heave", 2)]),
      move("Fill It In", "earth", [hit(6), onLine("sand", 6)]),
      // T5 r3 (looker-screen S2, looker-rules finding 9, LN74): with his one Attendant standing the call brought no one
      // and the screen said it did nothing, a boss's turn idle; he points with his cane as he calls.
      move("Call an Attendant", "reach", [summon("deep_attendant", 1), hit(8)]),
      move("Off the Floor, Please", "reach", [hit(16)], 4),
    ],
  },
];

/** Act 3's rooms, in board order: the simulation's case (`CASES`) of the same party and spot, or its nearest. */
export const ROOMS3: Readonly<Record<string, NonEmpty<FoeKey>>> = {
  // sim `attendants`, `the_play`.
  "a3-first-brooms": ["deep_attendant", "deep_attendant"],
  "a3-first-play": ["mummer", "mummer"],
  // sim `plaza`; *More Attendants* is the Attendants at a rail, which the simulation has not: `attendants`.
  "a3-ledges": ["deep_attendant", "mummer"],
  "a3-seen": ["deep_attendant", "deep_attendant"],
  // sim `forewarned`, `ditch`, `oathless`, `bailiffs`; *The Play, Again* is `the_play`.
  "a3-masks": ["seer", "seer"],
  "a3-ditch": ["deep_attendant", "deep_trooper"],
  "a3-oath": ["oathless"],
  "a3-early": ["bailiff", "bailiff", "bailiff"],
  "a3-rewrite": ["mummer", "mummer"],
  // sim `long_way`, `stairs_of_old`, `lord`.
  "a3-lost": ["deep_trooper", "deep_trooper", "deep_trooper"],
  "a3-famous": ["deep_attendant", "seer"],
  "a3-boss": ["lord"],
};

/** Act 3, as the story's act card names it. Its midpoint is *The Bailiffs*, the plain fight nearest the act's middle row. */
export function act3(): ActPack {
  return actPackOf(3, "The Deep End", FOES3, ROOMS3, "a3-early");
}
