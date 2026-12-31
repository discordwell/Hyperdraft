// Act 3, The Deep End (T4 unit acts, round 4, 2026-12-20): its foes at the T3 simulation's numbers as T5 left them
// (content/keys.ts `FOES`, each with its `sim` key), refit to the line that is never lost (mechanic synthesis 2.12), its
// fights on the story's page (content/act1.ts builds each fight and the act), its boss, and its leads and act. The foe
// builders are content/act2.ts's, whose header says how a move is written.
//
// Where the pack is not the simulation, and why:
// - The Preserved (`deep_trooper`, `deep_brute`) are out of Lord Alabaster's glass cases: battles he stopped, and she has broken
//   the glass. Each goes on with what he was stopped in. The troopers hit 1 harder for each other trooper standing, through
//   core's count. Nobody has followed her in here: the Levy want her bag in Act 1 and nowhere else (the owner, 2026-12-31).
// - The Forewarned's second hit is 7. The simulation had them hide their moves from a riding line; here they have seen
//   her first trick of each turn coming, and it scores nothing (the Lapse's habit; docs/yard/only-skating/cast.md, 4).
// - The Oathless hand her *Sign Here* through the debt's `sign`, and every hit of theirs is 3 harder for each debt she
//   owes through the hit word `oath` (2.12; types.ts `HitFlag`).
// - *The Bailiffs* (a3-early) are three gods' (content/gods.ts), each in his god's coin. They have come about no debt of
//   hers. Each has the health the debt's numbers give a room's own (content/act1.ts `caseDefOf`), and the debt his hook, doubling each turn he stands (mechanics/debt/bailiff.ts `firstHitOf`),
//   and what felling one pays is the place's to say (mechanics/line/spots3.ts).
// - Lord Alabaster (the Scab's buyer, 2.12) is a fight about his floor, which the simulation has not: his numbers and
//   what a mark does are mechanics/line/spots-bosses.ts's.

import type { ActionId, NonEmpty, Op } from "../../../packages/core/src/index.ts";
import type { Later, Orders } from "./act1.ts";
import { actPackOf } from "./act1.ts";
import type { Foe } from "./act2.ts";
import { block, castName, foeDefOf, hit, move, onDebt, onLine, summon } from "./act2.ts";
import { BAILIFF_OF } from "./gods.ts";
import type { ActPack, FoeKey } from "./keys.ts";
import { foe } from "./keys.ts";
import { LEVEL, REGULAR, STEPS_IN } from "./level.ts";
import { DEEP } from "../mechanics/line/deep-pool.ts";
import { COLLECTION, LORD } from "../mechanics/line/spots-bosses.ts";

