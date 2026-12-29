// The contract of delve's client (the T7 architect, 2026-12-09): the shapes every file of the client is typed on, the
// names the files share (figures, zones, drop targets, controls, value fields, glyphs, frame tags), and what each file
// exports. The client is the shell's (packages/shell/src/game.ts) over the chassis with delve's pack, the way the bench
// fixture is (packages/shell/test/bench/engine.tsx): a fight is a row of cards laid on the course's blocks by gesture,
// then one Work. Every other page is the chassis's own action, drawn in this game's look.
//
// The units of the slice each own their files (run/results/T7/r1/p0/architect.md; round 9's split,
// run/results/T7/r9/p0/architect.md) and change this file only by asking for it in their report: a shape changed by one
// unit is a break for the others. Section numbers are docs/yard/delve/mechanic/synthesis.md's.
//
// Round 9 (the T7 architect, 2026-12-11) follows the owner's send-back (LN44, LN48, LN70): the story is The King Below
// (T2 r3), the look is the voxel packet (T6 r5, docs/yard/delve/style/packet-voxel.md), and the course's roads read
// counts (T3 r6, T4 r4, T5 r10: Drive Home's Cairns, the Fold's walls, Temper's edges; Temper, Light the Room and
// the Lampstone stand beside the course after their Work). What it added here: `Outcome.onFace` (LN106), `Idle`'s count
// to the right (ask T5-alone-line), `Beside` and `Scale` (asks T4-beside, T4-road-ops, T5-fold-chip, T5-beside-marks),
// their `VALUE` fields, the glyphs they need, a way's pay (screen.harder-way), the voxel `Material` and `BuiltLook`
// (LN108), and the composed screens of the voxel places.
//
// G2 (the G2 architect, 2026-12-12; run/results/G2/r1/p0/architect.md) grows the slice to the whole screen list
// (bible/screens.json): the local state of a card's peek and the credits (`Local`, `Msg`), the run's
// counts (`RunCounts`), the drawers by name (`DRAWER`), the new frames (`FRAME`, parity.ts), their controls, values and
// glyphs, and the rest's picture (`HOUSE_ART`).

import type { CaseId, EnemyId, Action, CardView, Game, GameEvent, GameState, HubView, IntentView, MapView, Observation, Profile, View } from "../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Drawn, FigureId, Legal, Rect, Send, ShellState, Size, StageScene } from "../../../packages/shell/src/game.ts";
import type { BlockGave, Counted, Fire, Lift, Pair, Struck } from "../mechanics/course/forecast.ts";
import type { FoeNow } from "../mechanics/course/names.ts";
import type { CourseView, OnBlock } from "../mechanics/course/words.ts";
import type { DigOn } from "../mechanics/course/digon.ts";
import type { Dig } from "../mechanics/course/dug.ts";
import type { KingComes } from "../content/act3/ways.ts";
import type { Waiting } from "../mechanics/course/hard-rooms.ts";
import type { ArrivalView, NoiseView } from "../mechanics/noise/index.ts";
import type { DugStop, FoeSign, Laid, OreByMetal, Place, TIER_NAMES } from "../mechanics/types.ts";
import type { EventPage } from "./event.ts";
import type { Dug } from "./place-times.ts";
import type { Swung } from "./dig-times.ts";
import type { DenLook, Depth } from "./skin/den.ts";
import type { StandLook } from "./skin/stands.ts";
import type { LoudWork } from "./heard.ts";

export type { CourseView, Fire, Laid, NoiseView, OreByMetal, Place };

// ---- the state, the actions and the events (engine.tsx) ---------------------------------------------------------------

/**
 * The whole state: the pack's (core's `GameState`) and the row laid this turn, sorted by block. A card laid is still in
 * the pack's hand until the Work; the row is empty off a fight and after every step that is not a lay or a lift.
 */
export type DelveState = { readonly inner: GameState; readonly row: readonly Laid[]; readonly took?: DelveTook };

/** G2 r2: on a lost run's ending, the foe whose hit took Wren's last health (engine.tsx `tookOf`). */
export type DelveTook = { readonly name: string; readonly enemy: string };

/**
 * What a player does. In a fight waiting on its row: lay a hand card on a block, lift a laid card back to the hand, or
 * Work the row as laid (the pack's `endTurn` with the row's payload, course/row.ts `payloadOf`). A `move` puts a card, laid
 * or from the hand, where laid cards make room for it (rearrange.ts), in one step that one UNDO takes back. Anywhere
 * else: the pack's own action, by the pack's own key.
 */
export type DelveAction =
  | { readonly t: "lay"; readonly card: number; readonly at: number }
  | { readonly t: "lift"; readonly card: number }
  | { readonly t: "move"; readonly card: number; readonly at: number }
  /** `hand`: the cards left in the hand from the left as the player has laid them, where the Work goes along them so (BRIEF 5.182). */
  | { readonly t: "work"; readonly hand?: readonly number[] }
  | { readonly t: "inner"; readonly action: Action };

/** The keys of the client's own actions. An inner action's key is the pack's key unchanged (`follow:...`, `takeCard:...`). */
export const KEY = {
  lay: (card: number, at: number) => `lay:${card}@${at}` as ActionKey,
  lift: (card: number) => `lift:${card}` as ActionKey,
  move: (card: number, at: number) => `move:${card}@${at}` as ActionKey,
  work: "work" as ActionKey,
  /** The Work with the hand as the player has laid it: `work~15,12`. */
  workBy: (hand: readonly number[]) => `work~${hand.join(",")}` as ActionKey,
} as const;

const WORKS = /^work(?:~([1-9][0-9]*(?:,[1-9][0-9]*)*))?$/;
/** The hand a Work's key says, null where it says none; undefined for any other key. */
export function handIn(key: string): readonly number[] | null | undefined {
  const is = WORKS.exec(key);
  return is === null ? undefined : (is[1]?.split(",").map(Number) ?? null);
}
export const isWork = (key: string | null | undefined): boolean => key != null && WORKS.test(key);

/**
 * The row changed, and the row after it: a card laid on a block (`from` "hand", `to` `block:<at>`) or lifted back
 * (`from` `block:<at>`, `to` "hand"), or moved (`from` where it was, `to` its new block, `back` the cards that went back to
 * the hand for it, where each lay); or, with `card` null, the row cleared by its Work. It is the only event of the
 * client's own, logged in a block named `row`: a lay's and a lift's whole log, and the last block of a Work's log, after
 * the pack's events. Every other event is the pack's.
 *
 * During a Work's replay the cards drawn on the blocks are the step's first page's row (`Model.shown.row`) while each is
 * still in the presented hand (`view.inner.encounter.hand`); a laid card that stands is drawn built on its block once
 * the Work has fired it (`view.fired`), until the step settles on the new course.
 */
export type RowEvent = { readonly e: "row"; readonly row: readonly Laid[]; readonly card: number | null; readonly from: string | null; readonly to: string | null; readonly back?: readonly Laid[] };
/** Wren walks from the stop of the act's map she stands on (null: from over it) to the one chosen, before its page comes (walk.tsx; 2026-12-23). */
export type WalkEvent = { readonly e: "walk"; readonly from: string | null; readonly to: string };
/** What a reward offered is passed, before the page goes on (taken.tsx; 2026-12-23). */
export type LeftEvent = { readonly e: "left" };
export type DelveEvent = GameEvent | RowEvent | WalkEvent | LeftEvent;
export const ROW_BLOCK = "row";

// ---- what a player may see (engine.tsx `observe`, built by turn.tsx) ---------------------------------------------------

/**
 * Who waits with the act's boss, the boss's name as his fight says it, and the foe he is; and on the page after a fight whose
 * winning Work sent one to him, that one's kind and who waited before it came (`grew`).
 */
export type AtBoss = { readonly boss: string; readonly foe: string; readonly who: ArrivalView; readonly grew?: { readonly by: string; readonly was: ArrivalView | null } };
/**
 * Who waits in the next fight (2026-12-22, an event that is dug woke him; 2026-12-24, she dropped him down a hole), and the
 * stops of the map that fight may be. `boss`: those of them who stand with the act's boss where a way leads there past no
 * other fight; absent for nobody.
 */
export type AtNext = { readonly who: readonly ArrivalView[]; readonly stops: readonly string[]; readonly boss?: readonly ArrivalView[] };

/** Who waits in the map's hard rooms and with its boss, by stop (2026-12-23; mechanics/course/hard-rooms.ts). */
export type MapHeads = Readonly<Record<string, Waiting>>;

/**
 * The face open after a fight won (2026-12-22, dig on; mechanics/course/digon.ts): the ore a press takes and its metal, how
 * often she has dug on here and still may, who goes ahead for it (`wait`), and who would then wait with the act's boss
 * (`boss`), beside him who waits now.
 * `last`: the choice on the page is its last, and with it she leaves the face.
 */
export type OpenFace = { readonly last?: true } & Pick<DigOn, "ore" | "metal" | "wait" | "more" | "made" | "left" | "own"> & Pick<AtBoss, "boss" | "grew">;

