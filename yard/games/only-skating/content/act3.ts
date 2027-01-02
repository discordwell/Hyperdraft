// Act 3, The Deep End (T4 unit acts, round 4, 2026-12-20): its foes at the T3 simulation's numbers as T5 left them
// (content/keys.ts `FOES`, each with its `sim` key), refit to the line that is never lost (mechanic synthesis 2.12), its
// fights on the story's page (content/act1.ts builds each fight and the act), its boss, and its leads and act. The foe
// builders are content/act2.ts's, whose header says how a move is written.
//
// Where the pack is not the simulation, and why:
// - The Preserved (`deep_trooper`, `deep_brute`) are out of the Collector's glass cases: battles he stopped, and she has broken
//   the glass. Each goes on with what he was stopped in. The troopers hit 1 harder for each other trooper standing, through
//   core's count. Nobody has followed her in here: the Levy want her bag in Act 1 and nowhere else (the owner, 2026-12-31).
// - The Forewarned's second hit is 7. The simulation had them hide their moves from a riding line; here they have seen
//   her first trick of each turn coming, and it scores nothing (the Lapse's habit; docs/yard/only-skating/cast.md, 4).
// - The Oathless hand her *Sign Here* through the debt's `sign`, and every hit of theirs is 3 harder for each debt she
//   owes through the hit word `oath` (2.12; types.ts `HitFlag`).
// - *Loose Specimens* (a3-early) are the Collector's own: he had one small daemon of each god behind glass, and the glass is
//   broken. They stand on their bases and wear labels (the owner: his exhibits have bases), have come about no debt of hers, and do
//   nothing of what the gods' own do: each has the health and the blow of a small one of the act (content/act1.ts `caseDefOf`, mechanics/line/daemons.ts),
//   and what felling one pays is the place's to say (mechanics/line/spots3.ts).
// - The Collector (the Scab's buyer, 2.12) is a fight about his floor, which the simulation has not: his numbers and
//   what a mark does are mechanics/line/spots-bosses.ts's.

import type { ActionId, NonEmpty } from "../../../packages/core/src/index.ts";
import type { Later, Orders } from "./act1.ts";
import { actPackOf } from "./act1.ts";
import type { Foe } from "./act2.ts";
import { castName, foeDefOf, hit, move, onDebt, onLine, summon } from "./act2.ts";
import type { ActPack, FoeKey } from "./keys.ts";
import { LEVEL } from "./level.ts";
import { DEEP } from "../mechanics/line/deep-pool.ts";
import { OATH_PER } from "../mechanics/line/foes.ts";
import { COLLECTION, LORD } from "../mechanics/line/spots-bosses.ts";

/** An Attendant's light move, twice in his cycle. */
const POLISH = move("Polish", "club", [hit(6), onLine("polish", 2)]);

