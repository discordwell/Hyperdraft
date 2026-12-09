// What the fight's page and the stage read off the model (the T7 fight unit, 2026-12-09; shape.tsx is the contract): the
// fight's layout in the design box, who stands on the stage (`sceneOf`), each figure's plate, intent and marks, a hand
// card's face, the forecast's marks on each block, and where a dropped card would be laid. One layout for the stage and
// the page, so a plate always stands under its figure and a laid card in its block. Pure: no React, so the client's
// tests read it in Node.
//
// The page, top to bottom (synthesis 2.1 to 2.3): the run bar; the stage, Wren on the left and the foes toward the
// right, the rim of the light at the right edge where told arrivals wait; the plates under the figures' feet; the course
// along the floor from Wren toward the foes, the Work at its far end; the hand under it, between its piles.

import type { CardFaceView, EncounterView, EnemyView, IntentView, Observation, PartView, Statuses } from "../../../packages/core/src/index.ts";
import { gameForRun } from "../../../packages/core/src/index.ts";
import type { ActionKey, CardFace, DesignBox, FigureId, Intent, IntentChip, PlateModel, Rect, Size, StageFigure, StageScene, StatusChip, Weight } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { cardData } from "../mechanics/course/data.ts";
import { cardText, tierName } from "../mechanics/course/words.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { digAt, reachesSeam, sizeAt } from "../mechanics/course/tiers.ts";
import type { CourseCardData, CourseOp, CourseTuning, Size as OpSize, Who } from "../mechanics/types.ts";
import { figureAspect, look } from "./art.tsx";
import type { BuiltLook, CourseTurn, CourseView, DelveObs, Fire, GlyphName, Laid, Material, Model, NoiseView, Place, Spot } from "./shape.tsx";
import { HERO, foeFigure, toldFigure } from "./shape.tsx";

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

/** The noise's view of the fight on a page, or null for a fight with none. */
export function noiseOf(o: DelveObs | null): NoiseView | null {
  if (o === null) return null;
  if (o.turn !== null) return o.turn.noise;
  const v = encounterOf(o.inner)?.mech?.["noise"];
  return v === undefined ? null : (v as unknown as NoiseView);
}

/** The pack as this run plays it (a variant's numbers). */
export const playedGame = (o: Observation) => gameForRun(game, o.run.tuning === null ? {} : { tuning: o.run.tuning.name });

// ---- the layout ---------------------------------------------------------------------------------------------------

/** A figure on the stage: its feet and height, its plate's box and the point its intent stands on, in the design box. */
export type Placed = { readonly id: FigureId; readonly feet: { readonly x: number; readonly y: number }; readonly height: number; readonly plate: Rect; readonly intent: { readonly x: number; readonly y: number } };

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
  readonly bar: Rect;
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
  /** Things that stand beside the course and hold no block (a Lampstone on the Fell), before its first block. */
  readonly beside: Rect;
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
const BAR_H = 36;
const BLOCK_GAP = 6;
const BESIDE_W = 56;
const PLATE_H = 66;
/** The room a plate keeps at its left for the Guard shield (fight.tsx), so the plate never moves when Guard comes. */
export const GUARD_ROOM = 32;
const HERO_PLATE_W = 214;
const FOE_PLATE_W = 214;
const FOE_GAP = 12;
/** The widest place a foe stands in, and how much wider than its place a foe's figure may stand. */
const FOE_SLOT_MAX = 400;
/**
 * The narrowest place a foe stands in while the stage has room to its left: a crowded fight's foes move toward Wren
 * before their plates grow too narrow for their health (T7 r2 fixer, 2026-12-09, looker-screen 4: at 1024 by 768 a
 * pack of four stood in places 122 px wide, and a plate's "250/250" and its bar ran 16 px out of the plate).
 */
const FOE_SLOT_MIN = 160;
const FOE_SPREAD = 1.15;
/** The rim's least width: room for a told arrival a person can make out at 1024 by 768. */
const RIM_MIN = 110;

/**
 * How wide each figure stands for its height (art.tsx `figureAspect`): the foes left to right, then the arrivals told;
 * and which foes are an elite or a boss (`heavy`), that may fill their place.
 */
export type FigureShapes = { readonly foes?: readonly number[]; readonly told?: readonly number[]; readonly heavy?: readonly boolean[] };

/**
 * A common foe stands no larger than it would in a pack of this many, whatever stands beside it: its size says what it
 * is, never how many stand (T7 r2 fixer, 2026-12-09, looker-first-timer F3, looker-rules 9: a wolf the noise called into
 * a one-foe fight stood half the stage long, larger than the elite beside it, and grew once the elite fell).
 */