export type DelveObs = {
  /** The pack's observation, untouched: the run, the screen, the pack's own legal actions. */
  readonly inner: Observation;
  readonly row: readonly Laid[];
  /**
   * The ore in the pack by its metal's tier ("2" bluesilver, "3" salt-iron, "4" roots-metal), on every screen: the
   * course's run state (`inner.run.mech.course`, course/forge.ts `oreOf`). The pack's `run.carried` says it in words.
   */
  readonly ore: OreByMetal;
  /** The course's turn while a fight waits on the player's row; null on any other screen or moment. */
  readonly turn: CourseTurn | null;
  /** This engine's legal actions (Engine.legal returns these). */
  readonly legal: readonly Legal<Shape>[];
  /**
   * On the reward: the fight that opens as soon as its card is taken or skipped, with no run page between (an act's boss,
   * the next act's first fight); null on every other page and when the run page comes next.
   */
  readonly next?: Next | null;
  /**
   * On the reward of a plain fight chosen on the map: the ore it paid beyond what was dug; null on every other page and
   * after a fight that paid none.
   */
  readonly paid?: OrePay | null;
  /** On the page after a fight won: the health each fight won gives back (core `healAfterCase`), and whether another act gives back another (content `HARD_HEALS`). */
  readonly heals?: { readonly n: number; readonly byAct: boolean };
  /** Between fights: who waits with the act's boss (2026-12-22; mechanics/noise/waits.ts); absent while nobody does, and in a fight. */
  readonly atBoss?: AtBoss;
  /** Between fights: who waits in the next fight (2026-12-22), and the stops of the map it may be; absent while nobody does, and in a fight. */
  readonly atNext?: AtNext;
  /** On a run with a map: whose head each hard room and the boss's stop shows. */
  readonly heads?: MapHeads;
  /** On a run with a map: how The King comes at the end of it (content/act3/ways.ts). */
  readonly king?: KingComes;
  /** On the page after a fight won, never a boss's: the face she may dig on in, open or dug out; absent on every other page. */
  readonly face?: OpenFace;
  /**
   * On a lost run's ending: the fight Wren fell in, by the pack's own record of the run's last fight (core
   * `RunState.lastEncounter`), and the kind of the map's stop she fell at; absent on every other page.
   */
  readonly fell?: { readonly name: string; readonly kind: string; readonly by?: DelveTook };
  /** On the run's last page, won or lost: her way through it stop by stop, what waited below, and her biggest Work (mechanics/course/dug.ts, 2026-12-23); absent on every other page. */
  readonly dig?: Dig;
  /** The stops she has made in this act, for its map, which opens over every page (mechanics/course/dug.ts, 2026-12-23 and 24), and in a fight who stands there still; absent on the run's last page, whose `dig` has them (hillmap.tsx `dugIn`). */
  readonly dug?: readonly DugStop[];
  /** Where the act has no map yet (a run's first page, where its pair of cards is chosen): the map as the act's first day will make it, with what its signs show. Absent on every other page. */
  readonly ahead?: { readonly map: MapView; readonly heads?: MapHeads; readonly king?: KingComes };
  /**
   * On the board while the run stands at an event (A4 r3, 2026-12-19; LN469, LN480; event.ts): the event, its choices,
   * and what the one taken did; absent on every other page.
   */
  readonly event?: EventPage;
  /**
   * On the reward of a fight that gave one of the King's keepers' things: its flag (content/kit.ts), so the page shows it
   * as it is gained, by its name and what it does (A4 r3, 2026-12-19; LN470, LN481); absent on every other page.
   */
  readonly kit?: string;
  /** On the reward of a fight won: which fight it was, and the last foe it names (slabs.tsx); absent on every other page. */
  readonly won?: { readonly fight: CaseId; readonly last: EnemyId | null };
  /**
   * In a fight: every foe that has come into it, the fallen too, by its name on this page (mechanics/course/names.ts
   * `namesNow`): the log's, its plate's and its figure's hover's. Absent off a fight.
   */
  readonly foes?: readonly FoeNow[];
};

/**
 * Ore a plain fight chosen on the map pays beyond what is dug in it: its count, how a person says it ("3 bluesilver ore"), and its metal,
 * whose ink its glyph is filled with as the bar's is (T7 r11 fixer, 2026-12-11, looker-first-timer F4: the Thing in the
 * Lake's "+4" wore bluesilver's ink and said lake-iron).
 */
export type OrePay = { readonly n: number; readonly says: string; readonly metal: number };

/**
 * The fight a reward's choice opens at once, an act's first: its name, and the act it begins where that is not the run's
 * first (T7 r7 fixer, 2026-12-10, looker-first-timer F7 and F8: nothing said Act 1 was over). Every other fight is gone to
 * from the map (content/map.ts `waits`).
 */
export type Next = {
  readonly name: string;
  readonly act: number | null;
  /** The health the act's end gives back before it (T7 r9 p1 fixer, 2026-12-11, looker-first-timer F6: it went from 41 to 62 with no word). */
  readonly heal?: number;
  /** How much that is of the health she has lost, in words, where the act gives back a share of its own and not all of it (2026-12-24, content/index.ts `HARD_BOSS_HEALS`). */
  readonly share?: string;
};

/** An act's number as a word, as an opening and a line say it ("Act two"). */
export const ORDINAL: readonly string[] = ["", "one", "two", "three", "four", "five"];
export const actWord = (n: number): string => ORDINAL[n] ?? String(n);

/**
 * Where a card may be put, block by block: the lay's key, or the course's own words for why not ("Cairn stands on block
 * 2"). `back`: the key is a move that makes the laid cards give way (rearrange.ts), and these go back to the hand for it
 * (none: they step over). `past`: a wide laid card runs off the course from there.
 */
export type Spot = { readonly key: ActionKey; readonly back?: readonly number[] } | { readonly why: string; readonly past?: true };

/** What a foe's Cracks take again as Wren's next turn starts (Splitting Wedges, 2026-12-25); `last`: it falls by it. */
export type Splits = { readonly n: number; readonly last: boolean };
/** All a foe's Cracks take before Wren's next turn is on: as its own turn starts, and again as hers does. */
export const cracksTake = (a: { readonly bite?: number; readonly splits?: Splits | undefined }): number => (a.bite ?? 0) + (a.splits?.n ?? 0);
/** One hit part of a foe's move: what each hit lands for, and how many times. */
export type HitPart = { readonly n: number; readonly times: number };
/** Whether a hit part of a move is one still: The King's first comes up through her course, and of a move of one hit none is left (2026-12-23). A Shock with no stretch to run is still told, as 0. */
export const isBlow = (p: { readonly hits: number; readonly flags?: readonly string[] }): boolean => p.hits > 0 || p.flags?.includes("stretch") === true;

/** A thing that rolls: the block it lies on, the one this Work takes it to (null: off the end), the turns until it is off the end, this one among them, and what it hits every foe for then. */
export type Rolls = { readonly uid: number; readonly at: number; readonly to: number | null; readonly turns: number; readonly hits: number };

