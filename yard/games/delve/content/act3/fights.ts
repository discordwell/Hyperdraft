// Act 3's fights, the Old Country (key `hall`), rough at draft numbers (stage A4, the acts; the author of act three),
// written from the bible's act 3 (bible/story.ts 7.3 and 7.4), which held more of the act than the pack did. Each fight
// is won by clearing the room, as every fight of the course is (fights.ts: no step, `beats: []`). A fight of more than
// one wave says how they come: "together" is one first wave; "in order" is a second wave the cleared room brings in
// (rule 180), or by a set turn at the latest where the fight says so (`by`: Stone Hounds and Miner, Hound and Mender, 2026-12-22).
//
// The act's shape:
// - the spine: three cold opens (a run meets one: The Miners, A Mender at the Wall, Lamp-eaters, the bible's three),
//   the middle (a run meets one of two: Miner, Hound and Mender, the bible's midpoint, or The Low Gallery; a row of one
//   every road runs through), the late fight (The King's Gate, on the row before the bunk at the earliest) and the boss,
//   The King, who comes one of three ways (ways.ts): a run meets one;
// - the pool: The Menders' Yard, The Horn Hall, A Dry Fountain and Stone Hounds, and the two elites, The Lamp-thief and
//   The Shield-bearer;
// - the kit (story 7.4): four fights give a keeper's thing as they close, the two plain ones and the two elites, and
//   each says so on its stop of the map before it is chosen (`marks`). So the kit is a road a player picks through the
//   act, and a run reaches the King holding what its road took, not all four (LN54: "every run reaches him holding the
//   whole kit, so none of his moves is ever live"); every piece but the horn lies behind a harder fight or a crowd
//   (LN325: what is mostly upside has a hard fight in front of it).
//
// Fights 15 to 20 keep their numbers (saves, plates, traces); new fights take numbers from 301, so no act's new fight
// shares an id. The Old Country's noise wakes Stone Hounds in every fight but the King's, where it wakes his Hall
// Miners, who leave with him (foes.ts header; ask A3-arrivals-long).

import type { CaseDef, CaseId, CaseTier, EnemySlot, WaveDef } from "../../../../packages/core/src/index.ts";
import { actionId, caseId } from "../../../../packages/core/src/index.ts";
import type { CourseCaseData, NoiseCaseData } from "../../mechanics/types.ts";
import type { Piece } from "../kit.ts";
import { KIT, gives } from "../kit.ts";
import { LAST, second, sooner } from "../second.ts";
import { BOSS_SAYS } from "../told.ts";
import type { TurnOne } from "../turn-one.ts";
import type { Act3Key, InActThree } from "./foes.ts";
import { KING, act3FoeId, act3Slots } from "./foes.ts";

/** The act's place name, as fights.ts `PLACE_NAMES.hall` says it: a fight's scene and the act's title. */
export const ACT3_PLACE_NAME = "The Old Country";

/** Where a fight stands in the act. */
export type Act3Slot = "cold-open" | "middle" | "late" | "pool" | "boss";

/** One Act 3 fight, as fights.ts `Fight` writes one, with what this act adds to it. */
export type Act3Fight = {
  readonly n: number;
  readonly slot: Act3Slot;
  readonly kind: CaseTier;
  readonly name: string;
  /** The bible's scene for it (bible/story.ts act 3), whose opening and close are the reasons nobody says (content/told.ts). */
  readonly scene: string;
  /** The first wave: those standing as the fight opens, front first ("together"). */
  readonly foes: readonly InActThree[];
  /** What foes of the first wave do on the foes' first turn, by their place in `foes`. */
  readonly turnOne?: TurnOne;
  /** A second wave the cleared room brings in, once ("in order"). */
  readonly then?: readonly Act3Key[];
  /** The turn that wave is in the room at the latest, whether the first has fallen or not (core `WaveDef.turn`). */
  readonly by?: number;
  /** On Hard, that turn (core `WaveDef.hardTurn`); at `LAST` they sit it out (content/second.ts). */
  readonly hardBy?: number;
  /** Who comes in on turn two on Hard, front first, in place of who does by its slot (content/second.ts). */
  readonly hard?: readonly InActThree[];
  /** The turn they are in the room at the latest, two when not given. */
  readonly hardTurn?: number;
  /** What they do first, by their place among them (as `turnOne`). */
  readonly hardOpens?: TurnOne;
  /** Who comes in last on Hard, once the room is cleared of the others or on turn three, which they sit out (content/second.ts `LAST`). */
  readonly hardThen?: readonly Act3Key[];
  /** The keeper's thing it gives as it closes (story 7.4), said on its map stop before it is chosen. */
  readonly gives?: Piece;
  /** Its seam where it is not the Old Country's plain one (tuning seamMetal and seamOre). */
  readonly seam?: CourseCaseData["seam"];
  /** What a kind of foe asks here in place of its own question (`mech.course.asks`). */
  readonly asks?: CourseCaseData["asks"];
};

