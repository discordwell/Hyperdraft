// What the fight's page and the stage read off the model (the T7 fight unit, 2026-12-09; shape.tsx is the contract): the
// fight's layout in the design box, who stands on the stage (`sceneOf`), each figure's plate, intent and marks, a hand
// card's face, the forecast's marks on each block, and where a dropped card would be laid. One layout for the stage and
// the page, so a plate always stands under its figure and a laid card in its block. Pure: no React, so the client's
// tests read it in Node.
//
// The page, top to bottom (synthesis 2.1 to 2.3): the stage, Wren on the left and the foes toward the
// right, the rim of the light at the right edge where told arrivals wait; the plates under the figures' feet; the course
// along the floor from Wren toward the foes, the Work at its far end; the hand under it, and her piles on the belt under that.

import type { CardFaceView, CaseId, EncounterView, EnemyId, EnemyView, IntentView, MapView, MovesView, Observation, Op, PartView, RunState, Statuses, TierMark } from "../../../packages/core/src/index.ts";
import { actionDef, cardLabel, enemyMaxHp, gameForRun, onDifficulty, tierMark } from "../../../packages/core/src/index.ts";
import { CLASS } from "../../../packages/shell/src/stage/classes.ts";
import { boxFor } from "../../../packages/shell/src/layout/screens.ts";
import type { DropTarget } from "../../../packages/shell/src/ui/drag.ts";
import type { ActionKey, CardFace, DesignBox, FigureId, Intent, IntentChip, PlateModel, Rect, Size, StageFigure, StageScene, StatusChip, Weight } from "../../../packages/shell/src/game.ts";
import VOXEL from "../../../../art-runs/yard-delve/final/voxel/manifest.json" with { type: "json" };
import { game } from "../content/index.ts";
import { notchesBehind } from "../mechanics/course/foes/foe.ts";
import { GEODE } from "../mechanics/course/foes/geode.ts";
import { type Called, IT, calledOf } from "../mechanics/course/foes/called.ts";
import { FLEES, NOTCHED, ringsSaid } from "../mechanics/course/foes/counts.ts";
import { PIECE } from "../mechanics/course/names.ts";
import { ORE_OFF_BREAK } from "../mechanics/course/foes/maren.ts";
import { IDS as ACT_ONE } from "../content/act1/index.ts";
import { HOUSE, KINGS } from "../content/act3/index.ts";
import { bareBlow, goldAhead } from "./gold.tsx";
import type { GoldSeen } from "./gold-moves.ts";
import type { HouseSeen } from "./house-moves.ts";
import { giltAt } from "./skin/gilded.ts";
import { RISE } from "../content/statuses.ts";
import { cardData, cardWidth } from "../mechanics/course/data.ts";
import { BEHIND, behindWall, fromBehind } from "../mechanics/course/behind.ts";
import { besideBlocks } from "../mechanics/course/ops/counts.ts";
import { canDig } from "../mechanics/course/ops/dig.ts";
import { isPoolOp } from "../mechanics/course/ops/index.ts";
import { cardText, doesText, growsTo, levelName, raiseTells, timesWord } from "../mechanics/course/words.ts";
import { NOBODY, besideWalls, dugSoFar, higherWords, honedWords, keepsakesAdd, liftWords, lostSoFar, readsLights, riseAdds, sidesSaid, wallsCounted } from "../mechanics/course/cards-now.ts";
import { raisesFrom } from "../mechanics/course/forge.ts";
import { wordsNow } from "./face-words.ts";
import { pinnedOf } from "./pins.ts";
import { NAMED_PX } from "./skin.tsx";
import { DIGIT_EM } from "./type.ts";
import { KEEP, faceTiers, hitsMore, keepsakeId, keptData } from "../mechanics/course/keepsakes.ts";
import { COURSE_TUNING, courseTuning } from "../mechanics/course/tuning.ts";
import { driveTimes, foldGives, goesBeside, perCount, temperStep, toppleHits } from "../mechanics/course/standing.ts";
import { digAt, idleAt, magnitudeAt, settled, sizeAt } from "../mechanics/course/tiers.ts";
import { kindNamed, levels } from "../mechanics/course/who.ts";
import { NOISE } from "../mechanics/types.ts";
import type { Heavier } from "../mechanics/noise/index.ts";
import { ALONE, drawsWords, heavierWords, oneOf, stopsWords } from "../mechanics/noise/index.ts";
import type { Built, CourseCardData, CourseOp, CourseState, CourseTuning, FeedKind, FoeSign, Size as OpSize, WaitRoom } from "../mechanics/types.ts";
import { COURSE, TIER_NAMES } from "../mechanics/types.ts";
import { foeHeight, isHeavy, type FoeRoom } from "./foe-heights.ts";
import { figure, ownLook } from "./skin/cast.ts";
import { bodyOf } from "./skin/bodies.ts";
import { DEN, denW } from "./skin/den.ts";
import { figureAspect, look } from "./art.tsx";
import { LIES, doingArt, doingOf, KING_STANDS, kingOver, menOn, slabsUnder } from "./foe-looks.ts";
import { foePage } from "./things.tsx";
import { glyphTitle } from "./glyphs.tsx";
import { countGlyph, fieldLine } from "./ops/counts.tsx";
import { poolLine } from "./ops/index.tsx";
import { REACH, THEN, WHO } from "./ops/line.tsx";
import { statusGlyph } from "./ops/status.tsx";
import type { Beside, BuiltLook, CourseTurn, CourseView, DelveObs, Fire, GlyphName, HitPart, Idle, Laid, Material, Model, NoiseView, Outcome, Place, Scale, Spot, WallsHit } from "./shape.tsx";
import { DROP, HERO, KEY, foeFigure, isBlow, toldFigure } from "./shape.tsx";
import type { DoneTo } from "./foe-things.tsx";
import type { Counted, Struck } from "../mechanics/course/forecast.ts";
import { byStruck } from "../mechanics/course/forecast.ts";
import type { BossKey, BossSeen, CourseScene, Hour } from "./plan.ts";
import { BELOW, DUSK, RIDES } from "./plan.ts";
import { isLow } from "./skin/hurt.ts";
import { PIECES } from "./skin/walker.ts";
import { TOLD_LINE_H, chipsApart, phoneFightLayout, waitingApart } from "./phone/fight.tsx";
import { BACK, BELT, LIP, PILES, WALL, pilesEnd } from "./frame/room.ts";

// ---- the views a page reads ---------------------------------------------------------------------------------------

/** The page's observation: the one presented (a step's first page, until a cut), else the newest. */
export const pageObs = (m: Pick<Model, "obs" | "shown">): DelveObs | null => m.shown ?? m.obs;

/** The pack's fight on a page, or null off a fight. */
export function encounterOf(o: Observation | null): EncounterView | null {
  return o !== null && o.screen.view === "encounter" ? o.screen : null;
}

/** The course's view of the fight on a page: the turn's (typed) while one waits on the row, else the fight's own. */
export function courseOf(o: DelveObs | null): CourseView | null {
  if (o === null) return null;
  if (o.turn !== null) return o.turn.course;
  const v = encounterOf(o.inner)?.mech?.["course"];
  return v === undefined ? null : (v as unknown as CourseView);
}

/**
 * The page's own turn while its Work is replayed, till the replay has begun the next: what the cards still in her hand
 * wear. Null at any other time, a lay's replay too, when the newest page's turn speaks for them.
 * Regression (the second half played through, 2026-12-24): a Work's step has the next turn ready from its first frame, and
 * the hand took its widths and its shade from there, so at every press of WORK a Mattock shrank to one block, a Rubble lit
 * up, and the cards beside them moved over, a second before any of them was thrown away.
 */
export function workedTurn(m: Pick<Model, "obs" | "shown" | "view">): CourseTurn | null {
  const o = pageObs(m), now = encounterOf(o?.inner ?? null)?.turn;
  return o === null || o === m.obs || now === encounterOf(m.obs?.inner ?? null)?.turn || m.view?.inner.encounter?.turn !== now ? null : o.turn;
}
/** What the foes' own rules have done to something of hers in the page's own turn, as far as its replay has come. */
export function foesDid(m: Pick<Model, "obs" | "shown" | "view">): readonly FoeSign[] {
  const turn = encounterOf(pageObs(m)?.inner ?? null)?.turn;
  return (m.view?.signs ?? []).flatMap((x) => (x.turn === turn ? [x.sign] : []));
}
/** What the foes' blows have done to her walls in the page's own turn, as far as its replay has come. */
export function wallsHit(m: Pick<Model, "obs" | "shown" | "view">): WallsHit {
  const hit = m.view?.walls;
  return hit !== undefined && hit.turn === encounterOf(pageObs(m)?.inner ?? null)?.turn ? hit.hit : {};
}
/** How often each of her walls has hit a foe in the page's own turn, as far as its replay has come. */
export function wallsThrew(m: Pick<Model, "obs" | "shown" | "view">): Readonly<Record<number, number>> {
  const threw = m.view?.wallHits;
  return threw !== undefined && threw.turn === encounterOf(pageObs(m)?.inner ?? null)?.turn ? threw.n : {};
}
/** How many blocks each thing that rolls has gone in the page's own turn, as far as its replay has come, and whether it is off the end. */
export function rolledBy(m: Pick<Model, "obs" | "shown" | "view">): DoneTo["rolls"] {
  const o = pageObs(m), rolled = m.view?.rolled, course = courseOf(o);
  if (course === null) return new Map();
  const by = new Map(rolled === undefined || rolled.turn !== encounterOf(o?.inner ?? null)?.turn ? [] : Object.entries(rolled.to).flatMap(([key, to]) => {
    const uid = Number(key), at = course.blocks.find((b) => b.stands?.uid === uid)?.at ?? (m.view?.row.length ? m.view.row : (o?.row ?? [])).find((l) => l.uid === uid)?.at;
    return at === undefined ? [] : [[uid, { by: (to ?? course.len) - at, off: to === null }] as const];
  }));
  // The course has closed up over what burnt: all that stands right of it is a block nearer.
  if (burntBlocks(m).closed) for (const x of o?.turn?.burns?.moves ?? []) by.set(x.uid, { by: (by.get(x.uid)?.by ?? 0) + x.to - x.at, off: false });
  return by;
}
/** The blocks the page's own Work burns (Burn That Bridge, 2026-12-24), and whether, as far as its replay has come, the course has closed up over them. */
export function burntBlocks(m: Pick<Model, "obs" | "shown" | "view">): { readonly at: readonly number[]; readonly closed: boolean } {
  const o = pageObs(m), at = o?.turn?.burns?.gaps ?? [];
  return { at, closed: at.length > 0 && m.view?.closed === encounterOf(o?.inner ?? null)?.turn };
}
/** The blocks where a piece of the King's house stands that a card of hers knocked off, each with its health as it does. */
const fellOnCards = (signs: readonly FoeSign[]): readonly { readonly block: number; readonly health: number }[] => signs.flatMap((s) => (s.kind === "sheds" && s.by !== undefined && "block" in s.on ? [{ block: s.on.block, health: s.n ?? 0 }] : []));
/** The course as the page's own turn has it, its seam as far down, and each wall's health as far up or down, as the replay has come. */
export function courseNow(m: Pick<Model, "obs" | "shown" | "view">): CourseView | null {
  const o = pageObs(m), course = courseOf(o), turn = encounterOf(o?.inner ?? null)?.turn;
  if (course === null || (m.shown ?? null) === null) return course;
  const out = m.view?.seam?.turn === turn ? m.view!.seam!.n : 0, by = m.view?.health?.turn === turn ? m.view!.health!.by : {};
  // The Geode as it has shut again says how full it is.
  const full = foesDid(m).findLast((s) => s.kind === "fills")?.n;
  const ore = full ?? Math.max(0, course.seam.ore - out);
  const down = m.view?.downed?.turn === turn ? m.view!.downed!.uids : [];
  // A piece that fell on a card stands there from the end of the Work on, before the feet come down: they are held by it.
  const fell = new Map(fellOnCards(foesDid(m)).map((x) => [x.block, x.health])), then = courseOf(m.obs)?.blocks;
  const blocks = course.blocks.map((began) => {
    const its = fell.has(began.at) ? then?.[began.at]?.stands : undefined, had = its?.piece === undefined ? began : { ...began, stands: { ...its, health: fell.get(began.at)! } };
    // Regression (2026-12-24, seen on the page): the wall One Last Job had thrown down stood on its block, whole and with all its health, as the foes hit her past it.
    const was = had.stands !== null && down.includes(had.stands.uid) ? { ...had, stands: null } : had;
    // The ore is out of the block as it is dug. Regression (a stranger's round, 2026-12-23): all of it dug, it stayed drawn there until the foes were done.
    const b = was.face && ore === 0 ? { ...was, face: false } : was;
    const now = b.stands === null || !b.stands.wall ? undefined : by[b.stands.uid];
    return now === undefined ? b : { ...b, stands: { ...b.stands!, health: Math.max(0, (now.stood ? 0 : b.stands!.health) + now.n), flat: b.stands!.flat && !now.stood } };
  });
  return { ...course, blocks, seam: { ...course.seam, ore } };
}
/** The ore in the seam as the page stands, and how much of that the row as laid will dig or knock out. */
export function oreTold(m: Pick<Model, "obs" | "shown" | "view">, o: DelveObs): { readonly left: number; readonly goes: number; readonly open: boolean } {
  const began = courseOf(o)?.seam.ore ?? 0, left = courseNow(m)?.seam.ore ?? 0, turn = o.turn, open = left === 0 && (began === 0 || foesDid(m).some((s) => s.kind === "empties"));
  // Shut again, it holds what it grew, and the row that took the last is done.
  if (turn === null || foesDid(m).some((s) => s.kind === "fills")) return { left, goes: 0, open };
  return { left, goes: Math.max(0, oreOut(turn) - (began - left)), open };
}
/** The ore the row as laid takes out of the seam, dug and knocked out, less what it puts back there: under 0 where it puts back more. */
export const oreOut = (turn: CourseTurn): number =>
  -turn.putBack +
  Object.values(turn.dug).flat().reduce((a, n) => a + n, 0) + turn.after.signs.reduce((a, s) => a + (s.kind === "knocks" ? (s.n ?? 1) : 0), 0);
/**
 * What The Geode grows by for the notches of its bar this turn takes it past: how much, and the share of its bar where the last
 * of them stands. Before the press as the row is laid; from there on (`live`) as far as its health has come.
 * Null with none, and once it has shut on it. `e`: it as the turn began; `hp`: its health on the page.
 */
export function growsOf(m: Pick<Model, "obs" | "shown" | "view">, o: DelveObs, e: Pick<EnemyView, "hp" | "maxHp">, hp: number): { readonly n: number; readonly share: number; readonly live: boolean } | null {
  if (foesDid(m).some((s) => s.kind === "fills")) return null;
  const behind = (at: number): number => notchesBehind(at, e.maxHp, GEODE.parts), was = behind(e.hp), live = (m.view?.fired ?? 0) > 0 || m.view?.worked === encounterOf(o.inner)?.turn;
  const now = live ? behind(hp) : (o.turn?.after.signs.find((s) => s.kind === "fills")?.n ?? 0) - (courseOf(o)?.seam.start ?? 0);
  return now <= was ? null : { n: now - was, share: 1 - now / GEODE.parts, live };
}
/** What a foe does only while the Work runs: the Hound's head is back up and the shell open as it ends. */
const OF_THE_WORK: ReadonlySet<FoeSign["kind"]> = new Set<FoeSign["kind"]>(["bite", "stops"]);
/** Of those (`foesDid`), what still shows on the page. */
export function stillDone(m: Pick<Model, "obs" | "shown" | "view">): readonly FoeSign[] {
  const over = m.view?.worked === encounterOf(pageObs(m)?.inner ?? null)?.turn;
  return foesDid(m).filter((s) => !over || !OF_THE_WORK.has(s.kind));
}

/** The noise's view of the fight on a page, or null for a fight with none. */
export function noiseOf(o: DelveObs | null): NoiseView | null {
  if (o === null) return null;
  if (o.turn !== null) return o.turn.noise;
  const v = encounterOf(o.inner)?.mech?.["noise"];
  return v === undefined ? null : (v as unknown as NoiseView);
}

/** The pack as this run plays it (a variant's numbers). */
export const playedGame = (o: Observation) => gameForRun(game, o.run.tuning === null ? {} : { tuning: o.run.tuning.name });

/** What stands behind the name of `c` at another level: a + for each raise over the starter's level, none for one under it. */
export function markAt(c: CardFaceView, tier: number, o: Observation): TierMark {
  const g = playedGame(o), def = g.content.cards[c.card];
  return def === undefined ? c.tierMark : tierMark(g, def, tier);
}

// ---- the layout ---------------------------------------------------------------------------------------------------

/** A figure on the stage: its feet and height, its plate's box and the point its intent stands on, in the design box. */
export type Placed = { readonly id: FigureId; readonly feet: { readonly x: number; readonly y: number }; readonly height: number; /** It lies on another: how far its body goes over and under its feet, and how wide it is, of its height. */ readonly lies?: { readonly over: number; readonly under: number; readonly wide: number }; readonly plate: Rect; readonly intent: { readonly x: number; readonly y: number; /** Its marks end at `x`: that is not their middle. */ readonly ends?: true } };

/** The course row: its first block's left edge, its top, a block's size, the gap, a cell's height and the marks above. */
export type CourseBox = {
  readonly x: number;
  readonly y: number;
  readonly block: number;
  readonly gap: number;
  /** Height of the forecast's marks over the cells. */
  readonly marks: number;
  /** Height of a cell: a laid card's box; the block's face is its bottom square. */
  readonly cell: number;
};

export type FightLayout = {
  readonly size: Size;
  readonly stage: Rect;
  /** Where the figures' feet stand, in the design box. */
  readonly ground: number;
  /** Where the hand's band starts. */
  readonly bandTop: number;
  /** Wren first, then each foe standing, left to right. */
  readonly figures: readonly Placed[];
  /** Each told arrival, waiting past the light. */
  readonly told: readonly Placed[];
  /** Past the light: the stage's right edge, where told arrivals wait and the row's noise says what it would wake. */
  readonly rim: Rect;
  readonly course: CourseBox;
  /**
   * The column left of the course's first block where things stand beside the course and hold no block (a Lampstone,
   * Temper, Light the Room after the Work each is set), from the top of the forecast's marks to the foot of the blocks:
   * `besideSlots` places each thing in it.
   */
  readonly beside: Rect;
  /** The hollow in the rock past the course's last block, where who the noise wakes next sleeps (course.tsx `Den`). No width: a phone's course that leaves no room for it. */
  readonly den: Rect;
  /** Work, at the course's far end. */
  readonly work: Rect;
  readonly hand: Rect;
  readonly card: { readonly w: number; readonly h: number };
  readonly piles: { readonly draw: Rect; readonly discard: Rect; readonly exhausted: Rect };
  readonly undo: Rect;
};

const lerp = (a: number, b: number, f: number): number => a + (b - a) * f;
const clamp01 = (n: number): number => (n < 0 ? 0 : n > 1 ? 1 : n);

/** The page's edge, and the gaps between its parts. */
export const EDGE = 16;
const BLOCK_GAP = 6;
const BESIDE_W = 56;
const PLATE_H = 66;
/**
 * How much taller a plate stands with Names on: a name's line under its signs, which are few enough for one row
 * (2026-12-23, bodies first; it kept three rows till then).
 */
export const NAMES_ROOM = 16;
const HERO_PLATE_W = 214;
/** How far Wren's figure reaches in front of her feet, as a share of her height: the voxel idle's alpha box (0.293). */
const HERO_FRONT = 0.3;
/** 214 before its numbers were read at 16 px on a desk (2026-12-23): two signs of a crowded line were folded away. */
const FOE_PLATE_W = 238;
/**
 * The widest plate of a hard fight's foe or a boss, whose line holds what no other's does at once: his Rise, his Cracks,
 * a sign with a number and what the row as laid leaves of him. Regression (a fresh player, 2026-12-22): on the common plate
 * the Mason's line, at 1728 by 934, was drawn at half the size of the others' and could not be read.
 */
const HEAVY_PLATE_W = 300;
const FOE_GAP = 12;
/** The widest place a foe stands in, and how much wider than its place a foe's figure may stand. */
const FOE_SLOT_MAX = 400;
/** The same of an elite or a boss who has the row to himself but for one place. */
const LEAD_SLOT_MAX = 560;
/** The place of an elite or a boss who stands with two ordinary foes or more, beside one of theirs. */
const LEAD_PLACE = 1.25;
/**
 * The narrowest place a foe stands in while the stage has room to its left: a crowded fight's foes move toward Wren
 * before their plates grow too narrow for their health (T7 r2 fixer, 2026-12-09, looker-screen 4: at 1024 by 768 a
 * pack of four stood in places 122 px wide, and a plate's "250/250" and its bar ran 16 px out of the plate).
 */
const FOE_SLOT_MIN = 160;
// Leave a gap between the square ends of two weapons or tails.
const FOE_SPREAD = .94;
/** The rim's least width: room for a told arrival a person can make out at 1024 by 768. */
const RIM_MIN = 110;
/** How far a figure leaving the picture slides toward the nearer edge, at 1440 wide (the shell's director, `beat.exitSlide`). */
const EXIT_SLIDE = 30;
/**
 * The height of a waiting figure's chip (fight.tsx `Told`, at 0.8) with its name under it when Names is on, or a line over
 * it when it is off: each later one stands this and a gap higher.
 */
export const TOLD_CHIP_H = 26 * 0.8 + 14;

/**
 * How wide each figure stands for its height (art.tsx `figureAspect`): the foes left to right, then the arrivals told;
 * and which foes are an elite or a boss (`heavy`), that may fill their place. `lined`: which arrivals have a name or a count of turns over their chip.
 */
export type FigureShapes = { readonly foes?: readonly number[]; readonly told?: readonly number[]; readonly heavy?: readonly boolean[]; readonly tall?: readonly (number | undefined)[]; readonly lined?: readonly boolean[]; /** In how many turns each of them comes. */ readonly soon?: readonly number[]; /** One of them lies along her blocks: the strip over the row's marks is his (`BACK`). */ readonly lies?: boolean };

/** The room a foe's intent takes over its head, from its figure's top to the page's: the chips and their gap. */
const INTENT_ROOM = 50;
/** And the least of it a foe's marks stand under the page's top edge with, their foot so far down. */
const HEAD_ROOM = 40;

/** The voxel finals' figures (final/voxel/manifest.json): each one's height, as a share of its picture's ground. */
const CHARACTERS: Readonly<Record<string, { readonly height: number } | undefined>> = (VOXEL as { readonly characters?: Readonly<Record<string, { readonly height: number }>> }).characters ?? {};

/** The Adder's head as it lies along the ground is broad and low: it stands so much of her height, over all who live there. */
const OWN_TALL: Readonly<Record<string, number>> = { delve_adder: 1.1 };

/**
 * How tall a foe stands beside Wren, by its content id (`delve_wolf`): its final's height over hers; one that has no
 * final, or a body of its own since (skin/bodies.ts), as tall as it is built beside her; or undefined for one nobody has built (a stand-in, sized as a
 * foe is). Regression (2026-12-24): eighteen of the thirty-eight had no final and were sized as stand-ins, so the Toad,
 * the Badger and the Geode stood lower than a watchman, and a Fieldstone as tall as they.
 */
export function tallOf(enemy: string): number | undefined {
  const own = OWN_TALL[enemy], hero = CHARACTERS["player"]?.height, it = bodyOf(enemy.replace("delve_", "")) === undefined ? CHARACTERS[enemy]?.height : undefined;
  if (own !== undefined) return own;
  if (hero !== undefined && it !== undefined && hero > 0) return it / hero;
  return ownLook(`enemy/${enemy}`) ? figure(`enemy/${enemy}`).h / figure("hero").h : undefined;
}

/**
 * A common foe stands no larger than it would in a pack of this many, whatever stands beside it: its size says what it
 * is, never how many stand (T7 r2 fixer, 2026-12-09, looker-first-timer F3, looker-rules 9: a wolf the noise called into
 * a one-foe fight stood half the stage long, larger than the elite beside it, and grew once the elite fell).
 */
const COMMON_PACK = 3;
/** A hand card's width at 1440 by 900, its widest there. */
export const HAND_WIDEST = 112;
/**
 * The least a desk's page writes anything one has to read at, in design px (2026-12-23, as asked: "Nothing one has to read
 * stands under 16 px at 1728 wide, in the hand too"): 16 px on the glass at 1728 by 934. A phone keeps its own sizes.
 */
export const READ = 15.5;
/** How wide UNDO stands on a desk: its word at `READ`; and how high under Work. */
const UNDO_W = 58, UNDO_LOW = 36;
/** The band over the hand's cards. */
const HAND_OVER = 9;
/** What a window wider than 1440 design px gives a hand card, at the most, and how fast. */
const HAND_GROWS = { w: 56, h: 47, perPx: 0.25 } as const;
/**
 * A hand card's size in a box `W` by `H`: up to 1440 wide as it always was, and larger in the room a wider box has (game.ts
 * `GameClient.fillsWindow`), taller too where the box is as tall as 900, so the picture keeps its height in a low window.
 * Regression (the owner's window, 2026-12-22): at 1728 by 934 a hand of five
 * stood as cards 112 px wide with half its row empty, words down to 11 px, and the Landslide's last line cut.
 */
export function handCardOf(W: number, H: number): { readonly w: number; readonly h: number } {
  const fy = clamp01((H - 768) / 132);
  const w = Math.round(lerp(96, HAND_WIDEST, fy));
  const grown = Math.min(HAND_GROWS.w, Math.max(0, W - 1440) * HAND_GROWS.perPx) / HAND_GROWS.w;
  return { w: w + Math.round(HAND_GROWS.w * grown), h: Math.round(w * 1.4) + Math.round(HAND_GROWS.h * grown * fy) };
}

/** Where the hand's cards begin on a desk's page of this size: their feet stand in the ground over her belt. */
export const handTop = ({ w, h }: Size): number => h - BELT.desk - LIP.desk + 2 - handCardOf(w, h).h;

/** A cell's box on the course: block `at`, `width` blocks wide (a wide card spans its blocks and the gaps between). */
export function cellAt(c: CourseBox, at: number, width = 1): Rect {
  return { x: c.x + at * (c.block + c.gap), y: c.y + c.marks, w: width * c.block + (width - 1) * c.gap, h: c.cell };
}

/** The block's face under a cell: the cell's bottom square. */
export function blockAt(c: CourseBox, at: number): Rect {
  const r = cellAt(c, at);
  return { x: r.x, y: r.y + r.h - c.block, w: c.block, h: c.block };
}

/** The forecast's marks over block `at`. */
export function marksAt(c: CourseBox, at: number): Rect {
  return { x: c.x + at * (c.block + c.gap), y: c.y, w: c.block, h: c.marks };
}

/** Where the course ends: right of its last block. */
export const courseEnd = (c: CourseBox, len: number): number => c.x + len * c.block + (len - 1) * c.gap;

/**
 * The blocks a course with no top is drawn for at full size (A3 r1 cap 1, bold B8): the eight the old cap held. A course
 * as long or shorter keeps its blocks' size as it widens; a longer one shrinks them to fit.
 */