const COMMON_PACK = 3;
const PILE_W = 78;
const RIGHT_COL = 96;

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
 * The fight's layout for a box, the foes standing now (left to right), the arrivals told, and the course's length. A
 * block keeps its size whatever the length (it is sized for the course's cap), so a prop that widens the course moves
 * nothing but Work. `cap`: the most blocks a course holds (8.1).
 */
export function fightLayout(box: Pick<DesignBox, "size">, foes: readonly number[], told: number, len: number, cap = 8, shapes: FigureShapes = {}, pack = 0): FightLayout {
  const { w: W, h: H } = box.size;
  const fx = clamp01((W - 1024) / 416);
  const fy = clamp01((H - 768) / 132);
  const bar: Rect = { x: 0, y: 0, w: W, h: BAR_H };
  // The hand's band.
  const card = { w: Math.round(lerp(96, 112, fy)), h: 0 };
  card.h = Math.round(card.w * 1.4);
  const bandTop = H - 10 - card.h - 14;
  // The course: blocks sized so the cap fits the width with Work at its end, no taller than the height allows.
  const workW = Math.round(lerp(124, 150, fx));
  const workGap = 14;
  const fit = (W - 2 * EDGE - BESIDE_W - 8 - workW - workGap - (cap - 1) * BLOCK_GAP) / cap;
  const block = Math.floor(Math.min(fit, lerp(96, 112, fy)));
  const marks = 26;
  const cell = Math.round(block * 1.3);
  const courseTop = bandTop - 8 - marks - cell;
  const course: CourseBox = { x: EDGE + BESIDE_W + 8, y: courseTop, block, gap: BLOCK_GAP, marks, cell };
  const n = Math.max(1, Math.min(len, cap));
  const end = courseEnd(course, n);
  const work: Rect = { x: end + workGap, y: course.y + marks + Math.round((cell - 64) / 2), w: workW, h: 64 };
  const beside: Rect = { x: EDGE, y: course.y + marks + cell - block, w: BESIDE_W, h: block };
  // The plates under the feet, and the stage above them.
  const plateTop = courseTop - 6 - PLATE_H;
  const ground = plateTop - 8;
  const stage: Rect = { x: 0, y: BAR_H, w: W, h: ground + 8 - BAR_H };
  const room = ground - BAR_H;
  const place = (id: FigureId, x: number, height: number, plateW: number): Placed => ({
    id,
    feet: { x, y: ground },
    height,
    plate: { x: Math.round(x - plateW / 2), y: plateTop, w: Math.round(plateW), h: PLATE_H },
    intent: { x, y: ground - height - 10 },
  });
  // Past the light: the stage's right edge.
  const rimW = Math.round(Math.max(W * 0.085, RIM_MIN));
  const rim: Rect = { x: W - EDGE - rimW, y: BAR_H, w: rimW, h: ground - BAR_H };
  // Wren stands over the course's start; the foes share the stage's right part, each in a place of its own across it,
  // inside the rim. A foe stands at a person's height unless its figure is too wide for its place: then it is as tall
  // as its place lets it be, a little wider than the place, so a pack reads as a pack and never as one beast. A place is
  // sized for the most foes the fight stands at once (`pack`), so a foe keeps its size when the others fall (T7 r1 p1
  // fixer, 2026-12-09, looker-first-timer F7: the third wolf came in alone at twice the size of the two before it).
  const heroX = Math.max(Math.round(W * 0.13), EDGE + HERO_PLATE_W / 2);
  const k = Math.max(1, foes.length);
  const to = rim.x - 8;
  const most = Math.max(k, pack);
  const from = (to - W * 0.4) / most >= FOE_SLOT_MIN ? W * 0.4 : Math.max(heroX + HERO_PLATE_W / 2 + FOE_GAP, to - most * FOE_SLOT_MIN);
  const slot = Math.min(FOE_SLOT_MAX, (to - from) / most);
  const plateW = Math.min(FOE_PLATE_W, slot - FOE_GAP);
  const first = from + (to - from - k * slot) / 2 + slot / 2;
  const heroH = Math.min(300, room * 0.74);
  const foeH = Math.min(280, room * 0.68);
  const fits = (full: number, room: number, aspect: number | undefined): number => Math.round(Math.min(full, (room * FOE_SPREAD) / Math.max(0.1, aspect ?? 1)));
  const common = Math.min(slot, (to - from) / Math.max(most, COMMON_PACK));
  const figures = [place(HERO, heroX, heroH, HERO_PLATE_W), ...foes.map((uid, i) => place(foeFigure(uid), first + i * slot, fits(foeH, shapes.heavy?.[i] === true ? slot : common, shapes.foes?.[i]), plateW))];
  // Each arrival told stands inside the rim, wholly in the window: the first at the window's edge, each later one a step
  // toward the light, all of them narrower the more there are (T7 r1 fixer, 2026-12-09, the verifier's finding 3: sized
  // to twice the rim and centred on it, a told wolf stood half off the window and over the last foe).
  const stepIn = told <= 1 ? 0 : Math.min(24, rimW / (2 * (told - 1)));
  const toldW = rimW - (told - 1) * stepIn;
  const waiting = Array.from({ length: told }, (_, i) => {
    const height = Math.round(Math.min(foeH * 0.7, toldW / Math.max(0.1, shapes.told?.[i] ?? 1)));
    return place(toldFigure(i), rim.x + rimW - toldW / 2 - i * stepIn, height, rimW);
  });
  // The band: the draw pile at the left, the hand, the discard and used-up piles and UNDO at the right.
  const pile = (x: number, y: number): Rect => ({ x, y, w: PILE_W, h: 30 });
  const right = W - EDGE - RIGHT_COL;
  const hand: Rect = { x: EDGE + PILE_W + 12, y: bandTop + 14, w: right - 12 - (EDGE + PILE_W + 12), h: card.h };
  return {
    size: box.size,
    bar,
    stage,
    ground,
    bandTop,
    figures,
    told: waiting,
    rim,
    course,
    beside,
    work,
    hand,
    card,
    piles: { draw: pile(EDGE, bandTop + 18), discard: pile(right, bandTop + 18), exhausted: pile(right, bandTop + 54) },
    undo: { x: right, y: bandTop + 92, w: 48, h: 40 },
  };
}

/**
 * How far a card of the fan may lie over the card to its left: a narrow card's frame and padding, inside which its face
 * draws nothing.
 */
export const FAN_COVER = 6;

/**
 * The hand's cards' boxes inside the hand's rect: centred, side by side. Once they do not fit, they overlap as a fan
 * does, each over its left neighbour's frame and no further: a hand too full for that draws its cards smaller, so no
 * card's name or numbers lie under the next (T7 r2 fixer, 2026-12-09, looker-screen 2: ten cards at 1024 by 768 stood
 * 78 px apart, and each card's right 18 px, its dig, its hit and the end of its name, lay under the next card).
 */
export function handSlots(l: Pick<FightLayout, "hand" | "card">, n: number): readonly Rect[] {
  if (n <= 0) return [];
  const fanned = (w: number): number => (n === 1 ? 0 : Math.min(w + 8, (l.hand.w - w) / (n - 1)));
  const w = n === 1 || fanned(l.card.w) >= l.card.w - FAN_COVER ? l.card.w : Math.floor((l.hand.w + (n - 1) * FAN_COVER) / n);
  const h = w === l.card.w ? l.card.h : Math.round(w * 1.4);
  const step = fanned(w);
  const span = step * (n - 1) + w;
  const x0 = Math.round((l.hand.w - span) / 2);
  const y = Math.round((l.card.h - h) / 2);
  return Array.from({ length: n }, (_, i) => ({ x: Math.round(x0 + i * step), y, w, h }));
}

// ---- the stage ----------------------------------------------------------------------------------------------------

/** How heavy a foe moves, by its role. */
export function weightOf(def: string): Weight {
  const role = game.content.enemies[def as keyof typeof game.content.enemies]?.role;
  return role === "boss" ? "boss" : role === "elite" ? "heavy" : "medium";
}

/** The foes the replay has brought in (none before the fight's start folds in), in the observation's order. */
export function standing(m: Pick<Model, "obs" | "shown" | "view">): readonly EnemyView[] {
  const enc = encounterOf(pageObs(m)?.inner ?? null);
  const v = m.view?.inner.encounter ?? null;
  if (enc === null || v === null) return [];
  return enc.enemies.filter((e) => v.enemies.some((x) => x.uid === e.uid));
}

/**
 * The fight's layout for a model: every foe of the page's fight, the arrivals told, and the course's length. Each foe's
 * place is kept for it from the page's first frame, standing or still to come, so a foe that walks in never moves one
 * already standing (T7 integrator, 2026-12-09: laid out by the foes standing, the first wolf stood alone at the middle,
 * then slid aside when the second came, while its plate already stood at its last place: gfx:input's start spec).
 */
export function layoutOfModel(m: Pick<Model, "obs" | "shown" | "view">, box: Pick<DesignBox, "size">): FightLayout {
  const o = pageObs(m);
  const told = noiseOf(o)?.told.length ?? 0;
  const enc = encounterOf(o?.inner ?? null);
  const foes = enc?.enemies ?? [];
  const shapes: FigureShapes = { foes: foes.map((e) => figureAspect(look.figureArt(e.enemy))), told: (noiseOf(o)?.told ?? []).map((t) => figureAspect(look.figureArt(t.kind))), heavy: foes.map((e) => weightOf(e.enemy) !== "medium") };
  return fightLayout(box, foes.map((e) => e.uid as unknown as number), told, courseOf(o)?.len ?? 4, courseCap(o), shapes, o === null || enc === null ? 0 : packOf(o, enc));
}

/** The most foes a fight stands at once as written: the room's foes and every wave it brings in. */
export function packOf(o: DelveObs, enc: EncounterView): number {
  const c = playedGame(o.inner).content.cases[enc.case.id];
  return c === undefined ? 0 : c.enemies.length + c.waves.reduce((n, w) => n + w.enemies.length, 0);
}

/** The most blocks a course holds, as the run's tuning says (8.1). */
function courseCap(o: DelveObs | null): number {
  return o === null ? 8 : courseTuning(playedGame(o.inner)).cap;
}

/**
 * What the stage stands now (Views.stage): Wren, each foe the replay has brought in (dark while it stands unlit on the
 * Fell), and each arrival the noise has told, waiting dark past the light. Null off a fight.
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
  const unlitOnFell = (uid: number) => place === "fell" && course?.foes.find((f) => f.uid === uid)?.lit === false;
  const figures: StageFigure[] = l.figures.flatMap((f): StageFigure[] => {
    if (f.id === HERO) return [{ id: f.id, art: "hero", faces: "right", feet: local(f.feet), height: f.height, weight: "medium", kind: "fighter", dark: false }];
    // A foe the replay has not brought in yet keeps its place and is not drawn.
    const e = foes.find((x) => foeFigure(x.uid as unknown as number) === f.id);
    return e === undefined ? [] : [{ id: f.id, art: look.figureArt(e.enemy), faces: "left", feet: local(f.feet), height: f.height, weight: weightOf(e.enemy), kind: "fighter", dark: unlitOnFell(e.uid as unknown as number) }];
  });
  const told = noiseOf(o)?.told ?? [];
  const waiting: StageFigure[] = l.told.flatMap((f, i) => {
    const t = told[i];
    return t === undefined ? [] : [{ id: f.id, art: look.figureArt(t.kind), faces: "left", feet: local(f.feet), height: f.height, weight: weightOf(t.kind), kind: "waiting", dark: true }];
  });
  return { rect: l.stage, backdrop: look.backdrop(place), figures: [...figures, ...waiting], acting: null, bandTop: l.bandTop };
}

// ---- plates, intents, statuses and a foe's marks ------------------------------------------------------------------

/**
 * A status's words: the game's own note on it (statuses.ts), as one sentence, under the title that already names it. The
 * note opens with the status's name, for the chassis's text game; under its title that read "RISE / Rise: each point
 * adds..." with no stop (T7 r2 fixer, 2026-12-09, looker-rules 7).
 */
export function statusWords(id: string): string {
  const def = (game.statuses ?? []).find((d) => d.id === id);
  const note = def?.note ?? def?.name ?? id;
  const bare = def !== undefined && note.toLowerCase().startsWith(`${def.name.toLowerCase()}: `) ? note.slice(def.name.length + 2) : note;
  const line = bare.charAt(0).toUpperCase() + bare.slice(1);
  return /[.!?]$/.test(line) ? line : `${line}.`;
}

const lowerFirst = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);