export const ACT3_FIGHTS: readonly Act3Fight[] = [
  // Cold opens: a run meets one (the profile's pick, rule 150).
  // Three of the King's Miners: one, then two (2026-12-22; all three together cost the strongest player 39 health on Hard,
  // and two, then a third, 44, where the act's hard fights cost 12: two of them strike for up to 60 a turn between them).
  { n: 15, slot: "cold-open", kind: "normal", name: "The Miners", scene: "a3.open.folk", foes: ["household"], then: ["household", "household"] },
  // A Miner in front of a Mender, who gets him up again (2026-12-22, the foes' design: a Mender alone asks nothing).
  // 2026-12-22: the Mender sits turn one out. His Hammer came on turn two with the pick under her thickest wall, and no row
  // met both: 15 of the 35 health the room took on Hard went there, and 5 of 18 fights were lost.
  // On Hard one more Miner comes when the first two are down, or on turn three, and strikes from turn four (2026-12-24, as
  // asked: a question "from turn three on that belongs to who stands there"): a Mender still standing then has two to get
  // up, so she fells him before. Striking from turn two that Miner made it the dearest room of the act, 37 health in seven
  // whole runs and two of them ended; with nobody it took the strongest 13, and three of five meetings nothing.
  { n: 16, slot: "cold-open", kind: "normal", name: "A Mender at the Wall", scene: "a3.open.mender", foes: ["household", "tender"], turnOne: { 1: "waits" }, hard: [], hardThen: ["household"] },
  // Two Lamp-eaters together, both past every wall, so one light does not quiet both (2026-12-22, the foes' critic: in
  // order, one light a turn bought the whole fight and nobody lost any health in it). Together they strike half as hard
  // (mechanics/course/foes/hungry.ts).
  // 2026-12-22 (the first turn): the second sits turn one out. Both at once were 28 on Hard with nothing laid, past
  // every wall.
  // On Hard a third comes on turn two, and a fourth when the others are down, or on turn three, and strikes from turn four
  // (2026-12-24, as asked, a question from turn three on): she keeps a light for the last one, or it strikes twice as hard.
  // 15 of 31 meetings cost the strongest 5 health or less.
  { n: 17, slot: "cold-open", kind: "normal", name: "Lamp-eaters", scene: "a3.open.eaters", foes: ["hungry", "hungry"], turnOne: { 1: "waits" }, hardThen: ["hungry"] },
  // The middle: one of the King's Miners comes for the keystone, and the moment he is felled a Stone Hound and a Mender,
  // who gets the Hound up again (2026-12-22, over whole runs on Hard: with a second Miner beside the Mender this ordinary
  // fight took the strongest player 22 health and ended 7 runs of 38, with nobody beside him 13 and none; asked for at 17).
  // They wait for turn three at most: while they waited for him to fall, the two of them cost nothing in 14 fights of 18.
  // On Hard the two are there from turn two, and one Hound more from turn three (2026-12-24, as asked: "the Mender comes in
  // with the Hound on turn two"). So the Hound goes in with him under her thickest wall (mechanics/course/foes/hound.ts), and
  // the Mender gets up whichever of them she fells. Two Hounds came before, the Mender with the second: what fell on her
  // first two turns stayed down, and 45 of 100 such rooms cost 3 health or less.
  { n: 301, slot: "middle", kind: "normal", name: "Miner, Hound and Mender", scene: "a3.mid", foes: ["household"], then: ["hound", "tender"], by: 3, hardBy: 2, hard: ["hound"], hardTurn: 3 },
  // The other middle, one of the two a run (2026-12-23, as asked: "The Low Gallery ... asks what a block is worth"). The King's
  // Great Digger in front comes up through the block he cracked, past her walls, and throws down what stands there; behind
  // him the Hod-carrier drops a stone on each block she leaves empty. So she says which block she gives up, which she fills
  // and where she digs. Every second turn the Digger is out of reach and only the Hod-carrier can be hit. Each has the rule
  // he has in his own act.
  // On Hard the Hod-carrier also fills the blocks left of the hole, and a second one is there from turn two (2026-12-25, as
  // asked: the room was free in 8 of the strongest's 14 fights; mechanics/course/foes/filler.ts). With one alone the hole was
  // no question any more once he was felled, on turn one or two.
  { n: 307, slot: "middle", kind: "normal", name: "The Low Gallery", scene: "a3.mid.gallery", foes: ["delver2", "hod"], hard: ["hod"], asks: { hod: "filler" } },
  // The pool.
  // Two Miners in front of a Mender, in the menders' yard: fell one a turn and he gets one up a turn. Their bucket is the
  // King's mend.
  // 2026-12-22 (the first turn): the second opens on Close Ranks, and strikes from turn two. His Two Blows beside the
  // first one's pick were 38 on Hard with nothing laid.
  // 2026-12-22 (as asked: 22 to 24, from 39): with two of them standing the first lays his pick every other turn
  // (mechanics/course/foes/household.ts). A Mender who waits, a lighter one or one who gets them up at half their health
  // took none of it off.
  { n: 18, slot: "pool", kind: "normal", name: "The Menders' Yard", scene: "a3.yard", foes: ["household", "household", "tender"], turnOne: { 1: { opensOn: actionId("household_3") } }, gives: "dew" },
  // A weak caller behind a strong foe (B5.13-weak-caller): a Miner in front, the Horn-blower behind him calling more. Its
  // seam is a metal softer than the act's, as in act two, so more of her Picks can answer him (2026-12-22).
  // 2026-12-22 (the first turn): he calls or Jabs from turn two. The Miner's pick beside a Jab was 30 on Hard, three
  // quarters of what the room cost.
  { n: 302, slot: "pool", kind: "normal", name: "The Horn Hall", scene: "a3.horns", foes: ["household", "hornblower"], turnOne: { 1: "waits" }, gives: "song", seam: { metal: 3, ore: 10 } },
  // The fountain's guard, in order: a Miner and the Toll-taker behind him (2026-12-22: the good card played answers the
  // one, the good card left in the hand pays the other), then a Lamp-eater alone. A second Miner came in with it until
  // the first dug under her wall (mechanics/course/foes/household.ts): over 70 Hard fights with the decks players had
  // at Miner, Hound and Mender, 11.4 health lost before he dug, 15.5 with both, 11.9 without the second.
  // 2026-12-22 (the first turn): he raises his cudgel on turn one, and takes his card, and strikes with it from turn two.
  // With the Miner's pick it was 42 on Hard with nothing laid.
  // On Hard the Lamp-eater is there on turn three, or as the others are down before, and strikes from turn four (2026-12-24, as
  // asked, a question from turn three on): so the Toll-taker's row has to leave a light for it while he still stands.
  { n: 303, slot: "pool", kind: "normal", name: "A Dry Fountain", scene: "a3.fountain", foes: ["household", "toll"], turnOne: { 1: { opensWith: [actionId("toll_4")] } }, then: ["hungry"], hardBy: LAST },
  // Three Stone Hounds, two and then one: many small bites. The third comes on turn two at most, so a row that fells the
  // two at once meets it whole (2026-12-22: all three stood from the start, and 9 rows of 18 felled them in one Work).
  // 2026-12-22 (the first turn): the first bites on turn one and the one behind it growls. All three bites were 48 on
  // Hard with nothing laid.
  // On Hard a fourth comes last, there on turn three, or as the others are down before, and bites from turn four (2026-12-24, as
  // asked): four bites over her blocks, so walls and Guard for one block are not enough.
  { n: 304, slot: "pool", kind: "normal", name: "Stone Hounds", scene: "a3.hounds", foes: ["hound", "hound"], turnOne: { 1: { opensWith: [actionId("hound_4")] } }, then: ["hound"], by: 2, hardThen: ["hound"] },
  // The late fight: his folk in rows before his hall, in order, two ranks of two: a Miner and a Mender, then a Miner and
  // the Horn-blower.
  // On Hard the second rank is there on turn three, or as the first is down before, and acts from turn four (2026-12-24, as
  // asked): the Mender of the first may still stand then, and has them to get up as well.
  { n: 305, slot: "late", kind: "normal", name: "The King's Gate", scene: "a3.late", foes: ["household", "tender"], then: ["household", "hornblower"], hardBy: LAST },
  // The elites, each with a keeper's thing behind it.
  // The Lamp-thief alone: its sack lights the King's fight.
  // 2026-12-22 (the first turn): he slips in first, and his Snatch comes on turn two. At once it was 36 past every wall on
  // Hard, and in 8 first hands of 40 nothing she could lay stopped all of it.
  // 2026-12-23, as asked: on Hard "a Lamp-eater comes in on turn 3 and strikes from turn 4. It comes for the lights in his
  // box, and that is seen, not said: it stands in the dark on his side and looks at the box." No line says why it comes.
  // The strongest decks had him down with nothing lost after their second Work. 2026-12-24, as asked: a turn sooner, so it
  // creeps in beside the Hound on turn two and strikes from turn three. From turn two he also takes her thickest wall where
  // no light of hers is lit (2026-12-24, mechanics/course/foes/thief.ts `takeWall`).
  { n: 306, slot: "pool", kind: "elite", name: "The Lamp-thief", scene: "a3.thief", foes: ["thief"], turnOne: { 0: { opensWith: [actionId("thief_4")] } }, hard: ["hound", "hungry"], hardOpens: { 1: { opensWith: [actionId("hungry_4")] } }, gives: "colour" },
  // The Shield-bearer in front of his elder Mender, who gets him up whole if he falls alone (2026-12-22, the foes' design).
  // On Hard he does it at once, in her Work (2026-12-24, mechanics/course/foes/tender.ts `elder`).
  { n: 19, slot: "pool", kind: "elite", name: "The Shield-bearer", scene: "a3.bearer", foes: ["bearer", "tender2"], gives: "warmth" },
  // The boss: his rank of Hall Miners in front of him.
  { n: 20, slot: "boss", kind: "boss", name: "The King", scene: "a3.boss", foes: [...Array.from({ length: KING.rankAtStart }, () => "hallminer" as const), "stowe"] },
  // The two other ways he comes (ways.ts; 2026-12-24), each with nobody in front of him as the fight begins. The noise wakes
  // a Hall Miner there as in every fight of his, and he steps in front. In his walking house (mechanics/course/foes/kinghouse.ts):
  { n: 308, slot: "boss", kind: "boss", name: "The King in His House", scene: "a3.boss", foes: ["kinghouse"] },
  // In gold (mechanics/course/foes/kinggold.ts):
  { n: 309, slot: "boss", kind: "boss", name: "The King in Gold", scene: "a3.boss", foes: ["kinggold"] },
];