export const COURSE_SPAN = 8;

/**
 * The fight's layout for a box, the foes standing now (left to right), the arrivals told, and the course's length. A
 * block keeps its size whatever the length up to the cap, or to `COURSE_SPAN` for a course with no top; past that the
 * blocks shrink so the whole course fits. Work stands past the longest course of full blocks, so a course that widens
 * moves nothing (a fresh player, 2026-12-23: with a fifth block Work had gone from where it was). `cap`: the most blocks a
 * course holds (8.1), 0 for no top (A3 r1 cap 1).
 */
export function fightLayout(box: Pick<DesignBox, "size" | "form">, foes: readonly number[], told: number, len: number, cap = 8, shapes: FigureShapes = {}, pack = 0, group = foes.length, names = false): FightLayout {
  if (box.form === "phone") return phoneFightLayout(box, foes, told, len, cap, shapes, pack, group, names);
  const { w: W, h: H } = box.size;
  const fx = clamp01((W - 1024) / 416);
  const fy = clamp01((H - 768) / 132);
  // The hand's band. With Names on a card is drawn at its widest at every size, so a line holds a mark's name beside
  // another's (G2 r2, LN191: at 96 px, Chisel's, the Cairn's, Drive Home's and Set a Prop's two marks and their names
  // took two lines, and Temper's and Ring Wall's three and four, so their pictures gave the words their height).
  const card = handCardOf(W, H);
  const bandTop = handTop(box.size) - HAND_OVER;
  // The course: blocks sized so the cap fits the width with Work at its end, no taller than the height allows.
  const workW = Math.round(lerp(124, 150, fx));
  const workGap = 14;
  const courseX = EDGE + BESIDE_W + 8;
  // The blocks that `span` of them and the den after them may have, short of `right`.
  const sized = (span: number, right: number): number => (right - workGap - courseX - span * BLOCK_GAP) / (span + DEN.w / DEN.h);
  const span = cap > 0 ? cap : COURSE_SPAN;
  const right = W - WALL.desk - 12;
  // A window that lacks a little of the room for UNDO past Work has it from the blocks.
  const tall = lerp(96, 112, fy), roomy = sized(span, right - workW - 10 - UNDO_W);
  const fullBlock = Math.floor(Math.min(tall, roomy > tall - 3 ? roomy : sized(span, right - workW)));
  const workX = courseX + span * (fullBlock + BLOCK_GAP) + denW(fullBlock) + workGap;
  const block = len <= span ? fullBlock : Math.floor(sized(len, workX));
  const marks = 26;
  const cell = Math.round(block * 1.3);
  const courseTop = bandTop - 8 - marks - cell;
  const course: CourseBox = { x: courseX, y: courseTop, block, gap: BLOCK_GAP, marks, cell };
  const n = Math.max(1, cap > 0 ? Math.min(len, cap) : len);
  const end = courseEnd(course, n);
  const den: Rect = { x: end + BLOCK_GAP, y: course.y + marks + cell - block, w: denW(block), h: block };
  const fullCell = Math.round(fullBlock * 1.3);
  const foot = bandTop - 8, pastWork = workX + workW + 10;
  // UNDO stands beside Work (as asked, 2026-12-23: it stood 390 px off, under the piles). A window as narrow as 1024 has
  // no room past Work, and there it stands right under it.
  const level = pastWork + UNDO_W <= right, high = marks + fullCell;
  const work: Rect = level ? { x: workX, y: foot - fullCell + Math.round((fullCell - 64) / 2), w: workW, h: 64 } : { x: workX, y: foot - UNDO_LOW - 10 - Math.min(64, high - UNDO_LOW - 10), w: workW, h: Math.min(64, high - UNDO_LOW - 10) };
  const undo: Rect = level ? { x: pastWork, y: work.y + 10, w: UNDO_W, h: 44 } : { x: workX, y: foot - UNDO_LOW, w: workW, h: UNDO_LOW };
  // The three piles stand on her belt beside the pack, no higher than the cards' feet (as asked, 2026-12-24).
  const feet = bandTop + HAND_OVER + card.h;
  const pile = (i: number): Rect => ({ x: W - pilesEnd("desk") + i * PILES.desk.w, y: feet, w: PILES.desk.w, h: H - feet });
  const piles = { draw: pile(0), discard: pile(1), exhausted: pile(2) };
  const beside: Rect = { x: EDGE, y: course.y, w: BESIDE_W, h: marks + cell };
  // The plates under the feet, and the stage above them. With Names on each plate is taller by the names' line, so the
  // marks and their names stay inside it (T7 r3 fixer, 2026-12-09, looker-screen 2, looker-first-timer F4: "Snaps back"
  // and its number fell under the plate, in ink that could not be read on the dark ground).
  const plateH = PLATE_H + (names ? NAMES_ROOM : 0);
  const plateTop = courseTop - 6 - plateH - (shapes.lies === true ? BACK.desk : 0);
  const stage: Rect = { x: 0, y: 0, w: W, h: plateTop };
  // Leave a row of visible paving in front of every pair of boots.
  const ground = plateTop - Math.round(stage.h * .083);
  const room = ground;
  const place = (id: FigureId, x: number, height: number, plateW: number): Placed => ({
    id,
    feet: { x, y: ground },
    height,
    plate: { x: Math.round(x - plateW / 2), y: plateTop, w: Math.round(plateW), h: plateH },
    intent: { x, y: ground - height - 10 },
  });
  // Past the light: the stage's right edge.
  const rimW = Math.round(Math.max(W * 0.085, RIM_MIN));
  const rim: Rect = { x: W - WALL.desk - 4 - rimW, y: 0, w: rimW, h: ground };
  // Wren stands over the course's start; the foes share the stage's right part, each in a place of its own across it,
  // inside the rim. A foe stands at a person's height unless its figure is too wide for its place: then it is as tall
  // as its place lets it be, a little wider than the place, so a pack reads as a pack and never as one beast. A place is
  // sized for the most foes the fight stands at once (`pack`), so a foe keeps its size when the others fall (T7 r1 p1
  // fixer, 2026-12-09, looker-first-timer F7: the third wolf came in alone at twice the size of the two before it).
  // A wide pack needs the full caption gap between Wren's hook and the
  // first miner. Keep the design height on wide stages.
  const heroH = Math.min(300, room * 0.74, lerp(190, 300, fx));
  // Wren stands far enough in that her hit pose, knocked back and leaning, stays in the window (T7 r5 fixer, 2026-12-09,
  // looker-screen 2: at 1024 by 768 a foe's two blows knocked her 43 px back, and her pick and hand left the window).
  const heroX = Math.max(Math.round(W * 0.13), EDGE + HERO_PLATE_W / 2, Math.ceil(hitRoom(W, heroH)));
  // Her plate stands under her figure, centred under her feet, its right edge no further than her front: the voxel hit
  // pose reaches further back than the print's, so she stands further in, and a plate centred there pushed a crowded
  // fight's foes onto plates too narrow for their health (T7 r9 fight unit, 2026-12-11).
  const heroPlate: Rect = { x: Math.round(Math.max(EDGE, Math.min(heroX - HERO_PLATE_W / 2, heroX + HERO_FRONT * heroH - HERO_PLATE_W))), y: 0, w: HERO_PLATE_W, h: 0 };
  // The foes stand centred as a group of `group`: those standing and those the page knows are coming, each in its own
  // place from the left, so one that comes in takes the place kept for it and moves no other (T7 r3 fixer, 2026-12-09,
  // looker-screen 1).
  const k = Math.max(1, foes.length, group);
  const to = rim.x - 8;
  const most = Math.max(k, pack);
  const rowStart = (to - W * 0.4) / most >= FOE_SLOT_MIN ? W * 0.4 : Math.max(heroPlate.x + heroPlate.w + FOE_GAP, to - most * FOE_SLOT_MIN);
  // A4-king-line-room. Reserve the same clear stretch throughout the battle.
  // With four in the row the health bars need all available space.
  const captionEnd = heroX + heroH * figureAspect("hero") / 2 + 216;
  const from = most > 3 ? rowStart : Math.max(rowStart, captionEnd);
  const slot = Math.min(FOE_SLOT_MAX, (to - from) / most);
  const common = Math.min(slot, (to - from) / Math.max(most, COMMON_PACK));
  // An elite or a boss among ordinary foes has more of the row than they. With one before him, or none yet, that is all
  // but that one's place, which is a pack's; behind more of them a place wider than theirs. With no more than theirs a
  // broad boss stood lower than his folk (2026-12-24).
  const leads = most > 1 && foes.filter((_, i) => isHeavy(shapes, i)).length === 1, lead = most === 2 ? 2 : LEAD_PLACE;
  const folk = leads ? Math.min(common, (to - from) / (most - 1 + lead)) : slot;
  const places = Array.from({ length: k }, (_, i) => (leads && isHeavy(shapes, i) ? Math.min(LEAD_SLOT_MAX, folk * lead) : folk));
  const start = from + (to - from - places.reduce((w, p) => w + p, 0)) / 2;
  const middle = (i: number): number => start + places.slice(0, i).reduce((w, p) => w + p, 0) + places[i]! / 2;
  const plateW = (i: number): number => Math.min(isHeavy(shapes, i) ? HEAVY_PLATE_W : FOE_PLATE_W, places[i]! - FOE_GAP);
  // Beside ordinary foes he stands over the gap they leave.
  const wide = (i: number): number => (!isHeavy(shapes, i) ? Math.min(common, folk) * FOE_SPREAD : places[i]! * FOE_SPREAD + (isHeavy(shapes, i - 1) || isHeavy(shapes, i + 1) ? 0 : common * (1 - FOE_SPREAD)));
  // A built figure stands at its height beside Wren's as the voxel finals give it (final/voxel/manifest.json
  // `characters.*.height`), so the King stands over his folk and a crawler at Wren's knee; no taller than leaves its
  // intent on the page. A stand-in stands at a foe's height as before (T7 r9 fight unit, 2026-12-11).
  const foeH = Math.min(280, room * 0.68);
  const holds: FoeRoom = { tallest: room - INTENT_ROOM, her: heroH, standIn: foeH };
  const hero = place(HERO, heroX, heroH, HERO_PLATE_W);
  const figures = [{ ...hero, plate: { ...hero.plate, x: heroPlate.x } }, ...foes.map((uid, i) => place(foeFigure(uid), middle(i), foeHeight(shapes, i, wide(i), holds), plateW(i)))];
  // Each arrival told stands inside the rim, wholly in the window: the first at the window's edge, each later one a step
  // toward the light, all of them narrower the more there are (T7 r1 fixer, 2026-12-09, the verifier's finding 3: sized
  // to twice the rim and centred on it, a told wolf stood half off the window and over the last foe). Each stands short
  // of the window's edge by the slide a figure takes as it leaves the picture, so one that leaves never passes the edge;
  // each later one stands in from the one before (`waitingApart`), so two read as two; and each one's chip stands clear of
  // the others' (`chipsApart`), so no chip lies over another (T7 r3 fixer, 2026-12-09, looker-screen 1: a told wolf
  // leaving drifted past the window's edge; looker-first-timer F5: two told wolves 24 px apart merged into one shape
  // with eight legs, their 45 px chips one over the other).
  const inner = rimW - Math.ceil((EXIT_SLIDE * W) / 1440) - 2;
  const apart = waitingApart(told, inner, places.slice(foes.length).reduce((w, p) => w + p, 0));
  const waiting = Array.from({ length: told }, (_, i) => {
    const height = Math.round(Math.min(foeH * 0.7, apart.w / Math.max(0.1, shapes.told?.[i] ?? 1)));
    return place(toldFigure(i), rim.x + inner - apart.w / 2 - i * apart.step, height, rimW);
  });
  const chipsY = chipsApart(waiting.map((p) => p.intent.y), TOLD_CHIP_H + 4 + (shapes.lined?.includes(true) === true && names ? TOLD_LINE_H : 0));
  // The hand has the band's whole width, for a card is as wide as its blocks: it is in front of the ground, so a full one lies
  // over the rock at the right edge too (as asked, 2026-12-23).
  const hand: Rect = { x: 10, y: bandTop + HAND_OVER, w: W - 20, h: card.h };
  return {
    size: box.size,
    stage,
    ground,
    bandTop,
    figures,
    told: waiting.map((p, i) => ({ ...p, intent: { x: p.intent.x, y: chipsY[i]! } })),
    rim,
    course,
    beside,
    den,
    work,
    hand,
    card,
    piles,
    undo,
  };
}

/**
 * Where each thing beside the course stands in its column (`FightLayout.beside`), first to fire at the top: square
 * boxes stacked to the column's foot, as large as a block while they fit and smaller when more stand there, so three
 * things are three boxes inside the window at every size (ask T5-beside-marks: three fires there were drawn as one card
 * firing three times, left of the window's edge).
 */
export function besideSlots(l: Pick<FightLayout, "beside" | "course">, n: number): readonly Rect[] {
  if (n <= 0) return [];
  const col = l.beside;
  const gap = 4;
  const s = Math.floor(Math.min(col.w, l.course.block, (col.h - (n - 1) * gap) / n));
  const foot = col.y + col.h;
  return Array.from({ length: n }, (_, k) => ({ x: col.x + Math.round((col.w - s) / 2), y: foot - (n - k) * s - (n - 1 - k) * gap, w: s, h: s }));
}

// The hit is an upright recoil on the voxel grid, centred on the feet.
// Measure its actual width at the idle scale, including Wren's trailing scarf.
const HIT_REACH = figure("hero", "hit").w / (2 * figure("hero").h);
/** The most blows one foe's move lands (content/foes.ts: three), each knocking her further than the last. */
const MOST_BLOWS = 3;

/**
 * The room Wren needs behind her feet when hit at a window `w` wide and her height `h`: her hit pose's reach, the
 * furthest knock the director gives a medium figure at Light (`CLASS.medium.knock`, built by blows in a row: the third
 * of three knocks twice as far), and its shake. At Lively the knock is half as much again: the shell's to hold inside
 * its stage (ask T7-knock-edge).
 */
function hitRoom(w: number, h: number): number {
  const s = w / 1440;
  const c = CLASS.medium;
  return HIT_REACH * h + c.knock * Math.min(2.5, 1 + 0.5 * (MOST_BLOWS - 1)) * s + c.shake * s;
}

/**
 * The window sizes a page is read at and the least px it may draw words at each: the harness's `SIZE_GRID` and
 * `screen.text-floor`, which a change of either has to change here too. A copy, so that no player loads harness/targets.ts (2026-12-22).
 */
const TEXT_FLOORS = [[1024, 768, 8], [1280, 720, 7.5], [1440, 900, 8], [1920, 1080, 9.5], [2560, 1440, 13]] as const;

/** The least that words of `px` design px may be scaled to and stay at that floor at every size. */
export const leastScale = (px: number): number => Math.ceil(100 * Math.max(...TEXT_FLOORS.map(([w, h, floor]) => {
  const b = boxFor({ w, h });
  return b.ok ? floor / (px * b.box.scale) : 0;
}))) / 100;

/** The least a hand card is laid out at, wide or tall: its name and its words stand there whole at the desk's own size (skin.tsx `readsAt`). */
const HAND_LAID = [{ w: 109, h: 157 }, { w: 96, h: 165 }] as const;
/**
 * The size a hand card in `slot` is laid out at, then scaled to its slot: the slot's own, and where that is under
 * `HAND_LAID`, in a full hand or a small window, that size at the slot's shape.
 */
export function handFull(slot: Pick<Rect, "w" | "h">): { readonly w: number; readonly h: number } {
  const k = Math.max(...HAND_LAID.map((x) => Math.min(1, slot.w / x.w, slot.h / x.h)));
  if (k === 1) return { w: slot.w, h: slot.h };
  const w = Math.floor(slot.w / k + 1e-6);
  return { w, h: Math.round((slot.h * w) / slot.w) };
}

/**
 * The least a block of the hand is drawn wide: about the narrowest a card's words stand whole at. Past it the cards lie one
 * over the other, each covered by the same width, as asked for every hand on 2026-12-23 (hand.tsx).
 */
const HAND_LEAST = 90;

/** What the next card leaves in sight of a card at the least while there is room for it: its name still stands there. */
const HAND_NAMED = 68;

/** The room between two cards of the hand. */
export const BLOCKS_GAP = 6;

/** How wide a block of a row of the hand is drawn, by one of its cards and the blocks that takes. */
export const blockOf = (card: Pick<Rect, "w">, takes: number): number => (card.w + BLOCKS_GAP) / takes - BLOCKS_GAP;

/** How much of each card is in sight in a row with `room` for them: each gives up as much as the others, and a narrow one no more than leaves it `least`. */
function sights(whole: readonly number[], room: number, least: number): readonly number[] {
  const kept = new Set<number>();
  for (;;) {
    const free = whole.filter((_, i) => !kept.has(i));
    const give = (free.reduce((a, w) => a + w, 0) + kept.size * least - room) / Math.max(1, free.length);
    const short = whole.flatMap((w, i) => (!kept.has(i) && w - give < least ? [i] : []));
    if (short.length === 0) return whole.map((w, i) => (kept.has(i) ? least : w - give));
    for (const i of short) kept.add(i);
  }
}

/** How much larger than in the row a raised card is: as much as it can be and lie over no word of a card laid on the course. */
export const HAND_RAISES = 7 / 6;
/** What the cards that go aside for it give up of the room between two (row.ts `goAside`). */
const CLOSER = 2;

/**
 * The hand's cards' boxes inside the hand's rect: a card is as wide as the blocks it takes, one, two or three (as asked,
 * 2026-12-23), and they stand in one row, centred, side by side, none over another (T7 r2 and r4 fixers, 2026-12-09, looker-screen
 * 2, looker-rules 2: at 1024 by 768 each card's right end lay under the next). `takes`: how many each takes. A full hand
 * narrows every block alike, down to the least; the hand has no top (A3 r1 cap 2), so past that its cards lie one over the
 * other, each covered by the same width. The row keeps the room the others need to go aside for the widest of them raised.
 * `most`: the widest a block is drawn, where that is less than the page would have it.
 */
export function handSlots(l: Pick<FightLayout, "hand" | "card">, takes: readonly number[], most = l.card.w): readonly Rect[] {
  const blocks = takes.reduce((a, n) => a + n, 0), n = takes.length, room = l.hand.w;
  if (blocks === 0) return [];
  const more = HAND_RAISES - 1, widest = Math.max(...takes);
  const fits = Math.min((room + BLOCKS_GAP) / blocks, (room + BLOCKS_GAP * HAND_RAISES + CLOSER * (n - 1)) / (blocks + more * widest)) - BLOCKS_GAP;
  const one = Math.max(HAND_LEAST, Math.min(most, fits)), wide = (k: number) => k * (one + BLOCKS_GAP) - BLOCKS_GAP;
  const last = wide(takes.at(-1)!), before = takes.slice(0, -1);
  let seen: readonly number[] = before.map((k) => wide(k) + BLOCKS_GAP);
  if (fits < HAND_LEAST && n > 1) {
    // Their names come first: a row with no room even for them has them give a little while one is raised.
    const whole = seen, least = Math.min(HAND_NAMED, (room - last) / (n - 1));
    // What a raised card needs beside what is in sight of it depends on that, so they are found together.
    for (let i = 0, grows = more * last; i < 6; i++) {
      seen = sights(whole, room - last - grows, least);
      grows = Math.max(more * last, ...before.map((k, j) => wide(k) * HAND_RAISES - seen[j]!));
    }
  }
  let x = (room - last - seen.reduce((a, w) => a + w, 0)) / 2;
  return takes.map((k, i) => {
    const r = { x: Math.round(x), y: 0, w: Math.floor(wide(k)), h: l.card.h };
    x += seen[i] ?? 0;
    return r;
  });
}

/** What her coat's pocket (pocket.tsx) takes of the hand's row: its cloth beside the cards in it, and how far from it the row begins. */
export const POCKET = { desk: { side: 13, gap: 20 }, phone: { side: 6, gap: 9 } } as const;
/** Where the hand's cards stand, and the pocket the first of them lie in, or none. */
export type HandPlaces = { readonly spots: readonly Rect[]; readonly pocket: Rect | null };
/** The box of the pocket round the cards it holds. */
export const pocketRound = (first: Rect, last: Rect, side: number): Rect => ({ x: first.x - side, y: first.y, w: last.x + last.w - first.x + 2 * side, h: first.h });

/**
 * A row with the first `kept` of its cards in the pocket: `lay` lays so many cards in a row so much narrower. They lie in it whole,
 * and with none left to lie in it the pocket stands empty, one block wide.
 */
export function pocketed(takes: readonly number[], kept: number | null, { side, gap }: { readonly side: number; readonly gap: number }, lay: (takes: readonly number[], less: number) => readonly Rect[]): HandPlaces {
  if (kept === null) return { spots: lay(takes, 0), pocket: null };
  const of = kept === 0 ? [1, ...takes] : takes, n = Math.max(1, kept), room = 2 * side + (of.length > n ? gap : 0);
  let spots = lay(of, room), under = 0;
  // Where the cards lie one over another, the last one in the pocket lies clear of the row.
  for (let i = 0; i < 4 && spots[n] !== undefined; i++) {
    under = Math.max(0, spots[n - 1]!.x + spots[n - 1]!.w - spots[n]!.x);
    if (under > 0) spots = lay(of, room + under);
  }
  const stands = spots.map((r, i) => ({ ...r, x: Math.round(r.x + (i < n ? side : room + under)) }));
  return { spots: kept === 0 ? stands.slice(1) : stands, pocket: pocketRound(stands[0]!, stands[n - 1]!, side) };
}

/** `handSlots` with the first `kept` cards in the pocket; null: there is none. */
export const handPlaces = (l: Pick<FightLayout, "hand" | "card">, takes: readonly number[], kept: number | null, most?: number): HandPlaces =>
  pocketed(takes, kept, POCKET.desk, (of, less) => handSlots({ card: l.card, hand: { ...l.hand, w: l.hand.w - less } }, of, most));

// ---- the stage ----------------------------------------------------------------------------------------------------

/** How heavy a foe moves, by its role. */
export function weightOf(def: string): Weight {
  const role = game.content.enemies[def as keyof typeof game.content.enemies]?.role;
  return role === "boss" ? "boss" : role === "elite" ? "heavy" : "medium";
}

/** Whether two pages show the same fight: one case, on one day of one act. */
function sameFight(a: Observation, b: Observation): boolean {
  const x = encounterOf(a);
  const y = encounterOf(b);
  return x !== null && y !== null && x.case.id === y.case.id && a.run.act === b.run.act && a.run.day === b.run.day;
}

/**
 * The fight's foes a page lays out: the presented page's, and while a step plays, each foe the newest page of the same
 * fight holds that the presented one does not (an arrival the noise told, a wave), in the order they came, any that hang
 * over the course last (`lineFirst`). So a foe
 * that comes in during a Work has its place and its figure while the Work plays, and walks in on its `arrive` beat
 * (T7 r3 fixer, 2026-12-09, looker-screen 1: laid out from the page the Work started on, an arrival was no foe of the
 * page until the replay was over, then stood there at once, and the foes standing jumped to make room for it).
 */
export function rosterOf(m: Pick<Model, "obs" | "shown">): readonly EnemyView[] {
  const o = pageObs(m);
  const enc = encounterOf(o?.inner ?? null);
  if (o === null || enc === null) return [];
  const newest = m.shown === null || m.obs === null || !sameFight(o.inner, m.obs.inner) ? null : encounterOf(m.obs.inner);
  const here = new Set(enc.enemies.map((e) => e.uid));
  return lineFirst(m, [...enc.enemies, ...(newest?.enemies ?? []).filter((e) => !here.has(e.uid)).sort((a, b) => (a.uid as unknown as number) - (b.uid as unknown as number))]);
}

/**
 * Foes with those that stand in the line before those that hang over the course and stand in none, so that who stands in
 * front on the page is who her blows strike first (mechanics/course/data.ts `frontOf`). Regression (2026-12-22, a player
 * of 1fd26270f): the Crawler the noise woke stood in front of the Foreman, and his were the flag and every hit.
 */
function lineFirst<T extends { readonly uid: unknown }>(m: Pick<Model, "obs" | "shown">, foes: readonly T[]): readonly T[] {
  const hung = new Set([pageObs(m), m.obs].flatMap((o) => (courseOf(o)?.foes ?? []).filter((f) => f.hangs === true).map((f) => f.uid)));
  const hangs = (f: T): boolean => hung.has(f.uid as number);
  return [...foes.filter((f) => !hangs(f)), ...foes.filter(hangs)];
}

/** A kind of foe's name by its key in the pack, or null for one it lacks. */
export const foeNamed = (enemy: string): string | null => game.content.enemies[enemy as keyof typeof game.content.enemies]?.name ?? null;

/**
 * A foe of the page's fight by the one name it keeps there (DelveObs `foes`; ADDENDUM-16 item 2): as the log names it, on
 * its plate and its figure's hover. The plates named every wolf "Starving Wolf" while the log said "Starving Wolf 2".
 */
export function foeNameIn(m: Pick<Model, "obs" | "shown">, e: Pick<EnemyView, "uid" | "name">): string {
  const o = pageObs(m);
  const newest = o === null || m.obs === null || !sameFight(o.inner, m.obs.inner) ? null : m.obs;
  return [...(o?.foes ?? []), ...(newest?.foes ?? [])].find((f) => f.uid === (e.uid as unknown as number))?.name ?? e.name;
}

/** The foes the replay has brought in (none before the fight's start folds in), in the order they came. */
export function standing(m: Pick<Model, "obs" | "shown" | "view">): readonly EnemyView[] {
  const v = m.view?.inner.encounter ?? null;
  if (v === null) return [];
  return rosterOf(m).filter((e) => v.enemies.some((x) => x.uid === e.uid));
}

/** The foes that get another up again (course/foes: the Mender and the elder one). */
const MENDS: ReadonlySet<string> = new Set(["tender", "tender2"]);

type Lying = { readonly uid: number; readonly enemy: string };

/** The Mender who stands, by his state; undefined with none. */
const mender = (m: Pick<Model, "obs" | "shown" | "view">): CourseView["foes"][number] | undefined => {
  const here = new Set(standing(m).map((e) => e.uid as unknown as number));
  return courseOf(pageObs(m))?.foes.find((f) => f.ask !== undefined && MENDS.has(f.ask) && here.has(f.uid));
};

/** Whether a foe that falls now lies there for the Mender: none he got up before, and no Mender. */
const keptFor = (m: Pick<Model, "view">, by: CourseView["foes"][number] | undefined, enemy: string, uid: number): boolean =>
  by !== undefined && !MENDS.has(enemy.replace("delve_", "")) && (m.view?.falls?.[uid] ?? 0) === 0;

/**
 * The foes that lie fallen for a Mender to get up, each with its kind (2026-12-22): those the page has lying, and those
 * the Work being replayed has felled for the first time. One he has got up again stands and is none of them.
 */