/** A status's chip, its words the game's own note on it (statusWords), never its id. */
export function statusChips(s: Statuses): StatusChip[] {
  const stacks = s as unknown as Readonly<Record<string, number>>;
  return Object.keys(stacks).flatMap((k) => {
    const n = stacks[k] ?? 0;
    if (n <= 0) return [];
    return [{ glyph: k, n, tip: statusWords(k) }];
  });
}

const statusName = (id: string): string => (game.statuses ?? []).find((d) => d.id === id)?.name ?? id;

/** A hit's flags (core PartView `flags`, types.ts HitFlag) as glyphs and their words: what it does to walls and to the course. */
function flagParts(flags: readonly string[]): { readonly glyph: GlyphName; readonly n: number | null; readonly line: string }[] {
  return flags.flatMap((f): { readonly glyph: GlyphName; readonly n: number | null; readonly line: string }[] => {
    if (f === "reach") return [{ glyph: "reach" as GlyphName, n: null, line: "this hit passes your walls" }];
    if (f === "batter") return [{ glyph: "batter" as GlyphName, n: null, line: "this hit strikes walls twice as hard" }];
    if (f === "rime" || f.startsWith("rime:")) {
      const n = f === "rime" ? 1 : Number(f.slice(5));
      return [{ glyph: "rime" as GlyphName, n, line: `freezes ${n === 1 ? "the last free block" : `the last ${n} free blocks`} of your course until after your next turn` }];
    }
    return [];
  });
}