/** A fight's content id, as fights.ts `fightId` makes one: `delve_fight_<n>`. */
export const act3FightId = (n: number): CaseId => caseId(`delve_fight_${n}`);

/** What the Old Country's noise wakes (6.2): Stone Hounds, and the King's own Hall Miners in his fight. */
export const HALL_SENDS: { readonly plain: Act3Key; readonly king: Act3Key } = { plain: "hound", king: "hallminer" };

/**
 * Each keeper's thing as its map stop says it before the stop is chosen (core `CaseDef.marks`, the case's own marks in
 * the game's words): the thing, as the kit's flags name it (kit.ts `KIT_FLAGS`).
 */
export const PIECE_MARKS: Readonly<Record<Piece, string>> = {
  dew: "The menders' bucket",
  song: "The King's horn",
  colour: "The lamp-thief's sack",
  warmth: "The shield-bearer's shield",
};

function caseOf(f: Act3Fight): CaseDef {
  const id = act3FightId(f.n);
  // The sack's stolen light shows every foe in the King's fight (kit.ts `KIT_FLAGS`; the course's `litWhen`).
  const course: CourseCaseData = { place: "hall", ...(f.kind === "boss" ? { litWhen: KIT.colour } : {}), ...(f.seam === undefined ? {} : { seam: f.seam }), ...(f.asks === undefined ? {} : { asks: f.asks }) };
  // Where he calls nobody himself, the horn keeps back who the noise would wake (kit.ts `KIT_DOES`: "No noise wakes a miner").
  const noise: NoiseCaseData = { sends: act3FoeId(f.kind === "boss" ? HALL_SENDS.king : HALL_SENDS.plain), ...(f.kind === "boss" && !f.foes.includes("stowe") ? { unless: KIT.song } : {}) };
  // Who else comes on Hard (content/second.ts).
  const joins = f.hard ?? (f.kind === "elite" ? [HALL_SENDS.plain] : f.kind === "normal" && f.by === undefined ? [f.foes[0]!] : []);
  const hardWaves: WaveDef[] = [...(joins.length === 0 ? [] : [second(act3Slots(joins, f.hardOpens), f.hardTurn)]), ...(f.hardThen === undefined ? [] : [{ ...second(act3Slots(f.hardThen), LAST), hardLate: true as const }])];
  const waves: WaveDef[] = f.then === undefined ? [] : [{ enemies: act3Slots(f.then) as [EnemySlot, ...EnemySlot[]], turn: f.by ?? null, ...(f.hardBy === undefined ? {} : f.hardBy === LAST ? sooner(LAST + 1) : { hardTurn: f.hardBy }) }];
  return {
    id, name: f.name, act: 3, tier: f.kind, street: false,
    place: { plate: `bg/case/${id}`, mirror: false, ways: [] },
    opening: f.kind === "boss" ? { ...BOSS_SAYS.king, who: { by: "enemy", enemy: act3FoeId(f.foes.at(-1)!) } } : null, people: [], enemies: act3Slots(f.foes, f.turnOne), waves, ...(hardWaves.length === 0 ? {} : { hardWaves: hardWaves as [WaveDef, ...WaveDef[]] }),
    scene: { name: ACT3_PLACE_NAME, pattern: null },
    beats: [],
    optional: null, rival: null,
    onClose: f.gives === undefined ? [] : gives(f.gives),
    followUps: [],
    ...(f.gives === undefined ? {} : { marks: [PIECE_MARKS[f.gives]] }),
    mech: { course, noise },
  };
}