export function lying(m: Pick<Model, "obs" | "shown" | "view">): readonly Lying[] {
  const o = pageObs(m), by = mender(m);
  if (o === null || by === undefined) return [];
  const here = new Set(standing(m).map((e) => e.uid as unknown as number)), falls = m.view?.falls ?? {};
  const felled = (encounterOf(o.inner)?.enemies ?? []).filter((e) => falls[e.uid as unknown as number] === 1 && !MENDS.has(e.enemy.replace("delve_", ""))).map((e) => e.uid as unknown as number);
  return [...new Set([...(by.lying ?? []), ...felled])].filter((uid) => !here.has(uid)).flatMap((uid) => (o.foes ?? []).filter((f) => f.uid === uid).map(({ enemy }) => ({ uid, enemy })));
}

/**
 * The foes a page lays out, from the front back, any that hang over the course last (`lineFirst`): the page's own, each that came in during the step in the place the fight
 * gives it once it is in and last until then, and one that lies fallen in the place it had: before the first that came
 * in after it. Regression (2026-12-22, seen in the Horn-blower's film): the King's Miner he calls stood behind him while
 * the Work played, though he stands in front and takes her blows, and the two changed places at each press of Work.
 */
function placedFoes(m: Pick<Model, "obs" | "shown" | "view">): readonly Lying[] {
  const line: Lying[] = rosterOf(m).map((e) => ({ uid: e.uid as unknown as number, enemy: e.enemy }));
  const held = new Set((encounterOf(pageObs(m)?.inner ?? null)?.enemies ?? []).map((e) => e.uid as unknown as number));
  // Those the page holds that stand, in the line as the replay has it now: a Stone sent round the ring goes as it is struck.
  const now = (m.view?.inner.encounter?.enemies ?? []).map((e) => e.uid as unknown as number).filter((uid) => held.has(uid));
  const of = new Map(line.map((e) => [e.uid, e]));
  line.flatMap((e, i) => (now.includes(e.uid) ? [i] : [])).forEach((at, k) => void (line[at] = of.get(now[k]!)!));
  const order = (encounterOf(m.obs?.inner ?? null)?.enemies ?? []).map((e) => e.uid as unknown as number);
  for (const f of line.filter((e) => !held.has(e.uid) && m.view?.inner.encounter?.enemies.some((x) => (x.uid as unknown as number) === e.uid) === true)) {
    const behind = new Set(order.slice(order.indexOf(f.uid) + 1));
    line.splice(line.indexOf(f), 1);
    const at = line.findIndex((e) => behind.has(e.uid));
    line.splice(at === -1 ? line.length : at, 0, f);
  }
  for (const f of lying(m)) {
    if (line.some((e) => e.uid === f.uid)) continue;
    const at = line.findIndex((e) => e.uid > f.uid);
    line.splice(at === -1 ? line.length : at, 0, f);
  }
  return lineFirst(m, line);
}

/** A figure waiting past the light: a foe of a wave the fight's tell says comes in, or an arrival the noise has told. */
export type Waiting = {
  readonly id: FigureId;
  readonly enemy: string;
  readonly name: string;
  /**
   * The health it comes in with. A wave's foe had none here until 2026-12-22, and a player who had not seen the bare sign
   * over it met a second wave with "nothing had said the fight has one".
   */
  readonly hp: number;
  readonly rise: number;
  /** The turns until one the noise woke comes in; 0 for a wave's. */
  readonly turns: number;
  /** A wave the fight's tell says comes in at this turn's end; a wave that comes in once the room is cleared; one the noise woke before. */
  readonly from: "wave" | "cleared" | "noise";
  /** A wave that waits for the cleared room, but not for good: the turns until it is here in any case (2026-12-22). */
  readonly within?: number;
  /**
   * The one more foe a fight brings in on Hard (content/second.ts): the turn on the sign over him, and the move he opens with.
   * As asked, 2026-12-23: "his head and name with "turn 2" on the room's edge ... the hover says what he is, his health and
   * his first move. No sentence more."
   */
  readonly second?: { readonly turn: number; readonly opens: string | null };
  /** The room it waited in: with the act's boss, whom it steps in front of, or this one (noise/waits.ts). Null: it did not. */
  readonly waited: WaitRoom | null;
  /** The boss it waits with, and the health of his at which it steps in front of him, should that come first (2026-12-23). */
  readonly low?: { readonly foe: number; readonly hp: number };
  /** She has thrown him a bone (2026-12-24): what he hits the front foe for in her place, once he is in behind the others. */
  readonly bone?: number;
};

/** A foe of a wave still to come and when it comes; `on`: the turn of one more that only Hard has here (content/second.ts), null for a fight's own. */
export type Coming = { readonly enemy: string; readonly name: string; readonly when: "wave" | "cleared"; readonly on: number | null };

/**
 * The foes of the waves still to come that a page can name, and when they come: those the fight's tell says come in at this
 * turn's end, and those that come in once the room is cleared (core `IfClearedView`: rule 180, the first wave still to
 * come). A wave with no turn of its own waits for a cleared room, and no tell ever names it (T7 r5 fixer, 2026-12-09,
 * looker-rules 3, looker-first-timer F2: Salt-Eels' third eel walked in when the last eel fell, and nothing had shown it).
 * The two are one wave wherever the told one is the next in order. The one more foe Hard brings is told while the room's
 * own second wave still waits, and then both are named: a row that clears the room now meets that wave first. One more who
 * comes on a later turn than the next is named from the first turn too, by that turn (2026-12-23), and by nothing else.
 */
export function wavesComing(o: Observation, enc: EncounterView): readonly Coming[] {
  const tell = enc.scene.tell?.arrivals ?? [];
  const joins = (enc.mech?.[COURSE] as CourseView | undefined)?.joins ?? [], next = enc.turn + 1;
  const more = joins.some((j) => j.turn === next), later = joins.filter((j) => j.turn > next);
  // Where the next to come is one who joins, his turn says it.
  const c = enc.ifCleared, clear = c !== null && (c.then === "next" || c.then === "again") && (joins.length === 0 ? tell.length === 0 : joins[0]!.afterOwn && (more || tell.length === 0)) ? c.comes : [];
  const each = (as: typeof tell, when: Coming["when"], on: Coming["on"]): Coming[] => as.flatMap((a) => Array.from({ length: a.count }, () => ({ enemy: a.enemy, name: a.name, when, on })));
  return [...each(tell, "wave", more ? next : null), ...later.map(({ enemy, name, turn }): Coming => ({ enemy, name, when: "wave", on: turn })), ...each(clear, "cleared", null)];
}

/** The health a kind of foe comes in with at the run's difficulty, as the engine deals it (core `enemyMaxHp`). */
export function dealtHealth(o: Observation, enemy: string): number {
  const g = playedGame(o);
  return enemyMaxHp(g, { difficulty: o.run.difficulty } as RunState, g.content.enemies[enemy as keyof typeof g.content.enemies]!);
}

/** A foe of a wave waiting past the light, by its place among the wave's foes (from 0). */
export const waveFigure = (k: number): FigureId => `wave${k}`;

/**
 * The stage's line as one said at one place in the run (core `StageView.line`): the act, the day, the fight and its
 * words, or null where the stage holds none. The slice keeps the one the player has acted past (`Local.linePassed`).
 */
export function lineKeyOf(o: Pick<DelveObs, "inner">): string | null {
  const e = o.inner.screen;
  const line = e.view === "encounter" ? e.stage.line : null;
  return e.view !== "encounter" || line === null ? null : `${o.inner.run.act}:${o.inner.run.day}:${e.case.id}:${line.says}`;
}

/** A foe that comes in during the Work as laid (`Outcome.came`). */
export type Came = Outcome["came"][number];

/**
 * Whom the noise woke: they come up out of the hollow past the course, and never from the edge, where another of their kind may wait.
 * Regression (a reader, 2026-12-28): a wolf the noise woke took the outline of the wolf at the edge for his own, so he ran in from
 * there, the edge stood empty, and nobody could tell which of the two had come.
 */
const outOfTheHollow = (n: NoiseView | null): ReadonlySet<number> => new Set([...(n?.woken ?? []), ...(n?.bone?.foes ?? [])]);

/**
 * Each figure of a wave waiting for the cleared room that the Work as laid brings in, with the foe it comes in as: the
 * k-th of its kind to come for the k-th of its kind waiting, as the replay hands each foe it brings in to the first
 * waiting figure of its kind (`waitingOf`). A4 carry (2026-12-19; ADDENDUM 10 item 4): the fires after the felling blow
 * strike it, and the page showed nothing of it. Empty where the Work brings none in. So too for him who waits with the boss,
 * where the Work brings the boss down to his notch (2026-12-23).
 */
export function wavesCameIn(o: Observation, enc: EncounterView, after: Pick<Outcome, "came" | "noise"> | null): ReadonlyMap<FigureId, Came> {
  const out = new Map<FigureId, Came>();
  if (after === null || after.came.length === 0) return out;
  const forward = after.came.find((c) => c.uid === after.noise?.forward);
  const waits = ((enc.mech?.[NOISE] as NoiseView | undefined)?.told ?? []).findIndex((t) => t.waited === "boss");
  if (forward !== undefined && waits >= 0) out.set(toldFigure(waits), forward);
  const seen = new Map<string, number>(), up = outOfTheHollow(after.noise);
  wavesComing(o, enc).forEach(({ enemy, when }, k) => {
    if (when !== "cleared") return;
    const n = seen.get(enemy) ?? 0;
    seen.set(enemy, n + 1);
    const came = after.came.filter((c) => c.enemy === enemy && !up.has(c.uid))[n];
    if (came !== undefined) out.set(waveFigure(k), came);
  });
  return out;
}

/**
 * What waits past the light on a page: each foe of the wave the fight's tell says comes in at the end of this turn
 * (T7 r3 fixer, 2026-12-09, looker-first-timer F6: Wolves at the Fold's third wolf came in at the first Work's end
 * with nothing on screen to say so, beside a wolf the dig had told, so the dig looked to have called both), then each
 * arrival the noise has told. While a step plays, each that the replay has brought in is gone from it.
 */
export function waitingOf(m: Pick<Model, "obs" | "shown" | "view">): readonly Waiting[] {
  const o = pageObs(m);
  const enc = encounterOf(o?.inner ?? null);
  if (o === null || enc === null) return [];
  const kase = playedGame(o.inner).content.cases[enc.case.id];
  /** The move the one more on Hard makes first: the fight's own word for him, or his kind's. */
  const joinerOpens = (enemy: string): string | null => {
    const id = kase?.hardWaves?.flatMap((w) => w.enemies).find((e) => e.enemy === enemy)?.opensWith?.[0], moves = movesOfKind(o.inner, enemy);
    return id === undefined || moves === undefined ? opensWith(moves) : (playedGame(o.inner).content.enemies[enemy as EnemyId]?.pattern.actions.find((a) => a.id === id)?.name ?? null);
  };
  const waves: Waiting[] = wavesComing(o.inner, enc).map((a, k) => {
    const by = a.when === "cleared" && enc.ifCleared?.then === "next" ? kase?.waves.find((w) => typeof w.turn === "number" && w.turn > enc.turn)?.turn : undefined;
    return {
      id: waveFigure(k), enemy: a.enemy, name: a.name, hp: dealtHealth(o.inner, a.enemy), rise: 0, turns: 0, from: a.when, waited: null,
      ...(typeof by === "number" ? { within: by - enc.turn } : {}),
      ...(a.on === null ? {} : { second: { turn: a.on, opens: joinerOpens(a.enemy) } }),
    };
  });
  const bone = (o.turn?.after.noise ?? noiseOf(o))?.bone;
  const told: Waiting[] = (noiseOf(o)?.told ?? []).map((t, k) => ({ id: toldFigure(k), enemy: t.kind, name: t.name, hp: t.hp, rise: t.rise, turns: t.turns, from: "noise", waited: t.waited ?? null, ...(t.low === undefined ? {} : { low: t.low }), ...(bone === undefined ? {} : { bone: t.hit * bone.times }) }));
  const all = [...waves, ...told];
  // Each foe the replay brought in that the page did not hold takes the first waiting figure of its kind with it.
  const v = m.view?.inner.encounter ?? null;
  const came = v === null ? [] : rosterOf(m).filter((e) => !enc.enemies.some((x) => x.uid === e.uid) && v.enemies.some((x) => x.uid === e.uid));
  const gone = new Set<FigureId>(), up = outOfTheHollow(noiseOf(m.obs));
  for (const e of came) {
    const w = all.find((x) => !gone.has(x.id) && x.enemy === e.enemy && (x.from === "noise" || !up.has(e.uid as unknown as number)));
    if (w !== undefined) gone.add(w.id);
  }
  return all.filter((x) => !gone.has(x.id));
}

/**
 * The fight's layout for a model: every foe of the page's fight (`rosterOf`), what waits past the light, and the
 * course's length. Each foe's place is kept for it from the page's first frame, standing or still to come, so a foe that
 * walks in never moves one already standing (T7 integrator, 2026-12-09: laid out by the foes standing, the first wolf
 * stood alone at the middle, then slid aside when the second came, while its plate already stood at its last place:
 * gfx:input's start spec). The places are counted for every foe the fight will stand at once as far as the page knows:
 * the written foes and waves, and each foe standing or waiting past the light, so an arrival takes a place kept for it;
 * but one that comes in front moves the others back as he does (`comesInFront`).
 */
export function layoutOfModel(m: Pick<Model, "obs" | "shown" | "view"> & { readonly shell?: Model["shell"] }, box: Pick<DesignBox, "size" | "form">): FightLayout {
  const o = pageObs(m);
  const enc = encounterOf(o?.inner ?? null);
  const late = comesInFront(m);
  const foes = placedFoes(m).filter((e) => !late.has(e.uid));
  const waiting = waitingOf(m);
  // What waits on the page presented, less each foe the replay brings in from it: so while a Work plays, every foe keeps
  // the place it stood in at rest. Regression (G2 r2, looker-screen 2): read off the newest page, which during a replay is
  // the Work's end, an arrival the Work's own noise told made the foes jump to a smaller line-up at the press of Work,
  // their plates, statuses and intents blinking out, before the replay came to the tell.
  const told = (noiseOf(o)?.told.length ?? 0) + (o === null || enc === null ? 0 : wavesComing(o.inner, enc).length);
  const ahead = Math.max(0, told - (rosterOf(m).length - (enc?.enemies.length ?? 0) - late.size));
  const shapes: FigureShapes = { foes: foes.map((e) => figureAspect(look.figureArt(e.enemy))), told: waiting.map((t) => figureAspect(look.figureArt(t.enemy))), heavy: foes.map((e) => weightOf(e.enemy) !== "medium"), tall: foes.map((e) => tallOf(e.enemy)), lined: waiting.map((t) => t.from !== "cleared"), soon: waiting.map((t) => (t.second !== undefined ? t.second.turn - (enc?.turn ?? 0) : t.from === "cleared" ? (t.within ?? Infinity) : t.turns)), lies: courseOf(o)?.foes.some((f) => f.pieces !== undefined) === true };
  const group = foes.length + ahead;
  const pack = o === null || enc === null ? 0 : Math.max(packOf(o, enc), group);
  const l = fightLayout(box, foes.map((e) => e.uid), waiting.length, courseOf(o)?.len ?? 4, courseCap(o), shapes, pack, group, m.shell?.settings?.labels === true);
  const riders = ridersOn(m, l, box.form);
  if (riders.size > 0) return { ...l, figures: l.figures.map((f) => ({ ...f, ...riders.get(f.id) })) };
  // The King's marks stand over his head, which goes up with what he stands on.
  const boss = bossSeen(m, box.form);
  if (boss?.is !== "stowe") return l;
  const down = belowOn(m);
  return { ...l, figures: l.figures.map((f) => {
    if (f.id === boss.who) return { ...f, intent: { ...f.intent, y: f.intent.y - Math.round(kingOver(boss.body, slabsUnder(boss.rise)) * f.height) } };
    const drop = down.has(f.id) ? Math.round(BELOW * f.height) : 0;
    return drop === 0 ? f : { ...f, feet: { ...f.feet, y: f.feet.y + drop }, intent: { ...f.intent, y: f.intent.y + drop } };
  }) };
}

/** Who has climbed down onto the course as the page has it now: a Hall Miner on a block (2026-12-23, as asked: "he no longer stands in front: say which it is on his figure"). */
const belowOn = (m: Pick<Model, "obs" | "shown" | "view">): ReadonlySet<FigureId> => new Set([...menOn(courseOf(pageObs(m)) ?? { foes: [] }, stillDone(m))].map(([uid]) => foeFigure(uid)));

/** Where a figure stands, or what is said over it, when it is not its own place. */
type Moved = Pick<Placed, "intent" | "lies"> & Partial<Pick<Placed, "feet">>;
/**
 * Who sits on another's back as the page has it now, with his feet there, and that one, each with where what is said over
 * it stands meanwhile: the Climber on the Shell-Beast, until that has fallen (2026-12-24, course/foes/rider.ts). What
 * strikes him strikes him there, and he is pointed at there; the plates keep their places in the row.
 */
function ridersOn(m: Pick<Model, "obs" | "shown" | "view">, l: Pick<FightLayout, "figures">, form: DesignBox["form"]): ReadonlyMap<FigureId, Moved> {
  const on = standing(m), riders = (courseOf(pageObs(m))?.foes ?? []).filter((f) => f.as === "rider" && on.some((e) => (e.uid as unknown as number) === f.uid));
  const mount = riders.length === 0 ? undefined : on.find((e) => e.enemy === "delve_shell");
  const under = mount === undefined ? undefined : l.figures.find((f) => f.id === foeFigure(mount.uid as unknown as number));
  if (mount === undefined || under === undefined) return new Map();
  const { up, back, says, his, lies } = RIDES, feet = { x: under.feet.x + Math.round(back * under.height * figureAspect(look.figureArt(mount.enemy))), y: under.feet.y - Math.round(up * under.height) };
  return new Map<FigureId, Moved>([
    [under.id, { intent: { x: under.feet.x - Math.round(says.before * under.height), y: under.feet.y - Math.round(says.up * under.height), ends: true } }],
    // Over his own back; on a phone there is no room up there for both rows, and it is beside him, over his plate.
    ...riders.flatMap((r) => l.figures.filter((f) => f.id === foeFigure(r.uid)).map((f): [FigureId, Moved] =>
      [f.id, { feet, lies, intent: form === "desk" ? { x: feet.x, y: Math.max(HEAD_ROOM, feet.y - Math.round(his * f.height)) } : { x: f.plate.x + f.plate.w / 2, y: HEAD_ROOM } }])),
  ]);
}

/** The bosses who have a stage of their own (skin/boss.ts), by their content ids. */
export const BOSSES: Readonly<Record<string, BossKey>> = { delve_tor: "tor", delve_adder: "adder", delve_badger: "badger", delve_maren: "maren", delve_toad: "toad", delve_geode: "geode", delve_stowe: "stowe", delve_kinghouse: "kinghouse", delve_kinggold: "kinggold" };
/** The boss as the page has him now; null where none stands. */
export function bossSeen(m: Pick<Model, "obs" | "shown" | "view">, form: DesignBox["form"]): BossSeen | null {
  const he = standing(m).find((e) => BOSSES[e.enemy] !== undefined);
  const now = m.view?.inner.encounter?.enemies.find((e) => e.uid === he?.uid);
  if (he === undefined || now === undefined) return null;
  const is = BOSSES[he.enemy]!;
  return { who: foeFigure(he.uid as unknown as number), is, body: is === "stowe" ? KING_STANDS.body[form ?? "desk"] : 1, rise: now.statuses[RISE] ?? 0, guard: now.block, share: Math.max(0, now.hp)/Math.max(1, he.maxHp), felled: now.hp <= 0, ...(is === "kinghouse" ? { house: houseSeen(m, he) } : is === "kinggold" ? { gold: goldSeen(m, he) } : {}) };
}
/** A boss as the course has him on the page. */
const seenIn = (m: Pick<Model, "obs" | "shown">, he: EnemyView) => courseOf(pageObs(m))?.foes.find((x) => x.uid === (he.uid as unknown as number));
/** His gold as the page has it. */
function goldSeen(m: Pick<Model, "obs" | "shown">, he: EnemyView): GoldSeen {
  const f = seenIn(m, he);
  return { on: giltAt(f?.n ?? 0, f?.whole ?? 0) };
}
/** His house as the page has it: what falls off it as a replay runs is the stage's own to tell (house-moves.ts). */
function houseSeen(m: Pick<Model, "obs" | "shown">, he: EnemyView): HouseSeen {
  const f = seenIn(m, he), notches = Array.from({ length: HOUSE.parts - 1 }, (_, i) => i + 1);
  const lies = f?.down === true, foot = f?.at !== undefined ? "left" : f?.next !== undefined ? "right" : null;
  return { lost: notches.filter((i) => he.hp * HOUSE.parts <= he.maxHp * i).length, lies, up: !lies && f?.at !== undefined, ...(lies && foot !== null ? { kicks: foot } : {}) };
}

/**
 * Who the newest page has in front of a foe of the page's, and the replay has not brought in yet: who the noise woke, who
 * waited with the boss, one a foe calls. The others make room for him as he comes in, and not at the press of Work.
 */
function comesInFront(m: Pick<Model, "obs" | "shown" | "view">): ReadonlySet<number> {
  const uids = (e: EncounterView | null): readonly number[] => (e?.enemies ?? []).map((x) => x.uid as unknown as number);
  const held = new Set(uids(encounterOf(pageObs(m)?.inner ?? null)));
  const inView = new Set((m.view?.inner.encounter?.enemies ?? []).map((x) => x.uid as unknown as number));
  const line = rosterOf(m).length === held.size ? [] : lineFirst(m, encounterOf(m.obs?.inner ?? null)?.enemies ?? []).map((x) => x.uid as unknown as number);
  return new Set(line.filter((uid, i) => !held.has(uid) && !inView.has(uid) && line.slice(i + 1).some((x) => held.has(x))));
}

/**
 * The most foes a fight stands at once as written: the room's foes and every wave it brings in; and in a fight of one or
 * two, who sleeps by the seam, so that none shrinks as he comes up. A larger fight keeps its foes as large as they stand
 * until then (the King's line needs the room his rank leaves it).
 */
export function packOf(o: DelveObs, enc: EncounterView): number {
  const def = playedGame(o.inner).content.cases[enc.case.id];
  if (def === undefined) return 0;
  const c = onDifficulty(def, o.inner.run.difficulty);
  const written = c.enemies.length + c.waves.reduce((n, w) => n + w.enemies.length, 0);
  return Math.max(written, Math.min(COMMON_PACK, written + 1));
}

/** The most blocks a course holds, as the run's tuning says (8.1); 0 for no top (A3 r1 cap 1). */
function courseCap(o: DelveObs | null): number {
  return o === null ? 8 : courseTuning(playedGame(o.inner)).cap;
}

/**
 * Whether the Work being replayed has fired a light laid in its row, read against the step's first page's forecast: from
 * that fire on, the foes stand in its light (T7 r6 fixer, 2026-12-09, looker-first-timer F8: a Lampstone fired on block
 * 2, and Noonman 2 stayed a dark silhouette with "?" as it walked in and struck, lit only when the next turn began).
 */
export function lightFired(m: Pick<Model, "obs" | "shown" | "view">): boolean {
  // A4 r3 fixer (2026-12-19; LN444, LN468): a light is what the one count counts, read off the preview after each fire
  // (CourseTurn.lit). This asked whether a card with the op `light` had fired, and a Lamp Niche's walls are lights too.
  const o = pageObs(m);
  const fired = m.view?.fired ?? 0;
  if (o === null || o.turn === null || fired === 0) return false;
  return o.turn.lit.slice(0, fired).some((n) => n > 0);
}

/** Whether the Work being replayed has fired a card with the op `op` yet, read against the step's first page's forecast. */
function opFired(m: Pick<Model, "obs" | "shown" | "view">, op: CourseOp["op"]): boolean {
  const o = pageObs(m);
  const fired = m.view?.fired ?? 0;
  if (o === null || o.turn === null || fired === 0) return false;
  const played = playedGame(o.inner);
  return o.turn.fires.slice(0, fired).some((f) => {
    const card = o.inner.run.deck.find((c) => (c.uid as unknown as number) === f.uid)?.card;
    return card !== undefined && cardData(played, card)?.ops.some((x) => x.op === op) === true;
  });
}

/**
 * The foes a card that turns to stone has robbed of their move in the Work being replayed, once it has fired: from then
 * on each wears the lost move's chip, as the tag before Work said (T7 r7 fixer, 2026-12-10, looker-first-timer F2: the
 * Pail fired, and the Thaw kept its "Shards 3×8" for the rest of the Work).
 */
export function stonedNow(m: Pick<Model, "obs" | "shown" | "view">): ReadonlySet<number> {
  const o = pageObs(m);
  if (o === null || o.turn === null || !opFired(m, "stone")) return new Set();
  return new Set(o.turn.after.foes.filter((f) => f.lost && !f.down).map((f) => f.uid));
}

/** What is said over a foe, or over one on his way, is at least so wide, and stands so high over his head's place. */
const OVER = { w: 110, h: 64 } as const;

/** How far the night has gone at the stop of Act 1's map she fights at, and what is round her there: the Thaw's ice, the Tor's red sky, and a cave at every stop under the first. In the other acts, the fight whose place it is. */
export function hourAt(place: Place, map: MapView | undefined, fight: CaseId): Hour {
  if (place !== "fell") return { gone: 0, round: "place", fight };
  const row = map?.stops.find((s) => s.id === map.at)?.row ?? 0;
  const gone = game.content.cases[fight]?.tier === "boss" ? 1 : row / (map?.rows ?? 1);
  const own = ({ [ACT_ONE.tor]: "tor", [ACT_ONE.ice]: "ice", [ACT_ONE.tunnel]: "tunnel", [ACT_ONE.ring]: "ring" } as const)[fight];
  return own === undefined && row > 0 ? { gone, round: "cave", deep: row, fight } : { gone, round: own ?? "meadow" };
}

/** Whether a foe is drawn dark: it stands unlit on the Fell, or stands in Wren's lamplight now and won't, with who this Work wakes in front of it (`dims`). */
export function standsDark(m: Pick<Model, "obs" | "shown" | "view">, uid: number): boolean {
  const o = pageObs(m), course = courseOf(o);
  return (course?.place ?? "fell") === "fell" && !lightFired(m) && (course?.foes.find((f) => f.uid === uid)?.lit === false || o?.turn?.after.foes.find((f) => f.uid === uid)?.dims === true);
}

/**
 * What the stage stands now (Views.stage): Wren, each foe the replay has brought in (dark while it stands unlit on the
 * Fell, until a light the Work fires reaches it, or while the Work as laid would leave it in the dark), and each arrival the noise has told, waiting dark past the light. Null
 * off a fight.
 */