/** One part of an intent as glyphs, each with what it does in words, without the move's name; null for a part with no words of its own. */
function partsOf(p: PartView): { readonly glyph: string; readonly n: number | null; readonly times: number; readonly line: string }[] | null {
  switch (p.part) {
    case "hit":
      return [{ glyph: "hit", n: p.perHit, times: p.hits, line: p.hits > 1 ? `hits you ${p.hits} times for ${p.perHit}` : `hits you for ${p.perHit}` }, ...flagParts(p.flags ?? []).map((x) => ({ ...x, times: 1 }))];
    case "block":
      return [{ glyph: "guard", n: p.amount, times: 1, line: p.to === "self" ? `gains ${p.amount} Guard` : `gives ${p.amount} Guard to the foe beside it` }];
    case "status":
      // A status the foe puts on itself or on you says what it does where it is first met, its intent (T7 r2 fixer,
      // 2026-12-09, looker-first-timer F7: the run's first intent, "Howl: 2 Rise on itself", left Rise unexplained).
      return [{ glyph: p.status, n: p.stacks, times: 1, line: `${p.stacks} ${statusName(p.status)} ${p.on === "you" ? "on you" : p.on === "self" ? "on itself" : "on every foe"}. ${statusName(p.status)}: ${lowerFirst(statusWords(p.status)).replace(/\.$/, "")}` }];
    case "arrives":
    case "call":
      return [{ glyph: "arrive", n: p.arrivals.length, times: 1, line: p.arrivals.length === 1 ? "calls one more in" : `calls ${p.arrivals.length} more in` }];
    case "flees":
      return [{ glyph: "flee", n: null, times: 1, line: "walks out" }];
    case "heal":
      return [{ glyph: "act", n: p.amount, times: 1, line: `heals ${p.amount}` }];
    default:
      return null;
  }
}

/** One part of an intent as chips, each with its own words: the move's name and what this part does. */
function chipsOf(p: PartView, i: IntentView): IntentChip[] {
  const parts = partsOf(p);
  if (parts === null) return [{ glyph: "act", n: null, times: 1, tip: i.text }];
  return parts.map((x) => ({ glyph: x.glyph, n: x.n, times: x.times, tip: `${i.name}: ${x.line}.` }));
}

/**
 * A foe's intent in one sentence, for its figure's hover: the move's name once, then what each part does (T7 r2 fixer,
 * 2026-12-09, looker-rules 7: the Thaw's hover said "Breath of Rime" before each part).
 */
export function intentLine(i: IntentView | null, hidden: boolean): string | null {
  if (hidden) return UNREAD_LINE;
  if (i === null) return null;
  if (i.hesitate) return LOST_LINE;
  const lines = i.parts.flatMap((p) => partsOf(p)?.map((x) => x.line) ?? [i.text]);
  return lines.length === 0 ? null : `${i.name}: ${lines.join(", ")}.`;
}

/** What a lost move's chip says. */
export const LOST_LINE = "It does nothing this turn.";

/** What a hidden intent's stamp says; the dark mark beside it says what the dark costs (marksOf). */
export const UNREAD_LINE = "You can't see what it will do from where you stand.";