/** Act 3's foes, the first six at the simulation's numbers but where the header says. */
export const FOES3: readonly Foe[] = [
  // sim `attendant3`: a polish of two tricks, a rope, a hit; two of them stand in half the act's fights, so each is light.
  {
    key: "deep_attendant", name: "Gallery Attendant", hp: 34, data: { party: "keepers", stops: "rope" },
    cycle: [POLISH, move("Sweep", "club", [hit(9)]), POLISH, move("Rope It Off", "club", [hit(7), onLine("rope")])],
  },
  // sim `mummer`: 34 health (T5 fixer); the cue (7, doubled on a riding line), Block 12, a hit of 9.
  {
    key: "mummer", name: "Crusher", hp: 34, data: { party: "troupe", stops: "base" },
    cycle: [move("Stand Open", "club", [hit(7, { flags: ["cue"] })]), move("Slam", "club", [hit(9)])],
  },
  // sim `forewarned`: a hard hit, then a lighter one. Her first trick each turn scores nothing, though its symbols count.
  {
    key: "seer", name: "Forewarned Spear", hp: 38, data: { party: "seers", stops: "base", habit: { does: "hush", n: 1 } },
    cycle: [move("Foreseen", "knife", [hit(9)]), move("Turn Back", "reach", [hit(7)])],
  },
  // sim `trooper3`: 26 health (T5 fixer); 5, then 7, each 1 more for each other trooper standing.
  {
    key: "deep_trooper", name: "Preserved Trooper", hp: 26, data: { party: "preserved", stops: "base" },
    traits: [{ id: "levy", name: "Shoulder to Shoulder", says: "His hits are 1 more for each other Preserved Trooper standing." }],
    cycle: [move("Charge", "knife", [hit(5, { perOwn: true })]), move("Bayonet", "knife", [hit(7, { perOwn: true })])],
  },
  // A Greedygut with his axe over his head for three hundred years. She sees the swing from the moment the glass goes, and it is
  // the hardest first blow of the act; then the axe is stuck in the ground, and he has a turn's work to get it out.
  // He has a little more health than the Attendant beside him, so it is he who stands on the map for the Ditch.
  {
    key: "deep_brute", name: "Preserved Greedygut", hp: 35, data: { party: "preserved", stops: "base" },
    traits: [{ id: "mid_swing", name: "Stopped in Mid-Swing", says: "He finishes that swing first. Then his axe is stuck, and he needs a turn to pull it out." }],
    first: [move("Finish the Swing", "knife", [hit(20)])],
    cycle: [move("Pull It Out", "knife", [hit(4)]), move("Axe", "knife", [hit(6)])],
  },
  // The Gunner shoots a card out of her next hand. Each trick of a turn drops a shell into the next of his gun's six slots,
  // and from the seventh on he fires: counting to six is enough for one man, so he makes nothing else of her tricks
  // (docs/yard/only-skating/cast.md, 3).
  {
    key: "critic", name: "Gunner", hp: 42, data: { party: "troupe", stops: "base", habit: { does: "long", n: 6, hits: 3 } },
    cycle: [move("Out of Her Hand", "gun", [hit(7), onLine("lift")]), move("Two Rounds", "gun", [hit(4, { times: 2 })])],
  },
  // The Magnet goes after her wall: what Block she has left he wears himself. And after her best trick: he pulls it off
  // a riding line, and it scores only if she lands on him. He may open on either (`ORDERS3`), so they hit alike.
  {
    key: "framer", name: "Magnet", hp: 44, data: { party: "keepers", stops: "base" },
    cycle: [move("Strip the Armour", "club", [hit(9), onLine("collect")]), move("Drop the Load", "club", [hit(10)]), move("Pull at the Board", "reach", [hit(9), onLine("frame")])],
  },
  // sim `oathless`: the offer (Sign Here into her hand), the great swing of 18, the backswing of 14; every hit 3 more for
  // each debt she owes. He had 110 health there and has 60 here, where four come one behind the other. What asks something
  // of a turn here is the hand he stands before (line/spots-hard.ts), so he has no trick of his own beside it.
  {
    key: "oathless", name: "Oathless Knight", hp: 60, data: { party: "turncoats", stops: "base" },
    traits: [{ id: "sworn", name: "Sworn to Collect", says: `His hits are ${OATH_PER} more for each debt you owe.` }],
    cycle: [move("Offer the Pen", null, [onDebt("sign")]), move("Great Swing", "club", [hit(20, { flags: ["oath"] })]), move("Backswing", "club", [hit(16, { flags: ["oath"] })])],
  },
  // The floor is his fight (mechanics/line/spots-bosses.ts, where his health is as well). What he does in it: he has a man
  // for each end of the floor, and every second turn he comes for her himself.
  {
    key: "lord", name: castName("boss-3"), hp: LORD.floor[0] / LEVEL[3].boss.hp, data: { party: "keepers", role: "boss" },
    cycle: [move("Call an Attendant", "reach", [summon("deep_attendant", 2, { before: "one" }), hit(LORD.hits.calls)]), move("Off the Floor, Please", "reach", [hit(LORD.hits.comes)])],
  },
  // The Collection: he stands alone, and all he has to do is wait. What hangs over her hits harder than he does
  // (mechanics/line/spots-bosses.ts).
  {
    key: "lord_collection", name: castName("boss-3"), hp: COLLECTION.hp[0] / LEVEL[3].boss.hp, data: { party: "keepers", role: "boss" },
    cycle: [move("Please Don't Touch", "reach", [hit(COLLECTION.own / LEVEL[3].boss.hit)])],
  },
  // Alone, with one blow that is as big as she is deep (mechanics/line/deep-pool.ts, where his numbers are as well).
  {
    key: "lord_deep", name: castName("boss-3"), hp: DEEP.hp / LEVEL[3].boss.hp, data: { party: "keepers", role: "boss" },
    cycle: [move("Tip a Cart In", "reach", [hit(DEEP.blow / LEVEL[3].boss.hit)])],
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
  // sim `forewarned`, `ditch`, `oathless`; *Play Dead* is `the_play`.
  "a3-masks": ["seer", "seer"],
  // The one who was minding the case, and the one who was in it.
  "a3-ditch": ["deep_attendant", "deep_brute"],
  "a3-oath": ["oathless", "oathless"],
  // Fights of the page the simulation has not. The Gunner beside a Crusher: count to six, and do not ride on while he stands open.
  "a3-review": ["critic", "mummer"],
  // The Magnet beside an Attendant: one takes the last trick of a riding line, then the other pulls off the best of the rest.
  "a3-hook": ["deep_attendant", "framer"],
  // A Spear who has seen her first trick coming, behind the two who hold the door to the stamps: on the turn both are shut only he can hurt her.
  "a3-blind": ["mummer", "mummer", "seer"],
  // Two in line, and one blow for each who stands there.
  "a3-next": ["mummer", "mummer"],
  // Two Magnets, two tricks taken: she can land on one.
  "a3-bids": ["framer", "framer"],
  // No Gunner here: his gun counts her tricks too, and one count a fight is enough (line/spots-hard.ts).
  "a3-private": ["mummer", "framer"],
  // Three gods' small ones out of their cases (the header).
  "a3-early": ["weeper", "two_for_one", "heel"],
  "a3-rewrite": ["mummer", "mummer"],
  // sim `long_way`, `stairs_of_old`, `lord`.
  "a3-lost": ["deep_trooper", "deep_trooper", "deep_trooper"],
  "a3-famous": ["deep_attendant", "seer"],
  // He is there from the start, behind the two who scrape his floor.
  "a3-boss": ["deep_attendant", "deep_attendant", "lord"],
  "a3-collection": ["lord_collection"],
  // And alone, where it is the pool that is against her.
  "a3-deep": ["lord_deep"],
};

/**
 * Who steps in once a plain fight's room is cleared, one room after another. A landing has only those who stand there, so
 * how many rooms a fight has says how often she has to land in it, which more health on them doesn't
 * (docs/yard/only-skating/level.md). The owner, 2026-12-23: "help figure out how to keep the fun but give it some challenge".
 */
const WAVES3: Readonly<Record<string, NonEmpty<NonEmpty<FoeKey>>>> = {
  "a3-first-brooms": [["deep_attendant"], ["deep_attendant"]],
  "a3-first-play": [["mummer"], ["mummer"]],
  "a3-ledges": [["deep_attendant"], ["mummer"], ["deep_attendant"]],
  "a3-seen": [["deep_attendant"], ["deep_attendant"]],
  "a3-masks": [["seer"], ["seer"]],
  "a3-ditch": [["deep_attendant"], ["deep_brute"], ["deep_attendant"]],
  "a3-review": [["critic"], ["critic"]],
  "a3-hook": [["deep_attendant"], ["mummer"], ["deep_attendant"]],
  "a3-blind": [["mummer"], ["mummer"]],
  "a3-next": [["mummer"], ["mummer"]],
  "a3-bids": [["framer"], ["mummer"], ["framer"]],
  // About the one kind the first three leave her.
  "a3-early": [["skinner"]],
  "a3-rewrite": [["critic"], ["critic"]],
  "a3-lost": [["deep_trooper", "deep_trooper"]],
  "a3-famous": [["deep_attendant"], ["seer"], ["deep_attendant"]],
};

const comeIn = (rooms: typeof WAVES3): Readonly<Record<string, readonly Later[]>> => Object.fromEntries(Object.entries(rooms).map(([k, waves]) => [k, waves.map((foes) => ({ foes }))]));

/** Who comes later in the hard fights. */
const LATER3: Readonly<Record<string, readonly Later[]>> = {
  // Four knights, and five on Hard, two of them there at a time.
  "a3-oath": [{ foes: ["oathless"] }, { foes: ["oathless"] }, { foes: ["oathless"], onHard: true }],
  // After the two who carried it the gallery's own come for her with their blades up, and then the next two carriers, one at a time.
  "a3-private": [{ foes: ["deep_attendant"] }, { foes: ["deep_attendant"] }, { foes: ["mummer"] }, { foes: ["framer"] }],
};

/** A foe's moves by their names. */
const does = (key: FoeKey, ...names: readonly string[]): readonly ActionId[] => {
  const { actions } = foeDefOf(FOES3.find((f) => f.key === key)!).pattern;
  return names.map((name) => actions.find((a) => a.name === name)!.id);
};
const lightOf = (key: FoeKey): string => FOES3.find((f) => f.key === key)!.cycle[0].name;
/**
 * What each of a room does first, where it isn't his own order from its start. A man's first move is light and the one after it is his hard one, so of those who
 * stand there as it opens the second makes his light one twice, and a third three times: on each of her turns one of them has his arm up, and that is the one to fell.
 * Whoever steps in later begins with his light one, a turn behind whoever was there.
 */
const inTurn = (rooms: Readonly<Record<string, NonEmpty<FoeKey>>>): Orders =>
  Object.fromEntries(Object.keys(WAVES3).filter((k) => k !== "a3-early").concat("a3-oath", "a3-private").map((k) => [k, rooms[k]!.map((key, i) => does(key, ...Array.from({ length: i }, () => lightOf(key))))]));
const ORDERS3: Orders = {
  ...inTurn(ROOMS3),
  // One offers her the pen while the other swings.
  "a3-oath": [[], does("oathless", "Backswing")],
  // This room is about what he does with a trick she rides on (line/spots3.ts), so here he looks at that first.
  "a3-hook": [[], does("framer", "Pull at the Board", "Strip the Armour")],
  // The swing he was stopped in comes down first, and the one who was minding the case strikes the turn after.
  "a3-ditch": [[], []],
};

/** Act 3, as the story's act card names it. Its midpoint is *Loose Specimens*, the plain fight nearest the act's middle row. */
export function act3(): ActPack {
  return actPackOf(3, "The Deep End", FOES3.map(foeDefOf), ROOMS3, "a3-early", { ...comeIn(WAVES3), ...LATER3 }, ORDERS3);
}
