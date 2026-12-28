// Act two's encounters, the King's Stair (A4, the acts rough, the act-two author, 2026-12-18), written from the story's
// act (bible/story.ts `act2`; story synthesis 7.2): its three cold opens, its three middle fights, its pool, its two harder
// fights and its boss. The probe pack's seven caves fights keep their ids and foes (`delve_fight_8` to `14`), so every
// frame, fixture and measure that plays one still plays it; the story's other pieces are new, each `delve_a2_<piece>`.
//
// Words. Since the join (LN306, LN370) the game has no story pages, and since 2026-12-23 a fight says nothing as it opens
// and nothing as it closes (content/told.ts): its name is its story piece's, read from scenes.ts, their one home, and the
// piece keeps its way in and its way out as the reasons nobody says. The boss opens on one line of his own.
//
// Staging. A fight has no steps here: the cleared room wins it (rule 181), so its stages are its waves. Wren stands at
// the left facing right, the course running from her to the foes; the foes stand at her right facing her, the first
// listed nearest (the front foe her row strikes first), the rest behind in their order. A fight of one wave says
// "together"; one of two says "in order": the second wave comes in at the back of the room as the first is cleared (core
// rule 180), so no turn brings it and nothing counts down.
//
// Its optional step is its seam, as every fight's is: digging it pays ore (promise 7), and Lake-iron's seam holds more
// (the story's "Dig the whole bed"). The noise wakes what lives where the fight is: a lake eel at the water, a crawler
// off the walls and the stair. Every number of a fight here is a draft; A6 tunes it.

import type { CaseDef, CaseId, CaseTier, EnemySlot, WaveDef } from "../../../../packages/core/src/index.ts";
import { actionId, caseId } from "../../../../packages/core/src/index.ts";
import type { CourseCaseData, NoiseCaseData } from "../../mechanics/types.ts";
import type { Piece } from "../kit.ts";
import { gives } from "../kit.ts";
import { last, second } from "../second.ts";
import { BOSS_SAYS } from "../told.ts";
import type { TurnOne } from "../turn-one.ts";
import type { InActTwo } from "./foes.ts";
import { foeIdTwo, slotsTwo } from "./foes.ts";
import { sceneTwo } from "./scenes.ts";

/** Where a fight stands in the act (story 6.1): what the act's map makes of it. */
export type Slot = "cold-open" | "midpoint" | "pool" | "elite" | "boss";

/** One encounter of the act, as the story writes it. */
export type ActTwoFight = {
  /** Its story piece (scenes.ts), whose title names it. */
  readonly key: string;
  readonly id: CaseId;
  readonly slot: Slot;
  /** A boss no run is dealt yet (content/bosses.ts). */
  readonly undrawn?: true;
  /** The first wave, on the board as the fight opens. */
  readonly foes: readonly InActTwo[];
  /** In order: the second wave, which the cleared room brings in. Absent: together, one wave. */
  readonly then?: readonly InActTwo[];
  /**
   * The second wave stands up after the Work that felled the first (core `WaveDef.afterTurnEnd`). 2026-12-22, as asked,
   * for the Watch on the Shelf, Shell and Eel, the Ravine and A Lamp on the Stair: "what comes in must not be struck by the rest of the row
   * that felled the first." On Hard a strong row felled both watches in one Work.
   */
  readonly after?: true;
  /**
   * On Hard, who joins the first from turn two (content/second.ts), so the room asks its question of one row twice
   * (2026-12-23, as asked: "Reach it by what the room asks, not by a bigger number alone, and never on turn one"). Coming
   * one after the other, a third and a fourth foe cost the strongest player nothing more. Empty: nobody.
   */
  readonly hard?: readonly InActTwo[];
  /** They come last (content/second.ts `last`): there on turn three, and strike from turn four. */
  readonly hardLast?: true;
  /** What who joins on Hard does first, by his place among them (as `turnOne`): on turn two, the turn that takes the most. */
  readonly hardOpens?: TurnOne;
  /** The turn the second wave is in the room at the latest, whether the first has fallen or not (core `WaveDef.turn`). Absent: it waits for the cleared room. */
  readonly by?: number;
  /** On Hard the second wave stands in the room from the start, and this is what it does first, by his place among them (as `turnOne`; core `WaveDef.hardFromTheStart`). On Regular it comes in as `by` and the cleared room say. */
  readonly hardAtOnce?: TurnOne;
  /** What foes of the first wave do on the foes' first turn, by their place in `foes` (2026-12-22, the first turn: "Unavoidable damage on the first turn feels bad"). */
  readonly turnOne?: TurnOne;
  /** What the noise wakes here. */
  readonly sends: "eel" | "crawler";
  /** Its seam where it is not the caves' plain one (tuning seamMetal and seamOre). */
  readonly seam?: CourseCaseData["seam"];
  /** Its Crawlers start over the last block, where the face is. */
  readonly over?: CourseCaseData["over"];
  readonly noHole?: true;
  /** What a kind of foe asks here in place of its own question (`mech.course.asks`). */
  readonly asks?: CourseCaseData["asks"];
  /** The piece of the King's kit it gives as it closes. */
  readonly gives?: Piece;
};