/**
 * A foe's intent as chips. While it cannot be seen it is one chip, the print's dashed unread stamp (glyphs.tsx `unread`)
 * with no number: a glyph the screen checks can read, where the shell's own stamp carries none (T7 integrator,
 * 2026-12-09: screen.glyphs failed every Fell frame on "the intent has no chip"; ask T7-unread-chip). Its course words
 * are the marks' (marksOf).
 */
export function intentOf(i: IntentView | null, hidden: boolean): Intent | null {
  if (hidden) return { chips: [{ glyph: "unread", n: null, times: 1, tip: UNREAD_LINE }], unread: false };
  if (i === null) return null;
  // A lost move names no cause: the screen cannot tell a light's shy from a card's stone (ask T7-mech-about), and the
  // move's own name is the chassis's word (T7 r1 p1 fixer, 2026-12-09, looker-rules 2, looker-first-timer F4).
  if (i.hesitate) return { chips: [{ glyph: "lost", n: null, times: 1, tip: LOST_LINE }], unread: false };
  return { chips: i.parts.flatMap((p) => chipsOf(p, i)), unread: false };
}

/** A foe's mark on the course (CourseView.foes): a glyph, a number or none, and its words. */
export type Mark = { readonly glyph: GlyphName; readonly n: number | null; readonly tip: { readonly title: string; readonly line: string } };

/** Where an unlit foe stands, by place, and what that costs (synthesis 2.11; course/words.ts `DARK`). */
const UNLIT: Readonly<Record<Place, { readonly title: string; readonly line: string }>> = {
  fell: { title: "In the dark", line: "You can't see what it will do, and its hits get past your Guard, though walls still stop them. A light you set down lights it." },
  salt: { title: "In the dark", line: "A night thing in the dark is Ravenous: its hits deal more. A light you set down puts it back to sleep." },
  hall: { title: "In the glare", line: "The glare hides what it will do, until a light stands." },
};

/** What a night thing is, by place (synthesis 2.11). */
const NIGHT: Readonly<Record<Place, string>> = {
  fell: "Something the dark woke. The first time a light you set down reaches it, it loses its next move.",
  salt: "Something the dark woke. In the dark its hits deal more, and a light you set down puts it back to sleep.",
  hall: "Something the dark woke.",
};

/**
 * A foe's marks, from the course's view of it: the front one, lit or unlit, a night thing, and what it snaps back for.
 * On the Fell an unlit foe's mark stands beside its unread stamp and says its hits pass Guard.
 */
export function marksOf(f: CourseView["foes"][number] | undefined, place: Place): Mark[] {
  if (f === undefined) return [];
  const out: Mark[] = [];
  if (f.front) out.push({ glyph: "front", n: null, tip: { title: "The front foe", line: "Your hits strike it first, unless a card says otherwise." } });
  out.push(f.lit ? { glyph: "lit", n: null, tip: { title: "Lit", line: "In the light: you see what it will do, and your Guard meets its hits." } } : { glyph: "dark", n: null, tip: UNLIT[place] });
  if (f.night) out.push({ glyph: "night", n: null, tip: { title: "A night thing", line: NIGHT[place] } });
  if (f.snaps > 0) out.push({ glyph: "snap", n: f.snaps, tip: { title: `Snaps back ${f.snaps}`, line: "When a card you lay hits it while no wall stands, it bites back at once." } });
  return out;
}

/** Wren's plate: her health bar's ink is the skin's `hero`. Guard is drawn by the page (GuardShield), not the plate. */
export function heroPlate(hp: number, maxHp: number, statuses: Statuses): PlateModel {
  return { figure: HERO, hp, maxHp, block: 0, owner: "hero", statuses: statusChips(statuses), intent: null };
}

/**
 * How wide the shell's Plate draws its health row at scale `u` (PlateParts.tsx): its padding, "hp/max" (the health at
 * 22u, the most at 14u and no less than 12, on a back padded 4u), the gap, and the bar at its least width of 36.
 */
export function hpRowWidth(u: number, hp: number, max: number): number {
  const numbers = digitsOf(hp) * DIGIT_EM * 22 * u + (1 + digitsOf(max)) * DIGIT_EM * Math.max(12, 14 * u) + 8 * u;
  return 2 * 3 * u + numbers + 6 * u + 36;
}

/**
 * The scale a foe's plate is drawn at: whole when its health row fits, else the largest that fits, so the bar never
 * runs out of the plate (T7 r2 fixer, 2026-12-09, looker-screen 4).
 */
export function plateScale(w: number, hp: number, max: number): number {
  for (let u = 1; u > 0.5; u -= 0.05) if (hpRowWidth(u, hp, max) + 2 <= w) return Math.round(u * 100) / 100;
  return 0.5;
}

/** A foe's plate, its numbers as the replay has folded them; Stowe's bar takes the villain's ink where the skin has one. */
export function foePlate(e: EnemyView, now: { readonly hp: number; readonly statuses: Statuses } | null, villain: boolean): PlateModel {
  return { figure: foeFigure(e.uid as unknown as number), hp: now?.hp ?? e.hp, maxHp: e.maxHp, block: 0, owner: villain ? "villain" : "enemy", statuses: statusChips(now?.statuses ?? e.statuses), intent: intentOf(e.intent, e.intentHidden === true) };
}

// ---- a foe's status line --------------------------------------------------------------------------------------------

/**
 * The status line inside a plate: under the health line, the shell's Plate's own row (its padding of 3, the health line
 * of 24, the gap of 5), to the plate's foot. A foe's statuses and its marks on the course stand here, under it (L74: a
 * status is a chip under its owner; T7 r1 p1 fixer, 2026-12-09, the lookers' rules 8, screen 1 and 6, first-timer F5:
 * the marks stood beside the intent over the head, where "snaps back 6" read as a second hit and three foes' heads ran
 * together at 1024 by 768).
 */