/** The fight as the Work of the row as laid would leave it, before the foes' turn (course/forecast.ts `forecastWork`). */
export type Outcome = {
  /**
   * Wren as the Work leaves her, and how many times a foe snaps back at her in it (0 for none); and what the foes' shown
   * hits take from her health in the foes' turn after it, past her Guard and her walls (core `endTurnPlan` afterBlock:
   * a hidden move counts for nothing, so this is what is known; 0 when the Work ends the fight). `hits`: those hits
   * before her Guard and walls (core `total`). `next`: her health as her next turn starts, the number her tag draws
   * (ADDENDUM-13 item 1, 2026-12-20; LN446: the tag drew `hp`, her health before the foes act, and a tester read →70 as
   * the turn's end and ended it at 69): the health she has as you look, less core's `lost` for this end, never below 0; `hp` when the Work ends the fight. With a foe in the dark acting it is the most she can have.
   * `was`: the health she has as you look, so `was` less `next` is what is certain to go.
   * `kept`: the Guard her next turn starts with (2026-12-22, Standing Stone; course/forecast.ts `foesTurn`).
   */
  readonly hero: { readonly was: number; readonly hp: number; readonly block: number; readonly snapped: number; readonly answered: number; readonly struck: number; readonly hits: number; readonly next: number; readonly kept: number; /** The Guard her keepsakes give in the Work, by their names. */ readonly given: readonly { readonly name: string; readonly n: number }[] };
  /**
   * Each foe as the Work leaves it: its health and Guard, whether it falls, and whether the row takes its move away (a
   * light's shy, the Pail's stone: its intent turns to a lost move in the Work, felled after or not), which the page shows before Work; and
   * what its shown move hits for once the Work is done, when the row changes it (a light that ends the Salt's Ravenous),
   * else null: each hit part as its intent draws it, a number and how many times it lands (T7 r4 fixer, 2026-12-09,
   * looker-rules 1: two bites of 6 were added into one 12, which read as the light making the eels hit harder). `seen`:
   * the move a light in the Work brings to view, for a foe whose move is hidden now, else null (T7 r6 fixer, 2026-12-09,
   * looker-first-timer F8: it showed only when the next turn began). `back`: what its hits on the walls are hit back for in
   * the foes' turn, each hit's number, none where nothing hits it back (2026-12-22, Bounce Back). `guarded`: what Wren's Guard
   * left hits it for as her next turn starts, 0 for none (2026-12-22, Get Behind the Wall). `bite` (2026-12-22): the
   * health its Cracks take as its turn starts, before it moves; 0 for a foe just in, which sits that turn out. `splits`
   * (2026-12-25): what they take again as her next turn starts (Splitting Wedges), and whether it falls by that. `counted`
   * (2026-12-22): the move of a foe that counts her row (the course view's `counts`), its number as the row makes it, for its
   * head; absent for every other foe and in the dark. `flees`: it is not felled but flees as the boss falls (core
   * `bossFallEnds`), so it is gone (`down`) with the health it has; "bone": it leaves as the last of the others is gone (Throw It a Bone, 2026-12-24). `drops`: it is gone down a hole, and this is the health it has in her next fight (See You Downstairs, 2026-12-24). `snaps`: what it snaps back for in the Work, each size and how
   * many times, for its head; absent where it does not, and for the Den Mother, whose snaps are signs on the cards that draw them.
   */
  readonly foes: readonly { readonly uid: number; readonly hp: number; readonly block: number; readonly down: boolean; readonly lost: boolean; readonly hit: readonly HitPart[] | null; readonly back: readonly number[]; /** Under a deal it is all that is stopped of its blows that hits it back, by Guard too (Stop Hitting Yourself). */ readonly sent?: true; /** It is the block she burnt that hits it back, as its blow falls into the gap (Burn That Bridge). */ readonly gap?: true; /** The last of `back`: what a Runaway Cart hits it for that a foe pushes off the end. */ readonly carts?: readonly number[]; /** The last of `back`, after `carts`: what one hits it for whom she threw a bone. */ readonly bones?: readonly number[]; /** The last of `back`, after `bones`: what is left of a hit that felled another (Long Handle). */ readonly rests?: readonly number[]; readonly guarded?: number; readonly seen?: IntentView | null; readonly bite?: number; /** The Cracks one just in has once the Work gave it more: they take nothing this turn. */ readonly waits?: number; readonly splits?: Splits; readonly counted?: IntentView; readonly snaps?: readonly HitPart[]; readonly flees?: true | "bone"; readonly drops?: number; /** 2026-12-22: it stands in Wren's lamplight on the meadow, and who the Work wakes steps in front of it, so from the next turn it stands in the dark. */ readonly dims?: true }[];
  /**
   * Each foe that comes in during the Work, in the order it came: a wave a cleared room brings at once, which the fires
   * after the felling blow strike. Its kind, its health and Guard as the Work leaves it, whether it falls, and what the
   * Work's hits on it come to (A4 carry, 2026-12-19; ADDENDUM 10 item 4: BRIEF 5.50's preview is the fight).
   */
  readonly came: readonly { readonly uid: number; readonly enemy: string; readonly hp: number; readonly block: number; readonly down: boolean; readonly struck: number; readonly flees?: true | "bone"; readonly drops?: number; /** What he hits the front foe for next turn, whom she has thrown a bone: the move he comes in with, where it is seen and hits. */ readonly blow?: number }[];
  /** Every foe is down in the Work: the fight ends there. */
  readonly won: boolean;
  /** 2026-12-22: what the foes' own rules do to something of hers, in the Work and in the foes' turn after it, in order (course/forecast.ts `signs`; signs.tsx draws them). */
  readonly signs: readonly FoeSign[];
  /**
   * Each wall standing once the Work is done, by its block, with its health: a wall already standing is mended by its
   * fire, at the tier the row raises it to, and the page shows that before Work. `left`: the health the foes' shown hits
   * leave it after that; `back`: the tiers it comes back to the hand higher, where they bring it down with a Rebuild
   * standing, else 0 (2026-12-22; course/forecast.ts `foesTurn`). A wall or Cairn the Work itself throws down with a
   * Rebuild standing is here with no health and its `back`. `robbed`: what a Rob the Walls takes from it in the Work.
   */
  readonly walls: readonly { readonly at: number; readonly health: number; readonly left: number; readonly back: number; readonly robbed?: number }[];
  /** Each foe that goes to the end of the line in the foes' turn after it, by the wall it hits (2026-12-24, Swinging Gate; course/forecast.ts `foesTurn`). */
  readonly sent: readonly { readonly by: number; readonly foe: number }[];
  /** 2026-12-22: the tiers each card gains at each fire once the Work is done, by uid (the course view's `honed`). */
  readonly honed?: Readonly<Record<number, number>>;
  /**
   * The uid of what stands on the course's last block once the Work is done, or null: the face a thing covers is read off
   * the forecast's own Work, so the page keeps no rule of its own on which thing leaves its block (LN106; the owner,
   * 2026-12-10, LN87: a light laid on the face was said to leave it open, and stood there for the fight). The fix is
   * yard/notes/delve-why/fix-face-cover.patch.
   */
  readonly onFace: number | null;
  /** The course's blocks as the Work leaves them, with what lies on each; none once the fight is won (on-block.tsx; 2026-12-24, before that the sanded ones alone). */
  readonly blocks: readonly OnBlock[];
  /** Each thing of hers that rolls (2026-12-24, Runaway Cart), standing or laid in this row; absent where none does. */
  readonly rolls?: readonly Rolls[];
  /**
   * The noise once the Work is heard (2.3, 2.10: "the rim of the light shows what the noise of this row would wake"):
   * the noise toward the next mark, the marks passed, and who the row wakes if it passes the one that does. Null when the fight has no noise.
   */
  readonly noise: NoiseView | null;
};

/**
 * A fire that changes nothing: its block, its card, and why. `nothing`: its word for the next block found nothing there.
 * `alone`: its word for the blocks to its right found no card it changes, and `right` counts the cards that are there
 * (0 when none; the course's `alone` event's n, ask T5-alone-line), so the page says "nothing to its right" only when
 * nothing is. `unfired`: a laid card that never fires, the fight over before its turn. `empty`: laid where it can do
 * nothing at all. `wants`: what it is for is nowhere. `still`: the Work is the same without what it does (2026-12-25), `over` where that Work ends the fight. `short`: it spends ore, and the pack held too little when it fired (`held`, the course's `short` event's n).
 * `falls`: laid on a thing that stands and gains nothing by going again (One Last Job on a Temper, 2026-12-24); `rings`, that
 * thing makes its noise again each time.
 */
export type Idle =
  | { readonly at: number; readonly uid: number; readonly why: "nothing" | "unfired" | "empty" | "wants" }
  | { readonly at: number; readonly uid: number; readonly why: "still"; readonly over: boolean }
  | { readonly at: number; readonly uid: number; readonly why: "alone"; readonly right: number }
  | { readonly at: number; readonly uid: number; readonly why: "short"; readonly held: number }
  | { readonly at: number; readonly uid: number; readonly why: "falls"; readonly rings: boolean };

/**
 * A thing that stands beside the course and holds no block (the course view's `beside`; standing.ts `goesBeside`: a
 * Lampstone, Temper and Light the Room after the Work each is set; asks T4-beside, T3-lamp-beside, T5-lightroom-leaves).
 * `n` is its own number now (Light the Room's, which grows at each fire; the lights a Glowworm Jar is; 0 for any other), `grows`
 * what it grows by. `fires` are its fires in the Work as laid (`Fire.at` is -1: it fires as the Work starts, before
 * block 1), each its own, so two things beside the course are never drawn as one card firing twice (ask T5-beside-marks).
 */
export type Beside = {
  readonly uid: number;
  readonly card: string;
  readonly name: string;
  readonly n: number;
  readonly grows: number;
  readonly fires: readonly Fire[];
};

/**
 * What a card that reads a count reads in the Work as laid, by its op (mechanics/types.ts CourseOp; asks T4-drive-op,
 * T4-road-ops, T5-fold-chip): the count, what it gives at that count, and whether the Work counts it (one Fold and one
 * Temper count, the larger; of two alike, the one to the left). Read off the forecast's own Work and the module's own
 * functions (course/standing.ts `driveTimes`, `foldGives`, `temperTiers`), never a copy of their rules.
 *
 * - `hitStanding` (Drive Home): `count` Cairns standing as it fires; it hits `times` of its size.
 * - `foldMend` (Ring Wall): `count` other walls standing (standing.ts `foldCounted`); a card laid just left of a wall mends it `gives` times the Fold's own size, and just right has it hit for as much: `each`, the least and the most it comes to in this Work, for one that stood gives by the level it last activated at till it activates again.
 * - `edgeTier` (Temper): `count` edges it counts laid this Work, with none it lifts nothing; every edge to its right fires `tiers` higher, and `more` higher
 *   still in each later Work; `next`: the next card alone (Pass It Down).
 * - `balance` (Rocking Stone): the cards on the blocks `left` and `right` of it as it goes; `counts`: as many on each side, so it hits.
 */
export type Scale =
  | { readonly op: "hitStanding"; readonly count: number; readonly times: number }
  | { readonly op: "foldMend"; readonly count: number; readonly gives: number; readonly each: readonly [number, number]; readonly counts: boolean; /** The other Folds standing, each of which gives its own; left out with none. */ readonly folds?: number; /** Under a deal the walls gain and hit nobody. */ readonly hitsNone?: true }
  | { readonly op: "edgeTier"; readonly count: number; readonly tiers: number; readonly more: number; readonly counts: boolean; readonly next?: true }
  | { readonly op: "balance"; readonly left: number; readonly right: number; readonly counts: boolean };

/** The number a road's chip shows: what it counts, or the tiers Temper gives, which climb by the Works it has stood and not by the edges there (2026-12-23). */
export const scaleNumber = (s: Scale): number => (s.op === "edgeTier" ? s.tiers : s.op === "balance" ? s.right : s.count);

/**
 * What a Work does with the cards left in the hand (2026-12-22: the hand shows it), read off the forecast's own Work: the
 * cards that stay there for next turn (Set Aside, Deep Pocket) with the tiers each gains for the fight, and the cards that
 * fire from the hand (Bright as Day), in the order they fire, each at its last fire's tier with how many times it fires;
 * and the Rubble that leaves the fight (Clear the Rubble). `works`: each that has a laid card do more from where it is
 * (Elbow Grease, 2026-12-24), that card and its name, and the hits it deals for it.
 */
export type LeftInHand = {
  readonly stay: readonly { readonly uid: number; readonly up: number }[];
  readonly fires: readonly { readonly uid: number; readonly tier: number; readonly times: number }[];
  readonly gone: readonly number[];
  readonly works: readonly { readonly uid: number; readonly to: number; readonly name: string; readonly hits: readonly Struck[] }[];
};