/**
 * The kit's piece as a fight's map stop says it before the stop is chosen (core `CaseDef.marks`): the words act three's
 * fights mark theirs with (content/act3/fights.ts `PIECE_MARKS`), so a route can be dug toward the horn in either act.
 */
const PIECE_MARK: Readonly<Partial<Record<Piece, string>>> = { song: "The King's horn" };

const kept = (n: number): CaseId => caseId(`delve_fight_${n}`);
const own = (piece: string): CaseId => caseId(`delve_a2_${piece}`);

export const FIGHTS_TWO: readonly ActTwoFight[] = [
  // ---- the cold opens: a run meets one, as the act's first fight -------------------------------------------------------
  // In order: two eels, then a third (the probe pack's fight 8).
  // 2026-12-22 (the first turn): the second opens on Coil and bites on turn 3. Its Bite beside the first one's Shock cost
  // health in 6 first hands of 40 on Hard, whatever was laid.
  // Nobody more on Hard (2026-12-25, as asked: three rooms of this act took 36 to 41 health of somebody on a first run). The fourth
  // eel came on turn two. With him the same packs lost 40 on a first run and 24 in the strongest's hands; without him 32 and 14.
  { key: "a2.open.lake", id: kept(8), slot: "cold-open", foes: ["eel", "eel"], turnOne: { 1: { opensOn: actionId("eel_2") } }, then: ["eel"], sends: "eel", hard: [] },
  // In order: two, then a third (the probe pack's three at once cost a first turn laid bare up to 61 health of 70).
  // 2026-12-22 (the first turn): the second bites from turn 2. Both at once cost health in 5 first hands of 40 on Hard,
  // whatever was laid.
  // Nobody more on Hard (2026-12-24, as asked: "an act's first room may cost the strongest 9 and somebody with habits 18"). With
  // one more on turn four it took 19 to 24 from the strongest on the same seven maps and 34 from the one with habits, and all
  // eight beginners who ended here fell on turns four to six, once it was in.
  { key: "a2.open.crawlers", id: kept(10), slot: "cold-open", foes: ["crawler", "crawler"], turnOne: { 1: "waits" }, then: ["crawler"], sends: "crawler", hard: [] },
  // In order: one comes down off the shelf, then the other (the two at once cost the strong player 24 health as a cold
  // open, 2 of 14 runs lost there, where as the probe pack's middle fight they cost 16).
  // Nobody more on Hard (2026-12-23): with a third Watch in on turn two, two of them struck together, 44 in one turn, and nine
  // whole runs of the strongest paid nothing here or 62 and more.
  { key: "a2.open.watch", id: kept(11), slot: "cold-open", foes: ["watch"], then: ["watch"], after: true, sends: "crawler", hard: [] },

  // ---- the middle fights, one a run: the Mason has taken Marl (story 7.2, boss-2.harm) ----------------------------------
  // Three since 2026-12-23, as asked: the same fight stood there in every run. Each asks one thing of the row she lays, and
  // turn one is free in each.
  //
  // Which blocks are hers: his lamp lights one she keeps off, and a crawler hangs over one she wants a card under. In order: one of the watch who took him, come back for the lamp, with a crawler it drew; then another crawler.
  // 2026-12-22 (the first turn), as asked: "turn one asks one question ... the spear comes on turn two and is seen being
  // lowered on turn one; what comes on turn one with nothing laid is 20 at most on Hard." The Watch's Strike beside the
  // Crawler's Bite was 38, and the players' boards lost most of the room's whole cost there.
  // On Hard a climber comes out of the ravine on turn two, and grabs her past her walls in a turn no card has hit it
  // (2026-12-23: the lightest room of thirty whole runs, 7 health in 26 meetings, asked for at about 15). Two of them took
  // 36 in eight fights of those runs' decks, most of it at once on turn two, and she lost two of the eight.
  // 2026-12-23, later, as asked ("new foes should not attack right away"): it climbs out on turn two and grabs from turn three. It comes in
  // behind the Watch, where few cards reach it, and grabbed for 29 past every wall in the turn it was first seen in: 72 that turn
  // with nothing laid, 49 so. The test player with a person's habits lost 5 of its 8 meetings here, one of them from all 70 health.
  { key: "a2.mid", id: own("lamp"), slot: "midpoint", foes: ["watch", "crawler"], turnOne: { 0: { opensWith: [actionId("watch_4")] } }, then: ["crawler"], after: true, hard: ["climber"], hardOpens: { 0: { opensWith: [actionId("climber_3")] } }, sends: "crawler", over: "last" },
  // How long her row runs unbroken: the eel's Shock grows with every block of it, and the hod-carrier behind her gap drops a
  // stone on each block she leaves. The eel coils on turn one, and bites on turn two, so her Shock is seen coming to turn
  // three (2026-12-23): on turn two it met a full row before any wall, up to 47 on Hard, and what the room cost was nothing
  // or the whole run. On Hard a crawler comes as well; a second eel shocked the same row twice.
  // 2026-12-24, as asked: on Hard "the Hod-carrier tips his hod on turns one and two and shores up on turn three", told, and
  // "Guard or a wall meets all of it". The strongest paid nothing on turn one in 36 meetings: the Hod-carrier shored up a
  // Stair Watch who is not in this room. Later that day: its Shock goes past the walls it runs under (mechanics/course/foes/flood.ts).
  // The crawler strikes from turn four (2026-12-25, as asked: kinder to a first run), from turn two until then: the same packs lost 24 on a
  // first run with him from turn two, 19 from turn four, and 13 with nobody more, where the strongest paid 6 and not 13.
  { key: "a2.mid.pack", id: own("mid_pack"), slot: "midpoint", foes: ["hod", "eel"], turnOne: { 0: { hardOpensWith: [actionId("hod_2"), actionId("hod_2")] }, 1: { opensWith: [actionId("eel_2"), actionId("eel_1")] } }, asks: { eel: "flood" }, hard: ["crawler"], hardLast: true, sends: "eel" },
  // Which card strikes whom, and in what order: one card a Work gets into the shell-beast, and the climber on its back jumps at
  // her as it falls, unless something of hers hit it first. The one uncoils on turn one while the other climbs on: unlit, its
  // Climb Out beside that was 26 on Hard with nothing laid. On Hard a hod-carrier comes from turn two, his stones where she
  // leaves a gap; a second climber with him grabbed for 24 more on the turn he came in, and the room cost 30 of whole runs.
  // The jump is of 2026-12-24, as asked ("change Shell and Climber's opening, so that a quick deck pays something there, and take
  // a little off what comes after"): of twenty of the players' packs twelve paid nothing, and three fell on turn two or three to
  // the Snap and the Grab of one turn. While it rides it only Scratches (mechanics/course/foes/rider.ts).
  // On Hard it rides from the start and Grabs from up there in turn one, while the Shell-Beast stands up and strikes nobody
  // (2026-12-24, as asked: the room took nothing or the whole run, and is to take a little each turn).
  { key: "a2.mid.rope", id: own("mid_rope"), slot: "midpoint", foes: ["shell", "climber"], turnOne: { 0: { opensWith: [actionId("shell_4")], hardOpensWith: [actionId("shell_5")] }, 1: { opensWith: [actionId("climber_4")], hardOpensWith: [actionId("climber_1")] } }, asks: { climber: "rider" }, hard: ["hod"], sends: "crawler" },

  // ---- the pool ----------------------------------------------------------------------------------------------------
  // Together: the shell-beast alone (the probe pack's fight 9).
  // 2026-12-22 (the first turn): it uncoils on turn one, a small bite that raises it, and Snaps from turn two, here and in
  // the fight below. Its Snap at once was 33 on Hard with nothing laid.
  // On Hard it is shut to every card every other turn (2026-12-24; mechanics/course/foes/coiled.ts).
  { key: "a2.shellbeast", id: kept(9), slot: "pool", foes: ["shell"], turnOne: { 0: { opensWith: [actionId("shell_4")] } }, asks: { shell: "coiled" }, sends: "eel" },
  // In order: the shell-beast, then an eel (the probe pack's fight 12, where they came together until 2026-12-22). The
  // eel waits for turn three at most: with the shell felled first every time the room cost 3 health on Hard, and 22 with
  // the eel there from turn two. On Hard it is there from turn one, coiled, and bites on turn two (2026-12-24, as asked: a room is to
  // ask from turn three on what one great blow does not end). One card a Work gets into the shell, so the room asks where the
  // others go. It came on turn two and did nothing before, and by its first bite the shell was felled.
  { key: "a2.shell", id: kept(12), slot: "pool", foes: ["shell"], turnOne: { 0: { opensWith: [actionId("shell_4")] } }, then: ["eel"], after: true, by: 3, hardAtOnce: { 0: { hardOpensWith: [actionId("eel_2"), actionId("eel_1")] } }, sends: "eel" },
  // In order: two eels, then what moves under the water comes up when they fall.
  { key: "a2.lake", id: own("lake"), slot: "pool", foes: ["eel", "eel"], then: ["shell"], sends: "eel" },
  // In order: two crawlers grazing, then two more off the wall.
  // 2026-12-22 (the first turn): the second bites from turn 2, as in Crawlers. Both at once were 38 on Hard with nothing laid.
  // On Hard where her wall stands is its question (2026-12-24; mechanics/course/foes/grazer.ts).
  { key: "a2.moss", id: own("moss"), slot: "pool", foes: ["crawler", "crawler"], turnOne: { 1: "waits" }, then: ["crawler", "crawler"], asks: { crawler: "grazer" }, sends: "crawler" },
  // Story 7.4: the one piece of the King's kit an earlier act carries in. The King's horn-blower, with a Stair Watch in
  // front of him (2026-12-22, the foes' round: to be loud she digs, and on turn 1 his friend's lamp is on the face). He
  // calls a miner after a quiet Work; fell him and the horn is Wren's, and fewer come when the King calls. The seam is a
  // metal softer than the caves', so a stone Pick is heard on it (2026-12-22: half her hands on turn 1 had no way to be
  // loud), and holds a third more ore for that.
  // 2026-12-22 (the first turn): the Watch lowers his spear on turn one and strikes from turn two, as in A Lamp on the Stair, so
  // turn one asks about her noise alone. His Strike beside a Jab was 34 on Hard, half of what the room cost.
  // On Hard the Watch strikes on turn one (2026-12-24, as asked: "a foe who hits first and hard once"), so she pays there for the
  // noise or for the Miner. Nine recorded fights cost 3 health, and the Horn-blower fell in the second Work of most.
  { key: "a2.horn", id: own("horn"), slot: "pool", foes: ["watch", "hornblower"], turnOne: { 0: { opensWith: [actionId("watch_4")], hardOpensWith: [actionId("watch_1")] } }, sends: "crawler", gives: "song", seam: { metal: 2, ore: 8 } },
  // In order: two climb out, then two more.
  // 2026-12-22 (the first turn): the first two are still climbing out on turn one, and Grab from turn two. Both Grabs at
  // once were 64 on Hard with nothing laid.
  { key: "a2.ravine", id: own("ravine"), slot: "pool", foes: ["climber", "climber"], turnOne: { 0: { opensWith: [actionId("climber_3")] }, 1: { opensWith: [actionId("climber_3")] } }, then: ["climber", "climber"], after: true, sends: "crawler" },
  // The story's "Dig the whole bed": a seam of half as much ore again. In order: an eel, and over the face what heard the
  // pick, then an eel.
  { key: "a2.iron", id: own("iron"), slot: "pool", foes: ["eel", "crawler"], then: ["eel"], sends: "eel", seam: { metal: 3, ore: 9 }, over: "last" },
  // Together: the watch in front, the hod-carrier behind it shoring it up.
  { key: "a2.scaffold", id: own("scaffold"), slot: "pool", foes: ["watch", "hod"], sends: "crawler" },

  // ---- the harder fights -------------------------------------------------------------------------------------------
  // On Hard the eel who joins coils as he comes, shocks on turn three, when the Serpent coils and strikes nobody, bites on turn
  // four and coils again; from then on his own order (2026-12-24, as asked). His Shock came beside the Thrash of turn two before,
  // and seven of thirty-nine of the strongest player's fights ended on that one turn.
  { key: "a2.serpent", id: kept(13), slot: "elite", foes: ["serpent"], hardOpens: { 0: { opensWith: [actionId("eel_2"), actionId("eel_3"), actionId("eel_1"), actionId("eel_2")] } }, sends: "eel" },
  // The story's follow-up to the Scaffold, built as the act's second harder fight (story 12): it reads alone.
  // No hole behind her (2026-12-23, as asked: "one big man with one big hammer cannot stand on both sides of her"): with
  // blows from behind he alone ended three of the four doors of Act 2 that the rule ended.
  { key: "a2.foreman", id: own("foreman"), slot: "elite", foes: ["foreman"], sends: "crawler", noHole: true },

  // ---- the bosses, one a run (content/bosses.ts) ----------------------------------------------------------------------
  // The Mason. His seam holds ten where the caves' plain one holds six (2026-12-22, the coordinator: "right if his room shows why (it is
  // a mason's yard: cut stone lying about)"): client/skin/land.ts stands the stone there (`cutStone`), and the scene says it.
  { key: "a2.boss", id: kept(14), slot: "boss", foes: ["maren"], sends: "crawler", seam: { metal: 3, ore: 10 } },
  // The Gas Toad (mechanics/course/foes/toad.ts), alone.
  { key: "a2.boss.air", id: own("air"), slot: "boss", foes: ["toad"], sends: "crawler" },
  // The Geode, alone. Its seam is what it is full of as it comes in (mechanics/course/foes/geode.ts).
  { key: "a2.boss.geode", id: own("geode"), slot: "boss", foes: ["geode"], sends: "crawler", seam: { metal: 3, ore: 3 } },
];