export function statusLine(plate: Rect): Rect {
  return { x: plate.x + 3, y: plate.y + 32, w: plate.w - 6, h: plate.h - 32 };
}

/** The gap between chips on a status line. */
export const LINE_GAP = 3;
/** A digit's width in the display face, as a share of its size. */
const DIGIT_EM = 0.62;

/** A chip's width at scale `u`, as the shell's ChipFace draws it: its frame, its padding, its glyph, and a number of `digits` (0: none). */
export function chipWidth(u: number, digits: number): number {
  return 2 * 1.5 * u + 2 * 5 * u + Math.max(12, 20 * u) + (digits === 0 ? 0 : 2 * u + digits * DIGIT_EM * 18 * u);
}

/** A mark's width at scale `u`, as fight.tsx `MarkView` draws it on the plate's paper: no frame, a little padding, its glyph and its number. */
export function markWidth(u: number, digits: number): number {
  return 2 * 2 * u + Math.max(12, 20 * u) + (digits === 0 ? 0 : 2 * u + digits * DIGIT_EM * 18 * u);
}

/** A chip's height at scale `u`. */
export const chipHeight = (u: number): number => Math.max(26 * u, Math.max(12, 20 * u) + 2 * u + 3 * u);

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

/** One item of a status line: its width at a scale. */
export type LineItem = (u: number) => number;
export const chipItem = (digits: number): LineItem => (u) => chipWidth(u, digits);
export const markItem = (digits: number): LineItem => (u) => markWidth(u, digits);

/**
 * The scale a status line's items are drawn at: the largest, up to 0.8, at which every item stands inside the line, in as
 * few lines as its height holds.
 */
export function lineScale(items: readonly LineItem[], line: Pick<Rect, "w" | "h">): number {
  for (let u = 0.8; u > 0.45; u -= 0.05) {
    const widths = items.map((f) => f(u));
    const lines = linesOf(widths, line.w);
    if (widths.every((x) => x <= line.w) && lines * chipHeight(u) + (lines - 1) * LINE_GAP <= line.h) return Math.round(u * 100) / 100;
  }
  return 0.45;
}

/** The villain, whose health bar is gem violet (packet section 6). */
export const VILLAIN = "delve_stowe";

// ---- a card's face ------------------------------------------------------------------------------------------------

/** A tier as the print reads it by its block (packet section 6): bare and slate are slate; then the three metals. */
export function tierMaterial(tier: number): Material {
  return tier >= 4 ? "roots-metal" : tier === 3 ? "salt-iron" : tier === 2 ? "bluesilver" : "slate";
}

const g = (name: GlyphName): string => `{glyph:${name}}`;
const WHO: Readonly<Record<Who, string>> = { front: "", farthest: " far", every: " all", lit: ` ${g("lit")}`, night: ` ${g("night")}` };
const NEXT = "→";
const RIGHT = "→→";

/** One op as glyphs and numbers at a tier; the card's sentence is its tooltip (L74: sentences sit behind a hover). */
function opLine(op: CourseOp, tier: number, t: CourseTuning): string {
  const n = (s: OpSize) => sizeAt(t, s, tier);
  switch (op.op) {
    case "hit":
      return `${g("hit")}${n(op.size)}${WHO[op.who]}`;
    case "follow":
      return `${g("hit")}${n(op.size)} +${n(op.size)}←`;
    case "hitPer":
      return `${g("hit")}${op.per}×${g(op.count === "oreDug" ? "ore" : "spike")}${WHO[op.who]}`;
    case "guard":
      return `${g("guard")}${n(op.size)}`;
    case "tier":
      return `${g("tier")}+${op.n} ${op.at === "next" ? NEXT : RIGHT}`;
    case "twice":
      return `${g("twice")} ${op.at === "next" ? NEXT : RIGHT}`;
    case "widen":
      return `+${op.n}${g("width")}`;
    case "muffle":
      return `${g("noise")}0 ${op.at === "next" ? NEXT : RIGHT}`;
    case "topple":
      return `←${g("wall")}${g("hit")}`;
    case "stone":
      return `${g("stone")}${WHO[op.who]} ${g("hit")}${n(op.size)}`;
    case "light":
      return g("lit");
    case "edgeTier":
      return `${g("tier")}+${g("spike")} ${op.at === "next" ? NEXT : RIGHT}`;
    case "foldMend":
      return `${g("wall")}+${op.per}×${g("spike")}`;
    case "loose":
      return `+${op.n}${g("ore")}`;
    case "oreHits":
      return `${g("ore")}${g("hit")}${op.per}`;
  }
}

/** A space no line breaks at. */
const NBSP = "\u00a0";

/**
 * One group of a face line held together: its spaces are no-break spaces, so "10 +5", "5 far" and "+1 →" stay on one line
 * (T7 r1 p1 fixer, 2026-12-09, looker-screen 3: Drystone Wall's "+5" and Chisel's "far" stood alone on a line). A line
 * may still break after an inline glyph, before its number: every browser breaks around an atomic inline whatever
 * character touches it, so only the shell's RulesText can hold a glyph to its number (ask T7-glyph-break).
 */
export const held = (part: string): string => part.replaceAll(" ", NBSP);

/**
 * A card's line of glyphs: its width as blocks, its tier, what it builds (a cairn for a card that stands, looker-rules
 * 5), what it does, what it digs. A line breaks only between its groups.
 */