/** A thing that takes a hand card laid on it (2026-12-24): how many blocks it stands on, and whether the card is given to it and does nothing itself (Heaped Cairn, Anvil). */
export type OnThing = { readonly width: number; readonly given?: true };
/** What a card laid on the thing at `at` comes to: the Cairns a Heaped Cairn counts as with it, the levels it is back with from an Anvil, or the blocks a Cairn leaves free that goes beside them. */
export type LaidOn = { readonly uid: number; readonly at: number; readonly does: "heaped" | "reworked" | "beside"; readonly n: number };

/** One turn of the course, as the fight's page reads it. Everything here is a function of the state and the row. */
export type CourseTurn = {
  /** The course module's view (`inner.screen.mech.course`), typed. */
  readonly course: CourseView;
  /** The noise module's view (`inner.screen.mech.noise`), typed; null when the fight has none. */
  readonly noise: NoiseView | null;
  /** Each hand card the course can lay (junk included, with its reason), by uid: one Spot a block, index = block. Laid cards are absent. */
  readonly spots: Readonly<Record<number, readonly Spot[]>>;
  /**
   * Each laid card, by uid: where a hand may take it, one entry a block its first may stand on, null where it lies now.
   * Both this and `spots` are empty on a what-if's turn (engine.tsx `whatIf`), which nothing is laid on.
   */
  readonly moves: Readonly<Record<number, readonly (Spot | null)[]>>;
  /** The things each hand card may be laid on, by the card and the thing's first block. Absent there: it lies on the blocks themselves, or not at all. */
  readonly onThing: Readonly<Record<number, Readonly<Record<number, OnThing>>>>;
  /** What each card laid on a thing comes to in the Work as laid, but One Last Job, whose thing says it itself. */
  readonly laidOn: readonly LaidOn[];
  /**
   * Each hand card's width in blocks, laid or not, by uid (course/data.ts `cardWidth`). The pack's hand view has no cost
   * (`cost` is null: the game has no energy), so a card's face draws its width from here.
   */
  readonly widths: Readonly<Record<number, number>>;
  /** What the row as laid fires, in the Work's order: laid cards and built things, then what any does after this Work (`Fire.after`; course/forecast.ts `forecast`). */
  readonly fires: readonly Fire[];
  /**
   * Each fire whose word for the next block, or for the blocks to its right, finds nothing there and does nothing: the
   * block says so before Work (synthesis 2.4; the course's `nothing` and `alone`, read off the forecast's own Work).
   */
  readonly idle: readonly Idle[];
  /**
   * What each card reads of each count in the Work as laid, by its uid, at its last fire or after this Work (T7 r6 fixer,
   * 2026-12-09, looker-first-timer F4: Burst the Vein's ore; since 2026-12-22 every count, off the Work's own reading).
   * And how many foes it finds of a kind it names, which a card still in the hand has too, as it would find them laid now
   * (turn.tsx `wouldFind`; 2026-12-22, Ambush).
   */
  readonly counted: Readonly<Record<number, Counted>>;
  /**
   * Each hit the Work as laid deals a foe, by the uid of the card or thing that deals it, in order: the amount core deals,
   * every status, keepsake and later fire in it, read off the preview's own turn end (A4 r2, LN446, LN457; turn.tsx
   * `dealtOf`). A card absent deals no hit.
   */
  readonly dealt: Readonly<Record<number, readonly Struck[]>>;
  /** Each hit of the Work as laid that a foe lets do nothing, by its card's uid, for what it would have dealt (turn.tsx `dealtOf`). */
  readonly stopped: Readonly<Record<number, readonly Struck[]>>;
  /** What is left of a card's hits as their foes fall and hits the next ones (Long Handle, 28 December 2026), by its uid; none of it is in `dealt`. */
  readonly carried: Readonly<Record<number, readonly Struck[]>>;
  /** Each empty block that gives Guard as the Work passes it, and how much (Straw Bale). */
  readonly strewn: readonly { readonly at: number; readonly n: number }[];
  /** The health each laid card gives that is still waiting as the Work wins the fight, by its uid (Early Supper). */
  readonly heals: Readonly<Record<number, number>>;
  /** The ore a keepsake shakes loose beside a dig in the Work as laid, with the card that digs and its block (Pick Strap). */
  readonly shaken: readonly { readonly uid: number; readonly at: number; readonly n: number; readonly by: string }[];
  /** The tiers each card or thing on the course gives another in the Work as laid (course/forecast.ts `Preview.lifts`). */
  readonly lifts: readonly Lift[];
  /** The two cards that one between them has go again in it for being the same (Both Hands; course/forecast.ts `Preview.pairs`). */
  readonly pairs: readonly Pair[];
  /** The Cracks the foes get for a card's hits from what lies on its block (course/forecast.ts `Preview.blockGave`). */
  readonly blockGave: readonly BlockGave[];
  /** The Guard each fire of a card gives in the Work as laid, by its uid (turn.tsx `guardsOf`). A card absent gives none. */
  readonly guards: Readonly<Record<number, readonly number[]>>;
  /**
   * The seam's ore each fire of a card digs in the Work as laid, by the card's uid, one number a fire in its order (0 for
   * a fire that digs none): read off the preview's own turn end (course/forecast.ts `Preview.dug`; A4 r2 fixer,
   * 2026-12-19, LN446). A card absent fires no dig.
   */
  readonly dug: Readonly<Record<number, readonly number[]>>;
  /** Which of the noises the Work as laid makes, by their order, a stone of one of her walls follows at once: the rings of those wait for it (heard.ts). */
  readonly flung: readonly number[];
  /** The ore the Work as laid puts back in the seam (Put It Back, 2026-12-24). */
  readonly putBack: number;
  /** The blocks the row burns (Burn That Bridge, 2026-12-24), and what then stands elsewhere as her next turn starts: from which block to which. Absent: it burns none. */
  readonly burns?: { readonly gaps: readonly number[]; readonly moves: readonly { readonly uid: number; readonly at: number; readonly to: number; readonly width: number }[] };
  /**
   * The lights lit as each fire of the Work as laid is done, by the fire's index in `fires`: the one count of light
   * (ops/counts.ts `lightsLit`), read off the preview's own turn end (course/forecast.ts `Preview.lit`; A4 r3 fixer,
   * 2026-12-19, LN444). What the page draws lit in the Work, and what a dark foe's mark says of the light, read it.
   */
  readonly lit: readonly number[];
  /** Each thing beside the course, in the order the course view lists them (the order they fire as the Work starts). */
  readonly beside: readonly Beside[];
  /**
   * Each card that reads a count, by uid: every one laid in the row, standing on a block, or standing beside the course,
   * as the Work as laid reads it. A card in the hand is absent: its face says what it counts, not a number.
   */
  readonly scales: Readonly<Record<number, Scale>>;
  /** Each empty block whose card would go more often this Work (2026-12-24, Counting Stones): how many times, how many levels higher, and the stones that give it, by uid. */
  readonly named: Readonly<Record<number, { readonly times: number; readonly up: number; readonly by: readonly number[] }>>;
  /** What the Work as laid does with the cards left in the hand. */
  readonly left: LeftInHand;
  /** The same with one more card laid on the first block that takes it, for each hand card that acts on the hand, by uid: what shows while it is held. */
  readonly leftIf: Readonly<Record<number, LeftInHand>>;
  /** The cards of hers, in the hand or laid elsewhere, that would hold The King's blow off her on the block it comes up through (2026-12-23), by uid: what each would leave of it for her, 0 for none. */
  readonly holders: Readonly<Record<number, number>>;
  /** Each empty block a laid card counts (Leave a Gap): that card's uid, and whether the fight is over before the activation this block gives. */
  readonly gaps: Readonly<Record<number, { readonly by: number; readonly late: boolean }>>;
  readonly after: Outcome;
  /** The Work's key (always legal on a turn) and its name as the actions say it ("Work: Pick on 2, Chisel on 3"). */
  readonly work: { readonly key: ActionKey; readonly name: string };
};

// ---- the presented view, the slice's local state and the model ----------------------------------------------------

/** One thing a foe's own rule did, and the turn it did it in. */
export type Happened = { readonly turn: number; readonly sign: FoeSign };