export function sceneOf(m: Model, box: DesignBox): StageScene | null {
  const o = pageObs(m);
  const enc = encounterOf(o?.inner ?? null);
  const course = courseOf(o);
  if (o === null || enc === null) return null;
  const place: Place = course?.place ?? "fell";
  const l = layoutOfModel(m, box);
  const local = (p: { readonly x: number; readonly y: number }) => ({ x: p.x - l.stage.x, y: p.y - l.stage.y });
  const foes = standing(m);
  const told = { will: o.turn?.after.signs ?? [], done: stillDone(m), carries: m.view?.carries, fist: course?.foes.find((f) => f.ask === "stowe"), ore: oreTold(m, o), stones: course?.blocks.filter((b) => b.stone === true).length ?? 0 };
  const by = mender(m), fallen = lying(m), riders = ridersOn(m, l, box.form);
  // What each foe holds or does by its own rule (foe-looks.ts), on its figure.
  const artOf = (e: (typeof foes)[number]): string => {
    const uid = e.uid as unknown as number;
    const move = o.turn?.after.foes.find((x) => x.uid === uid)?.counted ?? e.intent;
    const hits = (move?.parts ?? []).flatMap((x) => (x.part === "hit" ? [x] : []));
    const doing = doingOf(course?.foes.find((x) => x.uid === uid), { ...told, rides: riders.get(foeFigure(uid))?.feet !== undefined, reaches: hits.some((x) => x.flags?.includes("reach")), blows: hits.reduce((n, x) => n + x.hits, 0) });
    return doingArt(look.figureArt(e.enemy), doing ?? (keptFor(m, by, e.enemy, uid) ? LIES : null));
  };
  const figures: StageFigure[] = l.figures.flatMap((f): StageFigure[] => {
    if (f.id === HERO) return [{ id: f.id, art: "hero", faces: "right", feet: local(f.feet), height: f.height, weight: "medium", kind: "fighter", dark: false }];
    // A foe the replay has not brought in yet keeps its place and is not drawn.
    const e = foes.find((x) => foeFigure(x.uid as unknown as number) === f.id);
    const low = fallen.find((x) => foeFigure(x.uid) === f.id);
    if (low !== undefined) return [{ id: f.id, art: doingArt(look.figureArt(low.enemy), LIES), faces: "left", feet: local(f.feet), height: f.height, weight: weightOf(low.enemy), kind: "down", dark: false }];
    return e === undefined ? [] : [{ id: f.id, art: artOf(e), faces: "left", feet: local(f.feet), height: f.height, weight: weightOf(e.enemy), kind: "fighter", dark: standsDark(m, e.uid as unknown as number) }];
  });
  const coming = waitingOf(m);
  const waiting: StageFigure[] = l.told.flatMap((f, i) => {
    const t = coming[i];
    return t === undefined ? [] : [{ id: t.id, art: look.figureArt(t.enemy), faces: "left", feet: local(f.feet), height: f.height, weight: weightOf(t.enemy), kind: "waiting", dark: true }];
  });
  // Where each block of the course is, across the stage: Wren goes to the block her card lies on (plan.ts).
  const spots = Array.from({ length: course?.len ?? 0 }, (_, i) => cellAt(l.course, i)).map((r) => r.x + r.w / 2 - l.stage.x);
  const shown = new Map<Placed, StageFigure | undefined>([...l.figures.map((f) => [f, figures.find((x) => x.id === f.id && f.id !== HERO)] as const), ...l.told.map((f, i) => [f, waiting[i]] as const)]);
  const tells = [...shown].flatMap(([f, drawn]) => {
    if (drawn === undefined) return [];
    const w = Math.max(OVER.w, f.height * figureAspect(drawn.art)), y = f.intent.y - OVER.h;
    return [{ x: f.feet.x - w / 2, y, w, h: f.feet.y - y }, f.plate].map((r) => ({ ...r, x: r.x - l.stage.x, y: r.y - l.stage.y }));
  });
  const scene: CourseScene = { rect: l.stage, told: tells, backdrop: look.backdrop(place), figures: [...figures, ...waiting], acting: null, bandTop: l.bandTop, spots, row: cellAt(l.course, 0).y - l.stage.y, tread: { y: blockAt(l.course, 0).y - l.stage.y, w: l.course.block }, hollow: { x: l.den.x + l.den.w * 0.65 - l.stage.x, y: l.den.y + l.den.h * 0.15 - l.stage.y }, yard: course?.foes.some((f) => f.ask === "maren") === true, low: isLow(m.view?.inner.hp ?? o.inner.run.hp, o.inner.run.maxHp), boss: bossSeen(m, box.form), over: m.obs?.inner.screen.view !== "encounter", hole: course?.behind === undefined ? null : { boards: course.behind.boards }, climbedDown: [...belowOn(m)], rides: [...riders].flatMap(([who, { feet }]) => (feet === undefined ? [] : [who])), hour: hourAt(place, o.inner.run.map, enc.case.id) };
  return scene;
}

// ---- plates, intents, statuses and a foe's marks ------------------------------------------------------------------

/**
 * A status's words: the game's own note on it (statuses.ts), as one sentence, under the title that already names it. The
 * note opens with the status's name, for the chassis's text game; under its title that read "RISE / Rise: each point
 * adds..." with no stop (T7 r2 fixer, 2026-12-09, looker-rules 7).
 */
function statusWords(id: string): string {
  const def = (game.statuses ?? []).find((d) => d.id === id);
  const note = def?.note ?? def?.name ?? id;
  const bare = def !== undefined && note.toLowerCase().startsWith(`${def.name.toLowerCase()}: `) ? note.slice(def.name.length + 2) : note;
  const line = bare.charAt(0).toUpperCase() + bare.slice(1);
  return /[.!?]$/.test(line) ? line : `${line}.`;
}

const lowerFirst = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);

/** A status's chip, its words the game's own note on it (statusWords), never its id. */
function statusChips(s: Statuses): StatusChip[] {
  const stacks = s as unknown as Readonly<Record<string, number>>;
  return Object.keys(stacks).flatMap((k) => {
    const n = stacks[k] ?? 0;
    if (n <= 0) return [];
    return [{ glyph: k, n, tip: statusWords(k) }];
  });
}

const statusName = (id: string): string => (game.statuses ?? []).find((d) => d.id === id)?.name ?? id;

/** A status's note, said of the status by name: "Each point of Rise adds 1 to every hit this foe makes". */
function statusNote(id: string): string {
  const note = statusWords(id);
  return note.startsWith("Each point ") ? `Each point of ${statusName(id)} ${note.slice("Each point ".length)}` : note;
}

/** The mark of what a foe's own rule does in its move's place (2026-12-22, course/index.ts `ASIDE_TEXT`), as its sign has it (signs.tsx). */
const OWN_MARK: Readonly<Record<string, GlyphName>> = { eats: "eats-light", fells: "thrown" };

/**
 * A blow by its one sign, its number beside it: past her walls, or battering them, or a plain hit. A blow that batters wears
 * that in the pick's place (2026-12-24, agreed for the one sign of a foe's rule: under his feet it was a second sign, of his blow).
 */
function blowSign(p: { readonly hits: number; readonly perHit: number; readonly flags?: readonly string[] }, w: Called): { readonly glyph: GlyphName; readonly n: number; readonly times: number; readonly line: string } {
  const at = { n: p.perHit, times: p.hits }, many = p.hits > 1;
  if (p.flags?.includes("reach") === true) return { ...at, glyph: "reach", line: `${hitLine(p, w)} ${many ? "These hits pass" : "The hit passes"} your walls.` };
  if (p.flags?.includes("batter") === true) return { ...at, glyph: "batter", line: `${hitLine(p, w)} ${many ? "These hits strike" : "The hit strikes"} walls twice as hard.` };
  return { ...at, glyph: "hit", line: hitLine(p, w) };
}

/** Whom a hit comes to, as a verb's object. */
const struckBy = (p: { readonly flags?: readonly string[] }): string => (p.flags?.includes(TURNED) === true ? "the front foe" : "you");
const hitLine = (p: { readonly hits: number; readonly perHit: number; readonly flags?: readonly string[] }, w: Called): string => `${w.He} hits ${struckBy(p)} ${p.hits > 1 ? `${p.hits} times ` : ""}for ${p.perHit}.`;

/**
 * One part of an intent as glyphs, each with what it does as a whole sentence whose subject is the foe ("It hits you for
 * 14."), without the move's name; null for a part with no words of its own (T7 r7 fixer, 2026-12-10, looker-rules 1:
 * "Howl: 2 Rise on itself." had no verb). `w`: the foe's own words, a he, a she or an it (foes/called.ts).
 */
export function partsOf(p: PartView, w: Called): { readonly glyph: string; readonly n: number | null; readonly times: number; readonly line: string }[] | null {
  switch (p.part) {
    case "hit":
      if (!isBlow(p)) return [];
      if (p.flags?.includes(BEHIND) === true) return [{ glyph: "behind", n: p.perHit, times: p.hits, line: `${p.hits > 1 ? `Each time ${w.he} hits you for ${p.perHit} more` : `${w.He} hits you for ${p.perHit} more`} from behind. Your walls do not stop that, your Guard does.` }];
      return [blowSign(p, w), ...(p.flags?.includes("stretch") === true ? [{ glyph: "stretch", n: null, times: 1, line: `${w.He} runs the longest unbroken stretch of your row.` }] : [])];
    case "block":
      // To foes of one kind by name: to each of them, and to nobody while none is here (`nothingIn`).
      if (p.to === "named") return p.amount <= 0 ? [] : [{ glyph: "guard", n: p.amount, times: 1, line: `${w.He} gives ${p.amount} Guard to ${/^The /.test(p.name) ? lowerFirst(p.name) : `each ${p.name}`}.` }];
      return [{ glyph: "guard", n: p.amount, times: 1, line: p.to === "self" ? `${w.He} gains ${p.amount} Guard.` : `${w.He} gives ${p.amount} Guard to the foe beside ${w.him}.` }];
    case "status": {
      // A status the foe puts on itself or on you says what it does where it is first met, its intent (T7 r2 fixer,
      // 2026-12-09, looker-first-timer F7: the run's first intent left Rise unexplained).
      const who = p.on === "you" ? "you" : p.on === "self" ? w.himself : "every foe";
      return [{ glyph: p.status, n: p.stacks, times: 1, line: `${w.He} gives ${who} ${p.stacks} ${statusName(p.status)}. ${statusNote(p.status)}` }];
    }
    case "arrives":
    case "call":
      return [{ glyph: "arrive", n: p.arrivals.length, times: 1, line: p.arrivals.length === 1 ? `${w.He} calls one more in.` : `${w.He} calls ${p.arrivals.length} more in.` }];
    case "flees":
      return [{ glyph: "flee", n: null, times: 1, line: `${w.He} walks out.` }];
    // What it gets back of the health it has lost by then: none, and no mark, while it is whole. Regression (2026-12-22):
    // with no words of its own, the King's mend at each of his moves drew the "Acts" spark, whose words were the whole
    // move again: "mends 0, unless you have the bucket the King's menders patch him with."
    case "mend":
      return p.amount <= 0 ? [] : [{ glyph: "health", n: p.amount, times: 1, line: p.who === "self" ? `${w.He} heals ${p.amount}.` : `${w.He} heals ${p.name} for ${p.amount}.` }];
    case "heal":
      return [{ glyph: "health", n: p.amount, times: 1, line: `${w.He} heals ${p.amount}.` }];
    case "mech":
      if (p.ev === "mends") return p.n <= 0 ? [] : [{ glyph: "health", n: p.n, times: 1, line: `${w.He} heals ${p.n}.` }];
      return OWN_MARK[p.ev] === undefined ? null : [{ glyph: OWN_MARK[p.ev]!, n: null, times: 1, line: `${w.He} ${p.text}.` }];
    default:
      return null;
  }
}

/**
 * A foe's move with each hit that comes from both sides as two: what comes from the front, then what comes from behind
 * (course/behind.ts), so its plan shows two numbers whose sum is the blow.
 */
export function bothSides(i: IntentView | null, course: Pick<CourseView, "behind"> | null | undefined): IntentView | null {
  const part = course?.behind?.part;
  if (i === null || part === undefined) return i;
  return {
    ...i,
    parts: i.parts.flatMap((p) => {
      if (p.part !== "hit" || p.flags?.includes(BEHIND) !== true) return [p];
      const rear = fromBehind(p.perHit, part), front = { ...p, perHit: p.perHit - rear, flags: p.flags.filter((f) => f !== BEHIND) };
      return rear === 0 ? [front] : [front, { ...p, perHit: rear, flags: [BEHIND] }];
    }),
  };
}

/** The word on a hit that comes to the front foe in Wren's place (`turnedMove`). */
const TURNED = "turned";
/** How many times as hard a foe hits the front foe in Wren's place once the Work as laid is done (2026-12-24, Throw It a Bone); 0 for one who hits her. */
export function turnedIn(o: DelveObs | null, uid: number): number {
  const bone = (o?.turn?.after.noise ?? noiseOf(o))?.bone;
  return bone?.foes.includes(uid) === true ? bone.times : 0;
}
/** The move of a foe who hits the front foe in Wren's place, `times` as hard: her walls and her back are nothing to it. The same move where `times` is 0. */
export const turnedMove = (i: IntentView | null, times: number): IntentView | null =>
  i === null || times === 0 ? i : { ...i, parts: i.parts.map((p) => (p.part === "hit" ? { ...p, perHit: p.perHit * times, flags: [...(p.flags ?? []).filter((f) => f !== "reach" && f !== "batter" && f !== BEHIND), TURNED] } : p)) };

/** A foe's move while a card on the course as laid makes the walls meet every hit (`reachHeld`): none of its hits passes them. */
export const metByWalls = (i: IntentView | null): IntentView | null => (i === null ? null : { ...i, parts: i.parts.map((p) => (p.part === "hit" && p.flags !== undefined ? { ...p, flags: p.flags.filter((f) => f !== "reach") } : p)) });

/** A sentence as the text game's move words end it: a full stop where it has none. */
const sentence = (t: string): string => (/[.!?]$/.test(t.trim()) ? t.trim() : `${t.trim()}.`);

/** One part of an intent as chips, each with its own words: the move's name and what this part does. */
function chipsOf(p: PartView, i: IntentView, w: Called): IntentChip[] {
  const parts = partsOf(p, w);
  if (parts === null) return [{ glyph: "act", n: null, times: 1, tip: sentence(i.text) }];
  return parts.map((x) => ({ glyph: x.glyph, n: x.n, times: x.times, tip: `${i.name}: ${lowerFirst(x.line)}` }));
}

/** One part of a move as a verb and what follows it ("hits you", "2 times past your walls for 14"); null for a part with no words of its own. */
function deedOf(p: PartView, w: Called): readonly [verb: string, rest: string] | null {
  if (partsOf(p, w) === null) return null;
  switch (p.part) {
    case "hit": {
      const times = p.hits > 1 ? `${p.hits} times ` : "", has = (f: string): boolean => p.flags?.includes(f) === true;
      if (has(BEHIND)) return ["hits you", `${times}from behind for ${p.perHit} more`];
      return [`hits ${struckBy(p)}`, `${times}${has("reach") ? "past your walls " : ""}for ${p.perHit}${has("stretch") ? " along your longest unbroken stretch" : ""}${has("batter") ? ", walls twice as hard" : ""}`];
    }
    case "block":
      return p.to === "self" ? ["gains", `${p.amount} Guard`] : [`gives ${p.to !== "named" ? `the foe beside ${w.him}` : /^The /.test(p.name) ? lowerFirst(p.name) : `each ${p.name}`}`, `${p.amount} Guard`];
    case "status":
      return [p.on === "self" ? "gains" : `gives ${p.on === "you" ? "you" : "every foe"}`, `${p.stacks} ${statusName(p.status)}`];
    case "arrives":
    case "call":
      return ["calls", `${p.arrivals.length === 1 ? "one" : p.arrivals.length} more in`];
    case "flees":
      return ["walks", "out"];
    case "mend":
      return p.who === "self" ? ["heals", String(p.amount)] : [`heals ${p.name}`, `for ${p.amount}`];
    case "heal":
      return ["heals", String(p.amount)];
    case "mech":
      return p.ev === "mends" ? ["heals", String(p.n)] : [p.text, ""];
    default:
      return null;
  }
}

/**
 * What a move does, in one sentence without its subject (as asked, 2026-12-23: "one sentence for what he does next"): "hits you
 * for 8 and gains 16 Guard and 2 Rise". What a word in it does is that word's own (its term), and its chip's over the head.
 */
function moveWords(i: IntentView, w: Called): string {
  const does: (readonly [string, string[]])[] = [];
  for (const p of i.parts) {
    if (partsOf(p, w)?.length === 0) continue;
    const [verb, rest] = deedOf(p, w) ?? [lowerFirst(i.text.trim().replace(/[.!?]$/, "")), ""], last = does.at(-1);
    if (last !== undefined && last[0] === verb) last[1].push(rest);
    else does.push([verb, [rest]]);
  }
  const said = does.map(([verb, rests]) => `${verb} ${rests.join(" and ")}`.trim());
  return said.length <= 1 ? (said[0] ?? "") : `${said.slice(0, -1).join(", ")}${said.length > 2 || said[0]!.includes(",") ? "," : ""} and ${said.at(-1)}`;
}

/**
 * A foe's intent in sentences, for its figure's hover: the move's name once, then what each part does (T7 r2 fixer,
 * 2026-12-09, looker-rules 7: the Thaw's hover said "Breath of Rime" before each part).
 */
export function intentLine(i: IntentView | null, w: Called, hidden: boolean, justIn = false, next?: NextMove, lights = false): string | null {
  // What its next move does the row under these words shows (foe-moves.tsx).
  if (justIn) return hidden && lights ? `${cameIn(w).slice(0, -1)}; the light on your blocks lights ${w.him} when it activates.` : hidden || i === null ? cameIn(w) : i.hesitate || nothingIn(i, w) !== null ? justInLine(i, w, false) : `${cameIn(w).slice(0, -1)}, then uses ${i.name}.`;
  if (hidden) return next === undefined ? (lights ? unreadTill(w) : unreadLine(w)) : darkNextLine(next, w, lights);
  // A move with no effect (the Lamp-eater's Creep In) has no intent.
  if (i === null || i.hesitate) return lostLine(w);
  const none = nothingIn(i, w);
  if (none !== null) return none;
  const said = moveWords(i, w);
  return said === "" ? null : `${i.name}: ${w.he} ${said}.`;
}

/** What a lost move's chip says. */
export const lostLine = (w: Called): string => `${w.He} does nothing this turn.`;

/**
 * What a foe just in says (core rule 54: it sits out the coming foes' turn): that it does nothing then, and its move
 * after that, when it can be seen (T7 r6 fixer, 2026-12-09, looker-rules 2: an eel just in showed "Lash: hits you 2
 * times for 8" and did nothing, and a wall laid against it was a block spent on nothing).
 */
export const cameIn = (w: Called): string => `${w.He} just came in, so ${w.he} does nothing this turn.`;
export function justInLine(i: IntentView | null, w: Called, hidden: boolean): string {
  const now = cameIn(w).slice(0, -1);
  if (hidden) return `${now}, and from where you stand you can't see what comes after.`;
  if (i === null) return cameIn(w);
  if (i.hesitate) return `${now}, and ${w.he} loses ${w.his} move after that too.`;
  const none = nothingIn(i, w);
  if (none !== null) return `${cameIn(w)} ${none}`;
  // One sentence (as asked, 2026-12-23), the move's name a verb's (T7 r7 fixer, 2026-12-10, looker-rules 1: "Next turn, Bite:
  // hits you for 14." put the name after a comma).
  const said = moveWords(i, w);
  return said === "" ? cameIn(w) : `${now}; then ${w.he} uses ${i.name} and ${said}.`;
}

/**
 * Why a foe's move will do nothing (core rule 155, `IntentView.nothing`), in the words its chip and its hover say in
 * place of the move's numbers, which the pack zeroes (T7 r3 fixer, 2026-12-09, looker-rules 3, looker-first-timer F1: a
 * wolf that what stands would fell read "Bite: hits you for 0", a foe broken or a game broken to a newcomer).
 */
const NOTHING_LINE: Readonly<Record<NonNullable<IntentView["nothing"]>, (w: Called) => string>> = {
  falls: (w) => `${w.He} falls at your next Work, before ${w.he} can act.`,
  closes: (w) => `The fight is over before ${w.he} can act.`,
  noEffect: (w) => `${w.His} move would do nothing now.`,
};

/**
 * Why a move comes to nothing as the page stands, in words; null for one that does something. Beside the rules' own reasons
 * (`NOTHING_LINE`), a move that only gives Guard to foes of one kind while none of them is here. Regression (an audit of the
 * page's signs, 2026-12-23): beside a Lake Eel a Hod-carrier's Shore Up read "Guard 0", given "to the foe beside it", where
 * it is for each Stair Watch.
 */
function nothingIn(i: IntentView, w: Called): string | null {
  if ((i.nothing ?? null) !== null) return NOTHING_LINE[i.nothing!](w);
  const [p] = i.parts;
  return i.parts.length === 1 && p!.part === "block" && p!.to === "named" && p!.amount <= 0 ? `No ${p!.name.replace(/^The /, "")} is here for ${i.name}, so it does nothing.` : null;
}

/** What a hidden intent's stamp says; the dark mark beside it says what the dark costs (marksOf). */
const unreadLine = (w: Called): string => `You can't see what ${w.he} will do from where you stand.`;
/** The same with a light laid that will light it. */
const unreadTill = (w: Called): string => `You can't see what ${w.he} will do until the light on your blocks activates.`;

/**
 * A foe in the dark whose next move the pack marks all the same (core `MovesView.next`; content `firstMoveShown`, LN94:
 * a foe's first move is shown on the opening): its move by name, and that the dark hides what it does. Regression (G2 r1
 * p1, looker-rules 6): on the Menders' opening turn the hover said "You can't see what it will do from where you stand."
 * and then "Next is Hammer.", and the chip said "Its next move is hidden." Regression (a fresh player, 2026-12-23): over a
 * Shield-bearer whose rule says what Set the Shield does stood a closed eye alone, and "Next is Set the Shield. In the dark
 * you can't see what it does." The dark hides how hard it hits, and no more. `lights`: a light laid on her blocks reaches it
 * in this Work, and the sentence says that in the dark's place. Regression (2026-12-24): the dark's own row under these words
 * says it, but by its name alone where a foe's 45 words are used up, so a desk's hover said nothing of the light laid.
 */
const darkNextLine = (next: NextMove, w: Called, lights = false): string => `${w.His} next move is ${next.name}${lights ? `; the light on your blocks lights ${w.him} when it activates` : next.hits ? `; in the dark you can't see how hard ${w.he} hits` : ""}.`;

/** The head of a foe whose "?" says what the dark there does, in the words of its plate's own mark (`marksOf`), and one whose move is told what a light laid on her blocks does. */
export const darkHead = (over: Intent | null, marks: readonly Mark[], w: Called): Intent | null => {
  const dark = marks.find((k) => k.glyph === "dark");
  if (over === null || dark === undefined) return over;
  if (over.unread) return { ...over, says: dark.tip.line };
  const comes = lightComes(w);
  return !dark.tip.line.endsWith(comes) ? over : { ...over, chips: over.chips.map((c) => (c.glyph === "unread" || c.glyph === "waits" ? { ...c, tip: `${c.tip} ${comes}` } : c)) };
};

/** A hidden move the foes' order tells: its name, and whether it hits. */
export type NextMove = { readonly name: string; readonly hits: boolean };

/** Whether any part of a move's effect is a hit. */
const hitsIn = (x: unknown): boolean => typeof x === "object" && x !== null && ((x as { readonly op?: unknown }).op === "attack" || Object.values(x).some(hitsIn));

/** The move a foe of this kind makes next, where its order tells it whatever the dark hides. */
function nextInDark(enemy: EnemyId, moves: MovesView | undefined): NextMove | undefined {
  const name = nextOf(moves);
  return name === undefined ? undefined : { name, hits: hitsIn(game.content.enemies[enemy]?.pattern.actions.find((a) => a.name === name)?.effect) };
}

/** The move a foe's moves mark as its next, by name; undefined when none is marked. */
export function nextOf(m: MovesView | undefined): string | undefined {
  if (m === undefined || m.next === undefined) return undefined;
  const all = [...m.opener, ...(m.then.kind === "pick" ? [] : m.then.order)];
  return all[m.next];
}

/**
 * A foe's intent as chips. While it cannot be seen it is the shell's unread stamp, which draws delve's `unread` glyph and
 * carries it for the screen checks (ask T7-unread-chip, answered by HG; T7 r4 fixer, 2026-12-09, LN37 (3): delve's own
 * stand-in chip is gone). Its course words are the marks' (marksOf).
 */
export function intentOf(i: IntentView | null, w: Called, hidden: boolean, justIn = false, next?: NextMove): Intent | null {
  // A foe just in does nothing in the coming foes' turn, seen or not: a chip with no number says so first. Lit, its move
  // after that follows as its own chips, each saying it comes after this turn (2.10: an arrival shows its intent at
  // once unless the dark hides it; T7 r7 fixer, 2026-12-10, looker-rules 2: an eel's bite of 14 was only in a hover).
  // Hidden, the chip's words say its move cannot be seen.
  if (justIn) {
    const waits: IntentChip = { glyph: "waits", n: null, times: 1, tip: justInLine(i, w, hidden) };
    return { chips: [waits, ...(hidden || i === null ? [] : nextChips(i, w))], unread: false };
  }
  // 2026-12-23, as asked: "Whoever stands in the dark wears a '?' over his head, one sign, no star and no closed eye." What
  // the order tells of a hidden move is in its words.
  if (hidden) return next === undefined ? { chips: [], unread: true } : { chips: [{ glyph: "unread", n: null, times: 1, tip: darkNextLine(next, w) }], unread: false };
  if (i === null) return null;
  // A lost move names no cause: the screen cannot tell a light's shy from a card's stone (ask T7-mech-about), and the
  // move's own name is the chassis's word (T7 r1 p1 fixer, 2026-12-09, looker-rules 2, looker-first-timer F4).
  if (i.hesitate) return { chips: [{ glyph: "lost", n: null, times: 1, tip: lostLine(w) }], unread: false };
  // A move that will do nothing is one chip with no number, never its glyphs at 0, and says why: its own glyph, not a
  // lost move's, since nothing took it (T7 r7 fixer, 2026-12-10, looker-rules 4).
  // A move counted from her row that finds nothing there yet is drawn at 0, not as one that fizzles (2026-12-22): the next card laid gives it its number.
  const none = nothingIn(i, w);
  if (none !== null && !(i.nothing === "noEffect" && runsRow(i))) return { chips: [{ glyph: i.nothing === "closes" ? "late" : "void", n: null, times: 1, tip: none }], unread: false };
  return { chips: i.parts.flatMap((p) => chipsOf(p, i, w)), unread: false };
}

/** Whether a move's hit runs the stretch of her row (types.ts HitFlag `stretch`). */
const runsRow = (i: IntentView): boolean => i.parts.some((p) => p.part === "hit" && p.flags?.includes("stretch") === true);

/** A just-in foe's move after its wait, as chips: each says the foe waits this turn first. */
function nextChips(i: IntentView, w: Called): IntentChip[] {
  const first = `${w.He} waits this turn.`;
  if (i.hesitate) return [{ glyph: "lost", n: null, times: 1, tip: `${first} ${w.He} loses ${w.his} move after that too.` }];
  const none = nothingIn(i, w);
  if (none !== null) return [{ glyph: i.nothing === "closes" ? "late" : "void", n: null, times: 1, tip: `${first} ${none}` }];
  return i.parts.flatMap((p) => (partsOf(p, w) ?? [{ glyph: "act", n: null, times: 1, line: sentence(i.text) }]).map((x) => ({ glyph: x.glyph, n: x.n, times: x.times, tip: `${first} After that ${w.he} uses ${i.name}. ${x.line}` })));
}