export function faceLine(data: CourseCardData | null, tier: number, width: number, t: CourseTuning): string {
  const blocks = g("width").repeat(Math.max(1, width));
  if (data === null) return held(blocks);
  const parts: string[] = [`${blocks} ${g("tier")}${tier}`];
  if (data.kind === "stands" && data.wall === undefined) parts.push(g("stands"));
  if (data.wall !== undefined) parts.push(`${g("wall")}${sizeAt(t, data.wall.health, tier)} +${sizeAt(t, data.wall.mend, tier)}`);
  if (data.spike !== undefined) parts.push(`${g("spike")}+${data.spike.grows}`);
  for (const op of data.ops) parts.push(opLine(op, tier, t));
  if (data.digs !== undefined) parts.push(`${g("seam")}${data.digs * digAt(t, tier)}`);
  if (data.usedUp === true) parts.push(g("exhausted"));
  return parts.map(held).join(" ");
}

/**
 * The glyph in a card's picture window when the art run has no picture for it: a stand-in in the packet's inks, by what
 * the card does first, so no two cards a first act deals wear one picture (T7 r1 p1 fixer, 2026-12-09,
 * looker-first-timer F8: Cairn, Read the Grain, Swing Through and Muffle wore one bar chart, Mattock and Drive Home one
 * pick).
 */
export function windowGlyph(data: CourseCardData | null): GlyphName {
  if (data === null) return "card";
  const has = (op: CourseOp["op"]) => data.ops.some((o) => o.op === op);
  if (has("light")) return "lamp";
  if (data.wall !== undefined) return "wall";
  // On the course every card wears its glyph (laidFace), so no two cards of the starter share one there (T7 r2 fixer,
  // 2026-12-09, looker-screen 9: Pick and Mattock wore one seam, Chisel and Read the Grain one tier): the Mattock digs
  // twice as deep as the Pick, and the Chisel's hit reaches the farthest foe.
  if (data.digs !== undefined) return data.digs > 1 ? "ore" : "seam";
  if (data.ops.some((op) => op.op === "hit" && op.who === "farthest")) return "reach";
  if (has("stone")) return "stone";
  if (has("topple")) return "batter";
  if (has("muffle")) return "noise";
  if (has("twice")) return "twice";
  if (has("widen")) return "width";
  if (has("loose") || has("oreHits")) return "ore";
  if (data.kind === "spike" || has("edgeTier") || has("hitPer")) return "spike";
  if (data.kind === "stands") return "stands";
  if (has("tier")) return "tier";
  if (has("guard")) return "guard";
  return "hit";
}

/** A card the page draws: its face and the sentence its tooltip says. */
export type Faced = { readonly face: CardFace; readonly said: { readonly title: string; readonly line: string } };

/**
 * A card's face as the shell's frame draws it: a line of glyphs at its tier (its width as blocks first, which is its
 * only cost: no cost seal, packet section 7) and its picture or glyph; the pack's sentence for it (which opens with its
 * width) is its tooltip. `width`: the course's (turn.widths), else its definition's.
 */
export function faceOf(c: CardFaceView, uid: number, o: Observation, width?: number, firesAt?: number): Faced {
  const played = playedGame(o);
  const data = cardData(played, c.card);
  const t = courseTuning(played);
  const def = played.content.cards[c.card];
  const w = width ?? (def === undefined || def.type === "junk" ? 1 : data?.kind === "spike" ? t.spikeWidth : def.base.cost);
  // A laid card raised by the row reads at the tier it fires at, numbers and words (T7 r1 p1 fixer, 2026-12-09,
  // looker-rules 9, looker-first-timer F6: Drive Home after a Cairn read 5 +5 where it would strike for 8 +8).
  const tier = firesAt ?? c.tier;
  const raised = tier === c.tier || def === undefined ? null : cardText(played, def, tier);
  return {
    // Not drawn as upgraded: every card has a tier (the starter's is slate), and the face says it by its tier mark.
    face: { uid, title: c.name, text: faceLine(data, tier, w, t), kind: c.type, rarity: c.rarity, art: look.cardArt(c.card), glyph: windowGlyph(data), cost: null, upgraded: false },
    said: { title: c.name, line: raised === null ? c.text : `This Work raises it to ${tierName(tier)}. ${raised}` },
  };
}

// ---- the course: what fires where, where a card may go, what stands -----------------------------------------------

/** The forecast's mark over a block: the tier its last fire is at, and how many times it fires. */
export type FireMark = { readonly tier: number; readonly times: number; readonly uid: number; readonly first?: number };

/** Each block's fires in the Work as laid, by the block it fires in (a laid card's first block, a built thing's block). */
export function fireMarks(fires: readonly Fire[]): ReadonlyMap<number, FireMark> {
  const out = new Map<number, FireMark>();
  for (const f of fires) {
    const was = out.get(f.at);
    out.set(f.at, { tier: f.tier, times: (was?.times ?? 0) + 1, uid: f.uid, first: was?.first ?? f.tier });
  }
  return out;
}

/** A fire mark's words. */
/**
 * A fire mark's words: its title names the tier its number shows, and its line how many times it fires (T7 r2 fixer,
 * 2026-12-09, looker-first-timer F7: "Fires once" stood over a large 2, and two fires both at bluesilver read "the last
 * at bluesilver").
 */
export function fireWords(m: FireMark): { readonly title: string; readonly line: string } {
  const name = tierName(m.tier);
  const title = `Fires at ${name}`;
  if (m.times <= 1) return { title, line: `This Work fires it once, at ${name}.` };
  const same = (m.first ?? m.tier) === m.tier;
  return { title, line: same ? `This Work fires it ${m.times} times, each at ${name}.` : `This Work fires it ${m.times} times, the last at ${name}.` };
}