export type DelveView = {
  readonly inner: View;
  readonly row: readonly Laid[];
  /**
   * The course's events that begin a card's turn folded so far in the Work being replayed, a fire or what a card does
   * after this Work (course/forecast.ts `startsFire`): the k-th is `turn.fires[k - 1]` of the step's
   * first page (the Work has no chance in it, so the forecast is what happens). 0 at rest: the Work's last event, the row
   * cleared, ends the count (engine.tsx `fold`).
   */
  readonly fired: number;
  /**
   * The ore this fight has won (ops/dig.ts `oreWonOf`), the Work being replayed folded in as each piece of it lands, so
   * her belt's count rises then and not after the foes' turn (2026-12-22). Absent: read it off the page.
   */
  readonly ore?: number;
  /**
   * What the foes' own rules have done to something of hers in this fight's last turns, in order, as the replay has told
   * it. A page reads its own turn's (table.tsx `foesDid`): the old page stands a moment after the next turn has started,
   * and a stone that had landed on it would be gone from it and come back (2026-12-22). Absent: nothing.
   */
  readonly signs?: readonly Happened[];
  /** The foe a light of hers is on its way to, or his own shield as he takes it up: the event the replay tells now. */
  readonly carries?: number;
  /** The last turn whose Work is over, the foes' part of it still to come. */
  readonly worked?: number;
  /** The ore that has left the seam in the last turn that took any, dug by a card or by a foe, less what a card put back, so the seam's count goes down as it happens (2026-12-22). Absent: none has. */
  readonly seam?: { readonly turn: number; readonly n: number };
  /** Her walls the foes' blows have landed on in the last turn that had any, by uid, and whether each has cracked or fallen (2026-12-22). Absent: none has. */
  readonly walls?: { readonly turn: number; readonly hit: WallsHit };
  /** How often each of her walls has hit a foe in the last turn any did, by uid (2026-12-22): it heaves as its stone leaves it. `at`: the block of the one that hits now, until the next card fires. Absent: none has. */
  readonly wallHits?: { readonly turn: number; readonly n: { readonly [uid: number]: number }; readonly at: number | null };
  /** What the last turn that changed any has done to the health of her walls so far, by uid, so that the number on each goes with its blow (2026-12-22): `n` more than the turn found it with, or, where it lay flat and `stood`, `n` in all. Absent: nothing has. */
  readonly health?: { readonly turn: number; readonly by: { readonly [uid: number]: { readonly n: number; readonly stood: boolean } } };
  /** What her One Last Job has thrown down in the last turn it threw any, by uid (2026-12-24): its block is free from then on. Absent: nothing. */
  readonly downed?: { readonly turn: number; readonly uids: readonly number[] };
  /** Where each thing that rolls has rolled to in the last turn any did, by uid (2026-12-24, Runaway Cart): its block, or null off the end. Absent: none has. */
  readonly rolled?: { readonly turn: number; readonly to: { readonly [uid: number]: number | null } };
  /** The turn whose burnt blocks are gone, the course closed up over them (Burn That Bridge, 2026-12-24): the page that shows it is still that turn's. Absent: none has burnt. */
  readonly closed?: number;
  /** How often each foe has fallen in this fight, by its uid, as far as the replay has come (2026-12-22: one that falls beside a Mender lies there, table.tsx `lying`). Absent: none has. */
  readonly falls?: { readonly [uid: number]: number };
  /** The move each foe was left with as the last turn ended, by its uid, so that beats.tsx can name the one it makes. No page shows it: it may be one that cannot be read. Absent: no turn has ended since the save was opened. */
  readonly moves?: { readonly [uid: number]: string };
  /** The noise of the last Work that made any, as far as the replay has come (heard.ts, 2026-12-23). Absent: none has. */
  readonly loud?: LoudWork;
};
/** What a foe's blow does to each wall it lands on, by the wall's uid. */
export type WallsHit = { readonly [uid: number]: WallHow };
/** It cracks, it falls, or it sits the tighter for it (Is That All?, 2026-12-24): one name and the other by turns, so that each blow is seen. */
export type WallHow = "cracks" | "falls" | "jams" | "jams again";
/** The turn the view is in, 0 outside a fight. */
export const turnIn = (v: DelveView): number => v.inner.encounter?.turn ?? 0;

export type Local = {
  /** A hand card picked up by a click, waiting for a block's click; a drag needs none. */
  readonly aim: number | null;
  /** The card the forge raised on this page, and the tier it went to, while the page stands. */
  readonly raised: Raised | null;
  /** The walk over the map the step under way began with, while its page stands (walk.tsx). Absent or null: none. */
  readonly walk?: WalkEvent | null;
  /** A fight's opening shown over its stage: a new act's place, or a boss by name, until the next step. */
  readonly opening: Opening | null;
  /**
   * The stage's line the player has acted past (fight.tsx `lineKeyOf`): it goes at the first step it stood through, a lay
   * among them, and does not come back (A4 carry, 2026-12-19; ADDENDUM 10 item 6a). Absent or null: none.
   */
  readonly linePassed?: string | null;
  /** The health Wren got back as the fight ended, while its reward stands, or from an event's choice while its page does (0 or absent: none). */
  readonly healed?: number;
  /**
   * G2 r1 p1: the gold and the ore the fight's end put in the run (the ore by metal, a plain fight's pay among it), while
   * its reward stands (looker-rules 5, looker-first-timer F9: the 15 gold and the ore dug went onto the bar of then unseen).
   * Absent: none.
   */
  readonly gained?: Gained | null;
  /** Who lies in the room after a fight won (slabs.tsx), while its reward stands: "nobody" where the last of them left. Absent: nobody known. */
  readonly fell?: Fell | "nobody" | null;
  /** The health a night asleep just mended, while the page it led to stands (0: none). */
  readonly rested: number;
  /** What a night at the bunk was just spent on in place of sleep, while the page it led to stands (2026-12-22). Absent: nothing. */
  readonly spent?: Spent | null;
  /** The night just spent at the bunk, however it was, until the next step: the page draws it as it passes, then its morning (2026-12-23). Absent: none. */
  readonly passes?: Night | null;
  /**
   * The bunk's list open over its page (2026-12-22): the cards the forge could raise, or the cards that burn, opened by a press
   * on its choice (`CONTROL.sit`, `CONTROL.burn`), closed by its Back, Escape or any step, with the night still to spend.
   */
  readonly night?: NightWork | null;
  /** The card picked to raise while it is open (its uid), its raise beside it to press (2026-12-22). Absent: none. */
  readonly nightPick?: number | null;
  /**
   * G2: the card whose next tier is shown on its peek (peek.tsx), by the uid the page draws it under: opened by a
   * right-click or a long press on the card (L118, the owner: "when I right-click on a card, I should be able to see the
   * upgraded version") or a frame's `peek:<uid>` tag, closed by Escape, a press elsewhere or any step. Absent or null:
   * none. A forge's raise and the trader's removal are read this way before they are taken (L119: a scarce action is
   * opened, read and left without spending it), since a gesture is one press (page.ts `Gesture`).
   */
  readonly peek?: number | null;
  /** G2: on a won run's ending, past its pictures and its summary: the credits, then the title. Absent: false. */
  readonly credits?: boolean;
  /**
   * G2 r1 p1: the card the trader just took out of the deck, as the deck held it, while her page stands, so the page says
   * which card went (looker-first-timer F2: the deck went from 11 cards to 10 and no word said which). Absent: none.
   */
  readonly removed?: CardView | null;
  /**
   * The deck opened at the trader's, to take a card out (LN539): by a press on the take-out tile (the shell's
   * `TAKE_OUT.open`), shut by Back, Escape, a press outside or any step. Absent: shut.
   */
  readonly removing?: boolean;
  /** The card that deck opened with, picked: one dropped on the tile. Absent or null: none. */
  readonly removes?: number | null;
  /** How many cards the last fight opened with (found.tsx; 2026-12-23). Absent or null: no fight yet. */
  readonly hand?: number | null;
  /** The cards by which the fight just opened deals more than the last one did, by uid, until its first act: they are seen to come in. */
  readonly more?: readonly number[];
  /** What the last step gave to keep at an event, the trader's or the bunk (2026-12-23). Absent or null: nothing. */
  readonly given?: GivenNow | null;
  /** What the last step at the stall, or at an event's place, paid with (2026-12-23). Absent or null: no step there. */
  readonly paid?: PaidNow | null;
  /** What the last step dug out at the flattened cottage (place-times.ts). Absent or null: nothing. */
  readonly dug?: Dug | null;
  /** The swing the last step was, at a site that is dug (dig-times.ts). Absent or null: none. */
  readonly swung?: Swung | null;
  /** What the step under way took off a reward's page, on its way to where it is kept (taken.tsx). Absent or null: nothing. */
  readonly took?: Took | null;
  /** What is pressed at the trader's to trade (2026-12-22, stall.tsx): a card of the pack, one of hers, or both, which stand side by side to be agreed to. Absent: nothing. */
  readonly picked?: TradePick | null;
  /** The card of the pack that just went back from a drop nothing there takes (`n` counts them), and why where her line would not say it of a card picked. */
  readonly refused?: Refused | null;
};
/**
 * What a step at an event, at the trader's or at the bunk gave Wren to keep: keepsakes by their ids, and cards by their
 * uids, one raised in the night among them. gave.tsx sends each from where the page shows it to where it is kept.
 */
export type GivenNow = { readonly relics: readonly string[]; readonly cards: readonly number[] };
/** What a step at the stall paid with: the card given for a ware, or the one the crusher took (`crushed`), as the deck held it, and gold. stall-moves.tsx sends each from where the page showed it to where it goes. */
export type PaidNow = { readonly card: CardView | null; readonly crushed: boolean; readonly gold: number };
/** What was taken at a reward: the cards by the numbers they are offered under, or a keepsake by its id; neither where it was all left (2026-12-23). */
/** `night`: the first night falls as it goes (first-night.ts). `on`: she goes straight on into a fight from there, with no map between, as into the next act. */
export type Took = { readonly cards: readonly number[]; readonly relic: string | null; readonly night?: true; readonly on?: true };
/** A card of the pack by its uid, and one of hers by its id. */
export type TradePick = { readonly mine: number | null; readonly hers: string | null };
type Refused = { readonly uid: number; readonly why: string | null; readonly n: number };
/**
 * The title over a fight's stage as it opens: the act and its place when the step began an act ("Act two", "The
 * Salt"), or a boss's name; `n` counts openings, so each shows once.
 */
export type Opening = { readonly over: string | null; readonly title: string; readonly n: number };
/** What a fight's end put in the run: its gold, and its ore by metal, each more than none. */
export type Gained = { readonly gold: number; readonly ore: readonly { readonly metal: number; readonly n: number }[] };
/** The foe a fight won felled last: its content id, which of how many it was as they stood, and how many the fight's layout keeps places for (table.tsx `packOf`); absent in an older save. */
export type Fell = { readonly enemy: string; readonly i: number; readonly of: number; readonly pack?: number };
/** A place of the forge's row: the card its tile raises, at the tier it stood at. */
export type ForgePlace = { readonly uid: number; readonly tier: number };
/**
 * The card the forge raised on this page: its uid, the tier it went to, and the places of the forge's row before it, which
 * every tile keeps while the page is open (views.tsx `forgeStands`); `opened`: how many the row opened with; `paid`: the ore
 * it took, null for a raise that takes none; `on`: the kind of page it was raised on, the only one it is shown on.
 */