/**
 * A mark's name as Names prints it under the mark: one short word, so a plate's marks and their names stay inside it (T7
 * r3 fixer, 2026-12-09, looker-screen 2, looker-first-timer F4); its tooltip keeps the whole title.
 */
export function markName(glyph: GlyphName): string {
  return MARK_NAMES[glyph] ?? glyph;
}
const MARK_NAMES: Partial<Record<GlyphName, string>> = {
  front: "Front", lit: "Lit", dark: "Dark", night: "Night", reach: "Reach", closing: "Closing", ore: "Ore", ring: "Rings", carried: "Yours",
  // A foe's rule (rule-signs.ts).
  snap: "Snaps", "snap-past": "Snaps", stuck: "Sticks", halves: "Breaks", hears: "Hears", stopped: "Shield", "must-hit": "Hit it", crawler: "Hangs", broken: "Digs", bolt: "Shock", called: "Calls", thrown: "Fells", topples: "Falls", boulder: "Stones", arrive: "Calls",
  bitten: "Bites", "foe-pick": "Pick", "eats-light": "Eats", pushed: "Pushes", rolls: "Rolls", turned: "Turns", coil: "Coil", "gets-in": "One in", claim: "Takes", "got-up": "Raises", frozen: "Freezes", sack: "Sack", tolls: "Takes", spear: "Spear",
};

/**
 * A foe's mark on the course (CourseView.foes): a glyph, a number or none, and its words. `now`: it is what the foe carries now, so it stands under his feet; the others
 * are listed where he is pointed at or pressed (2026-12-23, as asked: "under its feet health and at
 * most the marks that change something this turn; everything else opens with a press or the pointer on the foe"). `rule`: the
 * one sign of his own rule (rule-signs.ts), first in his line and never left out of it; `said`: its number as it is written ("0/3").
 */
export type Mark = { readonly glyph: GlyphName; readonly n: number | null; readonly said?: string; readonly rule?: true; readonly now?: boolean; readonly tip: { readonly title: string; readonly line: string } };

/**
 * A blow as its chips say it: from the front, past her walls, or from behind her. Regression
 * (2026-12-23): that a blow passes walls was a second sign, which went under the foe's feet and from there into its count,
 * so a wall was laid against a blow of 26 that no wall meets. As asked: "a blow past walls wears the arc over the block IN
 * PLACE of the plain arrow ... with its number beside it".
 */
const BLOW: ReadonlySet<string> = new Set(["hit", "batter", "reach", "behind"]);
/** Whether a chip is a blow's, on his feet too (`onFeet`). */
export const isBlowSign = (glyph: string): boolean => glyph === "foot" || BLOW.has(glyph);

/**
 * A foe's move as its head wears it, and the rest of it, which is in the row of its moves (2026-12-23, as asked: "BODIES FIRST. Above
 * a head only what the foe is about to do (its blow and number, or its one sign)").
 */
export function headOf(intent: Intent | null): { readonly over: Intent | null; readonly rest: readonly Mark[] } {
  if (intent === null || intent.chips.length < 2) return { over: intent, rest: [] };
  const waits = intent.chips[0]!.glyph === "waits";
  const blow = waits ? [] : intent.chips.filter((c) => BLOW.has(c.glyph));
  const over = blow.length > 0 ? blow : intent.chips.slice(0, 1);
  const rest = intent.chips.filter((c) => !over.includes(c)).map((c): Mark => ({ glyph: c.glyph as GlyphName, n: c.n, tip: { title: glyphTitle(c.glyph), line: c.tip } }));
  return { over: { ...intent, chips: over }, rest };
}

/** A blow of the King's house has the sign of its two blocks, over his head and in his row of moves: it steps. */
export const stepSign = (glyph: string): string => (BLOW.has(glyph) ? "foot" : glyph);
export const onFeet = (over: Intent | null, f: CourseView["foes"][number] | undefined): Intent | null =>
  over === null || f?.ask !== "kinghouse" ? over : { ...over, chips: over.chips.map((c) => ({ ...c, glyph: stepSign(c.glyph) })) };

/**
 * A foe's head with what it snaps back for in the Work as laid beside its blow, as large as the blow (as asked, 2026-12-23,
 * after a stranger who read "a hit of 22, a wall of 16, and I lose 12": the rest was a small 6 on its plate). Nothing where
 * the Work brings none.
 */
export function withSnaps(over: Intent | null, w: Called, snaps: readonly HitPart[] = []): Intent | null {
  if (snaps.length === 0) return over;
  const chips = over === null ? [] : over.unread ? [{ glyph: "unread", n: null, times: 1, tip: over.says ?? unreadLine(w) }] : over.chips;
  return { chips: [...chips, ...snaps.map(({ n, times }): IntentChip => ({ glyph: "snap", n, times, tip: snapWords(n, times, w) }))], unread: false };
}

/**
 * The head of a foe that sleeps on under the row as laid (2026-12-24, as asked: "heart with what he heals and zZ are one
 * sign", and "what he hits for if he is woken now is the second, in the rose of a blow that is not certain yet"). One the row
 * wakes has his blow alone, as any foe.
 */
export function asleepHead(over: Intent | null, asleep: { readonly woken: number } | undefined): Intent | null {
  if (asleep === undefined || over === null || over.unread || !over.chips.every((c) => c.glyph === "health")) return over;
  return { ...over, chips: [...over.chips.map((c): IntentChip => ({ ...c, plus: true, ends: "asleep", tip: `Asleep. ${c.tip}` })), { glyph: "reach-later", n: asleep.woken, times: 1, later: true, tip: `Woken now, he hits you for ${asleep.woken} past your walls. The longer he has slept, the weaker it is.` }] };
}
/** The head of a foe who goes to sleep once he has struck: beside his blow, the sign of it (2026-12-24, as asked: "the blow and beside it the small zZ that says he goes to sleep after it"). */
export function dozesHead(over: Intent | null, signs: readonly { readonly kind: string }[] = []): Intent | null {
  if (over === null || over.unread || over.chips.length === 0 || !signs.some((s) => s.kind === "beds")) return over;
  return { ...over, chips: [...over.chips, { glyph: "asleep", n: null, times: 1, tip: "Then he digs in and falls asleep." }] };
}
/** Whether a head shows its foe asleep. */
export const sleepsOn = (over: Intent | null): boolean => over?.chips.some((c) => c.ends === "asleep") === true;

/** What a snap over a foe's head says. */
const snapWords = (n: number, times: number, w: Called): string =>
  times === 1 ? `${w.He} hits you back for ${n} when a card you laid hits ${w.him}. A wall to the left of that card stops it.` : `${w.He} hits you back for ${n} each time a card you laid hits ${w.him}, ${times} times in this Work. A wall to the left of those cards stops it.`;

/**
 * What the dark does in each place, in one line, which the dark's sign beside the act's name on its map says in its tooltip:
 * on the meadow it hides a move, in the caves it makes a night thing Ravenous (whose own sign and
 * number stand on its plate), and in the King's Country it hides a move. `more`: how much harder the caves' night things hit.
 */
export const darkLine = (place: Place, more: number): string =>
  place === "fell" ? "In the dark, foes hide their moves." : place === "salt" ? `In the dark, night things hit ${more} harder.` : "Foes hide their moves until a light stands.";

/**
 * Where an unlit foe stands, by place, and what that costs (synthesis 2.11; course/words.ts `DARK`). In words the game
 * has shown by then: no Guard before a card gives it, and a light ends Ravenous rather than putting a foe to sleep (T7 r4
 * fixer, 2026-12-09, looker-first-timer F5: "its hits get past your Guard" met a player with no Guard from turn 1, and
 * "puts it back to sleep" read as the eel sleeping). Two short sentences each, read at once (as asked, 2026-12-23).
 */
const UNLIT: Readonly<Record<Place, { readonly title: string; readonly line: (w: Called) => string }>> = {
  fell: { title: "In the dark", line: (w) => `You can't see ${w.his} next move. A light you set down lights ${w.him}.` },
  salt: { title: "In the dark", line: () => "Night things hit harder in the dark. A light you set down ends that." },
  // The King's Country's foes stand in starlight too dim to read a move by (rule light.hall; the print's Noon Hall was a
  // glare): T7 r9 fight unit, 2026-12-11, ask T4-pack-names.
  hall: { title: "In the dim starlight", line: (w) => `You can't see ${w.his} next move. A light you set down shows it.` },
};

/** With a light in the row, in the place of "A light you set down lights it.". */
const lightComes = (w: Called): string => `The light on your blocks lights ${w.him} when it activates.`;

/** The same with a Hard Hat (2026-12-22): each hit from the dark deals less in every place. */
const UNLIT_HAT: typeof UNLIT = {
  fell: { title: UNLIT.fell.title, line: (w) => `You can't see ${w.his} next move. Your Hard Hat takes ${KEEP.hardhat.less} off each of ${w.his} hits.` },
  salt: { title: UNLIT.salt.title, line: () => `Night things hit harder in the dark. Your Hard Hat takes ${KEEP.hardhat.less} off every hit from the dark.` },
  hall: { title: UNLIT.hall.title, line: (w) => `You can't see ${w.his} next move until a light stands. Your Hard Hat takes ${KEEP.hardhat.less} off each of ${w.his} hits until then.` },
};

/** What a night thing is, by place (synthesis 2.11). */
const NIGHT: Readonly<Record<Place, string>> = {
  fell: "Something the dark woke. The first time a light you set down reaches it while it is still in the dark, it loses its next move.",
  salt: "Something the dark woke. In the dark its hits deal more, and a light you set down ends that.",
  hall: "Something the dark woke.",
};

/**
 * What the light laid in the row does to a night thing in the dark on the Fell, after its rule: the forecast's word. A
 * light laid after the blow that fells the foe in front of it comes too late: that foe's place in the light is the night
 * thing's by then (T7 r4 fixer, 2026-12-09, looker-first-timer F1: Wall, Cairn, Drive Home, Lampstone felled the front
 * wolf before the light, and the wolf behind it, marked to lose its move, bit the wall for 8).
 */
// The course by its name, as the cards and Work call it (T7 r5 fixer, 2026-12-09, looker-first-timer F8).
const NIGHT_ROW: Readonly<Record<"lost" | "kept", string>> = { lost: "The light on your blocks does that.", kept: "The light on your blocks won't do that." };

/** The light laid in the row as the forecast reads it for one foe: none laid, or laid and whether it takes the foe's move. */
export type RowLight = { readonly laid: boolean; readonly lost: boolean };

/**
 * A night thing on the Fell that stands in the light: the front foe in the splinter's light, or any foe once a light
 * stands, which has fallen on it already. A light costs it no move (course `light.fell-shy`; T7 r3 fixer, 2026-12-09,
 * looker-first-timer F3: the front wolf and the Thaw wore the promise of a lost move, and a Lampstone laid for it did
 * nothing).
 */
const NIGHT_LIT_FELL = "Something the dark woke. It stands in the light already, so a light you set down costs it no move.";

/**
 * A foe's marks, from the course's view of it: the front one, lit or unlit, a night thing, and what it carries now with
 * its number. The first of them open with a press or the pointer on the foe and never stand on its plate (2026-12-24, as asked:
 * "Front, lit, in the dark, night thing: behind the pointer only, never on the plate"); its own rule is rule-signs.ts's. On
 * the Fell a night thing in the dark says what the light laid in the row does to it (`light`, the forecast's). What the dark does and the moves
 * that pass walls open with a press or the pointer on the foe: in the dark the "?" over its head is its one sign (2026-12-23,
 * as asked: "The three small signs on his plate go behind the press").
 */
export function marksOf(f: CourseView["foes"][number] | undefined, place: Place, light: RowLight | null = null, hat = false, reach: Reach = NO_REACH): Mark[] {
  if (f === undefined) return [];
  const w = calledOf(f.ask ?? ""), { title: dark, line: unlit } = hat ? UNLIT_HAT[place] : UNLIT[place];
  const out: Mark[] = [];
  if (f.front) out.push({ glyph: "front", n: null, tip: { title: "The front foe", line: `Your hits strike ${w.him} first, unless a card says otherwise.` } });
  // A light laid in the row lights it when it fires, and the mark says so before Work (T7 r6 fixer, 2026-12-09,
  // looker-first-timer F8: a dark foe's tag said nothing of the light reaching it).
  const lights = { title: dark, line: !f.lit && light?.laid === true ? `${unlit(w).replace(/ A light you set down [^.]*\.$/, "")} ${lightComes(w)}` : unlit(w) };
  out.push(f.lit ? { glyph: "lit", n: null, tip: { title: "Lit", line: `In the light, so you can see what ${w.he} will do.` } } : { glyph: "dark", n: null, tip: lights });
  const row = place === "fell" && !f.lit && light?.laid === true ? ` ${light.lost ? NIGHT_ROW.lost : NIGHT_ROW.kept}` : "";
  if (f.night) out.push({ glyph: "night", n: null, tip: { title: "A night thing", line: place === "fell" && f.lit ? NIGHT_LIT_FELL : `${hat && place === "salt" ? NIGHT.hall : NIGHT[place]}${row}` } });
  if (f.ask === "shell" && (f.n ?? 0) > 0) out.push({ glyph: "ring", n: f.n!, now: true, tip: ringsSaid(f.n!) });
  if (f.ask === "maren" && (f.n ?? 0) > 0) out.push({ glyph: "ore", n: f.n!, tip: { title: `${f.n} ore dug or shaken loose since his last Break`, line: `Each takes ${ORE_OFF_BREAK} off his next Break, so it will be ${ORE_OFF_BREAK * f.n!} less.` } });
  if (f.ask === "noonman" && (f.n ?? 0) > 0) out.push({ glyph: "ore", n: f.n!, now: true, tip: { title: `Carries ${f.n} of your ore`, line: "Each makes its hits 2 harder. Fell it, and the ore is yours." } });
  if (f.as === "veined" && (f.n ?? 0) > 0) out.push({ glyph: "ore", n: f.n!, now: true, tip: { title: `${f.n} ore in it`, line: "Fell it from the block it faces, and the ore is yours. From any other, it's lost." } });
  if (f.ask === "toll" && (f.holds?.length ?? 0) > 0) out.push({ glyph: "carried", n: f.holds!.length, now: true, tip: { title: `Has ${f.holds!.length} of your cards`, line: "Fell him, and they are in your hand as your next turn starts." } });
  if (reach.moves.length > 0) out.push({ glyph: "reach", n: null, tip: { title: "Reaches past your walls", line: reachLine(reach, w) } });
  return out;
}

/**
 * The mark a foe wears while the dark draws in on a fight that stands still (rule noise.draws-in; 2026-12-22): on each
 * foe that must be brought nearer to falling, the turns until every foe gains Rise. It shows three turns before the first.
 */
export function closingMark(noise: NoiseView | null, uid: number): Mark[] {
  const d = noise?.draws ?? null;
  const foe = d?.foes.find((x) => x.uid === uid);
  return d === null || foe === undefined ? [] : [{ glyph: "closing", n: d.turns, now: true, tip: { title: "The dark draws in", line: `${drawsWords(d)} ${stopsWords([{ more: foe.more, who: "this one" }])}` } }];
}

/**
 * What becomes of a foe once those it stands with are down: beside a boss it flees as he falls (core `bossFallEnds`), and one the
 * noise woke gains Rise each turn. A reader, 2026-12-25: nothing on the foe said either before it happened. The title says
 * it whole, as a hover with no room for more keeps the title.
 */
function companyMark(o: DelveObs, e: { readonly uid: unknown; readonly enemy: string }): Mark[] {
  const fight = encounterOf(o.inner)?.case.id;
  if (fight !== undefined && game.content.cases[fight]?.tier === "boss")
    return game.content.enemies[e.enemy as keyof typeof game.content.enemies]?.role === "boss" ? [] : [{ glyph: "flee", n: null, tip: FLEES }];
  return noiseOf(o)?.woken?.includes(e.uid as number) === true ? [{ glyph: "noise", n: null, tip: ALONE }] : [];
}

/**
 * The Lake Serpent's coils, or the notches of the King, the Badger or the Geode, as the health bar is cut at them; and with one who waits with this boss
 * the notch at which he steps in front of him, "the same notch as The King's" (as asked, 2026-12-23), whose lowest it is.
 */
export const cutOf = (f: CourseView["foes"][number] | undefined, max: number, low?: number): { readonly part?: number } =>
  f?.ask === "serpent" && f.n !== undefined ? { part: f.n } : f?.ask !== undefined && NOTCHED[f.ask] !== undefined ? { part: max / NOTCHED[f.ask]!.parts } : low !== undefined && low > 0 ? { part: max / Math.round(max / low) } : {};

/** A move whose hits pass Wren's walls: `whole` when each of its hits does, not only some (the King's Great Blow). */
export type Reaching = { readonly name: string; readonly whole: boolean };

/** A foe's moves that pass walls, and whether the course as laid holds them to the walls this turn (Get Behind the Wall). */
export type Reach = { readonly moves: readonly Reaching[]; readonly held: boolean };
const NO_REACH: Reach = { moves: [], held: false };

/**
 * The moves of a kind of foe that pass walls, at the run's difficulty, read from the pack: a foe's next move may be
 * hidden, and that it can pass a wall must not be. Regression (a player's notes on a Hard run, 2026-12-22): the
 * Lamp-thief's Snatch took 27 health past three walls, its move hidden, while each wall said a hit strikes it first.
 */
function reachingMoves(o: Observation, enemy: string): readonly Reaching[] {
  const g = playedGame(o);
  const p = g.content.enemies[enemy as keyof typeof g.content.enemies]?.pattern;
  if (p === undefined) return [];
  const moves = p.actions.flatMap((a) => {
    const hits = attacksIn(actionDef(p, a.id, o.run.difficulty).effect);
    const past = hits.filter((h) => h.flags?.includes("reach") === true).length;
    return past === 0 ? [] : [{ name: a.name.replace(/^The /, ""), whole: past === hits.length }];
  });
  // The King's first Stand in the Dark is a move of its own, for the shield that takes its blow: a name is said once.
  return moves.filter((m, i) => moves.findIndex((x) => x.name === m.name) === i);
}

/**
 * The same of a foe who stands here, with the move over its head where that passes her walls by the foe's own rule, as the
 * row is laid now (2026-12-24: the Foreman's Drive on Hard, off his number).
 */
function reachingHere(o: DelveObs, e: { readonly uid: unknown; readonly enemy: string }): readonly Reaching[] {
  const moves = reachingMoves(o.inner, e.enemy);
  const now = o.turn?.after.foes.find((x) => x.uid === (e.uid as number))?.counted, name = now?.name.replace(/^The /, "");
  const hits = (now?.parts ?? []).flatMap((p) => (p.part === "hit" ? [p.flags?.includes("reach") === true] : []));
  return name === undefined || !hits.includes(true) || moves.some((m) => m.name === name) ? moves : [...moves, { name, whole: !hits.includes(false) }];
}

const attacksIn = (ops: readonly Op[]): readonly Extract<Op, { op: "attack" }>[] => ops.flatMap((op) => (op.op === "attack" ? [op] : op.op === "if" ? [...attacksIn(op.then), ...attacksIn(op.else ?? [])] : []));

/** Whether a card on the course as laid makes the walls meet every hit this turn (Get Behind the Wall). */
export function reachHeld(o: DelveObs): boolean {
  const played = playedGame(o.inner);
  return o.row.some((l) => {
    const card = o.inner.run.deck.find((c) => (c.uid as unknown as number) === l.uid)?.card;
    return card !== undefined && cardData(played, card)?.ops.some((x) => x.op === "reachToWalls") === true;
  });
}

/** Moves that pass walls, as a sentence's subject: "its Snatch", "part of the King's Great Blow and Stand in the Dark". */
const reachNames = (moves: readonly Reaching[], whose: string, w: Called): readonly string[] => moves.map((x, k) => `${x.whole ? "" : "part of "}${k === 0 ? `${whose} ` : x.whole ? "" : `${w.his} `}${x.name}`);

/** What a foe's mark says of its moves that pass walls. */
function reachLine(reach: Reach, w: Called): string {
  const one = reach.moves.length === 1;
  const said = listed(reachNames(reach.moves, w.his, w));
  const pass = `${said.charAt(0).toUpperCase()}${said.slice(1)} ${one ? "reaches" : "reach"} past your walls`;
  if (reach.held) return `${pass}, but a card on your blocks makes them take it this turn.`;
  return `${pass}. Your Guard still takes ${one ? "it" : "them"} first.`;
}

/**
 * What a standing wall says of the foes standing whose moves pass it, or null with none, or while a card on the course
 * holds those moves to the walls: "But the Lamp-thief's Snatch reaches past it." Then what of every blow comes from behind her.
 */
export function pastWalls(o: DelveObs): string | null {
  const e = encounterOf(o.inner);
  if (e === null || reachHeld(o)) return null;
  const g = playedGame(o.inner);
  const kinds = [...new Set(e.enemies.map((x) => x.enemy))];
  const names = kinds.flatMap((k) => {
    const moves = e.enemies.filter((x) => x.enemy === k).flatMap((x) => reachingHere(o, x));
    return reachNames(moves.filter((m, i) => moves.findIndex((x) => x.name === m.name) === i), `the ${(g.content.enemies[k]?.name ?? k).replace(/^The /, "")}'s`, calledOf(k));
  });
  const hole = courseOf(o)?.behind;
  const said = [...(names.length === 0 ? [] : [`But ${listed(names)} ${names.length === 1 ? "reaches" : "reach"} past it.`]), ...(hole === undefined ? [] : [behindWall(hole)])];
  return said.length === 0 ? null : said.join(" ");
}

/**
 * Whether the Work as laid lights a light: the one count of light rises above none as it fires (CourseTurn.lit; A4 r2,
 * LN444). A4 r3 fixer (2026-12-19; LN468): this read the laid cards whose ops light, and a Lamp Niche beside a wall is
 * no light by its card.
 */
export function rowLights(o: DelveObs): boolean {
  return o.turn?.lit.some((n) => n > 0) ?? false;
}

/** Every mark of a foe on the page, on its plate or in its hover. `after`: what the row as laid comes to; null while the Work runs. */
export function marksHere(o: DelveObs, e: { readonly uid: unknown; readonly enemy: string }, after: Outcome | null): Mark[] {
  const course = courseOf(o), uid = e.uid as number, hat = o.inner.run.relics.some((r) => r.relic === keepsakeId("hardhat"));
  const light = after === null ? null : { laid: rowLights(o), lost: after.foes.find((x) => x.uid === uid)?.lost === true };
  return marksOf(course?.foes.find((x) => x.uid === uid), course?.place ?? "fell", light, hat, { moves: reachingHere(o, e), held: reachHeld(o) }).concat(companyMark(o, e), closingMark(noiseOf(o), uid));
}

/** What a fight's page shows of a foe's figure, as the state holds it (FactsTable.figures). */
export type FigureHeld = { readonly figure: FigureId; readonly statuses: Readonly<Record<string, number>>; readonly intent: { readonly unread: boolean; readonly chips: readonly { readonly glyph: string; readonly n: number | null; readonly times: number }[] } | null };

/**
 * Each figure of a fight as the observation holds it, for `screen.truth`: Wren's statuses, and each foe's statuses and
 * its intent as the glyphs its head wears (`headOf`), or unread while hidden (T7 r4 fixer, 2026-12-09, LN37 (1),
 * looker-rules 3, looker-screen 3: delve stated no figures, so the gate compared none of its statuses or intents).
 */
export function figuresOf({ inner: o, turn }: Pick<DelveObs, "inner" | "turn">): readonly FigureHeld[] {
  if (o.screen.view !== "encounter") return [];
  const held = (s: Statuses): Readonly<Record<string, number>> => Object.fromEntries(Object.entries(s as unknown as Readonly<Record<string, number>>).filter(([, n]) => n !== 0));
  const e = o.screen, course = e.mech?.[COURSE] as CourseView | undefined;
  return [
    { figure: HERO, statuses: held(e.statuses), intent: null },
    ...e.enemies.map((x) => {
      const { over } = headOf(intentOf(bothSides(x.intent, course), calledOf(x.enemy), x.intentHidden === true, x.justIn, x.intentHidden === true ? nextInDark(x.enemy, x.moves) : undefined));
      const f = course?.foes.find((y) => y.uid === (x.uid as unknown as number)), i = withSnaps(onFeet(bareBlow(over, goldAhead(f, [])), f), calledOf(x.enemy), turn?.after.foes.find((y) => y.uid === (x.uid as unknown as number))?.snaps);
      return { figure: foeFigure(x.uid as unknown as number), statuses: held(x.statuses), intent: i === null ? null : { unread: i.unread, chips: i.chips.map((c) => ({ glyph: c.glyph, n: c.n, times: c.times })) } };
    }),
  ];
}

/** Wren's words, on her figure's hover and her plate's: her health. */
export const heroSaid = (hp: number, maxHp: number): { readonly title: string; readonly line: string } => ({ title: "Wren", line: `You have ${hp} of ${maxHp} health.` });

/** What a foe asks of her in one sentence (course/foes `brief`), and what it has of hers now, in as many as there are. */
export type Asks = { readonly rule: string; readonly has: string; /** It stands in the dark, and a light laid on her blocks reaches it in this Work. */ readonly lights?: boolean };
/** The most words a foe's explanation has. */
export const FOE_WORDS = 45;
export const wordsIn = (s: string): number => s.split(/\s+/).filter((w) => w !== "").length;

/**
 * A foe's words, on its figure's hover and its plate's. As asked (2026-12-23): "one sentence for what he does next, one for his
 * own rule, then his moves as a row of signs with their numbers, the next one marked", "aim at 30 words, never over 45". The
 * row of signs stands under them (foe-moves.tsx); his health is on his plate. What he has of hers follows while it fits, as
 * its own mark on the course or on him says it too. `next` and `rule` are the two apart, for a list that draws his rule's sign
 * beside its sentence (`withRule`).
 */
export function foeSays(intent: IntentView | null, hidden: boolean, justIn = false, moves?: MovesView, asks: Asks = { rule: "", has: "" }, enemy?: EnemyId): { readonly next: string; readonly rule: string } {
  const w = enemy === undefined ? IT : calledOf(enemy);
  const says = (lights: boolean): string => intentLine(intent, w, hidden, justIn, hidden && enemy !== undefined ? nextInDark(enemy, moves) : undefined, lights) ?? "";
  // The light laid where there is room for it; the "?" over his head says it anyway (`darkHead`).
  const next = says(asks.lights === true && wordsIn(`${says(true)} ${asks.rule}`) <= FOE_WORDS);
  return { next, rule: asks.has.split(/(?<=\.)\s+/).reduce((said, s) => (s === "" || said.includes(s) || wordsIn(`${next} ${said} ${s}`) > FOE_WORDS ? said : `${said} ${s}`), asks.rule).trim() };
}
export function foeSaid(name: string, ...of: Parameters<typeof foeSays>): { readonly title: string; readonly line: string } {
  const { next, rule } = foeSays(...of);
  return { title: name, line: `${next} ${rule}`.trim() };
}