/**
 * The lay a card dropped on block `block` makes: the spot that starts there, else the nearest one to its left whose
 * span covers it (a wide card dropped on its second block); or the course's words for why the block refuses it.
 */
export function layFor(turn: Pick<CourseTurn, "spots" | "widths">, uid: number, block: number): { readonly key: ActionKey } | { readonly why: string } | null {
  const spots = turn.spots[uid];
  if (spots === undefined) return null;
  const width = turn.widths[uid] ?? 1;
  for (let at = block; at >= Math.max(0, block - width + 1); at--) {
    const s = spots[at];
    if (s !== undefined && "key" in s) return s;
  }
  const own: Spot | undefined = spots[block];
  if (own !== undefined && "why" in own) return own;
  return { why: `Block ${block + 1} cannot take it.` };
}

/** Whether a hand card may be laid anywhere on this turn's course. */
export const laysAnywhere = (turn: CourseTurn | null, uid: number): boolean => turn?.spots[uid]?.some((s) => "key" in s) === true;

/**
 * Why a hand card can be laid on no block this turn, in the course's words ("Rubble is never laid"), or null when some
 * block takes it. A press on such a card says this and picks nothing up (T7 r2 fixer, 2026-12-09, looker-first-timer F7:
 * a Rubble picked up by a click lit every block, and only a press on a block said it is never laid).
 */
export function laysNowhere(turn: CourseTurn | null, uid: number): string | null {
  const spots = turn?.spots[uid];
  if (spots === undefined || spots.some((s) => "key" in s)) return null;
  const why = spots.find((s): s is { readonly why: string } => "why" in s)?.why;
  return why ?? "It can't be laid this turn.";
}

/** A card that stands, as the look draws it by its course data: a wall, a spike, a light, or another thing. */
export function standsLook(card: string | null, o: Observation): BuiltLook {
  const data = card === null ? null : cardData(playedGame(o), card);
  if (data === null) return "stands";
  if (data.wall !== undefined) return "wall";
  if (data.kind === "spike") return "spike";
  return data.ops.some((op) => op.op === "light") ? "lamp" : "stands";
}

/** What stands on a block as the look draws it: a wall lying flat, else as its card is drawn. */
export function builtLook(s: NonNullable<CourseView["blocks"][number]["stands"]>, card: string | null, o: Observation): BuiltLook {
  if (s.wall) return s.flat ? "wall-flat" : "wall";
  if (s.spike) return "spike";
  return standsLook(card, o);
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
  const stands = (uid: number): boolean => {
    const card = o.inner.run.deck.find((c) => (c.uid as unknown as number) === uid)?.card;
    const k = card === undefined ? null : cardData(playedGame(o.inner), card)?.kind;
    return k === "stands" || k === "spike";
  };
  return {
    laid: ended ? [] : o.row.filter((l) => inHand.has(l.uid)),
    built: o.row.filter((l) => !inHand.has(l.uid) && firedUids.has(l.uid) && stands(l.uid)),
  };
}

/**
 * The block lit now: the one the Work being replayed fired last; null at rest, and null once the turn has ended (a card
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
  return discarded ? null : (o.turn?.fires[fired - 1]?.at ?? null);
}

/** The name of the card laid on the seam's face that will stand there and cover it, or null (synthesis 2.9, promise 19). */
export function faceCover(o: DelveObs): string | null {
  const turn = o.turn;
  const face = turn?.course.blocks.find((b) => b.face);
  if (turn === null || face === undefined) return null;
  const laid = o.row.find((l) => l.at <= face.at && l.at + (turn.widths[l.uid] ?? 1) - 1 >= face.at);
  const card = laid === undefined ? undefined : o.inner.run.deck.find((c) => (c.uid as unknown as number) === laid.uid);
  const data = card === undefined ? null : cardData(playedGame(o.inner), card.card);
  // On the Fell a light keeps its block only for the Work it is laid, then stands beside the course (promise 5).
  const beside = turn.course.place === "fell" && data?.ops.some((op) => op.op === "light") === true;
  return card !== undefined && (data?.kind === "stands" || data?.kind === "spike") && !beside ? card.name : null;
}

/** What a dig on the face would take in the Work as laid: the laid card there, its fire's tier, and the seam's ore. */
export function digForecast(o: DelveObs): number | null {
  const turn = o.turn;
  const course = turn?.course;
  if (turn === null || course === undefined) return null;
  const face = course.blocks.find((b) => b.face);
  if (face === undefined) return null;
  const laid = o.row.find((l) => l.at === face.at || (l.at < face.at && l.at + (turn.widths[l.uid] ?? 1) - 1 >= face.at));
  if (laid === undefined) return null;
  const card = o.inner.run.deck.find((c) => (c.uid as unknown as number) === laid.uid)?.card;
  const played = playedGame(o.inner);
  const data = card === undefined ? null : cardData(played, card);
  const fire = turn.fires.filter((f) => f.uid === laid.uid);
  if (data?.digs === undefined || fire.length === 0) return null;
  const t = courseTuning(played);
  let ore = course.seam.ore;
  let took = 0;
  for (const f of fire) {
    if (!reachesSeam(t, f.tier, course.seam.metal)) continue;
    const d = Math.min(ore, data.digs * digAt(t, f.tier));
    took += d;
    ore -= d;
  }
  return took === 0 ? null : took;
}