export type Raised = { readonly on: string; readonly uid: number; readonly tier: number; readonly places: readonly ForgePlace[]; readonly opened: number; readonly paid: { readonly metal: number; readonly n: number } | null };
/** The nights at the bunk that take a card: at the forge, or by the fire (content/map.ts `bunk`; mechanics/course/bunk.ts). */
export type NightWork = "sit" | "burn";
/** How a night at the bunk is spent. */
export type Night = "sleep" | NightWork;
/**
 * A night spent on a card: raised (its uid, and the tier it stands at now), or burned (the card as the deck held it, and how many copies went).
 */
export type Spent = { readonly on: "sit"; readonly uid: number; readonly tier: number } | { readonly on: "burn"; readonly card: CardView; readonly n: number };
export type Msg =
  | { readonly t: "aim"; readonly card: number }
  | { readonly t: "drop" }
  | { readonly t: "rested"; readonly heal: number }
  // G2: a card's peek opened (its uid) or closed (null); the credits.
  | { readonly t: "peek"; readonly card: number | null }
  | { readonly t: "credits" }
  // The deck opened at the trader's to take a card out (`card`: with that one picked), or shut with nothing taken.
  | { readonly t: "removing"; readonly open: boolean; readonly card?: number }
  // A card pressed at the trader's to trade, or let go.
  | { readonly t: "picked"; readonly pick: TradePick | null }
  // A card dropped there on what does not take it: picked where one of hers refused it (`why` null), else back with why.
  | { readonly t: "refused"; readonly uid: number; readonly why: string | null }
  // The bunk's list opened for one of its nights, or shut with the night still to spend; `pick`, a card to raise picked.
  | { readonly t: "night"; readonly open: NightWork | null; readonly pick?: number };

/**
 * G2: the run's counts, for the statistics drawer (stats.tsx; screens.json, Pause and statistics: "blocks dug, fights,
 * nights held, keepers beaten, the deepest row"), each read off the observation and never kept by the page. `fights`
 * and `harder`: the fights and the harder fights won over the run, null until the observation holds the cases closed
 * (ask G2-run-counts; the act's map holds only this act's). `dug`: the ore dug over the run, null until the course's run
 * state counts it (ask G2-dug-count). A count that is null is not drawn. Every fight is a night (story 5.1), so nights
 * held are the fights won.
 */
export type RunCounts = {
  readonly fights: number | null;
  readonly harder: number | null;
  readonly keepers: number;
  readonly act: number;
  /** The deepest row reached in this act, from 1. */
  readonly row: number;
  readonly dug: number | null;
  /**
   * A4 carry (2026-12-19; ADDENDUM 10 item 6c): the run panel showed only the act and the row. Wren's health (of her
   * most), the cards in the deck, the lights lit (in a fight; null out of one) and the keepsakes carried.
   */
  readonly health: number;
  readonly maxHealth: number;
  readonly deck: number;
  readonly lights: number | null;
  readonly keepsakes: number;
};
export const COUNTS = ["fights", "harder", "keepers", "act", "row", "dug"] as const satisfies readonly (keyof RunCounts)[];
/** The counts the run panel adds to the ending's (stats.tsx `statLines`; ADDENDUM 10 item 6c), each a value of the page's. */
export const PANEL_COUNTS = ["health", "deck", "lights", "keepsakes"] as const satisfies readonly (keyof RunCounts)[];

export type Model = {
  readonly obs: DelveObs | null;
  readonly shown: DelveObs | null;
  readonly view: DelveView | null;
  readonly legal: readonly Legal<Shape>[];
  readonly aim: number | null;
  /** Her walk over the map as its page still stands (`Local.walk`). */
  readonly walk?: WalkEvent | null;
  readonly raised: Raised | null;
  readonly opening: Opening | null;
  /** As `Local`'s; absent: none. */
  readonly linePassed?: string | null;
  readonly healed?: number;
  readonly gained?: Gained | null;
  /** Who lies in the room after a fight won (slabs.tsx), while its reward stands: "nobody" where the last of them left. Absent: nobody known. */
  readonly fell?: Fell | "nobody" | null;
  readonly rested: number;
  /** As `Local`'s; absent: none, and shut. */
  readonly spent?: Spent | null;
  readonly dug?: Dug | null;
  readonly swung?: Swung | null;
  readonly passes?: Night | null;
  readonly night?: NightWork | null;
  readonly nightPick?: number | null;
  /** G2: as `Local`'s; absent: none. */
  readonly peek?: number | null;
  readonly credits?: boolean;
  /** G2 r1 p1: as `Local`'s; absent: none. */
  readonly removed?: CardView | null;
  readonly removing?: boolean;
  readonly removes?: number | null;
  readonly more?: readonly number[];
  readonly given?: GivenNow | null;
  readonly paid?: PaidNow | null;
  readonly took?: Took | null;
  readonly picked?: TradePick | null;
  readonly refused?: Refused | null;
  readonly shell: ShellState;
};

export type Shape = {
  readonly state: DelveState;
  readonly obs: DelveObs;
  readonly action: DelveAction;
  readonly event: DelveEvent;
  readonly view: DelveView;
  readonly profile: Profile;
  readonly model: Model;
  readonly local: Local;
  readonly msg: Msg;
  /** A stop of the act's map, by its id: the run layer is the map (grid.tsx `layerOf`). */
  readonly place: string;
};

// ---- the names the files share ------------------------------------------------------------------------------------

/** The stage's figures: Wren, each foe by its EnemyUid, and an arrival the noise has told, waiting past the light. */
export const HERO: FigureId = "hero";
export const foeFigure = (uid: number): FigureId => `e${uid}`;
/**
 * Wren as the one struck while she is out in her row (2026-12-22, the coordinator: "the Den Mother's "-4" rises from Wren,
 * where she stands"): the shell writes a blow's number over the struck figure's plate, or where a zone of its name lies
 * (packages/shell/src/stage/fx/fx.ts), and skin/theatre.tsx keeps this one's on her, nightfall.tsx on her as she sleeps. The
 * stage takes it for HERO.
 */
export const HERO_OUT: FigureId = "hero-out";
/** `k` is the arrival's index in the noise's `told`, from 0 (facts.tsx and table.tsx read it so). */
export const toldFigure = (k: number): FigureId => `told${k}`;

/**
 * Card zones (`data-zone`, `data-card-zone`): where a card is drawn, and where a `card` beat flies it from and to. A
 * laid card is drawn in its block's zone; a card a beat sends "hand" to "discard" while it lies on block `at` flies
 * from `block:<at>`.
 */
export const ZONE = {
  hand: "hand",
  draw: "draw",
  discard: "discard",
  exhausted: "exhausted",
  reward: "reward",
  deck: "deck",
  /**
   * Things that stand beside the course and hold no block (a Lampstone, Temper, Light the Room after the Work each is
   * set): a `beside` event flies the card from `block:<at>` to here (ask T4-beside).
   */
  beside: "beside",
  block: (at: number) => `block:${at}`,
  /** What a foe takes from her hand, by the foe's uid: the Toll-taker's box (2026-12-22), and where he fell with it. */
  box: (foe: number) => `box:${foe}`,
} as const;

/** Drop targets (`data-drop`): each block of the course, by its index from 0, and a place by a block and not on it (`table.tsx` `nearBlock`, no element's own); at the trader's, each card she trades, by its id, and where a card leaves the deck. */
export const DROP = { block: (at: number) => `block:${at}`, near: (at: number) => `near:${at}`, trade: (card: string) => `trade:${card}`, takeOut: "take-out" } as const;

/** Named controls (`data-control`) that take no action key of their own. Every other control carries its action's key. */
export const CONTROL = {
  work: "work",
  /** Her pack at the belt's end, which is her deck; the corner's sign for it is the shell's (`deck`). */
  pack: "pack",
  toTitle: "to-title",
  draw: "draw-pile",
  discard: "discard-pile",
  // G2: the statistics drawer's button, the rock's edge (stats.tsx); the won ending's way on to the credits.
  stats: "stats",
  credits: "credits",
  // The bunk's two nights that take a card (2026-12-22), each opening its list over the page.
  sit: "sit",
  burn: "burn",
} as const;

/** G2: the game's drawers by name (Views.drawers; index.tsx `words.drawers` names each). The shell adds its settings. */
export const DRAWER = { deck: "deck", map: "map", draw: "draw", discard: "discard", stats: "stats" } as const;

/**
 * The numbers the screen shows, by the field its `data-value-of` names, beside the shell's own for a figure
 * (`valueField.hp(fig)`, `.maxHp(fig)`, `.block(fig)` in packages/shell/src/ui/plate/PlateParts.tsx). facts.tsx's
 * `truth` gives each one the page draws; a page that draws a number under a field not here is a break of the contract.
 */