/**
 * Wren's plate: her health bar's ink is the skin's `hero`, and her Guard the shell's shield in it, worded Guard by
 * `GameWords.block` (T7 r4 fixer, 2026-12-09, LN37 (2): delve's own shield beside the plate is gone). Its tooltip says
 * what her figure's does (LN158, the shell's `PlateModel.tip`: the plate said "Health 70 of 70.").
 */
// The owner, 2026-12-18 (LN444). One count for lights lit this turn, on the left.
export function heroPlate(hp: number, maxHp: number, statuses: Statuses, block = 0, lights: number | null = null): PlateModel {
  const lit = lights === null ? [] : [lightsChip(lights)];
  return { figure: HERO, hp, maxHp, block, owner: "hero", statuses: [...statusChips(statuses), ...lit], intent: null, tip: heroSaid(hp, maxHp).line };
}

/**
 * The lights lit (the course view's `lights`, ops/counts.ts `lightsLit`) as a chip on Wren's plate, on the fight page's
 * left, shown at 0 too: the one count of light every card that makes or reads a light uses (A4 r2, 2026-12-18, LN444:
 * "the fight screen shows the count on its left").
 */
export function lightsChip(n: number): StatusChip {
  // The lamp, as a card's face draws the count of lights (ops/counts.tsx `countGlyph`), so the plate's number and a face's
  // read as one count. A4 carry (2026-12-19; ADDENDUM 10 item 5): titled for what it counts, the lights lit; it took the
  // lamp's name, "Lampstone", with no Lampstone in hand. The number stands by the name, on the plate and in its sheet, so the
  // line has none: "Lights lit 0 0 lights are lit" (a player on a phone, 2026-12-28).
  return { glyph: "lamp", n, title: LIGHTS_TITLE, tip: `${n > 0 ? "Every foe is lit." : "A light you set lights every foe."} Every card that counts lights counts these.` };
}

/** The lights count's name, its tooltip's title (`lightsChip`). */
export const LIGHTS_TITLE = "Lights lit";

/**
 * How wide the shell's Plate draws its health row at scale `u` (PlateParts.tsx): its padding, the Guard shield and its
 * gap when `shield`, "hp/max" (the health at 22u, the most at 14u and no less than 12, on a back padded 4u), the gap,
 * and the bar at its least width of 36.
 */
function hpRowWidth(u: number, hp: number, max: number, shield = false, least = 0): number {
  const numbers = digitsOf(hp) * DIGIT_EM * 22 * u + (1 + digitsOf(max)) * DIGIT_EM * Math.max(12, 14 * u, least) + 8 * u;
  return 2 * 3 * u + (shield ? 28 * u + 6 * u : 0) + numbers + 6 * u + 36;
}

/**
 * The scale a foe's plate is drawn at: whole when its health row fits with a Guard shield in it, else the largest that
 * fits, so the bar never runs out of the plate and the plate keeps its scale when Guard comes (T7 r2 fixer, 2026-12-09,
 * looker-screen 4).
 */
export function plateScale(w: number, hp: number, max: number, least = 0): number {
  for (let u = 1; u > 0.5; u -= 0.05) if (hpRowWidth(u, hp, max, true, least) + 2 <= w) return Math.round(u * 100) / 100;
  return 0.5;
}

/**
 * A foe's plate, its numbers as the replay has folded them; the King's bar takes the villain's ink where the skin has one.
 * Its tooltip is the foe's words (`foeSaid`), as its figure's hover says them (LN158, the shell's `PlateModel.tip`; ask
 * T7-plate-tip: the plate said only "Health 16 of 16."). On a desk the row of its moves lies over it with the same words
 * (fight.tsx `PlateTip`), as the shell's plate takes words alone.
 */
export function foePlate(e: EnemyView, now: { readonly hp: number; readonly statuses: Statuses } | null, villain: boolean, block = 0, asks?: Asks): PlateModel {
  const hp = now?.hp ?? e.hp;
  const hidden = e.intentHidden === true;
  // Its page in the wiki (`e:<id>`), but for a foe of the act the wiki keeps to itself (things.tsx `foePage`).
  const page = foePage(e.enemy);
  return { figure: foeFigure(e.uid as unknown as number), hp, maxHp: e.maxHp, block, owner: villain ? "villain" : "enemy", ...(page === null ? {} : { page }), statuses: statusChips(now?.statuses ?? e.statuses), intent: intentOf(e.intent, calledOf(e.enemy), hidden, e.justIn, hidden ? nextInDark(e.enemy, e.moves) : undefined), tip: foeSaid(e.name, e.intent, hidden, e.justIn, e.moves, asks, e.enemy).line };
}

// ---- a foe's status line --------------------------------------------------------------------------------------------

/**
 * The status line inside a plate: under the health line, the shell's Plate's own row (its padding of 3, the health line
 * of 24, the gap of 5), to the plate's foot. A foe's statuses and its marks on the course stand here, under it (L74: a
 * status is a chip under its owner; T7 r1 p1 fixer, 2026-12-09, the lookers' rules 8, screen 1 and 6, first-timer F5:
 * the marks stood beside the intent over the head, where "snaps back 6" read as a second hit and three foes' heads ran
 * together at 1024 by 768).
 */
export function statusLine(plate: Rect, phone = false): Rect {
  // A phone's plate is a finger tall: the line is its foot, under the health at its top (2026-12-23; it stood over the
  // plate till then, on the foe's body).
  const top = phone ? plate.h - PHONE_LINE_H : STATUS_TOP;
  return { x: plate.x + 3, y: plate.y + top, w: plate.w - 6, h: plate.h - top };
}

/** The room a foe's signs take at the foot of its plate on a phone: one row at `LINE_U`. */
const PHONE_LINE_H = 22;

/** Where a foe's status line starts in its plate: under the health row, whose Guard shield stands 30 px tall at scale 1. */
const STATUS_TOP = 34;

/** The gap between chips on a status line. */
export const LINE_GAP = 3;
/** A chip's width at scale `u`, as the shell's ChipFace draws it: its frame, its padding, its glyph, and a number of `digits` (0: none), no smaller than `least`. */
export function chipWidth(u: number, digits: number, least = 0): number {
  return 2 * 1.5 * u + 2 * 5 * u + Math.max(12, 20 * u) + (digits === 0 ? 0 : 2 * u + digits * DIGIT_EM * Math.max(18 * u, least));
}

/** A mark's width at scale `u`, as fight.tsx `MarkView` draws it on the plate's paper: no frame, a little padding, its glyph and its number. */
export function markWidth(u: number, digits: number, least = 0): number {
  return 2 * 2 * u + Math.max(12, 20 * u) + (digits === 0 ? 0 : 2 * u + digits * DIGIT_EM * Math.max(18 * u, least));
}

/** A chip's height at scale `u`. */
const chipHeight = (u: number): number => Math.max(26 * u, Math.max(12, 20 * u) + 2 * u + 3 * u);

/** How many lines items of these widths take in `w`, laid left to right. */
function linesOf(widths: readonly number[], w: number): number {
  let lines = 1;
  let used = 0;
  for (const x of widths) {
    if (used > 0 && used + LINE_GAP + x > w) {
      lines++;
      used = x;
    } else used += (used > 0 ? LINE_GAP : 0) + x;
  }
  return lines;
}

/** The digits of a number on a status line, or none. */
export const digitsOf = (n: number | null): number => (n === null ? 0 : String(n).length);

/** One item of a status line: its width at a scale, its number no smaller than `least`. */
export type LineItem = (u: number, least?: number) => number;

/** How wide a name printed under a glyph stands at `px`: a share of its size a letter, generous for the words' face. */
export const nameWidth = (name: string, px: number): number => name.length * px * 0.66;
/** The size a sign's name is printed at under it on the desk: the shell's ChipFace, and fight.tsx `MarkView`. */
export const chipNamePx = (u: number): number => Math.max(NAMED_PX, 11 * u);

/** The scale a foe's line is drawn at where it has the room. */
export const LINE_U = 0.8;
/**
 * The scale the one sign of a foe's rule stands at, whatever room the rest of his line has (2026-12-24, as asked: "15.5 px at
 * least on a phone with four foes; what does not fit there is smaller plates' health bar, not the sign"): its number 15.6 px and
 * its drawing 17 on a phone, 21.6 and 24 on a desk, where it is as large as his health.
 */
export const RULE_U = { phone: 0.87, desk: 1.2 } as const;

/** A status chip with `digits` in its number, and with Names on its name under it. */
export const chipItem =
  (digits: number, name = ""): LineItem =>
  (u, least) =>
    Math.max(chipWidth(u, digits, least), nameWidth(name, chipNamePx(u)));
/** A mark with `digits` in its number, and with Names on its name under it. */
export const markItem =
  (digits: number, name = ""): LineItem =>
  (u, least) =>
    Math.max(markWidth(u, digits, least), name === "" ? 0 : nameWidth(name, chipNamePx(u)) + 2 * 2 * u);

/**
 * The scale a status line's items are drawn at: the largest, up to 0.8, at which every item stands inside the line, in as
 * few lines as its height holds.
 */
export function lineScale(items: readonly LineItem[], line: Pick<Rect, "w" | "h">, names = false, least = 0): number {
  for (let u = LINE_U; u > 0.45; u -= 0.05) {
    if (lineFits(items, line, u, names, least)) return Math.round(u * 100) / 100;
  }
  return 0.45;
}

/** Whether a status line's items stand inside it at scale `u`; with Names on each row is a name's line taller. */
export function lineFits(items: readonly LineItem[], line: Pick<Rect, "w" | "h">, u: number, names = false, least = 0): boolean {
  const widths = items.map((f) => f(u, least));
  const lines = linesOf(widths, line.w);
  const row = chipHeight(u) + (names ? chipNamePx(u) + 1 : 0);
  return widths.every((x) => x <= line.w) && lines * row + (lines - 1) * LINE_GAP <= line.h;
}

/** The King in gold, who is built of the page's own cells and has no picture of his own height among the finals. */
export const GILDED = "delve_kinggold";
/** The villain, the King (content id `delve_stowe`), whose health bar takes the skin's villain ink. */
export const VILLAIN = "delve_stowe";
/** The King in his walking house. */
export const HOUSED = "delve_kinghouse";
/** The Adder, a boss of Act 1, that lies along her row. */
export const ADDER = "delve_adder";
/** Whether a foe is The King, whichever way he comes. */
export const isKing = (enemy: string): boolean => KINGS.includes(enemy as EnemyId);

// ---- a card's face ------------------------------------------------------------------------------------------------

/**
 * A tier as the voxel look reads it by its block (packet-voxel.md sections 3, 4 and 8): its metal by the tier's name
 * (mechanics/types.ts `TIER_NAMES`: wood, stone, bluesilver, lake-iron, roots-metal), past the last the last.
 */
export function tierMaterial(tier: number): Material {
  return TIER_NAMES[Math.max(0, Math.min(TIER_NAMES.length - 1, Math.floor(tier)))]!;
}

const g = (name: GlyphName): string => `{glyph:${name}}`;

/** A course with `k` things of `kind` standing on its blocks, for the module's counts (standing.ts) to read. */
function standingWith(kind: FeedKind, k: number): { readonly c: CourseState; readonly data: (card: string) => CourseCardData } {
  const built: Built[] = Array.from({ length: Math.max(0, k) }, (_, i) => ({ uid: i, card: kind, tier: 0, at: i, width: 1, health: 1, flat: false, n: 0 }));
  const data: CourseCardData = kind === "light" ? { kind: "stands", ops: [{ op: "light" }] } : { kind: "stands", feeds: kind, ops: [] };
  return { c: { built } as unknown as CourseState, data: () => data };
}

/**
 * A scaler's first three steps as the module counts them, "5/10/20": the three roads' counts rise faster than a count
 * times a size, so a face that read "5×" and a Cairn said 5, 10, 15 where Drive Home strikes 5, 10, 20, 35, and drew
 * Light the Room's straight 5, 10, 15 by the same sign (T7 r9 p1 fixer, 2026-12-11, looker-first-timer F4). Ring
 * Wall's and Temper's "+M×" read the same way wrong.
 */
const steps = (ns: readonly number[]): string => ns.join("/");

/** The glyph of the kind a count reads. */
const fedGlyph = (kind: FeedKind): GlyphName => (kind === "cairn" ? "cairn" : kind === "light" ? "lamp" : "wall");

/**
 * One op as glyphs and numbers at a tier; the card's sentence is its tooltip (L74: sentences sit behind a hover). Every
 * op has its line, and `tsc` holds the switch whole: an op with none left Drive Home's face blank, and the page with it
 * (LN107; T7 r9 fight unit, 2026-12-11). The three roads read as their first steps and the kind they count: Drive Home
 * its hits by its Cairns, the Fold what a card laid next to a wall gives it by its walls, Temper tiers by its edges (asks T4-drive-op,
 * T4-road-ops; `steps`). `own` is the card's own metal, where the row lifts it to `tier` (tiers.ts `stepsAt`); an op that
 * does nothing there has no line.
 */
function opLine(raw: CourseOp, tier: number, t: CourseTuning, counted?: number, own: number = tier): string {
  if (idleAt(raw, own)) return "";
  // A3 r1: a pool op's line is its family's (client/ops/index.tsx).
  if (isPoolOp(raw)) return poolLine(raw, tier, t, counted, own);
  const op = settled(raw, own, tier);
  const n = (s: OpSize) => sizeAt(t, s, tier);
  switch (op.op) {
    case "hit":
      // A3 r1 S38: a hit whose overflow goes on to the next foe carries a mark after it (Crowbar).
      // 2026-12-22: Dazzle's hit is more for each Blinded its foe holds.
      return `${g("hit")}${n(op.size)}${op.perStatus === undefined ? "" : `+${n(op.perStatus.per)}×${statusGlyph(op.perStatus.status)}`}${WHO[op.who]}${op.overflow === undefined ? "" : `${OVERFLOW}${op.overflow === 1 ? "" : `×${op.overflow}`}`}${op.refires === true ? ` ${g("twice")}` : ""}`;
    case "hitStanding": {
      // A3 r1 B2: its hits are separate, so it reads one hit's size and how many: laid, the hits it makes with the Cairns
      // standing as the Work fires it (its `Scale`, which faceOf passes as `counted`); else with none, one and two.
      if (counted !== undefined) return `${g("hit")}${n(op.size)}×${counted}${WHO[op.who]}`;
      const at = (k: number) => {
        const s = standingWith(op.count, k);
        return driveTimes(op, s.c, s.data);
      };
      return `${g("hit")}${n(op.size)}×${steps([0, 1, 2].map(at))}${g(fedGlyph(op.count))}${WHO[op.who]}`;
    }
    case "hitPer": {
      // Laid, it reads what it strikes for as the Work counts it (T7 r6 fixer, 2026-12-09, looker-first-timer F4). A3 r1:
      // `per` may be a Size at the card's tier, and each count has its glyph (client/ops/counts.tsx).
      const per = typeof op.per === "number" ? op.per : n(op.per);
      if (counted !== undefined) return `${g("hit")}${perCount(op, counted, per)}${WHO[op.who]}`;
      // One that climbs (Burst the Vein) says its first three counts, as Drive Home does.
      return `${g("hit")}${op.climbs === true ? steps([1, 2, 3].map((k) => perCount(op, k, per))) : `${per}×`}${g(countGlyph(op.count))}${WHO[op.who]}`;
    }
    case "guard":
      return `${g("guard")}${n(op.size)}`;
    case "tier":
      return `${g("tier")}+${op.n} ${REACH[op.at]}`;
    case "twice":
      return `${g("twice")} ${REACH[op.at]}`;
    case "widen":
      return `+${op.n}${g("width")}`;
    case "muffle":
      return `${g("noise")}0 ${REACH[op.at]}`;
    case "topple":
      // What it hits for in all, in healths of a wall, for one, two and three alike: each hits for all of them, so two are
      // four (2026-12-23: the face said only how many hit, and no player took it in 41 offers).
      // In two parts, for as one it took a hand card's whole width.
      return `←${g("wall")}${THEN}${g("hit")}×${steps([1, 2, 3].map((k) => k * toppleHits(op, t, k, own)))}${g("wall")}`;
    case "stone":
      return `${g("stone")}${WHO[op.who]} ${g("hit")}${n(op.size)}`;
    case "light":
      // 2026-12-22: Glowworm Jar is a light more for each foe fallen.
      return `${g("lit")}${(op.n ?? 1) === 1 ? "" : `×${op.n}`}${op.fallen === true ? " +1 a fall" : ""}`;
    case "edgeTier":
      // Laid, the tiers it lifts each edge to its right by this Work (its `Scale`); before, its first Work's. Under a shape that counts edges, for one, two and three of them.
      if (counted !== undefined) return `${g("tier")}+${counted}${g("edge")}${op.at === "next" ? ` ${REACH.next}` : ""}`;
      if (op.at === "next" || t.temperShape === "same") return `${g("tier")}+${temperStep(t, 1, own)}${g("edge")}${op.at === "next" ? ` ${REACH.next}` : ""}`;
      return `${g("tier")}+${steps([1, 2, 3].map((k) => temperStep(t, k, own)))}${g("edge")}`;
    case "foldMend": {
      // Laid, what a card next to a wall gives it by the walls it counts this Work. Regression (a fresh player, 2026-12-22):
      // a laid Fold still said its three numbers, too small to read, over the chip that counts the walls.
      if (counted !== undefined) return `${g("card")}+${counted * magnitudeAt(t, tier)}`;
      // In the hand, for as many walls as give no more than the first, then one and two more.
      const at = (w: number) => {
        const s = standingWith(op.count, w);
        return foldGives(op, s.c, s.data, t, null) * magnitudeAt(t, tier);
      };
      return `${g("card")}+${steps([op.from - 1, op.from, op.from + 1].map(at))}${g(fedGlyph(op.count))}`;
    }
    case "loose":
      return `+${op.n}${g("ore")}`;
    case "oreHits":
      return `${g("ore")}${g("hit")}${op.per}`;
    default: {
      const none: never = op;
      return none;
    }
  }
}

/** The mark after a hit whose overflow goes on to the next foe (A3 r1 S38: Crowbar). */
const OVERFLOW = "↷";

/** What a laid card reads of each count in the Work as laid (`CourseTurn.counted`), how many hits Drive Home makes, how many of its size the Fold gives and by how many tiers Temper lifts (their `Scale`s). */
export type LaidCounts = Counted & { readonly times?: number; readonly gives?: number; readonly lifts?: number };

/**
 * The hits a wall deals in the Work as laid, in words: under a Fold a wall hits for a card laid to its right, and no word of
 * its own says so (a Turf Wall says its own hit, for its health). Empty for a wall that deals none, and for any other card. (The owner's fresh player,
 * 2026-12-22: under Ring Wall a laid Drystone Wall's face showed a hit of 5 its words never spoke of.)
 */
export function wallHits(o: DelveObs, uid: number): string {
  const c = o.inner.run.deck.find((x) => (x.uid as unknown as number) === uid);
  const dealt = (o.turn?.dealt[uid] ?? []).filter((d) => d.guard !== true);
  const data = c === undefined ? null : cardData(playedGame(o.inner), c.card);
  if (data?.wall === undefined || dealt.length === 0) return "";
  const own = data.ops.some((op) => op.op === "strikeOff");
  return ` In this Work it hits for ${dealt.map((d) => d.amount).join(" and ")}, ${own ? `and loses half its health${dealt.length > 1 ? " each time" : ""}` : "for the card laid to its right"}.`;
}

/**
 * What a wall hits for in the Work as laid, for a mark over its block (2026-12-22: the foe's bar and the wall's health went down
 * before Work, and nothing at the wall said that it would hit): the most any one foe, or one piece of a foe, takes from it, and its words. Null
 * for a wall that hits nobody, and for one whose own face says it, a Drystone Wall laid this Work under a Fold.
 */
export function wallHit(o: DelveObs, uid: number): { readonly n: number; readonly line: string } | null {
  const line = wallHits(o, uid).trim();
  const card = o.inner.run.deck.find((x) => (x.uid as unknown as number) === uid)?.card;
  const own = card !== undefined && cardData(playedGame(o.inner), card)?.ops.some((op) => op.op === "strikeOff") === true;
  if (line === "" || (!own && o.row.some((x) => x.uid === uid))) return null;
  return { n: Math.max(...byStruck(o.turn?.dealt[uid] ?? []).map((all) => all.reduce((n, d) => n + d.amount, 0))), line };
}

/**
 * An op as it hits with `rise` Rise on Wren: the size of each hit it says is that much more, as core adds it to each hit
 * (Spit on Your Hands, Keld's Gloves). Regression (a player at the hosted copy, 2026-12-22): a card in the hand said its
 * hit without it, and only a card laid said what it dealt.
 */
export function withRise(op: CourseOp, rise: number): CourseOp {
  if (rise === 0) return op;
  const up = (s: OpSize): OpSize => ({ ...s, plus: s.plus + rise });
  switch (op.op) {
    case "hit":
    case "hits":
    case "hitStanding":
    case "balance":
    case "cairnfall":
    case "robWalls":
    case "hitBack":
      return { ...op, size: up(op.size) };
    // One that only stops a foe hits nobody (Cave-In).
    case "stone":
      return op.size.m === 0 && op.size.plus === 0 ? op : { ...op, size: up(op.size) };
    case "spendOre":
      return { ...op, then: op.then.map((o) => withRise(o, rise)) };
    default:
      return op;
  }
}

/** The ops whose one hit is a count's worth ("5 a Cairn"): the Rise is added once, after the count. */
export const COUNTED_HITS: ReadonlySet<CourseOp["op"]> = new Set<CourseOp["op"]>(["hitPer", "hitStatus", "hitLost"]);

/** Whether an op hits, so Wren's Rise is on its card. */
const hitsWithRise = (op: CourseOp): boolean => COUNTED_HITS.has(op.op) || withRise(op, 1) !== op;

/** Wren's Rise in the fight on the page; 0 outside one. */
const riseOf = (o: Observation): number => (o.screen.view === "encounter" ? (o.screen.statuses[RISE] ?? 0) : 0);

/**
 * The glyph in a card's picture window when the art run has no picture for it: a stand-in in the packet's inks, by what
 * the card does first, so no two cards a first act deals wear one picture (T7 r1 p1 fixer, 2026-12-09,
 * looker-first-timer F8: Cairn, Staircase, Once More and Muffle wore one bar chart, Mattock and Drive Home one
 * pick).
 */
export function windowGlyph(data: CourseCardData | null): GlyphName {
  if (data === null) return "card";
  const has = (op: CourseOp["op"]) => data.ops.some((o) => o.op === op);
  // Light the Room, the spike that reads the lights, never wears the Lampstone's lamp (LN108). It is a light too (A4 r2,
  // LN442), so it is told by what it reads before by what it is.
  if (readsLights(data)) return "light-room";
  if (has("light")) return "lamp";
  // A wall that raises the walls is not the wall's picture (G2 r2, looker-first-timer F6: on the forge's tiles Drystone
  // Wall and Ring Wall were one stack of blocks).
  if (data.wall !== undefined) return has("foldMend") ? "fold" : "wall";
  // On the course every card wears its glyph where no picture can be drawn, so no two cards of the starter share one there (T7 r2 fixer,
  // 2026-12-09, looker-screen 9: Pick and Mattock wore one seam, Chisel and Staircase one tier): the Mattock digs
  // twice as deep as the Pick, and the Chisel's hit reaches the farthest foe.
  // The Mattock wears its own head, never the lump of ore (G2 r2, looker-first-timer F5: read as a card about ore, and its
  // forge tile as ore for sale).
  if (data.digs !== undefined) return data.digs > 1 ? "mattock" : "seam";
  if (data.ops.some((op) => op.op === "hit" && op.who === "farthest")) return "far";
  if (has("stone")) return "stone";
  if (has("topple")) return "topple";
  if (has("muffle")) return "noise";
  if (has("twice")) return "twice";
  if (has("widen")) return "width";
  if (has("loose") || has("oreHits") || data.ops.some((op) => op.op === "hitPer" && (op.count === "oreDug" || op.count === "oreBeyond"))) return "ore";
  // The cards of the hand wear the mark they put on what they change (2026-12-22): laid, a card shows a phone its sign
  // alone, and Crust of Bread and Clear the Rubble wore the spike, Set Aside and Bright as Day a plain card.
  if (has("keep")) return "kept";
  if (has("fireHand") || has("edgesFromHand")) return "fires";
  if (has("exhaustJunk")) return "exhausted";
  if (has("mend") && has("hitPer")) return "health";
  if (data.kind === "spike" || has("edgeTier") || (has("hitPer") && data.kind !== "stands")) return "spike";
  if (data.kind === "stands") return "stands";
  // Night Eyes gives the next card a tier too (2026-12-22): its own mark is what it shows.
  if (has("reveal")) return "reveal";
  if (has("tierKeep")) return "hone";
  if (has("climb")) return "grain";
  // Not one that lifts only from a higher tier on (Follow the Vein): its face says no lift at its first (2026-12-23).
  if (data.ops.some((op) => op.op === "tier" && !idleAt(op, 1))) return "tier";
  if (has("guard")) return "guard";
  // Three cards that hit wore one pick-head on the forge's tiles (G2 r2, looker-first-timer F6's kin): a hit on every
  // foe is the Sledgehammer's, a hit on the lit ones the Dazzle's.
  if (data.ops.some((op) => op.op === "hit" && op.who === "every")) return "sledge";
  if (data.ops.some((op) => op.op === "hit" && op.who === "lit")) return "dazzle";
  // A4 carry (2026-12-19; ADDENDUM 10 item 3): the hit's mark was the last word here, so every card that came this far
  // wore it, hitting or not (Wall on Wall, Counting Stones, and 41 more). Only a card that hits wears it now; any
  // other wears the first mark of what its face says it does (Wall on Wall the wall).
  if (data.ops.some(strikesFoes)) return "hit";
  if (has("spread")) return "spread";
  return leadGlyph(data);
}

/** The ops whose fire hits a foe (core's hit, which a foe's Guard takes first), as `spendOre` does with the ops it pays for. */
const STRIKE_OPS: ReadonlySet<CourseOp["op"]> = new Set(["hit", "hits", "hitPer", "hitStanding", "hitStatus", "hitLost", "balance", "robWalls", "cairnfall"]);
const strikesFoes = (op: CourseOp): boolean => STRIKE_OPS.has(op.op) || (op.op === "spendOre" && op.then.some(strikesFoes));

/**
 * Marks a face line holds that say where, whom or when, not what: a foe's (the window never wears a foe's intent glyph,
 * T7 r6 fixer), the foe in front, the blocks it changes nothing on, the fight it lasts for, what stands. The hit's mark
 * is here too: a card that does not hit may still say what the next card's hit does (Cast the Light).
 */
const NOT_WHAT: ReadonlySet<string> = new Set(["reach", "batter", "snap", "arrive", "flee", "act", "unread", "waits", "ravenous", "front", "idle", "fight", "stands", "hit"]);

/** The first mark of what a card that does not hit does, as its face line says it, or what it counts as, or a card. */
function leadGlyph(data: CourseCardData): GlyphName {
  // The marks are the same at every tier; only the numbers between them change.
  const line = [...data.ops.map((op) => opLine(op, 1, COURSE_TUNING)), fieldLine(data, 1)].join(" ");
  for (const m of line.matchAll(/\{glyph:([^}]+)\}/g)) if (!NOT_WHAT.has(m[1]!)) return m[1] as GlyphName;
  return "card";
}