/** Act 3's cases, as the content's case table takes them. */
export const ACT3_CASES: readonly CaseDef[] = ACT3_FIGHTS.map(caseOf);

const idsOf = (slotOf: Act3Slot, kind?: CaseTier): CaseId[] => ACT3_FIGHTS.filter((f) => f.slot === slotOf && (kind === undefined || f.kind === kind)).map((f) => act3FightId(f.n));

/**
 * The act's parts as the act and its map read them (acts.ts `actOf`, map.ts `MAP`): its cold opens, its middle fights,
 * its elites, its plain pool, its late fight and the lowest row each may stand on, and its boss.
 */
export const ACT3_PARTS = {
  coldOpens: idsOf("cold-open") as [CaseId, ...CaseId[]],
  middles: idsOf("middle"),
  elites: idsOf("pool", "elite") as [CaseId, ...CaseId[]],
  pool: idsOf("pool", "normal"),
  late: idsOf("late")[0]!,
  bosses: idsOf("boss") as [CaseId, ...CaseId[]],
  /**
   * The late fight stands no higher than the row before the bunk (map.ts rows count from 0: row 4 of 6), so his folk in
   * rows before his hall come last before the rest and the King (story a3.late).
   */
  caseRows: { [act3FightId(305)]: 4 } as Readonly<Record<CaseId, number>>,
} as const;