export const VALUE = {
  gold: "gold",
  deck: "deck",
  /** Ore carried of one metal, by its tier (`DelveObs.ore`). */
  ore: (metal: number) => `ore:${metal}`,
  draw: "draw",
  discard: "discard",
  /** Ore left in the seam. */
  seam: "seam",
  /** Ore won in this fight (bar.tsx `dugNow`), paid when it is won: drawn on her belt while it is more than 0. */
  dug: "dug",
  /** A standing wall's health on block `at`. */
  wall: (at: number) => `wall:${at}`,
  /** A spike's own number on block `at`. */
  spike: (at: number) => `spike:${at}`,
  /** How many times the thing on block `at` fires in the Work as laid; drawn only when 2 or more. */
  fireTimes: (at: number) => `fire-times:${at}`,
  /** A standing wall's health on block `at` once the Work as laid is done (`turn.after.walls`), drawn only when it changes. */
  wallAfter: (at: number) => `wall-after:${at}`,
  /** A figure's health and Guard once the Work as laid is done (`turn.after`). */
  afterHp: (fig: FigureId) => `after-hp:${fig}`,
  afterBlock: (fig: FigureId) => `after-block:${fig}`,
  /** What each hit of a foe's shown move lands for once the Work as laid is done, its first hit part, drawn only when the row changes it (`turn.after.foes[].hit`). */
  afterHit: (fig: FigureId) => `after-hit:${fig}`,
  /** A thing beside the course: its own number (`Beside.n`), drawn only for a thing that grows (Light the Room). */
  besideN: (uid: number) => `beside-n:${uid}`,
  /** The count a card that reads one reads in the Work as laid (`Scale.count`), by its uid, wherever it is drawn. */
  scale: (uid: number) => `scale:${uid}`,
  /** The cards left of a thing that weighs the row (`Scale.left`), before those right of it. */
  scaleLeft: (uid: number) => `scale-left:${uid}`,
  /**
   * The course's blocks that no laid card lies on, in the row as laid: what a lay costs, its card's width, the only cost a
   * card has (LN114: a hand card's width is its cost mark, held by page.says-true to what a lay takes).
   */
  free: "free",
  /** G2: the act and the row of the act's map the run stands on, from 1, as the rock's edge draws them (the depth). */
  act: "act",
  row: "row",
  /** The most health one Work of the run took from the foes, on its last page (lastdig.tsx). */
  bestWork: "best-work",
  /** G2: a count of the run's, by its name (shape.tsx `RunCounts`), as the statistics drawer draws it. */
  count: (name: keyof RunCounts) => `count:${name}`,
} as const;

/**
 * Every glyph a file of the client draws (glyphs.tsx is a `Record<GlyphName, ...>`). A status chip's glyph is its status
 * id; delve's are `rise` and `ravenous`, and the chassis's four stay for a scripted frame.
 */
export const GLYPHS = [
  // the belt and piles
  "health", "gold", "ore", "deck", "hand", "draw", "discard", "exhausted",
  // intents and a hit's words (core PartView `flags`, course types.ts HitFlag)
  "hit", "guard", "rise", "ravenous", "reach", "behind", "batter", "stretch", "snap", "snap-past", "arrive", "asleep", "flee", "act", "unread", "waits",
  // the statuses: the pool's Cracks, and the chassis's four (exposed and shaken are the pool's Undermined and Blinded;
  // grit and bleeding for a scripted frame only)
  "cracks", "grit", "exposed", "shaken", "bleeding",
  // a foe's marks on the course (CourseView.foes): in Wren's lamp, lit, in the dark, a night thing; turned to stone (a
  // card's word); a move lost, whatever took it
  "front", "lit", "dark", "night", "stone", "lost",
  // the dark drawing in on a fight that stands still (rule noise.draws-in)
  "closing",
  // a move that comes to nothing by itself: its foe falls first (T7 r7 fixer, 2026-12-10); and what the fight is over before,
  // a foe's move or a card of hers
  "void", "late",
  // the course: a card's width and tier, a fire twice, the seam's face, the noise, what is built, a card that stands, a
  // word that finds nothing to change
  "width", "tier", "twice", "seam", "digs", "noise", "wall", "lamp", "spike", "frozen", "work", "lift", "stands", "idle",
  // what a foe will do to a thing of Wren's, drawn on it (signs.tsx, 2026-12-22): each a flat shape in one ink
  "spear", "bitten", "claim", "carried", "boulder", "stopped", "coil", "over", "pushed", "bolt", "crawler", "got-up", "loosed", "turned", "thrown", "stuck", "halves", "foe-pick", "rolls", "ring", "ring-broken", "broken", "topples", "wakes", "foot", "gold-off", "gold-on", "gas", "stone-open", "ore-out",
  // a foe's own rule, where no sign of what he does to a thing says it (rule-signs.ts, 2026-12-24)
  "eats-light", "sack", "tolls", "hears", "gets-in", "must-hit", "called",
  // what lies on a block (on-block.tsx, 2026-12-24), beside a foe's stone, which is `boulder`
  "ice", "sand", "marked", "drilled", "flaw",
  // a blow that comes only if her Work brings it about (the Badger asleep), dashed as all is that is not yet
  "reach-later",
  // The Gas Toad's blast (2026-12-24): one sign with its two numbers, what it does to her and to the toad (gas.tsx), and nowhere else in the game
  "blast",
  // round 9 (2026-12-11): Light the Room, never the Lampstone's lamp (LN108: a player tells the light that grows from
  // the light that only lights); what the roads count (a Cairn standing, an edge laid; a wall is `wall`)
  "light-room", "cairn", "edge",
  // a card's own picture where it has none: a hit on the farthest foe, a wall knocked down (never a foe's intent glyph,
  // whose name says what a foe's hit does to you)
  "far", "topple", "hone", "grain",
  // between fights; round 9: a way on shut by rock (B5.27-run-page), and a relic a fight pays; A1 r2 (2026-12-12,
  // LN162): the act's boss on its map
  "fight", "elite", "on", "forge", "card", "shut", "relic", "boss",
  // G2 (2026-12-12): the depth (the act and its row); the statistics drawer; the
  // house (a rest at the bunk); a keeper's thing the kit holds (content/kit.ts); a card's next tier on its peek. Each
  // stands in glyphs.tsx as a placeholder until the look unit draws it.
  "depth", "stats", "house", "kit", "peek",
  // a stall on the map, and the act in the statistics (2026-12-23)
  "stall", "signpost",
  // G2 r1 p1 (2026-12-12, looker-screen 2, looker-first-timer F2): a card of the deck the trader takes out, on its price
  "out",
  // G2 r2 (looker-first-timer F5, F6): a card's own picture where it has none, so no two cards the forge raises share
  // one and the Mattock wears no lump of ore: a mattock's two-ended head, a sledge's block, a flash that dazzles, a wall
  // raised
  "mattock", "sledge", "dazzle", "fold",
  // A4 r3 (2026-12-19; LN469): an event's stop on the map, which one drawn as the run comes to it
  "event",
  // A4 carry (2026-12-19; ADDENDUM 10 item 3): a card's own picture where it wore the hit's and hits nothing: Cast the
  // Light's, the next card's hits on every foe; Night Eyes's, the foes' next moves shown
  "spread", "reveal",
  // What a Work does with a card left in the hand (2026-12-22): it stays for next turn, or fires from there
  "kept", "fires",
  // A stall (2026-12-22): one card for another, where a ware for gold has its price
  "trade",
  // This browser keeps nothing of the run (2026-12-23)
  "unkept",
  // The act's map, in the corner of every page (2026-12-24)
  "map",
  // The row a Rocking Stone weighs: a beam on a stone (2026-12-24)
  "balance",
] as const;
export type GlyphName = (typeof GLYPHS)[number];

/**
 * The tags the scripted frames carry beyond the shell's (`page:<kind>`, `case:<id>`, `act:<n>`, `intro`,
 * `intro-screen:<n>`, `staging`, `drawer:<name>`): `compose:<name>` marks the frames the screens tool
 * (games/delve/art/screens.ts) photographs at every size of the grid into the art run's `final/<style>/screens/` (one
 * frame a name). The intro's screens (`intro-screen:<n>`) are composed whole into `final/<style>/scenes/`.
 */
export const COMPOSE_TAG = "compose";
// A fight in each place with the course on it, the widest course with ten cards, and the run page drawn as the place it
// is (B5.27-run-page): the voxel packet's three places (T7 architect, round 9, 2026-12-11; the print's fell, salt,
// hall-6 and hall-8 before). G1 (2026-12-11): a fight of each foe the cast stage built, on its place, so each new
// figure's outline and its screen's hues are read on its own ground.
const COMPOSED = ["meadow", "stair", "old-country", "old-country-8", "run", "stair-watch", "stair-shore", "stair-serpent", "stair-mason", "old-country-eaters", "old-country-menders", "old-country-elders"] as const;
export type Composed = (typeof COMPOSED)[number];
export const composeTag = (name: Composed): string => `${COMPOSE_TAG}:${name}`;

/**
 * Frames the script makes from round 9 (facts.tsx `script`) that other units' tests read by id, beside those it made
 * before: things beside the course (a Lampstone, Temper and Light the Room, Light the Room's number grown), two Folds
 * standing on a course with drystone walls (one counts, ask T5-fold-chip), a foe's moves in order while its intent is
 * unread (ask T3-moves-order), and the run page offering the harder way beside plain ones (screen.harder-way: "record
 * a frame of the run page with the harder way on offer"). Each moment the script misses is listed with why.
 */