/** What a card that counts the ore dug, or what last turn took, has counted so far, in a fight. */
function soFar(o: Observation, data: CourseCardData | null): string {
  const c = encounterOf(o)?.mech?.["course"] as CourseView | undefined;
  return c === undefined ? "" : [dugSoFar(c, data), lostSoFar(c, data)].flatMap((x) => (x === null ? [] : [` ${x}`])).join("");
}

/** For a card that names a kind of foe with none there, in the hand or laid: that there is none. */
function nobodySaid(data: CourseCardData | null, counted: Counted | undefined): string {
  const none = data?.ops.map(kindNamed).find((k) => k !== null && counted?.[k] === 0) ?? null;
  return none === null ? "" : ` ${NOBODY[none].words}`;
}

/**
 * A card of the run by its name and its pluses (core `cardLabel`), as every sentence names it, and what stands on a block
 * as that names it: a piece of The King's house is no card of hers. Null for none.
 */
export function labelOf(o: Observation, uid: number): string | null {
  const there = (encounterOf(o)?.mech?.[COURSE] as CourseView | undefined)?.blocks.find((b) => b.stands?.uid === uid)?.stands ?? null;
  if (there !== null) return there.name;
  const c = o.run.deck.find((x) => (x.uid as unknown as number) === uid);
  return c === undefined ? null : cardLabel(c);
}

/** A card the page draws: its face and the sentence its tooltip says. */
export type Faced = { readonly face: CardFace; readonly said: { readonly title: string; readonly line: string } };

/**
 * Whether a card has a next tier that changes it (core `CardFaceView.upgrade`: its words or its cost one tier up), so
 * its peek shows something and the forge can raise it. Regression (G2 r2, looker-first-timer F8): the Lampstone and the
 * Cairn said "Right-click it to see it raised." and their peek differed only by the tier's number, while the forge, which
 * raises only a card whose words change (course/forge.ts `raisable`), never offered them.
 */
export function raisesTo(c: Pick<CardFaceView, "upgrade">): boolean {
  const u = c.upgrade ?? null;
  return u !== null && (u.from.text !== u.to.text || u.from.cost !== u.to.cost);
}

/**
 * The tier one raise takes a card to, as the forge makes it (course/forge.ts `raisesFrom`): a tier up, or two for a card
 * whose own words say so. Regression (a fresh player, 2026-12-22): the forge's tile and its title said Heirloom
 * goes to bluesilver, and it became lake-iron; each page had counted one tier up by itself.
 */
export const raisedTier = (c: Pick<CardFaceView, "card" | "tier">, o: Observation): number => raisesFrom(playedGame(o), c.card, c.tier)[0] ?? c.tier + 1;

/**
 * A card's face as the shell's frame draws it: its words at its tier (face-words.ts), its width, which is its only cost
 * (no cost seal, packet section 7), and its picture or glyph; the pack's sentence for it is its tooltip. `width`: the course's (turn.widths), else its definition's. `scale`: what the card reads in
 * the Work as laid, when it is laid and reads a count: Drive Home's face then says what it strikes for. `dug`: the ore it digs there; with `alone`, no more than it would dig at its own level.
 */
export function faceOf(c: CardFaceView, uid: number, o: Observation, width?: number, firesAt?: number, counted?: Counted, scale?: Scale | null, dealt?: readonly Struck[], keeps = true, honedThen?: number, guards?: readonly number[], dug: { readonly took: number; readonly alone?: true; readonly covered?: true } = { took: 0 }): Faced {
  const played = playedGame(o);
  // A4 r2 fixer (2026-12-19; LN449: "no edge carries a mark the player cannot see"; LN450): the face is the card as the
  // fight fires it. Its data and its tier as the keepsakes held leave them (keepsakes.ts `keptData`, `faceTiers`; in a
  // fight the course view's `lifts`, which reads the dark's count and the front foe too); and the tiers it
  // keeps for the rest of the fight (the course view's `kept`: Hone, Heirloom), unless `keeps` is
  // false (a peek shows the card the forge would make). Before, the hand showed the card's own tier and a dig, and the
  // Work fired it higher and hit.
  const held = o.run.relics.map((r) => r.relic as string);
  // Rubble has no level and no number: its face is its whole text.
  const printed = c.type === "junk" ? null : cardData(played, c.card);
  const data = printed === null ? null : keptData(held, printed, c.card);
  const t = courseTuning(played);
  const def = played.content.cards[c.card];
  const w = width ?? (def === undefined ? 1 : cardWidth(def, data, t));
  // 2026-12-22 (Rebuild): the tiers it came back higher are its own metal for the fight, as the Work reads it (data.ts
  // `metalOf`).
  const back = keeps ? fightTiers(o, uid, c.card, "raised") : 0;
  const own = c.tier + back;
  // What the keepsakes give in every fight, which the card's words (`c.text`, `cardText`) already say, and what they give now.
  const always = data === null ? 0 : faceTiers(held, c.card, data);
  const lift = keeps ? Math.max(always, fightTiers(o, uid, c.card, "lifts")) : always;
  const base = own + lift;
  const kept = keeps ? fightTiers(o, uid, c.card, "kept") : 0;
  // 2026-12-22 (Hone; LN456: nothing lasts that the player cannot see): the tiers it gains at each fire, for the fight; a
  // laid card's as the Work as laid leaves it (`honedThen`), so a Hone to its left shows on it before Work.
  const honed = keeps ? (honedThen ?? fightTiers(o, uid, c.card, "honed")) : 0;
  // A laid card raised by the row reads at the tier it fires at, numbers and words (T7 r1 p1 fixer, 2026-12-09,
  // looker-rules 9, looker-first-timer F6: Drive Home after a Cairn read 5 +5 where it would strike for 8 +8).
  const tier = firesAt ?? base + kept;
  // What Wren's Rise and her keepsakes add to its hits now: in the numbers of a card not laid (a laid card's are the
  // preview's, `dealt`), and in the words of both. Regression (2026-12-23): under Stonemason's Gloves a Hammer in the hand
  // said 5 and hit for 6 once laid, and laid its words still said 5 and nothing of the 1.
  const strikes = data?.ops.some(hitsWithRise) === true;
  const rise = keeps && strikes ? riseOf(o) : 0;
  const more = !strikes ? 0 : keeps && o.screen.view === "encounter" ? ((o.screen.mech?.[COURSE] as CourseView | undefined)?.hitsMore ?? 0) : hitsMore(held);
  const text = def === undefined ? null : cardText(played, def, tier - always, held, own);
  const raised = data !== null && firesAt !== undefined && firesAt > base + kept;
  const why = data === null ? "" : raised ? `This Work raises it to ${levelName(tier)}.` : [...higherWords(back, kept), ...(lift > 0 ? [liftWords(lift)] : [])].join(" ");
  const says = [...(why === "" ? [] : [why]), text ?? c.text].join(" ");
  // A3 r1 B2: Drive Home's face reads its hits (each of its size), so its count is how many it makes.
  const read = scale?.op === "hitStanding" ? { ...counted, times: scale.times } : scale?.op === "foldMend" ? { ...counted, gives: scale.counts ? scale.gives : 0 } : scale?.op === "edgeTier" ? { ...counted, lifts: scale.counts ? scale.tiers : 0 } : counted;
  const now = data === null ? null : wordsNow({ name: c.name, data, tier, t, own, rise: rise + more, counted: read, dealt, guards, dug: dug.alone === true ? Math.min(dug.took, (data.digs ?? 0) * digAt(t, tier)) : dug.took, ...(dug.covered === true ? { covered: true } : {}) });
  // Honed, it gains more each time it activates, and nothing that lasts goes unsaid (LN456).
  const words = now === null || honed === 0 ? now : { ...now, rest: [...now.rest, `Gains ${levels(honed)} each time.`] };
  return {
    // A + for each raise of its own behind its name (as asked, 2026-12-24: "cards should show if they have an upgrade or not. Little +
    // next to the card title!"), never for what a Work lifts it by: its frame's notches say that. Not `upgraded`, which draws a second line in the frame.
    // Its pack id and its own tier: the page it opens (`c:<id>`) and the upgrades a right-click shows (client/wiki.tsx).
    face: { uid, id: c.card, tier: c.tier, title: c.name, plus: c.tierMark.plus, ...(words === null ? { first: "", text: says } : { first: words.first, text: words.rest.join("\n") }), kind: c.type, rarity: c.rarity, art: look.cardArt(c.card), glyph: windowGlyph(data), cost: null, upgraded: false, ...(data === null ? {} : { pinned: pinnedOf(tier, width === undefined ? w : 1) }) },
    said: { title: cardLabel(c), line: `${says}${rise > 0 ? ` ${riseAdds(rise)}` : ""}${more > 0 ? ` ${keepsakesAdd(more)}` : ""}${honed > 0 ? ` ${honedWords(honed)}` : ""}${soFar(o, data)}${nobodySaid(data, counted)}${data === null || raised ? "" : ` ${tierSaid(tier)}`}` },
  };
}

/** A card's level, as its words end (as asked, 2026-12-23: "the tip says 'Level 1.'"; the ? page says the right click). */
export const tierSaid = (tier: number): string => `Level ${tier}.`;

/**
 * The tier a card of metal `tier` fires at under the keepsakes held, as its face says it outside a fight: the forge's
 * tile and its raised card (views.tsx).
 */
export function firesAtMetal(card: string, tier: number, o: Observation): number {
  const data = cardData(playedGame(o), card);
  return tier + (data === null ? 0 : faceTiers(o.run.relics.map((r) => r.relic as string), card, data));
}

/**
 * The tiers the run's card `uid` (of kind `card`) keeps for the rest of the fight, the keepsakes give it now, it came back
 * higher, or it gains each time it fires (the course view's `kept`, `lifts`, `raised` and `honed`); 0 outside a fight, and for a card the run's deck does not hold,
 * as an offer is.
 */
function fightTiers(o: Observation, uid: number, card: string, by: "kept" | "lifts" | "raised" | "honed"): number {
  const course = o.screen.view === "encounter" ? (o.screen.mech?.[COURSE] as CourseView | undefined) : undefined;
  const own = o.run.deck.some((d) => (d.uid as unknown as number) === uid && d.card === card);
  return own ? (course?.[by]?.[uid] ?? 0) : 0;
}

// ---- the course: what fires where, where a card may go, what stands -----------------------------------------------

/**
 * How one thing fires in the Work as laid: the block it fires in (a laid card's first block, a built thing's block; -1
 * beside the course), the tier its last fire is at, and how many times it fires.
 */
export type FireMark = { readonly tier: number; readonly times: number; readonly uid: number; readonly at: number };

/**
 * Each thing's fires in the Work as laid, by its uid, so two things that fire in one place are two marks: three things
 * beside the course all fire at -1, and keyed by their place they were drawn as one card firing three times (ask
 * T5-beside-marks).
 */
export function fireMarks(fires: readonly Fire[]): ReadonlyMap<number, FireMark> {
  const out = new Map<number, FireMark>();
  for (const f of fires) {
    if (f.after === true) continue;
    out.set(f.uid, { tier: f.tier, times: (out.get(f.uid)?.times ?? 0) + 1, uid: f.uid, at: f.at });
  }
  return out;
}

/** The marks of the things on the course's blocks, by the block each fires in; beside the course is not a block. */
export function marksByBlock(marks: ReadonlyMap<number, FireMark>): ReadonlyMap<number, FireMark> {
  return new Map([...marks.values()].filter((m) => m.at >= 0).map((m) => [m.at, m] as const));
}

/** What a thing standing on a block does, at the tier this Work raises it to (`firesAt`) or the one it stands at. */
export function standsDo(c: CardFaceView, s: { readonly uid: number; readonly tier: number; readonly lift?: number }, o: Observation, firesAt: number | null): string {
  const at = s.tier + (s.lift ?? 0);
  if (firesAt !== null && firesAt > at) return faceOf(c, s.uid, o, undefined, firesAt).said.line;
  const played = playedGame(o), def = played.content.cards[c.card];
  const lifted = s.lift === undefined || def === undefined ? null : cardText(played, def, at, o.run.relics.map((r) => r.relic as string), s.tier);
  return lifted === null ? c.text : `It stands at ${levelName(at)}. ${lifted}`;
}

/**
 * What a raised card's hover says of the numbers its row does not raise (words.ts `growsTo`), and nothing where all of them rise.
 * Regression (a player by hand, 2026-12-28): the forge says a Double Shift of level 4 gives 3 levels, a Chisel raised hers to
 * level 4, it gave 2, and its hover said only "The level changes none of its numbers." So it says whose level they go by.
 */
export function staysWords(data: CourseCardData, own: number, tier: number, t: CourseTuning): string {
  const grows = growsTo(data, own, tier, t);
  if (grows === "all") return "";
  if (!raiseTells(data, own, t)) return "The level changes none of its numbers.";
  return grows === "some" ? "Some of its numbers go by its own level, and only the forge raises those." : "Its numbers go by its own level, and only the forge raises that.";
}

/** What the mark over a thing that fires more than once says. */
export const fireWords = (m: Pick<FireMark, "times">): { readonly title: string; readonly line: string } => {
  const often = m.times === 2 ? "twice" : `${m.times} times`;
  return { title: `Activates ${often}`, line: `This Work activates it ${often}.` };
};

/**
 * The lay a card dropped on block `block` makes: the spot that starts there, else the nearest one to its left whose
 * span covers it (a wide card dropped on its second block); or the course's words for why the block refuses it.
 */
export function layFor(turn: Pick<CourseTurn, "spots" | "widths" | "onThing">, uid: number, block: number): Spot | null {
  const spots = turn.spots[uid];
  if (spots === undefined) return null;
  const width = turn.widths[uid] ?? 1;
  for (let at = block; at >= Math.max(0, block - width + 1); at--) {
    const s = spots[at];
    if (s !== undefined && "key" in s && block < at + (turn.onThing[uid]?.[at]?.width ?? width)) return s;
  }
  const own: Spot | undefined = spots[block];
  if (own !== undefined && "why" in own) return own;
  return { why: `Block ${block + 1} cannot take it.` };
}

/**
 * What putting a card on block `block` does (`layFor` for one from the hand): the key of its lay or its move, or why the
 * block refuses it; null where a laid card already lies. A wide laid card past the course's end is put on its last blocks.
 */
export function putFor(turn: Pick<CourseTurn, "spots" | "moves" | "widths" | "onThing">, uid: number, block: number): Spot | null {
  const moves = turn.moves[uid], on = Math.max(0, block);
  if (moves === undefined) return layFor(turn, uid, block);
  let at = Math.min(moves.length - 1, on);
  for (let s = moves[at]; s != null && "past" in s; s = moves[at]) at--;
  // Not to a thing that takes the card for itself, from a block beside it.
  return moves[at !== on && turn.onThing[uid]?.[at]?.given === true ? Math.min(moves.length - 1, on) : at] ?? null;
}

/** Where a held card is: its own middle across, as it is drawn, and the drop target under that and where it stands. */
export type Held = { readonly uid: number; readonly over: string | null; readonly on?: { readonly x: number; readonly w: number } | null; readonly x?: number };

/** Over the very middle of a block, a card two blocks wide lies as much on the blocks before it as on those after: it goes on from there. */
const LIES_ON = 0.1;

/** Where along the blocks a held card's left end lies, by where its middle is over `block`. */
function liesAt(h: Held, block: number, width: number): number {
  const along = h.on == null || h.on.w <= 0 || h.x === undefined ? 0.5 : Math.min(1, Math.max(0, (h.x - h.on.x) / h.on.w));
  return block + along - width / 2 + LIES_ON;
}

/**
 * The first blocks a card `width` blocks wide may take with its middle over block `block`, the nearest to where the card lies
 * first: each set of blocks holds that one. A card with its middle over the line between two blocks lies on those two.
 * Regression (a player's notes, 2026-12-22): a hand card went by the pointer's block as its first, so a Mattock let go over
 * blocks 2 and 3 was laid on 3 and 4. And (2026-12-24, asked for so of every game: "decided by its own middle, never by the
 * spot at which it was taken"): a card taken at its end was laid under the pointer, a block or two beside where it was seen.
 */
export function liesOn(h: Held, block: number, width: number): readonly number[] {
  const lies = liesAt(h, block, width);
  return Array.from({ length: width }, (_, k) => block - k).sort((a, b) => Math.abs(a - lies) - Math.abs(b - lies));
}

/**
 * The block a card let go at a point on none of them is nearest to: anywhere from the top of the blocks down to the hand,
 * however far to a side (as asked, 2026-12-23: "A card let go near a block lands on it"). Null above the blocks.
 */
export function nearBlock(targets: readonly DropTarget[], p: { readonly x: number; readonly y: number }, hand: Rect | null): DropTarget | null {
  const blocks = targets.flatMap((t) => (t.name.startsWith("block:") ? [{ at: Number(t.name.slice("block:".length)), rect: t.rect }] : []));
  if (hand === null || blocks.length === 0 || p.y >= hand.y || p.y < Math.min(...blocks.map((b) => b.rect.y))) return null;
  const off = (r: Rect): number => Math.max(r.x - p.x, 0, p.x - (r.x + r.w));
  const b = blocks.reduce((a, x) => (off(x.rect) < off(a.rect) ? x : a));
  return { name: DROP.near(b.at), rect: b.rect };
}

/**
 * What letting a held card go here does: the key of its lay, move or lift; why the block refuses it; or null where it
 * does nothing (a hand card off the course, a laid card where it already lies). The page's what-if and the drop both read
 * it, so the drop is what was shown. A laid card held off the course goes back to the hand. On a block that takes it, or
 * makes room for it, it goes there, a wide card on the blocks it lies over (`liesOn`); by a block, or on one that refuses
 * it, on the nearest free one (as asked, 2026-12-23), else the nearest that makes room. Only where none takes it is it refused.
 * A thing that takes a card for itself (Heaped Cairn, Anvil, 2026-12-24) gets it only where the pointer is on that thing.
 */
export function letGo(turn: Pick<CourseTurn, "spots" | "moves" | "widths" | "onThing">, h: Held): { readonly key: ActionKey } | { readonly why: string; readonly at: number } | null {
  const [, by, n] = /^(block|near):(\d+)$/.exec(h.over ?? "") ?? [];
  const moves = turn.moves[h.uid];
  if (n === undefined) return moves === undefined ? null : { key: KEY.lift(h.uid) };
  const block = Number(n);
  // Each set of blocks it may stand on, by its first; null is where a laid card lies now, which takes it as it is.
  const all: readonly (Spot | null)[] = moves ?? turn.spots[h.uid] ?? [];
  const width = turn.widths[h.uid] ?? 1;
  const under = by === "block" ? liesOn(h, block, width) : [];
  const lies = liesAt(h, block, width);
  /** How far off a place is, the least first: the blocks under the card in their order, then the free ones, then those that make room. */
  const things = turn.onThing[h.uid] ?? {};
  const overIt = (at: number): boolean => by === "block" && at <= block && block < at + things[at]!.width;
  const off = (at: number, free: boolean): number => (things[at]?.given === true ? (overIt(at) ? -1 : Infinity) : under.includes(at) ? under.indexOf(at) : Math.abs(at - lies) + (free ? 100 : 200));
  const taking = all.flatMap((s, at): readonly { readonly to: { readonly key: ActionKey } | null; readonly off: number }[] => (s === null ? [{ to: null, off: off(at, true) }] : "key" in s ? [{ to: s, off: off(at, moves !== undefined || s.back === undefined) }] : []));
  const to = taking.filter((t) => t.off < Infinity);
  if (to.length > 0) return to.reduce((a, b) => (b.off < a.off ? b : a)).to;
  const no = putFor(turn, h.uid, block);
  return { why: no !== null && "why" in no ? no.why : `Block ${block + 1} cannot take it.`, at: block };
}

/**
 * Why a card let go on a block now lies further off than beside it (`letGo`): what keeps it from there, in the course's words without where
 * else it goes, which it has done. Null where it lies by the pointer. Regression (a player, 2026-12-28): let go over a Digging Cairn on block 1
 * a Rampart went to block 5, the nearest free one, and nothing said why.
 */
export function sentOff(turn: Pick<CourseTurn, "spots" | "moves" | "widths" | "onThing">, h: Held): { readonly why: string; readonly at: number } | null {
  const on = /^block:(\d+)$/.exec(h.over ?? "")?.[1], to = letGo(turn, h);
  if (on === undefined || to === null || "why" in to) return null;
  const block = Number(on), all = turn.moves[h.uid] ?? turn.spots[h.uid] ?? [], at = all.findIndex((s) => s !== null && "key" in s && s.key === to.key), width = turn.widths[h.uid] ?? 1;
  const no = at + width < block || at > block + 1 ? putFor(turn, h.uid, block) : null;
  return no === null || !("why" in no) ? null : { why: no.why.split(", so lay ")[0]!, at: block };
}

/**
 * Whether a held card let go on a block lies there, or on the one the course sends it on to: what `startDrag` is told as
 * `takes`. Where a laid card lies already is a place of its own too: were it none, a card let go there would go back to the
 * hand. The page frames the blocks itself, and the shell draws nothing by it.
 */
export function liesFrom(turn: Pick<CourseTurn, "spots" | "moves" | "widths" | "onThing"> | null, uid: number, over: string): boolean {
  const r = turn === null ? null : letGo(turn, { uid, over });
  return turn !== null && (r === null || "key" in r);
}

/** Whether a hand card may be laid anywhere on this turn's course. */
export const laysAnywhere = (turn: CourseTurn | null, uid: number): boolean => turn?.spots[uid]?.some((s) => "key" in s) === true;

/** Whether a hand card is of use on this turn's course: some block takes it, or it works from the hand and is never laid (Elbow Grease). */
export const playsNow = (turn: CourseTurn | null, uid: number, data: CourseCardData | null): boolean => data?.unlaid === true || laysAnywhere(turn, uid);

/**
 * Why a hand card can be laid on no block this turn, in the course's words ("block 5 is frozen"), or null when some
 * block takes it. A press on such a card says this and picks nothing up (T7 r2 fixer, 2026-12-09, looker-first-timer F7:
 * such a card picked up by a click lit every block, and only a press on a block said why it takes none).
 */
export function laysNowhere(turn: CourseTurn | null, uid: number): string | null {
  const spots = turn?.spots[uid];
  if (spots === undefined || spots.some((s) => "key" in s)) return null;
  const why = spots.find((s): s is { readonly why: string } => "why" in s)?.why;
  return why ?? "It can't be laid this turn.";
}

// ---- what a road counts, what stands beside the course, a word that finds nothing ----------------------------------

/** Words for a tooltip: a title and a line. */
export type Said = { readonly title: string; readonly line: string };

const plural = (n: number, one: string, many: string): string => (n === 1 ? `one ${one}` : `${n === 0 ? "no" : n} ${many}`);

/**
 * What a card that reads a count reads in the Work as laid, in words, for its count's chip (asks T4-road-ops,
 * T5-fold-chip). `size` is what one of it is worth at its tier: Drive Home's hit, a Rocking Stone's.
 * `bar` is which edges Temper counts, in the game's own sentence (course/ops/edges.ts `edgeBarWords`), for Temper's;
 * empty where it counts every edge (A4 r2, 2026-12-18; LN449: no "worked edge").
 */
export function scaleWords(name: string, s: Scale, size: number, bar = ""): Said {
  switch (s.op) {
    case "hitStanding":
      return {
        title: `${name}: ${plural(s.count, "Cairn", "Cairns")}`,
        line: s.count === 0 ? `No Cairn stands on the blocks when it activates, so it hits for ${size}. Each Cairn standing makes it hit harder.` : `${s.count === 1 ? "One Cairn counts" : `${s.count} Cairns count`} when it activates, so it hits for ${size * s.times}.`,
      };
    case "balance":
      return { title: `${name}: ${s.left} and ${s.right}`, line: sidesSaid(s.left, s.right, size) };
    case "foldMend": {
      // The integrator (2026-12-12): the Fold counts every wall, Turf Wall, Swinging Gate and Rampart among them. A4 r2
      // integrator (2026-12-19, LN443): it counts the other walls, as its face says (`foldCounted`); the line said
      // "drystone walls" over Turf Walls, and "one wall" with none standing.
      const title = `${name}: ${plural(s.count, "other wall", "other walls")}`;
      if (!s.counts) return { title, line: "Two of these don't add up: only the larger counts, so this one is a plain wall that makes no noise." };
      const more = s.folds === undefined ? "" : s.folds === 1 ? " The other Ring Wall gives its own on top." : " The other Ring Walls give their own on top.";
      const [least, most] = s.each;
      return { title, line: `${wallsCounted([s.count])}: ${besideWalls(least === most ? most : `${least} to ${most}`, s.hitsNone === true)}.${least === most ? "" : " It gives by the level it last activated at."}${more}` };
    }
    case "edgeTier": {
      const title = `${name}: ${plural(s.tiers, "level", "levels")}`;
      // A3 r3 (2026-12-18; LN426): the line follows the pool's rule. Temper keeps its block and reads the row to its
      // right (rule course.temper-row). A4 r2 (LN456): it counts the edges there, as the game's own sentence says.
      if (!s.counts) return { title, line: "Two of these don't add up: only one counts, so this one raises nothing." };
      if (s.count === 0) return { title, line: `${s.next === true ? "The next card is no tool it counts" : "No tool it counts is laid to its right"}, so it raises nothing. ${bar}`.trimEnd() };
      if (s.tiers === 0) return { title, line: `Not enough tools are laid to its right in the turn it is laid, so it raises nothing. ${bar}`.trimEnd() };
      // 2026-12-23 (`temperGrows`): the number that climbs, and by how much.
      return { title, line: `${s.next === true ? "The next card is a tool, so it gains" : "Each tool to its right gains"} ${levels(s.tiers)} this turn${s.more === 0 ? "" : `, and ${s.more} more each turn after`}. ${bar}`.trimEnd() };
    }
  }
}

/** What one of a scaler is worth at its tier: Drive Home's hit, a Rocking Stone's; what a Fold gives is in its count (`Scale`), and Temper's tiers need none. */
export function scaleSize(data: CourseCardData | null, tier: number, t: CourseTuning): number {
  const op = data?.ops.find((x) => x.op === "hitStanding" || x.op === "balance");
  return op === undefined ? 0 : sizeAt(t, op.size, tier);
}

/** "Bite", "Bite and Howl", "Bite, Howl and Lash". */
export const listed = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

/**
 * A foe's moves in order, for its hover (rule light.order; ask T3-moves-order, LN53, LN67): the dark hides which move
 * comes next, never the order. The next one is named while it can be read (core `MovesView.next`), and a foe that picks
 * at random says so. Null for a foe whose moves the game does not show.
 */
/**
 * A kind of foe's moves in order, as its content writes them (`PatternDef`), from the first: what a foe that has not
 * come in yet will do once it does. Undefined where the pack does not show a foe's moves (`movesShown`). Regression (G2
 * r2, looker-rules 3): a foe waiting past the light gave only when it comes in, where every foe in the fight gave its
 * pattern in its hover.
 */