/** A fight's tier, by its slot. */
export const tierOf = (s: Slot): CaseTier => (s === "elite" ? "elite" : s === "boss" ? "boss" : "normal");

/** A fight's name: its piece's title. */
export const nameOf = (f: ActTwoFight): string => sceneTwo(f.key).title;

function caseOf(f: ActTwoFight): CaseDef {
  const course: CourseCaseData = { place: "salt", ...(f.seam === undefined ? {} : { seam: f.seam }), ...(f.over === undefined ? {} : { over: f.over }), ...(f.noHole === undefined ? {} : { noHole: f.noHole }), ...(f.asks === undefined ? {} : { asks: f.asks }) };
  const noise: NoiseCaseData = { sends: foeIdTwo(f.sends) };
  // Who else comes on Hard (content/second.ts).
  const joins = f.hard ?? (f.slot === "elite" ? [f.sends] : f.by === undefined && (f.slot === "cold-open" || f.slot === "pool") ? [f.foes[0]!] : undefined);
  const waves: WaveDef[] = f.then === undefined ? [] : [{ enemies: slotsTwo(f.then, f.hardAtOnce) as [EnemySlot, ...EnemySlot[]], turn: f.by ?? null, ...(f.hardAtOnce === undefined ? {} : { hardFromTheStart: true }), ...(f.after === true ? { afterTurnEnd: true } : {}) }];
  return {
    id: f.id, name: nameOf(f), act: 2, tier: tierOf(f.slot), street: false,
    place: { plate: `bg/case/${f.id}`, mirror: false, ways: [] },
    opening: f.foes.includes("maren") ? BOSS_SAYS.mason : null, people: [], enemies: slotsTwo(f.foes, f.turnOne), waves, ...(joins === undefined || joins.length === 0 ? {} : { hardWaves: [(f.hardLast === true ? last : second)(slotsTwo(joins, f.hardOpens))] }),
    scene: { name: "Where the Houses Go", pattern: null },
    // No step: the cleared room passes the case (content/fights.ts).
    beats: [],
    optional: null, rival: null,
    onClose: f.gives === undefined ? [] : gives(f.gives),
    followUps: [],
    ...(f.gives === undefined || PIECE_MARK[f.gives] === undefined ? {} : { marks: [PIECE_MARK[f.gives]!] }),
    mech: { course, noise },
  };
}

/** Act two's encounters, as the content's cases. */
export const ACT_TWO_CASES: readonly CaseDef[] = FIGHTS_TWO.map(caseOf);

/** The fights of one slot, in the act's order. */
export const fightsIn = (s: Slot): readonly ActTwoFight[] => FIGHTS_TWO.filter((f) => f.slot === s);