export const FRAME = {
  beside: "beside",
  twoFolds: "two-folds",
  moves: "moves",
  runElite: "run-elite",
  rewardPaid: "reward-paid",
  /**
   * The run page before the act's boss, the boss its one stop (ADDENDUM 10 item 7, 2026-12-19: content/map.ts `waits`).
   * It took the place of the reward whose choice went straight into the boss, a page the run no longer comes to.
   */
  bossWay: "boss-way",
  /** 2026-12-22 (dig on; mechanics/noise/waits.ts): one waits with the act's boss, on a reward, on the act's map and as his fight opens. */
  rewardWaits: "reward-waits",
  bossWaits: "boss-waits",
  fightWaits: "fight-waits",
  rewardActEnd: "reward-act-end",
  namesFaces: "names-faces",
  opening: "opening",
  /** An event's page as the run comes to it, its choices open (A4 r3, 2026-12-19; LN469): the map's `bench` stop. */
  bench: "bench",
  trader: "trader",
  /** G2 r1 p1: the trader once a card is taken out, that card in the removal row's place. */
  traderRemoved: "trader-removed",
  /** The trader once a card is traded (2026-12-22), hers in the pack and its slot sold. */
  traderTraded: "trader-traded",
  /** The deck opened over her stall, to take a card out. */
  traderRemoving: "trader-removing",
  /** The bunk's page while its night is still to spend (2026-12-22): asleep, at the forge, or with a card on the fire. */
  rest: "rest",
  /** Its two lists open over it, and the page after a night asleep. */
  restSit: "rest-sit",
  restBurn: "rest-burn",
  restSlept: "rest-slept",
  seam: "seam",
  // G2 (the architect, 2026-12-12): a frame that opens each screen of the screen list (bible/screens.json) that no frame
  // opened before.
  /** Her belt holding everything it can: gold, every metal of ore, a row of keepsakes. */
  barFull: "bar-full",
  /** Act 3's belt with the kit's pieces the keepers gave (content/kit.ts), and the keystone. */
  barKit: "bar-kit",
  /** The statistics drawer (pause and statistics), opened from the rock's edge on the run page. */
  stats: "stats",
  /** The shell's settings drawer opened on the run page: the pause. */
  pause: "pause",
  /** The deck drawer opened from the run page (the deck and the pack read at a glance between fights). */
  deckRun: "deck-run",
  /** A card's next tier shown on its peek: in the deck drawer, in the hand, and on a reward. */
  deckPeek: "deck-peek",
  fightPeek: "fight-peek",
  rewardPeek: "reward-peek",
  /** A harder fight's reward offering a keepsake before its card. */
  rewardKeepsake: "reward-keepsake",
  /** After a boss: one of three keepsakes. */
  bossKeepsakes: "boss-keepsakes",
  /** An event once its choice is taken: what it did, and Go on (A4 r3; screens.json Treasure, where the prize stop was). */
  cache: "cache",
  /** A pool piece's fight as it opens (facts.tsx `PIECE`; screens.json Event). */
  piece: "piece-opening",
  /** Every raise the forge holds, those the ore does not reach greyed with what is missing (screens.json Crafting table). */
  forgeAll: "forge-all",
  /** A raise read before it is taken: its card raised on its peek, with its price (screens.json The anvil; L118, L119). */
  forgePeek: "forge-peek",
  /** Act 3's forge raising a forged card to roots-metal, the ladder's top step (screens.json Smithing). */
  forgeRoots: "forge-roots",
  /** A won run past its pictures: the run's summary, then the credits. */
  summary: "ending-summary",
  credits: "credits",
} as const;
export type FrameId = (typeof FRAME)[keyof typeof FRAME];

/**
 * The run's cross-section, which the run page was drawn over until 2026-12-23 (its map draws its own rock since,
 * hillmap.tsx) and no page shows now: the final `bg.run.section`, which the art table serves under this key and stands in for in the
 * packet's palette when it is missing.
 */
export const RUN_ART = "bg/run";

/**
 * G2: the art key a won run's ending is drawn over: the house by day, the final `bg.home.day`, which the art table serves
 * under this key and stands in for in the packet's palette when it is missing (art.tsx).
 */
export const HOUSE_ART = "bg/house";

/** 2026-12-23: the art keys of the stone crusher beside the trader's cart (skin/stall.ts `crusher`): with a card going into it, and once it has had its one card of the visit. */
export const CRUSHER_ART = "stall/crusher";
export const CRUSHER_SPENT_ART = "stall/crusher-spent";
/** One turn of its stones, `TURN` pictures side by side (skin/stall.ts `crusherTurns`). */
export const CRUSHER_TURNS_ART = "stall/crusher-turns";

/** G2: a keepsake's picture on her belt and where one is offered (the shell's `ThingOffer` reads `relic/<id>`). */
export const keepsakeArt = (relic: string): string => `relic/${relic}`;

// ---- the look's drawn parts (art.tsx) -------------------------------------------------------------------------------

/** A tier's metal by its name (mechanics/types.ts `TIER_NAMES`: wood, stone, bluesilver, lake-iron, roots-metal). */
export type TierName = (typeof TIER_NAMES)[number];

/**
 * A material as the voxel look reads it by its block (packet-voxel.md sections 3, 4 and 8): a tier's metal (a seam's
 * ore, a card's frame) or lampstone. A place's own ground is its `Place`, not a material.
 */
export type Material = TierName | "lampstone";

/** How one block of the course is drawn: its place's lit stone; the seam's face, by its metal's vein; frozen by rime. `on`: what else lies on it (on-block.tsx). */
export type BlockLook = { readonly index?: number; readonly place: Place; readonly face: Material | null; readonly frozen: boolean; readonly on?: { readonly sand?: true; readonly marks?: number; readonly hole?: true; readonly flaw?: true } };

/**
 * What stands on a block or beside the course: a drystone wall (standing or flat; Ring Wall is one), a Turf Wall
 * (standing or flat) and a Swinging Gate, which hit when a card beside them does (2026-12-22: they were drawn as every other wall, and nothing on the course said which one would), a Lampstone,
 * Light the Room (a light that grows, never drawn as the Lampstone nor as the crystal of Temper or Struck Lode: LN108),
 * Temper, Struck Lode, Fault Line, any other spike, a plain Cairn ("stands"), and each other thing as what it does (skin/stands.ts, 2026-12-24).
 */
export type BuiltLook = "wall" | "wall-flat" | "turf" | "turf-flat" | "hurdle" | "lamp" | "light-room" | "temper" | "lode" | "fault" | "spike" | "cart" | "stands" | StandLook | FelledLook | HouseLook;
/** A foe she felled that stands as a wall (You Broke It, You Keep It), by its enemy id: the foe itself, lying down. */
export type FelledLook = `body:${string}`;
/** What fell off The King's walking house, by its name there (skin/walker.ts `PIECES`). */
export type HouseLook = `house:${string}`;

/** The look's parts the fight and the stage draw with: drawings made in code, and the art key of each figure and place. */
export type Look = {
  block(look: BlockLook): Drawn;
  built(look: BuiltLook, place: Place): Drawn;
  /**
   * The noise toward the next mark, as rings at the seam's face: `heard` of `of`, never a number. `heard` is the noise
   * view's own (`NoiseView.heard`), and may hold a half ring under the variant where a ring makes one and a half (ask
   * T5-ring-half): a part ring is drawn as a part ring.
   */
  rings(heard: number, of: number, place: Place): Drawn;
  /** 2026-12-22: who sleeps in the rock beside the seam, and the waves that the noise fills before he wakes (skin/den.ts). */
  den(look: DenLook, depth: Depth): Drawn;
  /** `StageFigure.art` of a foe or a told arrival by its content id (`delve_wolf`): `enemy/<id>`. */
  figureArt(enemy: string): string;
  /** `StageScene.backdrop` of a fight's place. */
  backdrop(place: Place): string;
  /** `CardFace.art` of a card by its content id once a still of its act has been drawn (skin/stills.ts), else null. */
  cardArt(card: string): string | null;
};

// ---- what each file exports (index.tsx wires these names) ------------------------------------------------------------
//
// engine.tsx    `engine: Engine<Shape>`
// turn.tsx      `turnOf: TurnOf`
// slice.tsx     `slice: Slice<Shape>`
// beats.tsx     `cues: CueTable<Shape>`
// art.tsx       `art: ArtTable`, `stage: StageTable`, `look: Look`
// skin.tsx      `skins: SkinSet`
// glyphs.tsx    `glyphs: Record<GlyphName, { svg: string; title: string }>`
// table.tsx     `sceneOf: SceneOf` and the fight's layout
// fight.tsx     `Fight: View<Shape>`, `fightKeys: Keys`
// course.tsx    the course row, drawn inside the fight
// gestures.tsx  `gestures: Gestures<Shape>`
// frame/frame.tsx  `Frame` (FrameProps); bar.tsx says what hangs on her belt
// grid.tsx      `layerOf: (m: Model) => RunLayer<string>`, the act's map (`ActMap`); hillmap.tsx the rock under it
// views.tsx     `views: Views<Shape>`
// facts.tsx     `facts: FactsTable<Shape>`, `frames: FrameSource<Shape>`
// stats.tsx     `Stats: View<Shape>` (the statistics drawer), `runCounts` (G2)
// peek.tsx      `Peekable`, `nextFace` (G2: a card's next tier on its peek, wherever a card is drawn)
// index.tsx     the client: `defineGame<Shape>({...})`, with `words`
// vitest.config.ts  the client's tests, test/<unit>.test.tsx (run from yard/: vitest run --config games/delve/client/vitest.config.ts)

/**
 * The course's turn of a state: null off a fight's player turn (turn.tsx). Reads the state; writes nothing. "forecast"
 * leaves out where each card may be put, for a row a hand only holds a card over. `made`: the observation already made
 * of `inner`, so it is made once.
 */
export type TurnOf = (game: Game, inner: GameState, row: readonly Laid[], reads?: "all" | "forecast", made?: Observation) => CourseTurn | null;


/** What the stage stands now (Views.stage): Wren, each foe that has come in, each told arrival waiting past the light. */
export type SceneOf = (m: Model, box: DesignBox) => StageScene | null;

/** A key the page takes (Views.keys' part for a page). */
export type Keys = (e: KeyboardEvent, m: Model, send: Send<Shape>) => boolean;

/** Her frame round every page of a run, over a page of `size`: her gold, her ore, her keepsakes, the deck, how deep she is, the rules and the settings. `depthTo`: how far down a finger presses that depth, where the page has a press of its own under it. `king`: who waits at the end of the run, on a phone's map, which shows him under that depth. */
export type FrameProps = { readonly model: Model; readonly send: Send<Shape>; readonly size: Size; readonly depthTo?: number; readonly king?: KingComes | undefined };

/** The forge's offers on a page between fights (`BoardView.hub`, `RewardView.hub`): each a control with its key. */
export type Forge = readonly HubView[];