export function movesOfKind(o: Observation, enemy: string): MovesView | undefined {
  const g = playedGame(o);
  const def = g.content.enemies[enemy as keyof typeof g.content.enemies];
  if (g.content.movesShown !== true || def === undefined) return undefined;
  const p = def.pattern;
  const name = (id: string) => p.actions.find((a) => a.id === id)?.name ?? id;
  return { opener: p.opener.map(name), then: p.then.kind === "cycle" ? { kind: "cycle", order: p.then.order.map(name) } : { kind: "pick", options: p.then.options.map((x) => name(x.action)) } } as MovesView;
}

/** The move a foe opens with; null for one that picks at random, or whose moves the game does not show. */
const opensWith = (m: MovesView | undefined): string | null => m?.opener[0] ?? (m?.then.kind === "cycle" ? (m.then.order[0] ?? null) : null);

/** A foe's moves with the one the row gives it now marked: next where its order holds it, else in its order's place (2026-12-22, a Lamp-eater with a light laid). */
export function movesWith(m: MovesView, name: string): MovesView {
  if (m.instead === name || nextOf(m) === name) return m;
  const { opener, then } = m;
  const all = [...opener, ...(then.kind === "cycle" ? then.order : then.options)];
  return all.includes(name) ? { opener, then } : { opener, then, instead: name };
}

export function movesLine(m: MovesView | undefined, w: Called, sayNext = true): string | null {
  if (m === undefined) return null;
  const instead = m.instead === undefined ? "" : ` This turn ${w.he} uses ${m.instead} instead.`;
  if (m.then.kind === "pick") return `${m.opener.length > 0 ? `${w.He} opens with ${listed(m.opener)}. After that ${w.he}` : w.He} picks ${w.his} move at random from ${listed(m.then.options)}.${instead}`;
  const order = m.then.order;
  const ring = order.length === 1 ? `${w.he} uses ${order[0]} every turn` : `${w.his} moves go in order: ${order.join(", then ")}, then round again`;
  const said = m.opener.length > 0 ? `${w.He} opens with ${listed(m.opener)}. After that ${ring}.` : `${ring.charAt(0).toUpperCase()}${ring.slice(1)}.`;
  const all = [...m.opener, ...order];
  const next = m.next === undefined ? undefined : all[m.next];
  return next === undefined || !sayNext ? `${said}${instead}` : `${said} Next is ${next}.`;
}

/**
 * What stands beside the course on a page, each with its card: the page's own; and while a Work plays, once every fire
 * is done, the newest page's of the same fight, so a thing the Work moves beside the course stands there as it lands
 * (ask T4-beside), not only once the step settles.
 */
function besideShown(m: Pick<Model, "obs" | "shown" | "view">): readonly (CourseView["beside"][number] & { readonly card: string | null; readonly tier: number })[] {
  const o = pageObs(m);
  if (o === null) return [];
  const fired = m.view?.fired ?? 0;
  const fires = o.turn?.fires.length ?? 0;
  const newest = fired > 0 && fired >= fires && m.obs !== null && sameFight(o.inner, m.obs.inner) ? m.obs : o;
  const here = courseOf(o)?.beside ?? [], next = courseOf(newest)?.beside ?? here;
  // What a foe takes from there on its own turn stands until it does (2026-12-22, the Lamp-thief: her light went as the last
  // card fired): one that stood there already, and one this Work set there.
  const deck = newest.inner.run.deck, played = playedGame(o.inner);
  const setThere = (uid: number): CourseView["beside"][number] | undefined => {
    const c = deck.find((x) => (x.uid as unknown as number) === uid), data = c === undefined ? null : cardData(played, c.card);
    return c !== undefined && data !== null && goesBeside(data, courseTuning(played)) ? { uid, name: cardLabel(c), n: 0, grows: 0 } : undefined;
  };
  const taken = newest === o ? [] : (o.turn?.after.signs ?? []).flatMap(({ kind, on }) => {
    if ((kind !== "takes" && kind !== "eats") || !("light" in on) || next.some((b) => b.uid === on.light)) return [];
    const b = here.find((x) => x.uid === on.light) ?? setThere(on.light);
    return b === undefined ? [] : [b];
  });
  const items = [...here.flatMap((b) => next.find((x) => x.uid === b.uid) ?? taken.find((x) => x.uid === b.uid) ?? []), ...[...next, ...taken].filter((b) => !here.some((x) => x.uid === b.uid))];
  return items.map((b) => {
    const held = newest.inner.run.deck.find((c) => (c.uid as unknown as number) === b.uid);
    return { ...b, card: held?.card ?? null, tier: held?.tier ?? 1 };
  });
}

/** A thing beside the course as the page reads it: its look, its number when it grows, its count when it reads one, and what its card says it does. */
export type BesideShown = { readonly uid: number; readonly name: string; readonly card: string | null; readonly look: BuiltLook; readonly n: number | null; /** The lights it is where that grows, and the Cairns it counts as under a Capstone. */ readonly lights: number | null; readonly cairns: number | null; readonly scale: Scale | null; readonly fires: number; readonly does: string };

/** Each thing beside the course on a page, with what the turn's forecast says of it (`CourseTurn.beside`, `scales`). */
export function besideOf(m: Pick<Model, "obs" | "shown" | "view">): readonly BesideShown[] {
  const o = pageObs(m);
  if (o === null) return [];
  const played = playedGame(o.inner);
  const turn: CourseTurn | null = o.turn;
  return besideShown(m).map((b) => {
    const said: Beside | undefined = turn?.beside.find((x) => x.uid === b.uid);
    const printed = b.card === null ? null : cardData(played, b.card), data = printed === null ? null : besideBlocks(keptData(heldOf(o), printed, b.card!));
    const cairns = b.cairns ?? null, lights = b.lights ?? null;
    return { uid: b.uid, name: b.name, card: b.card, look: lookOfData(data), n: b.grows > 0 ? (said?.n ?? b.n) : cairns !== null && cairns > 1 ? cairns : lights, lights, cairns, scale: turn?.scales[b.uid] ?? null, fires: said?.fires.length ?? 0, does: data === null ? "" : doesText(data, b.tier + (b.lift ?? 0), courseTuning(played), b.tier) };
  });
}

/**
 * A card that stands, as the look draws it by its course data: a wall (Ring Wall is one), one that hits when a card beside it does (the Turf Wall), one that turns a foe away (the Swinging Gate), Temper, Struck Lode,
 * Fault Line, Light the Room, a Lampstone, any other spike, each other thing by what it does (`STANDS_BY`), or a plain Cairn. Each of the
 * built things a player meets differs at a glance, and the light that grows is never the Lampstone (LN108).
 */
export function lookOfData(data: CourseCardData | null): BuiltLook {
  if (data === null) return "stands";
  const has = (op: CourseOp["op"]) => data.ops.some((x) => x.op === op);
  if (data.body !== undefined) return `body:${data.body}`;
  if (data.wall !== undefined) return data.wall.turns === true ? "hurdle" : has("strikeOff") ? "turf" : "wall";
  if (has("edgeTier")) return "temper";
  if (has("loose") || has("oreHits")) return "lode";
  if (has("carryStatus")) return "fault";
  if (readsLights(data)) return "light-room";
  if (has("light")) return "lamp";
  for (const { op } of data.ops) if (STANDS_BY[op] !== undefined) return STANDS_BY[op];
  if (data.kind === "spike") return "spike";
  // The one Cairn that puts something on a foe is driven into him (the Wedge Cairn).
  return data.feeds === "cairn" && has("status") ? "wedge" : "stands";
}

/** What a thing that stands is drawn as, by the word on its card that no other has (skin/stands.ts; 2026-12-24, as asked: all of them were drawn as the Cairn's three stones). */
const STANDS_BY: { readonly [K in CourseOp["op"]]?: BuiltLook } = {
  roll: "cart", oreExtra: "cart", marks: "marks", shine: "flaw", freeze: "frost", balance: "rocking", blockTimes: "counting", halfGuard: "standing", digSeam: "digging",
  heap: "heaped", rework: "anvil", hitBack: "buttress", unbatter: "gatepost", rebuild: "rebuild", countDouble: "mirror", oreAgain: "heart", statusLifts: "breaker", statusOnHits: "brittle",
};

/** A card that stands, as the look draws it, by its content id (`lookOfData`). */
export function standsLook(card: string | null, o: Observation): BuiltLook {
  return lookOfData(card === null ? null : cardData(playedGame(o), card));
}

/** What stands on a block as the look draws it: what fell off the King's house as that, a wall lying flat, else as its card is drawn. */
export function builtLook(s: NonNullable<CourseView["blocks"][number]["stands"]>, card: string | null, o: Observation): BuiltLook {
  if (s.piece !== undefined) return `house:${PIECES[s.piece]!}`;
  const own = standsLook(card, o);
  if (!s.wall || own.startsWith("body:")) return own;
  if (own === "turf") return s.flat ? "turf-flat" : "turf";
  return s.flat ? "wall-flat" : own === "hurdle" ? "hurdle" : "wall";
}

/**
 * The row drawn on the blocks now. At rest and while a lay or a lift replays: the presented view's row. Once a Work has
 * fired: the step's first page's row (the view's is cleared at the Work's end), each card while still in the presented
 * hand; a card that stands is drawn built once its fire has come, until the step settles on the new course.
 */
export function rowShown(m: Pick<Model, "obs" | "shown" | "view">): { readonly laid: readonly Laid[]; readonly built: readonly Laid[] } {
  const o = pageObs(m);
  if (o === null) return { laid: [], built: [] };
  const v = m.view;
  const fired = v?.fired ?? 0;
  const inHand = new Set((v?.inner.encounter?.hand ?? []).map((h) => h.uid as unknown as number));
  if (fired === 0) {
    const row = v?.row ?? o.row;
    return { laid: v === null ? row : row.filter((l) => inHand.has(l.uid)), built: [] };
  }
  const fires = o.turn?.fires ?? [];
  const firedUids = new Set(fires.slice(0, fired).map((f) => f.uid));
  // Once the Work's turn has ended, nothing laid is on its block: a laid card discarded at the turn's end and drawn
  // again as the next turn starts is a hand card, not a laid one (the motion unit's finding 1; T7 integrator,
  // 2026-12-09).
  const workTurn = encounterOf(o.inner)?.turn;
  const nowTurn = v?.inner.encounter?.turn;
  const ended = workTurn !== undefined && nowTurn !== undefined && nowTurn !== workTurn;
  const played = playedGame(o.inner);
  const dataOf = (uid: number): CourseCardData | null => {
    const card = o.inner.run.deck.find((c) => (c.uid as unknown as number) === uid)?.card;
    return card === undefined ? null : cardData(played, card);
  };
  const stands = (uid: number): boolean => {
    const k = dataOf(uid)?.kind;
    return k === "stands" || k === "spike";
  };
  // A thing the Work moves beside the course (a Lampstone, Temper, Light the Room) leaves its block once every fire is
  // done: the Work's `beside` comes next, and the column draws it there (`besideShown`; ask T4-beside).
  const done = fired >= fires.length;
  const t = courseTuning(played);
  const leaves = (uid: number): boolean => {
    const d = dataOf(uid);
    return d !== null && goesBeside(d, t);
  };
  return {
    laid: ended ? [] : o.row.filter((l) => inHand.has(l.uid)),
    built: o.row.filter((l) => !inHand.has(l.uid) && firedUids.has(l.uid) && stands(l.uid) && !(done && leaves(l.uid))),
  };
}

/**
 * The block lit now: the one the Work being replayed fired last, or the wall's that hits a foe since (2026-12-22); null at rest, and null once the turn has ended (a card
 * the Work does not take off the course, one neither standing nor used up, has left the presented hand for the discard).
 */
export function firingAt(m: Pick<Model, "obs" | "shown" | "view">): number | null {
  const fired = m.view?.fired ?? 0;
  const o = pageObs(m);
  const enc = encounterOf(o?.inner ?? null);
  if (fired === 0 || o === null || enc === null) return null;
  const inHand = new Set((m.view?.inner.encounter?.hand ?? []).map((h) => h.uid as unknown as number));
  const played = playedGame(o.inner);
  const discarded = enc.hand.some((h) => {
    const d = cardData(played, h.card);
    return !inHand.has(h.uid as unknown as number) && d?.kind !== "stands" && d?.kind !== "spike" && d?.usedUp !== true;
  });
  const wall = m.view?.wallHits;
  return discarded ? null : ((wall?.turn === enc.turn ? wall.at : null) ?? o.turn?.fires[fired - 1]?.at ?? null);
}

/**
 * Who a Work's noise wakes; `ahead`, the boss he goes on to wait with, where that Work ends the fight first, and `joins`,
 * what he makes of one who waits there already; `held`, a braced door keeps him out until the next turn starts.
 */
export type Wakes = NonNullable<NoiseView["next"]> & { readonly ahead: string | null; readonly joins: Heavier | null; readonly held: boolean; /** She has thrown him a bone: what he hits the front foe for in her place next turn, null where his move does not say. */ readonly blow?: number | null };

/**
 * Who the Work as laid wakes, or null where it wakes nobody. A Work that ends the fight wakes him for the act's boss
 * (2026-12-22, noise/waits.ts), and for nobody in the boss's own fight (T7 r5 fixer, 2026-12-09, looker-rules 1: a winning
 * row's rim and face said "It comes in a turn or two", and the Work said it never came).
 */
export function wakesOf(after: Pick<Outcome, "won" | "noise" | "came"> | null | undefined): Wakes | null {
  const n = after?.noise ?? null;
  const woke = n?.woke ?? null;
  if (n === null || woke === null || (after!.won && n.ahead === null)) return null;
  return { ...woke, ahead: after!.won ? n.ahead : null, joins: after!.won ? (n.joins.at(-1) ?? null) : null, held: !after!.won && n.owed !== null, ...(n.bone === undefined ? {} : { blow: after!.came.find((c) => c.blow !== undefined)?.blow ?? null }) };
}

/**
 * Where who goes on ahead ends up, after "it goes on ahead". Regression (a fresh player, 2026-12-23): with a Lake Eel waiting
 * already the tip promised a Crawler beside him, and what came was the Eel, heavier.
 */
export const aheadWords = (boss: string, joins: Heavier | null, as = ""): string => (joins === null ? ` and joins ${boss}${as}.` : `. ${heavierWords(joins, `with ${boss}`)}.`);

const TIMES_OVER = ["", "once", "twice", "three times"];
/** What the Work as laid wakes, in words, over who is waking. `waves`: how often over the dark hears it, and `more`: the health they give him past the one that wakes him. */
export const wakeWords = (w: Pick<Wakes, "kind" | "name" | "hp" | "ahead" | "joins" | "held"> & Partial<Pick<Wakes, "blow" | "rise">>, { waves, more }: { readonly waves: number; readonly more: number } = { waves: 1, more: 0 }, { he, him, He } = calledOf(w.kind)): { readonly title: string; readonly line: string } => ({
  title: `This Work wakes ${him}`,
  // "One of the King's Folk", never "a King's Folk" (noise/index.ts `oneOf`; ask T4-pack-names).
  // 2026-12-22 (a first player dug six ore in one Work, his number went from 16 to 21, and nothing on the page said why).
  line: `${more > 0 ? `Heard ${TIMES_OVER[waves] ?? `${waves} times`} over: ${he} wakes with ${more} more health. ` : ""}${oneOf(w.name).replace(/^./, (c) => c.toUpperCase())} (${w.hp} health${(w.rise ?? 0) > 0 ? `, each hit ${w.rise} harder` : ""}) ${w.ahead !== null ? `is awake as the fight is won, so ${he} goes on ahead${aheadWords(w.ahead, w.joins)}` : w.held ? `is awake, and your door holds ${him} until next turn. ${He} ${w.blow === undefined ? "strikes" : "hits the front foe"} the turn after.` : w.blow === undefined ? "comes in as the Work ends, and strikes next turn." : `comes in behind the others as the Work ends, and hits the front foe${w.blow === null ? "" : ` for ${w.blow}`} from next turn.`}`,
});

/** The card laid on the seam's face that will stand there and cover it, or null (synthesis 2.9, promise 19). */
export function faceCoverCard(o: DelveObs): { readonly uid: number; readonly name: string } | null {
  const turn = o.turn;
  const face = turn?.course.blocks.find((b) => b.face);
  if (turn === null || face === undefined) return null;
  const laid = o.row.find((l) => l.at <= face.at && l.at + (turn.widths[l.uid] ?? 1) - 1 >= face.at);
  const card = laid === undefined ? undefined : o.inner.run.deck.find((c) => (c.uid as unknown as number) === laid.uid);
  // What the forecast's Work leaves standing there (`Outcome.onFace`): a Lampstone, Temper and Light the Room move beside
  // the course after their Work, a wall or a Cairn keeps its block (rule course.stands; standing.ts `goesBeside`). The
  // page kept a rule of its own, every light on the Fell only, and said a light laid there covers the seam where the
  // Work moved it off (LN106, the owner's LN87; yard/notes/delve-why/fix-face-cover.patch).
  return laid !== undefined && card !== undefined && turn.after.onFace === laid.uid ? { uid: laid.uid, name: cardLabel(card) } : null;
}

/** The name of the card laid on the seam's face that will stand there and cover it, or null. */
export const faceCover = (o: DelveObs): string | null => faceCoverCard(o)?.name ?? null;

/**
 * Each wall laid in the row as laid whose Work leaves it standing with other health than its face shows, by its block:
 * fired twice, it is built and then mended (T7 r5 fixer, 2026-12-09, looker-rules 6: Once More, then a Drystone
 * Wall: the face said 10 +5, and the wall stood with 15, which nothing showed), or that the foes bring down and a
 * Rebuild gives back (2026-12-22).
 */
export function laidWalls(o: DelveObs): ReadonlyMap<number, Outcome["walls"][number] & { readonly name: string }> {
  const turn = o.turn;
  const out = new Map<number, Outcome["walls"][number] & { readonly name: string }>();
  if (turn === null) return out;
  const played = playedGame(o.inner);
  const t = courseTuning(played);
  for (const l of o.row) {
    const card = o.inner.run.deck.find((c) => (c.uid as unknown as number) === l.uid);
    const wall = card === undefined ? undefined : cardData(played, card.card)?.wall;
    const fires = turn.fires.filter((f) => f.uid === l.uid);
    const after = turn.after.walls.find((w) => w.at === l.at);
    if (card === undefined || wall === undefined || fires.length === 0 || after === undefined) continue;
    if (after.back > 0 || after.robbed !== undefined || after.health !== sizeAt(t, wall.health, Math.max(...fires.map((f) => f.tier)))) out.set(l.at, { name: cardLabel(card), ...after });
  }
  // A piece of the King's house stands where it fell on a card (2026-12-28).
  for (const { block } of fellOnCards(turn.after.signs)) {
    const after = turn.after.walls.find((w) => w.at === block);
    if (after !== undefined) out.set(block, { name: PIECE, ...after });
  }
  return out;
}

/**
 * The lowest tier a card digs this seam at (2.9: no more than the tuning's `digReach` below the seam's metal), or null
 * when the starter's tier already digs it, so the face need not say.
 */
export function digFloor(o: DelveObs, course: Pick<CourseView, "seam">): number | null {
  const played = playedGame(o.inner);
  const least = course.seam.metal - courseTuning(played).digReach;
  return least <= (played.content.tuning.starterTier ?? 1) ? null : least;
}

/** A digging card laid on the seam's face too soft to dig it: its uid and name, the tier it fires at, the seam's metal. */
export type Soft = { readonly uid: number; readonly name: string; readonly tier: number; readonly metal: number; /** It has no hit to make instead (a deal's card). */ readonly hitsNone?: true };

/** The card laid over the seam's face in the row as laid, with its card, or null; where the ore is dug from any block (`seam.all`), the laid card asked about. */
function onFace(o: DelveObs, uid?: number): { readonly turn: CourseTurn; readonly uid: number; readonly card: string; readonly name: string } | null {
  const turn = o.turn;
  const all = turn?.course.seam.all === true, face = turn?.course.blocks.find((b) => b.face);
  if (turn === null || (!all && face === undefined)) return null;
  const laid = o.row.find((l) => (all ? l.uid === uid : l.at <= face!.at && l.at + (turn.widths[l.uid] ?? 1) - 1 >= face!.at));
  const card = laid === undefined ? undefined : o.inner.run.deck.find((c) => (c.uid as unknown as number) === laid.uid);
  return laid === undefined || card === undefined ? null : { turn, uid: laid.uid, card: card.card, name: cardLabel(card) };
}

/** The keepsakes the run holds, by id, as the Work's rules carry them (course/keepsakes.ts `withHeld`). */
const heldOf = (o: DelveObs): readonly string[] => o.inner.run.relics.map((r) => r.relic as string);

/**
 * The starter's cards that dig the seam under the keepsakes `held` (course/keepsakes.ts `keptData`), as the face's words
 * name them: "A Pick or a Mattock"; "" when none does. A4 r2 fixer (2026-12-19; LN443): under Stamp a Pick digs
 * no more, and the face said a Pick laid there digs.
 */
function diggersNamed(played: typeof game, held: readonly string[]): string {
  const names = Object.values(played.content.cards).flatMap((d) => {
    const printed = d.rarity === "starter" ? cardData(played, d.id) : null;
    return printed !== null && keptData(held, printed, d.id).digs !== undefined ? [d.name] : [];
  });
  return names.length === 0 ? "" : `A ${names.join(" or a ")}`;
}

/** The face's diggers with no keepsake held: "A Pick or a Mattock". */
export const STARTER_DIGGERS = diggersNamed(game, []);

/** The face's diggers for the run as it stands (`diggersNamed`). */
export const faceDiggers = (o: DelveObs): string => diggersNamed(playedGame(o.inner), heldOf(o));

/**
 * The card laid on the seam's face that digs but fires at no tier that reaches the seam's metal, and the tier it fires
 * at: it hits instead (2.9). Null when none is laid there, it digs in the Work as laid, it reaches, or it never fires
 * (T7 r5 fixer, 2026-12-09, looker-rules 2, looker-first-timer F1: a slate Pick on the Salt's salt-iron face hit for 5,
 * while the face said a Pick laid there digs). A4 r2 fixer (2026-12-19; LN446): by the module's own rule of who digs
 * (course/keepsakes.ts `keptData`, ops/dig.ts `canDig`), so the Deep Drill, which digs a seam of any metal, is never too
 * soft, and a Pick under Stamp, which digs no more, is no card too soft but one that hits.
 */
export function faceSoft(o: DelveObs, uid?: number): Soft | null {
  const on = onFace(o, uid);
  if (on === null) return null;
  const { turn } = on;
  const played = playedGame(o.inner);
  const printed = cardData(played, on.card);
  const fires = turn.fires.filter((f) => f.uid === on.uid);
  if (printed === null || fires.length === 0 || (turn.dug[on.uid] ?? []).some((n) => n > 0)) return null;
  // The card as the Work lays it under the keepsakes held (course/keepsakes.ts `keptRow`).
  const data = keptData(heldOf(o), printed, on.card);
  const t = courseTuning(played);
  const metal = turn.course.seam.metal;
  if (data.digs === undefined || fires.some((f) => canDig(data, f.tier, t, metal))) return null;
  return { uid: on.uid, name: on.name, tier: Math.max(...fires.map((f) => f.tier)), metal, ...(data.ops.some((op) => op.op === "hit") ? {} : { hitsNone: true as const }) };
}

/**
 * The digging card on the face in the Work as laid: the ore its fires take, and how many of its fires hit instead,
 * the seam dry by then or the fire too soft for it (2.9: a card that cannot dig does as written). Null when it digs
 * nothing. A card fired twice whose first fire empties the seam hits with its second (T7 r6 fixer, 2026-12-09,
 * looker-rules 3: the face said "instead of hitting" and the Mattock's second fire struck the stone for 12).
 *
 * A4 r2 fixer (2026-12-19; LN446, LN457): the ore each fire takes is the preview's own (CourseTurn `dug`), not a dig
 * sized here from the card's printed digs and the seam's ore before the Work. That dig said a Pick dug under
 * Stamp, that the Deep Drill hit where it digs any metal, and counted the ore the seam held before a Digging Cairn added to it or
 * Strip the Seam, or a Pick after Follow the Vein, dug it first (142 of 360 rows).
 */
export function digFires(o: DelveObs, uid?: number): FaceDig | null {
  const on = onFace(o, uid);
  return on === null ? null : digOf(o, on.uid);
}

/** The ore the card or thing `uid` takes in the Work as laid, from wherever it lies or stands, or null for none. */
function digOf(o: DelveObs, uid: number): FaceDig | null {
  const fires = o.turn?.dug[uid] ?? [], took = fires.reduce((a, n) => a + n, 0), more = o.turn?.shaken.find((x) => x.uid === uid);
  if (took === 0) return null;
  const card = o.inner.run.deck.find((c) => (c.uid as unknown as number) === uid)?.card, blast = blastName(o);
  // Only a dig that takes the place of the card's hit leaves a hit where it digs nothing (a Pick, not a Digging Cairn).
  const instead = card !== undefined && keptData(heldOf(o), cardData(playedGame(o.inner), card)!, card).digs !== undefined;
  return { took, hits: instead ? fires.filter((n) => n === 0).length : null, ...(blast === null ? {} : { blast }), ...(more === undefined ? {} : { more }) };
}

/**
 * Who digs in the Work as laid with nothing at the ore to say it, by its first block: a thing that stands, and on a phone, whose tiles hold no words, a card
 * laid. Regression (a player on a phone, 2026-12-28): a Digging Cairn on the first block took 3 ore, and later 7, and the ore said what was left of it as ever.
 */
export function digsAfar(o: DelveObs, phone: boolean): ReadonlyMap<number, FaceDig> {
  const { turn } = o, out = new Map<number, FaceDig>(), at = onFace(o)?.uid;
  if (turn === null) return out;
  const stand = turn.course.blocks.flatMap((b) => (b.stands === null ? [] : [{ uid: b.stands.uid, at: b.at }]));
  for (const x of [...(phone ? o.row : []), ...stand]) {
    const dig = x.uid === at || [...out.keys()].some((k) => turn.course.blocks[k]?.stands?.uid === x.uid) ? null : digOf(o, x.uid);
    if (dig !== null && !out.has(x.at)) out.set(x.at, dig);
  }
  return out;
}

/** What `digFires` says of a dig: the ore it takes, and how often the card hits in its place, or null for one that never does; `blast`: whose blast that ore goes up in. */
export type FaceDig = { readonly took: number; readonly hits: number | null; readonly blast?: string; /** What a keepsake shakes loose beside it (2026-12-28: "+7" stood there and 9 came). */ readonly more?: { readonly n: number; readonly by: string } };

/**
 * The laid card in whose blast the ore of this Work goes up (Burst the Vein), by its name, or null. Read off the preview, so
 * a Work that ends the fight before the blast keeps its ore (2026-12-22: the hovers said that ore is hers when she wins).
 */
export function blastName(o: DelveObs): string | null {
  const played = playedGame(o.inner);
  const laid = o.inner.run.deck.filter((c) => o.turn?.counted[c.uid as unknown as number] !== undefined && o.row.some((x) => x.uid === (c.uid as unknown as number)));
  return laid.find((c) => cardData(played, c.card)?.ops.some((op) => op.op === "hitPer" && op.burns === true))?.name ?? null;
}