/** Act 3's foes, the first six at the simulation's numbers but where the header says. */
export const FOES3: readonly Foe[] = [
  // sim `attendant3`: a polish of two tricks, a rope, a hit; two of them stand in half the act's fights, so each is light.
  {
    key: "deep_attendant", name: "Gallery Attendant", hp: 34, data: { party: "keepers" },
    cycle: [move("Polish", "club", [hit(6), onLine("polish", 2)]), move("Rope It Off", "club", [hit(7), onLine("rope")]), move("Sweep", "club", [hit(9)])],
  },
  // sim `mummer`: 34 health (T5 fixer); the cue (7, doubled on a riding line), Block 12, a hit of 9.
  {
    key: "mummer", name: "Crusher", hp: 34, data: { party: "troupe" },
    cycle: [move("Stand Open", "club", [hit(7, { flags: ["cue"] })]), move("Shut", null, [block(12)]), move("Slam", "club", [hit(9)])],
  },
  // sim `forewarned`: a hard hit, then a lighter one. Her first trick each turn scores nothing, though its symbols count.
  {
    key: "seer", name: "Forewarned Spear", hp: 38, data: { party: "seers", habit: { does: "hush", n: 1 } },
    cycle: [move("Foreseen", "knife", [hit(9)]), move("Turn Back", "reach", [hit(7)])],
  },
  // sim `trooper3`: 26 health (T5 fixer); 5, then 7, each 1 more for each other trooper standing.
  {
    key: "deep_trooper", name: "Preserved Trooper", hp: 26, data: { party: "preserved" },
    traits: [{ id: "levy", name: "Shoulder to Shoulder", says: "His hits are 1 more for each other Preserved Trooper standing." }],
    cycle: [move("Charge", "knife", [hit(5, { perOwn: true })]), move("Bayonet", "knife", [hit(7, { perOwn: true })])],
  },
  // A Greedygut with his axe over his head for three hundred years. She sees the swing from the moment the glass goes, and it is
  // the hardest first blow of the act; then the axe is stuck in the ground, and he has a turn's work to get it out.
  // He has a little more health than the Attendant beside him, so it is he who stands on the map for the Ditch.
  {
    key: "deep_brute", name: "Preserved Greedygut", hp: 35, data: { party: "preserved" },
    traits: [{ id: "mid_swing", name: "Stopped in Mid-Swing", says: "He finishes that swing first. Then his axe is stuck, and he needs a turn to pull it out." }],
    first: [move("Finish the Swing", "knife", [hit(20)])],
    cycle: [move("Pull It Out", null, [block(12)]), move("Axe", "knife", [hit(6)])],
  },
  // The Gunner shoots a card out of her next hand. Each trick of a turn drops a shell into the next of his gun's six slots,
  // and from the seventh on he fires: counting to six is enough for one man, so he makes nothing else of her tricks
  // (docs/yard/only-skating/cast.md, 3).
  {
    key: "critic", name: "Gunner", hp: 42, data: { party: "troupe", habit: { does: "long", n: 6, hits: 3 } },
    cycle: [move("Out of Her Hand", "gun", [hit(7), onLine("lift")]), move("Two Rounds", "gun", [hit(6, { times: 2 })]), move("Behind the Gun", null, [block(10)])],
  },
  // The Magnet goes after her wall: what Block she has left he wears himself. And after her best trick: he pulls it off
  // a riding line, and it scores only if she lands on him. He may open on either (`ORDERS3`), so they hit alike.
  {
    key: "framer", name: "Magnet", hp: 44, data: { party: "keepers" },
    cycle: [move("Strip the Armour", "club", [hit(9), onLine("collect")]), move("Drop the Load", "club", [hit(13)]), move("Pull at the Board", "reach", [hit(9), onLine("frame")])],
  },
  // sim `oathless`: the offer (Sign Here into her hand), the great swing of 18, the backswing of 14; every hit 3 more for
  // each debt she owes. He had 110 health there and has 60 here, where four come one behind the other. What asks something
  // of a turn here is the hand he stands before (line/spots-hard.ts), so he has no trick of his own beside it.
  {
    key: "oathless", name: "Oathless Knight", hp: 60, data: { party: "turncoats" },
    traits: [{ id: "sworn", name: "Sworn to Collect", says: "His hits are 3 more for each debt you owe." }],
    cycle: [move("Offer the Pen", null, [onDebt("sign")]), move("Great Swing", "club", [hit(18, { flags: ["oath"] })]), move("Backswing", "club", [hit(14, { flags: ["oath"] })])],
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
  "a3-oath": ["oathless"],
  // Fights of the page the simulation has not. The Gunner beside a Crusher: count to six, and do not ride on while he stands open.
  "a3-review": ["critic", "mummer"],
  // The Magnet beside an Attendant: one takes the last trick of a riding line, then the other pulls off the best of the rest.
  "a3-hook": ["deep_attendant", "framer"],
  // A Spear who has seen her first trick coming, behind the two who hold the door to the stamps: on the turn both are shut only he can hurt her.
  "a3-blind": ["mummer", "mummer", "seer"],
  // A hit that doubles each turn he stands, and one that doubles on a riding line: no turn to spare, and none to ride.
  "a3-next": ["mummer", BAILIFF_OF.grind],
  // Two Magnets, two tricks taken: she can land on one.
  "a3-bids": ["framer", "framer"],
  // No Gunner here: his gun counts her tricks too, and one count a fight is enough (line/spots-hard.ts).
  "a3-private": ["mummer", "framer"],
  // sim `bailiffs`: three gods' Bailiffs, so the fight shows each one's coin (the header).
  "a3-early": [BAILIFF_OF.grind, BAILIFF_OF.hands, BAILIFF_OF.flip],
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
  "a3-ledges": [["deep_attendant"], ["deep_attendant"]],
  "a3-seen": [["deep_attendant"], ["deep_attendant"]],
  "a3-masks": [["seer"], ["seer"]],
  "a3-ditch": [["deep_brute"]],
  "a3-review": [["critic"], ["critic"]],
  "a3-hook": [["deep_attendant"], ["mummer"]],
  "a3-blind": [["mummer"]],
  "a3-next": [["mummer"], ["mummer"]],
  "a3-bids": [["framer"], ["framer"]],
  // About the one kind the first three leave her.
  "a3-early": [[BAILIFF_OF.spin]],
  "a3-rewrite": [["critic"], ["critic"]],
  "a3-lost": [["deep_trooper", "deep_trooper"], ["deep_trooper", "deep_trooper"]],
  "a3-famous": [["deep_attendant"], ["seer"]],
};

/**
 * Whoever steps into a cleared room of Act 3 swings as he comes in: his first hit and `STEPS_IN` of it. He sits their turn out
 * like any foe who has just come in, and she clears a room at one landing: without this, a room cleared each turn is a fight
 * in which nobody ever moves (docs/yard/only-skating/acts.md). The Block she lands with is what meets it, and the sign of who
 * is next in says it from the fight's first turn (`stepsIn`, line/observe.ts). One blow for all of them who do come: a place
 * can keep some away.
 */
const swingsIn = (foes: NonEmpty<FoeKey>, share: number, steps: number): readonly Op[] =>
  [...new Set(foes)].flatMap((k): Op[] => {
    const first = FOES3.find((f) => f.key === k)?.cycle.flatMap((m) => m.does.flatMap((d) => ("hit" in d ? [d] : [])))[0];
    return first === undefined ? [] : [{ op: "attack", amount: { base: 0, per: Math.round(first.hit * LEVEL[3].plain.hit * steps * share), of: { count: "enemiesNamed", enemy: foe(k) } }, times: 1 }];
  });
/** The rooms whose place says itself what stepping in costs her (`swings`, line/spots3.ts): nobody swings as he steps into them. */
const PLACE_SAYS: ReadonlySet<string> = new Set(["a3-first-brooms", "a3-first-play", "a3-ledges", "a3-seen", "a3-masks", "a3-ditch", "a3-next", "a3-rewrite", "a3-lost"]);
/** The rooms whose place has a price for every landing or for a trick of the turn: only whoever comes last swings as he steps into them. */
const PLACE_PRICES: ReadonlySet<string> = new Set(["a3-review", "a3-famous"]);

/** The worst each of them does, by the move's name. */
const WORST: Readonly<Partial<Record<FoeKey, string>>> = { oathless: "Great Swing", critic: "Two Rounds", mummer: "Slam", framer: "Drop the Load", deep_attendant: "Sweep", seer: "Turn Back", deep_trooper: "Bayonet", deep_brute: "Finish the Swing" };
/** Those moves, the first time each is made: what whoever comes later opens on. He has it over his head as he steps in, and she has the whole turn to fell him. */
const AT_THEIR_WORST: Readonly<Partial<Record<FoeKey, ActionId>>> = Object.fromEntries(
  FOES3.flatMap((f) => (WORST[f.key] === undefined ? [] : [[f.key, foeDefOf(f).pattern.actions.find((a) => a.name === WORST[f.key])!.id]])),
);
const comeIn = (rooms: typeof WAVES3): Readonly<Record<string, readonly Later[]>> =>
  Object.fromEntries(Object.entries(rooms).map(([k, waves]) => [k, waves.map((foes, i) => ({ foes, opensOn: AT_THEIR_WORST, ...(PLACE_SAYS.has(k) || (PLACE_PRICES.has(k) && i === 0) ? {} : { onIn: { regular: swingsIn(foes, REGULAR.hit[3], STEPS_IN[3]), hard: swingsIn(foes, 1, STEPS_IN[3]) } }) }))]));

/** So much of their first hit, for those who step into a hard fight's rooms: more of them come, and the place asks for its own beside them. */
const glancing = (foes: NonEmpty<FoeKey>, share: number): NonNullable<Later["onIn"]> => ({ regular: swingsIn(foes, REGULAR.hit[3], share), hard: swingsIn(foes, 1, share) });

/**
 * Who comes later in the hard fights and to the lord. Health asks nothing of a line that multiplies, so these ask it how
 * often it lands: a landing has only those who stand there. Whoever comes last opens on the worst he does, seen as he
 * comes in, so the turn he is met on is the one that has to answer it.
 */
const LATER3: Readonly<Record<string, readonly Later[]>> = {
  // Four knights, one behind the other: a cleared room brings the next. Each does something else as he steps in: this one
  // has his sword half round, and what the two after him do is their place's (line/spots-hard.ts).
  "a3-oath": [{ foes: ["oathless"], opensOn: AT_THEIR_WORST, onIn: glancing(["oathless"], 0.43) }, { foes: ["oathless"], opensOn: AT_THEIR_WORST }, { foes: ["oathless"], opensOn: AT_THEIR_WORST }],
  // The two who carried it are down, the gallery's own come for her with their blades up, and then the next two carriers.
  // What clearing a room costs is their place's, and nobody swings as he comes.
  "a3-private": [{ foes: ["deep_attendant", "deep_attendant"] }, { foes: ["mummer", "framer"], opensOn: AT_THEIR_WORST }],
};

/** What each of a room does first, where it isn't his own order from its start. */
const ORDERS3: Orders = {
  // This room is about what he does with a trick she rides on (line/spots3.ts), so here he looks at that first.
  "a3-hook": [[], [foeDefOf(FOES3.find((f) => f.key === "framer")!).pattern.actions.find((a) => a.name === "Pull at the Board")!.id]],
  // The one who was minding the case looks at the broken glass for a turn, so the swing comes down alone.
  "a3-ditch": ["late", []],
  // He holds his bandage out to her for a turn. So the two hit together on turn 1, and on turn 2, when both are shut, he strikes alone.
  "a3-blind": [[], [], "late"],
};

/** Act 3, as the story's act card names it. Its midpoint is *The Bailiffs*, the plain fight nearest the act's middle row. */
export function act3(): ActPack {
  return actPackOf(3, "The Deep End", FOES3.map(foeDefOf), ROOMS3, "a3-early", { ...comeIn(WAVES3), ...LATER3 }, ORDERS3);
}
