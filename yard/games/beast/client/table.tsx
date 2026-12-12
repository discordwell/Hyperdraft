// What the fight page and the stage read off the model (the T7 fight unit, 2026-12-11): the figures by id (`hero`,
// `e<uid>`), where each stands in the design box, a thing's plate as the pen shows it (its Fright against its nerve, its
// class and what it would push with, its rattle while it is held, its statuses), its intent as chips, and a card's face
// with its Loud number in the cost slot. One layout for the stage and the table, so a plate always stands under its
// figure. Section numbers are docs/yard/beast/mechanic/synthesis.md's.
//
// A thing stands loose, held behind the open door, or caged in a shut cell (2.8). No figure crosses the stage: each keeps
// the place it had when the fight began, a caged one too, which the stage draws down in its cage for the rest of the
// fight (the shell's `kind: "down"`), read from `observation.screen.caged` so a save shows the cages (LN40).

import type { CardDef, CardFaceView, EncounterView, EnemyView, IntentView, Observation, PartView, Statuses, View } from "../../../packages/core/src/index.ts";
import { cardLabel, gameForRun } from "../../../packages/core/src/index.ts";
import type { CardFace, DesignBox, FigureId, Intent, IntentChip, PlateModel, Point, Rect, StageFigure, StageScene, StatusChip, Weight } from "../../../packages/shell/src/game.ts";
import type { HandSlot } from "../../../packages/shell/src/ui/hand.ts";
import { handRow } from "../../../packages/shell/src/ui/hand.ts";
import { PROGRESS_H } from "../../../packages/shell/src/ui/RunBar.tsx";
import { game } from "../content/index.ts";
import { loudOf, penOps } from "../mechanics/pen/data.ts";
import { figureReach, figureScale, look, reachDrawn } from "./art.tsx";
import { DARE_W } from "./pen.tsx";
import type { Dress } from "./dress.tsx";
import type { BeastObs, DoorPlan, EncounterOf, GlyphName, Model, PenShown, PenTurn, SceneOf, ThingLine, ThingStand } from "./shape.tsx";
import { HERO, WHERE, thingFigure } from "./shape.tsx";
import type { Says } from "../../../packages/shell/src/page.ts";
import { COUNTED } from "../content/keys.ts";
import { DARE as DARE_ID, PEN as PEN_ID } from "../mechanics/types.ts";

export { HERO };
/** A thing's figure id: the template's name for `thingFigure`, kept for the files that read it (beats, facts, views). */
export const enemyId = thingFigure;

// ---- what the page reads ----------------------------------------------------------------------------------------------

/** The page's observation: the one presented (a step's first, until a cut). */
export const pageObs = (m: Pick<Model, "obs" | "shown">): BeastObs | null => m.shown ?? m.obs;

/** The encounter the page draws, or null off a fight. */
export const encounterOf: EncounterOf = (o) => (o !== null && o.screen.view === "encounter" ? o.screen : null);

/** The game a run plays: the pack under the run's named tuning (Hard's own numbers, where a tuning changes them). */
export const playedGame = (o: Pick<Observation, "run">) => gameForRun(game, o.run.tuning === null ? {} : { tuning: o.run.tuning.name });

/**
 * The pen as the page shows it: the turn's (with the bursts so far, once the module unit gives them) while a fight waits
 * on the player, else the observation's own view of the pen, so a page between turns (a pending choice, a save) still
 * draws its pen.
 */
export function penOf(o: BeastObs | null): PenShown | null {
  if (o === null) return null;
  if (o.turn !== null && o.turn !== undefined) return o.turn.pen;
  const enc = encounterOf(o);
  const raw = enc?.mech?.["pen"];
  return raw === undefined || raw === null ? null : (raw as unknown as PenShown);
}

/** The fight's turn as the page shows it (the presented observation's), or null. */
export const turnOf = (o: BeastObs | null): PenTurn | null => o?.turn ?? null;

/** The door's plan the press plays now: the one for the door in force. */
export const planNow = (t: PenTurn | null): DoorPlan | null => (t === null ? null : (t.plans[t.door] ?? null));

/** A thing's line in the pen's view, by uid. */
export const lineOf = (pen: PenShown | null, uid: number): ThingLine | null => pen?.things.find((x) => x.uid === uid) ?? null;

/** How a thing stands now: held behind the door, or loose. A caged one is not on the board (`cagedOf`). */
export const standOf = (pen: PenShown | null, uid: number): ThingStand => (lineOf(pen, uid)?.inside === true ? "held" : "loose");

/** The things the presented view holds, in board order: until the replay folds a fight's start in, none. */
export function standing(m: Pick<Model, "obs" | "shown" | "view">): readonly EnemyView[] {
  const enc = encounterOf(pageObs(m));
  const v = m.view?.encounter ?? null;
  if (enc === null || v === null) return [];
  return enc.enemies.filter((e) => v.enemies.some((x) => x.uid === e.uid));
}

/**
 * The things caged this fight, by uid, in the order caged: the presented view's while it holds the fight (so a cage
 * shuts as its cue folds), else the observation's (LN40: a save shows the cages).
 */
export function cagedOf(m: Pick<Model, "obs" | "shown" | "view">): readonly { readonly uid: number; readonly enemy: string; readonly name: string }[] {
  const enc = encounterOf(pageObs(m));
  if (enc === null) return [];
  const seen = (enc.caged ?? []).map((c) => ({ uid: c.uid as unknown as number, enemy: c.enemy as string, name: c.name }));
  const v = m.view?.encounter ?? null;
  if (v === null || v.caged === undefined) return v === null ? seen : [];
  // The view folds a cage before the observation of the page shows it (a step's first observation): the enemy's view
  // still names it, so a figure caged mid-replay is found by its uid among the page's enemies or cages.
  return v.caged.flatMap((u) => {
    const uid = u as unknown as number;
    const was = seen.find((c) => c.uid === uid) ?? enc.enemies.find((e) => (e.uid as unknown as number) === uid);
    return was === undefined ? [] : [{ uid, enemy: was.enemy as string, name: was.name }];
  });
}

/**
 * Every place on the stage, in the order the things stood when they came in: every thing of the page's fight, the
 * standing and the caged, by uid (a fight's things are dealt in board order, and one that comes in later stands to their
 * right). The places are the page's whole fight from its first frame, not only the things the replay has folded in so
 * far, so a figure stands where it ends from the moment it is drawn (the input loop's start spec at motion off, the
 * integrator 2026-12-11: the first thing stood in a roster of one, then moved as the others came in).
 */
export function rosterOf(m: Pick<Model, "obs" | "shown" | "view">): readonly number[] {
  return [...new Set<number>(placesOf(m).map((x) => x.uid))].sort((a, b) => a - b);
}

/** Every thing the stage has a place for: the page's fight's things, those the view has folded in, and the caged. */
function placesOf(m: Pick<Model, "obs" | "shown" | "view">): readonly { readonly uid: number; readonly enemy: string }[] {
  const enc = encounterOf(pageObs(m));
  const all = [...(enc?.enemies ?? []), ...standing(m)].map((e) => ({ uid: e.uid as unknown as number, enemy: e.enemy as string }));
  return [...all, ...cagedOf(m)];
}

// ---- where things stand ------------------------------------------------------------------------------------------------

/** A figure's feet, height and its parts' places, in the design box. */
export type Placed = { readonly id: FigureId; readonly feet: Point; readonly height: number; readonly plate: Rect; readonly intent: Point };

/** The band's parts at its right, in band-local design px: the pen's plate, the door's switch, the play disc and its words. */
export type PenSpots = {
  readonly column: Rect;
  readonly plate: Rect;
  readonly door: Rect;
  readonly disc: Rect;
  readonly label: Rect;
  readonly hits: Rect;
  /** Where the dress's drawing beside the play disc stands (dress.tsx `endTurn`): never over a control. */
  readonly beside: Rect;
  readonly undo: Rect;
};

export type Layout = {
  readonly size: { readonly w: number; readonly h: number };
  readonly bar: Rect;
  /** Where the page's parts stand: the frame's window, or the whole page under the bar. */
  readonly window: Rect;
  readonly stage: Rect;
  /** Where the hand's band starts. */
  readonly bandTop: number;
  /** The hand's row, in design px. */
  readonly hand: Rect;
  /** The piles' column at the band's left, in band-local px. */
  readonly piles: Rect;
  readonly pen: PenSpots;
  /** Where the hero's dares stand: beside his plate, before the things' plates. */
  readonly dares: Rect;
  /** Where a refused drop's words stand for a moment: across the stage, clear of the plates and the band. */
  readonly refusal: Rect;
  /** His camera, set down on the floor at his left and pointed at him (LN18, LN26; packet section 2). */
  readonly camera: Rect;
  /** The table's card slots for a hand of `n`, inside `hand`: side by side while they fit, else fanned (ui/hand.ts). */
  slots(n: number): readonly HandSlot[];
  readonly figures: readonly Placed[];
};

/** The band at the page's foot: its height, the piles' column at its left and the pen's column at its right. */
export const BAND_H = 214;
export const HAND_X = 80;
export const PEN_COLUMN = 312;
/** The END TURN chip's width: its eight capitals in the display face at the large size, its padding and its edge. */
export const END_TURN_W = 118;

/** The slots the table always shows, and a slot's size: a card's. */
export const SLOTS = 5;
export const SLOT = { w: 120, h: 170, gap: 10 } as const;

/** A plate under a figure: at most this wide, and its height (a nerve row, then the class and statuses row). */
export const PLATE_W = 220;
export const PLATE_H = 66;
/** Between the ground and the band: a plate and its margins. */
const PLATE_ROOM = PLATE_H + 18;
/** Between two things' plates, and between the last and the window's edge. */
const GAP = 12;
const EDGE = 16;
/** What an intent's chips stand in over a head, and the room the line said over the stage keeps at the window's top. */
const INTENT_H = 34;
const CAPTION_ROOM = 58;
/** The Beast's height at most, in design px, and a thing's beside his where the style gives none. */
const HERO_TALLEST = 400;
const THING_SCALE = 0.9;

/** The run bar's height on a page with no dress. */
export const BAR_H = 36;

/** The layout a page of the run stands in: its window and the dressed bar's height over it, or none. */
export function framedOf(dress: Dress | null, box: DesignBox, o: Observation): { readonly window: Rect; readonly bar: number } | null {
  if (dress === null) return null;
  return { window: dress.frame.window(box), bar: BAR_H + (dress.bar(o).progress === undefined ? 0 : PROGRESS_H) };
}

/**
 * The pen's column, band-local: its plate across the top; under it the door's switch over the hits after the press; the
 * play disc with its words under it, and over the disc the dress's joke, whose chalk arrow points down at it (LN27,
 * dress.tsx `byEndTurn`: "the fight stands it over the control, outside it"); the undo at the right. Narrow enough that
 * a hand of five stands side by side at 1024 by 768.
 */
function penSpots(w: number): PenSpots {
  const x = w - PEN_COLUMN;
  return {
    column: { x, y: 0, w: PEN_COLUMN, h: BAND_H },
    plate: { x: x + 8, y: 6, w: PEN_COLUMN - 16, h: 46 },
    // The door's switch says each setting in two words ("Hold door", "Shut door"; the fixer, 2026-12-11).
    door: { x: x + 8, y: 60, w: 116, h: 84 },
    hits: { x: x + 8, y: 152, w: 116, h: 34 },
    disc: { x: x + 140, y: 82, w: 84, h: 84 },
    // As wide as END TURN's chip stands in the display face at the large size, so the control's box holds its words (the
    // looker-screen, T7 r1 p1, 2026-12-11: the label stood wider than its control at every size).
    label: { x: x + 125, y: 170, w: END_TURN_W, h: 30 },
    beside: { x: x + 128, y: 54, w: PEN_COLUMN - 136, h: 26 },
    undo: { x: x + 244, y: 120, w: PEN_COLUMN - 252, h: 44 },
  };
}

/**
 * The fight's layout for a box and the places on the stage (`rosterOf`), left to right. `framed`: the window the page
 * stands in and the bar's height over it, for a dressed game (dress.tsx); without one, the whole page under the bar.
 * `sizes` gives each place's figure its height beside the Beast's, as the style stood them (art.tsx `figureScale`: a moth
 * is half his height, the Counting Man his own), and how far its drawing reaches either side of its feet for each unit
 * of its height (art.tsx `figureReach`): a figure stands no taller than its place holds it whole, so no figure covers
 * its neighbour or runs off the window (the fixer, 2026-12-11: three moths at 1024 by 768). A place it leaves out stands
 * at the template's height for a thing.
 */
export function layoutOf(box: Pick<DesignBox, "size">, things: readonly number[], framed: { readonly window: Rect; readonly bar: number } | null = null, sizes: ReadonlyMap<number, FigureSize> = new Map()): Layout {
  const { w: W, h: H } = box.size;
  const bar: Rect = { x: 0, y: 0, w: W, h: framed?.bar ?? BAR_H };
  const win: Rect = framed?.window ?? { x: 0, y: bar.h, w: W, h: H - bar.h };
  const { w } = win;
  const bandTop = win.y + win.h - BAND_H;
  const stage: Rect = { x: win.x, y: win.y, w, h: bandTop - win.y - PLATE_ROOM };
  const ground = stage.y + stage.h - 8;
  // A figure's head and its intent stay under the line said over the stage.
  const tallest = Math.max(80, ground - (stage.y + CAPTION_ROOM + INTENT_H + 12));
  const place = (id: FigureId, x: number, height: number, plateW: number): Placed => {
    const h = Math.min(height, tallest);
    return { id, feet: { x, y: ground }, height: h, plate: { x: Math.round(x - plateW / 2), y: ground + 10, w: Math.round(plateW), h: PLATE_H }, intent: { x, y: ground - h - 12 } };
  };
  const from = win.x + w * 0.4;
  const to = win.x + w - EDGE;
  const heroH = Math.min(HERO_TALLEST, stage.h * 0.78);
  // His plate gives way so an open dare's slip stands whole between it and the things' (the lookers, T7 r1 p1,
  // 2026-12-11: at 1024 by 768 the slip ran under the first thing's plate and its pay "10" read "1").
  const heroX = win.x + w * 0.17;
  const hero = place(HERO, heroX, heroH, Math.max(PLATE_LEAST, Math.min(PLATE_W + 10, w * 0.24, Math.floor(2 * (from - GAP - 8 - DARE_W - heroX)) - 2)));
  // Each thing's share of the things' side, each share a plate and a gap: as wide as its figure stands at the style's
  // height, shrunk by one measure for all when they do not fit, so no figure covers its neighbour or runs off the window
  // and each keeps its height beside the others (the fixer, 2026-12-11: three moths at 1024 by 768).
  const styled = things.map((uid) => Math.min(tallest, heroH * (sizes.get(uid)?.scale ?? THING_SCALE)));
  const wants = things.map((uid, i) => {
    const size = sizes.get(uid);
    return size === undefined ? PLATE_W + GAP : 2 * size.reach * styled[i]! + GAP;
  });
  const widths = sharesOf(to - from + GAP, wants, PLATE_LEAST + GAP, things.map((uid) => sizes.get(uid)?.keep === true));
  const starts = widths.map((_, i) => from - GAP / 2 + widths.slice(0, i).reduce((a, b) => a + b, 0));
  const heroRight = hero.plate.x + hero.plate.w;
  const pen = penSpots(w);
  const handW = w - HAND_X - PEN_COLUMN;
  return {
    size: { w: W, h: H },
    bar,
    window: win,
    stage,
    bandTop,
    hand: { x: win.x + HAND_X, y: bandTop + 18, w: handW, h: SLOT.h + 8 },
    piles: { x: 8, y: 14, w: HAND_X - 16, h: BAND_H - 28 },
    pen,
    dares: { x: heroRight + 8, y: ground + 10, w: Math.max(0, from - GAP - heroRight - 8), h: PLATE_H },
    refusal: { x: win.x + 16, y: Math.round(stage.y + stage.h * 0.42), w: w - 32, h: 30 },
    camera: cameraSpot(win, ground, hero),
    slots: (count) => handSlots(count, handW),
    figures: [
      hero,
      ...things.map((uid, i) => {
        const size = sizes.get(uid);
        const share = widths[i]!;
        const whole = size === undefined ? Infinity : share / 2 / size.reach;
        return place(thingFigure(uid), starts[i]! + share / 2, Math.min(styled[i]!, whole), Math.min(PLATE_W, share - GAP));
      }),
    ],
  };
}

/**
 * His camera's place: on the floor at the window's left, its foot on the ground line, at most a quarter of his height and
 * no nearer him than a fifth of his height from his feet, so it stands clear of his legs and his plate.
 */
function cameraSpot(win: Rect, ground: number, hero: Placed): Rect {
  const room = hero.feet.x - hero.height * 0.2 - (win.x + 12);
  const w = Math.max(0, Math.round(Math.min(hero.height * 0.26, room)));
  const h = Math.round((w * 88) / 120);
  return { x: win.x + 12, y: ground - h, w, h };
}

/**
 * The narrowest a hand card is drawn whole, side by side, before the hand fans: its name and its Loud number still read
 * (the second game's hand cards stood at 96 px at 1024 by 768).
 */
export const CARD_WHOLE_LEAST = 96;
const CARD_GAP_LEAST = 4;
/**
 * The most names a hand shows at rest: a hand's names are words at rest, and the fight's word budget (the owner's,
 * `screen.words-at-rest-fight`, L108) holds seven names beside the screen's own words, not nine (the frame `fight-hand-9`
 * read 33 words at 1280 to 2560 with nine named). A larger hand fans by nameless spines, its names behind the peek.
 */
export const HAND_WHOLE_MOST = 7;

/**
 * The hand's slots in a row `room` wide, by the shell's rule (ui/hand.ts `handRow`; LN160): a card's size side by side
 * while that fits; else smaller, down to `CARD_WHOLE_LEAST`, for a hand of `HAND_WHOLE_MOST` or fewer; else a fan, bottoms
 * on one line. Regression (the lookers, T7 r1 p1, 2026-12-11): at 1024 by 768 a hand of six fanned with 98 px of each
 * card in sight and drew five of them as spines with no name, so the hand was read by hovering each card.
 */
export function handSlots(count: number, room: number): readonly HandSlot[] {
  return handRow(count, room, SLOT, SLOT.gap, SLOTS, { wholeLeast: CARD_WHOLE_LEAST, wholeMost: HAND_WHOLE_MOST });
}

/** Whether a hand of `count` shows its spines' names where the fan leaves them in sight: not past `HAND_WHOLE_MOST` (L108). */
export const spinesNamed = (count: number): boolean => count <= HAND_WHOLE_MOST;

/**
 * The hand's slots with the cards in them (`filled`, by slot): a fanned card whose right-hand neighbours have been played
 * shows the face it now has room for, its whole card where nothing is left over it, else a narrow card as wide as the gap
 * to the next card, down to `CARD_WHOLE_LEAST`; nothing moves. Regression (the lookers, T7 r4, 2026-12-12): at 1024 by
 * 768 a hand of seven kept the turn's first places, and with two cards left Mixed Company was still a nameless spine
 * beside Lean on It's face.
 */
export function revealed(slots: readonly HandSlot[], filled: readonly boolean[]): readonly HandSlot[] {
  return slots.map((r, i) => {
    if (!r.spine || !filled[i]) return r;
    const j = filled.findIndex((f, k) => k > i && f);
    // A card whose right-hand neighbour is still there keeps the fan's spine: a whole fan is the shell's (ask
    // T7-fan-names), and its names would pass the fight's word budget (L108: a hand of nine at 1440 read 33 words).
    if (j === i + 1) return r;
    const room = j < 0 ? Infinity : slots[j]!.x - r.x - CARD_GAP_LEAST;
    if (room >= r.w) return { ...r, spine: false };
    if (room >= CARD_WHOLE_LEAST) return { ...r, w: Math.floor(room), spine: false };
    return r;
  });
}

/** The narrowest a thing's plate stands: its Fright, its nerve bar and its push still read. */
const PLATE_LEAST = 160;

/**
 * Widths that fill `span`, one for each of `wants`: each its want, with what is left shared evenly, when they all fit;
 * else the kept ones (`keep`: an old thing, packet section 9: "the furniture gives way, never the cage and never an old
 * thing") their whole want and the rest their want times one measure, none under `least`, when that fits; else each its
 * want times one measure for all, none under `least`; else the span shared evenly. Regression (the looker-rules, T7 r1
 * p1, 2026-12-11): in the boss's fight of three the Counting Man, "huge, humped and heavy", stood shorter than the Beast.
 */
export function sharesOf(span: number, wants: readonly number[], least: number, keep: readonly boolean[] = []): readonly number[] {
  const n = wants.length;
  if (n === 0) return [];
  if (least * n >= span) return wants.map(() => span / n);
  const kept = wants.reduce((a, x, i) => a + (keep[i] === true ? x : 0), 0);
  const others = wants.filter((_, i) => keep[i] !== true).length;
  const plain = (k: number) => wants.map((x, i) => (keep[i] === true ? x : Math.max(least, x * k)));
  const at = keep.some((x) => x) && others > 0 && kept + least * others <= span && plain(1).reduce((a, b) => a + b, 0) > span ? plain : (k: number) => wants.map((x) => Math.max(least, x * k));
  const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
  let k = 1;
  if (sum(at(1)) > span) {
    let lo = 0;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + k) / 2;
      if (sum(at(mid)) > span) k = mid;
      else lo = mid;
    }
    k = lo;
  }
  const xs = at(k);
  const extra = (span - sum(xs)) / n;
  return xs.map((x) => x + extra);
}

/** A figure's height beside the Beast's, and how far it reaches either side of its feet for each unit of its height. */
export type FigureSize = { readonly scale: number; readonly reach: number; readonly keep?: boolean; readonly drawn?: boolean };

/** How heavy a thing moves, by its role. */
export function weightOf(def: string): Weight {
  const role = game.content.enemies[def as keyof typeof game.content.enemies]?.role;
  return role === "boss" ? "boss" : role === "elite" ? "heavy" : "medium";
}

/** Each place's figure's size: its height beside the Beast's as the style stood it, and its reach (art.tsx). */
function sizesOf(m: Pick<Model, "obs" | "shown" | "view">): ReadonlyMap<number, FigureSize> {
  return new Map(placesOf(m).map((x) => [x.uid, sizeOf(x.enemy)]));
}

/** A thing's figure's size, by its content id. */
export const sizeOf = (enemy: string): FigureSize => ({ scale: figureScale(look.figureArt(enemy)), reach: figureReach(look.figureArt(enemy)), keep: weightOf(enemy) !== "medium", drawn: reachDrawn(look.figureArt(enemy)) });

/** The layout of the model's fight at a box: its places, and the window its dress gives, or none. */
export function layoutOfModel(m: Pick<Model, "obs" | "shown" | "view">, box: Pick<DesignBox, "size">, framed: { readonly window: Rect; readonly bar: number } | null = null): Layout {
  return layoutOf(box, rosterOf(m), framed, sizesOf(m));
}

/**
 * What the stage stands now (Views.stage): the Beast facing right; each thing the presented view holds, loose or held,
 * as a fighter where it stood (a held thing keeps its place and its idle, with the open door drawn over it by the
 * page); each caged thing down in its cage where it stood. The backdrop is the case's. Null off a fight. `framed` is the
 * dress's window (views.tsx passes it), so the stage and the page share one layout.
 */
export function sceneOfFramed(m: Model, box: DesignBox, framed: { readonly window: Rect; readonly bar: number } | null): StageScene | null {
  const o = pageObs(m);
  const enc = encounterOf(o);
  if (o === null || enc === null) return null;
  const l = layoutOfModel(m, box, framed);
  const local = (p: Point): Point => ({ x: p.x - l.stage.x, y: p.y - l.stage.y });
  const loose = standing(m);
  const caged = cagedOf(m);
  const figures: StageFigure[] = l.figures.flatMap((f): StageFigure[] => {
    if (f.id === HERO) return [{ id: f.id, art: "hero", faces: "right", feet: local(f.feet), height: f.height, weight: "medium", kind: "fighter", dark: false }];
    const e = loose.find((x) => thingFigure(x.uid as unknown as number) === f.id);
    if (e !== undefined) return [{ id: f.id, art: look.figureArt(e.enemy), faces: "left", feet: local(f.feet), height: f.height, weight: weightOf(e.enemy), kind: "fighter", dark: false }];
    const c = caged.find((x) => thingFigure(x.uid) === f.id);
    return c === undefined ? [] : [{ id: f.id, art: look.figureArt(c.enemy), faces: "left", feet: local(f.feet), height: f.height, weight: weightOf(c.enemy), kind: "down", dark: false }];
  });
  return { rect: l.stage, backdrop: look.backdrop(enc.case.id as string), figures, acting: null, bandTop: l.bandTop };
}

/** The stage of a client dressed as `dress` says (none: the whole page under a plain bar), in the fight page's layout. */
export const sceneWith =
  (dress: Dress | null): SceneOf =>
  (m, box) => {
    const o = pageObs(m);
    return o === null ? null : sceneOfFramed(m, box, framedOf(dress, box, o));
  };

/**
 * The dress the game's pages stand in, for the stage. dress.tsx reads this file (the bar's height), so this file cannot
 * import the dress without a cycle that breaks whichever of the two loads second: fight.tsx, which draws the page in
 * that dress, hands it here as it loads (`stageDress`). Until then, none.
 */
let dressed: Dress | null = null;
export function stageDress(dress: Dress | null): void {
  dressed = dress;
}

/**
 * The contract's `sceneOf`: the stage in the game's own dress (dress.tsx `DRESS`, handed in by fight.tsx), so the page
 * and the stage stand in one window. A views drawn in another dress (a test's undressed client) uses `sceneWith(dress)`.
 */
export const sceneOf: SceneOf = (m, box) => sceneWith(dressed)(m, box);

// ---- the hand ------------------------------------------------------------------------------------------------------------

/** A card in the hand as the page draws it: its face, and whether it can be played now. */
export type HandCard = CardFaceView & { readonly uid: number; readonly playable: boolean; readonly why?: string | null };

/**
 * The hand and its piles as the replay has folded them (the presented view): a card leaves the hand when its discard
 * folds and a drawn card comes in when its draw folds. A card is faced from the newest observation, else the page's,
 * else the deck; it can be played only as the newest observation says.
 */
export function presentedHand(m: { readonly obs: Observation | null; readonly shown: Observation | null; readonly view: View | null }): { readonly hand: readonly HandCard[]; readonly draw: number | null; readonly discard: number | null; readonly played: number | null } | null {
  const page = encounterOf((m.shown ?? m.obs) as BeastObs | null);
  if (page === null) return null;
  const newest = encounterOf(m.obs as BeastObs | null);
  const v = m.view?.encounter ?? null;
  const faces = new Map<number, CardFaceView & { readonly uid: number }>();
  for (const c of (m.obs ?? m.shown)!.run.deck) faces.set(c.uid as unknown as number, c as CardFaceView & { readonly uid: number });
  for (const h of page.hand) faces.set(h.uid as unknown as number, h as unknown as CardFaceView & { readonly uid: number });
  for (const h of newest?.hand ?? []) faces.set(h.uid as unknown as number, h as unknown as CardFaceView & { readonly uid: number });
  const playable = new Map((newest?.hand ?? []).map((h) => [h.uid as unknown as number, { ok: h.playable, why: h.why }]));
  // Until the replay has folded the fight's start in, nothing is dealt.
  const uids = v === null ? [] : v.hand.map((h) => h.uid as unknown as number);
  const hand = uids.flatMap((uid) => {
    const f = faces.get(uid);
    const p = playable.get(uid);
    return f === undefined ? [] : [{ ...f, uid, playable: p?.ok ?? false, why: p?.why ?? null }];
  });
  // Before the fight's first turn has folded in, the piles are not dealt: their counts are not known, not 0.
  if (v === null || v.turn === 0) return { hand, draw: null, discard: null, played: null };
  // The cards played this turn lie in the discard pile until the turn ends (core `turnState.out`); the page draws them
  // in `played`. Both turns are read, the page's and the newest, so a card played or a press being replayed keeps each
  // card in one pile only (shape.tsx `PenTurn.played`). A card counts as played from the moment it leaves the hand: while
  // its play is replayed it is in neither the hand nor a pile of the presented view.
  const out = new Set<number>([...((m.shown as BeastObs | null)?.turn?.played ?? []), ...((m.obs as BeastObs | null)?.turn?.played ?? [])]);
  const away = new Set<number>([...v.hand.map((h) => h.uid as unknown as number), ...v.unseen.map((u) => u as unknown as number)]);
  const played = [...out].filter((u) => !away.has(u)).length;
  const inDiscard = v.discard.filter((u) => out.has(u as unknown as number)).length;
  return { hand, draw: v.unseen.length, discard: v.discard.length - inDiscard, played };
}

/** A card's definition in the run's game, or null (a card the pack no longer has). */
function defOf(o: Pick<Observation, "run"> | null, card: string): CardDef | null {
  const g = o === null ? game : playedGame(o);
  return (g.content.cards as Readonly<Record<string, CardDef | undefined>>)[card] ?? null;
}

/**
 * A card's Loud number at its tier (2.2: shown on the card as a speaker and a number), or null for a quiet card or one
 * that is never played (Hard's junk): the skin's cost slot draws it.
 */
export function loudNumber(o: Pick<Observation, "run"> | null, c: Pick<CardFaceView, "card" | "tier">): number | null {
  const def = defOf(o, c.card as string);
  if (def === null || def.type === "junk") return null;
  const n = loudOf(c.tier > 0 ? def.upgraded : def.base);
  return n > 0 ? n : null;
}

/** What a card mainly does, as its face's glyph: it frightens, it puts bars up, it gives Block, or it is only noise. */
export function cardGlyph(o: Pick<Observation, "run"> | null, c: Pick<CardFaceView, "card" | "tier">): GlyphName {
  const def = defOf(o, c.card as string);
  // A card never played (Hard's junk) wears the empty ring of a move lost: it does nothing, and it is not noise. It wore
  // Hello, Everybody!'s speaker (the lookers, T7 r1 p1, 2026-12-11).
  if (def === null || def.type === "junk") return "lost";
  const face = c.tier > 0 ? def.upgraded : def.base;
  const evs = penOps(face).map((p) => p.ev);
  if (evs.some((e) => e === "scare" || e.startsWith("frightBy"))) return "scare";
  if (evs.some((e) => e === "bars" || e.startsWith("barsBy"))) return "bars";
  if (face.effect.some((op) => op.op === "block")) return "block";
  if (evs.includes("days") || evs.includes("daysDouble")) return "days";
  if (evs.includes("pot") || evs.includes("potDouble")) return "pot";
  if (evs.includes("hype")) return "hype";
  // A power wears its own mark, as the pen draws it once it is down; a card that draws wears the draw pile's. Each wore
  // Hello, Everybody!'s speaker, so Read Me the Rules (draw 2, no Loud) and Megaphone read as the same kind of card as a
  // Loud 4 (the first-timer, T7 r2, 2026-12-11).
  if (evs.includes("megaphone")) return "megaphone";
  if (evs.includes("chain")) return "chain";
  if (evs.includes("still")) return "still";
  if (evs.includes("drawByHeld") || face.effect.some((op) => op.op === "draw")) return "draw";
  return "loud";
}

/** The glyph of each of a card's own numbers a narrow face shows: the pen's and core's, by operation. */
const NUMBER_GLYPH: Readonly<Record<string, GlyphName>> = { scare: "scare", bars: "bars", days: "days", pot: "pot", hype: "hype", block: "block", draw: "draw", "dare.bet": "dare" };

/**
 * What a card does, as the glyphs and numbers its rules print (at most three, in its rules' order): a narrow hand face
 * has no room for its rules, so it shows these. A scaler's number is said for each of what it counts (`CardNumber.per`);
 * its Loud number is drawn apart. Regression (the first-timer, T7 r3, 2026-12-12): at 1024 by 768 a hand of six showed each
 * card's name, glyph and Loud chip and nothing else, so Put Up Bars and Lean on It wore one bars glyph and neither said
 * how many, and Lean on It's 5 Block showed nowhere.
 */
export function cardNumbers(o: Pick<Observation, "run"> | null, c: Pick<CardFaceView, "card" | "tier">): readonly CardNumber[] {
  const def = defOf(o, c.card as string);
  if (def === null || def.type === "junk") return [];
  const face = c.tier > 0 ? def.upgraded : def.base;
  return face.effect
    .flatMap((op): CardNumber[] => {
      const key = op.op === "mech" ? (op.id === PEN_ID ? String(op.ev) : op.id === DARE_ID ? `dare.${String(op.ev)}` : "") : op.op;
      // Duck's calm has no number, and is the answer the owner asked to see (LN153): its glyph alone. Regression (the
      // looker-rules and the looker-screen, T7 r6, 2026-12-12): at 1024 Duck's narrow face showed its Block alone, and I
      // Bet I Can's its bars and Loud but not its dare.
      if (key === "calm") return [{ glyph: "calm", n: null }];
      // Hold the Door's still, likewise: nothing rattles this turn. Regression (the looker-screen, T7 r7, 2026-12-12): at
      // 1024 its narrow face and its spine showed its bars alone.
      if (key === "still") return [{ glyph: "still", n: null }];
      const n = op.op === "block" ? (op as { readonly amount: number }).amount : (op as { readonly n?: unknown }).n;
      if (typeof n !== "number" || n <= 0) return [];
      const glyph = NUMBER_GLYPH[key];
      if (glyph !== undefined) return [{ glyph, n }];
      const scaled = SCALED_GLYPH[key];
      return scaled === undefined ? [] : [{ glyph: scaled.glyph, n, ...(scaled.per === undefined ? {} : { per: scaled.per }), scaled: true }];
    })
    .slice(0, 3);
}

/**
 * A number a narrow face shows: its glyph and number; a scaler's number is so much for each of what it counts (`per`,
 * drawn "2×" and the glyph of what it counts). Regression (the looker-screen, T7 r5, 2026-12-12): A Week Goes By showed
 * its bars and Block but not its days, and Head Count and And the Prize Is... showed nothing.
 */
export type CardNumber = { readonly glyph: GlyphName; readonly n: number | null; readonly per?: GlyphName; readonly scaled?: boolean };

/** A scaler's operation: what it makes, and the glyph of what it counts, where the game draws one. */
const SCALED_GLYPH: Readonly<Record<string, { readonly glyph: GlyphName; readonly per?: GlyphName }>> = {
  barsByHeld: { glyph: "bars", per: "held" },
  barsByHype: { glyph: "bars", per: "hype" },
  barsByKinds: { glyph: "bars" },
  drawByHeld: { glyph: "draw", per: "held" },
  frightByDays: { glyph: "scare", per: "days" },
  frightByHype: { glyph: "scare", per: "hype" },
  frightByPot: { glyph: "scare", per: "pot" },
  frightByStatuses: { glyph: "scare" },
};

/** A dare card's bet: the head count its dare operation bets on, or null for a card that takes no dare. */
export function betOf(o: Pick<Observation, "run"> | null, c: Pick<CardFaceView, "card" | "tier">): number | null {
  const def = defOf(o, c.card as string);
  if (def === null || def.type === "junk") return null;
  const face = c.tier > 0 ? def.upgraded : def.base;
  const bet = face.effect.find((op) => op.op === "mech" && op.id === DARE_ID && op.ev === "bet") as { readonly n?: unknown } | undefined;
  return bet !== undefined && typeof bet.n === "number" ? bet.n : null;
}

/**
 * A card's kind as its face names it, in the game's words: a card that frightens is a scare, never an attack, in a game
 * that cages and never kills (LN12 (3), B5.22; the looker-rules, T7 r1 p1, 2026-12-11).
 */
export const KIND_WORD: Readonly<Record<string, string>> = { attack: "scare", skill: "skill", power: "power", junk: "junk" };

/**
 * The longest title that shares the card's top with the Loud number: a longer one needs three lines beside it, which the
 * shell's frame cuts ("Never Seen This Before" in Nan's hatch at 1024 by 768, screen.clipping, the integrator
 * 2026-12-11). Such a card says its Loud number in its text alone, as a small face does.
 */
export const LOUD_TITLE_MOST = 20;

/**
 * Whether a hand card's title stands beside its Loud chip: its longest word, in capitals at the title's least size (11
 * px), fits the room the chip leaves on a face `w` wide. Where it does not, the chip stands off the title, over the
 * picture, as a narrow face's does. Regression (the first-timer, T7 r3, 2026-12-12): with a hand of six at 1440 by 900,
 * the chip left Megaphone a 49 px name box, and it read "MEGAPH / ONE".
 */
export function loudBesideTitle(title: string, w: number): boolean {
  return Math.max(...title.split(/\s+/).map((x) => x.length)) * TITLE_CAP <= w - LOUD_TITLE_ROOM;
}
const TITLE_CAP = 11 * 0.68;
const LOUD_TITLE_ROOM = 71;

/**
 * A card's face as the shell's frame draws it: its Loud number in the cost slot (the skin draws it as a speaker and a
 * number) when its title leaves room for it, its picture where the style painted one for it, and what it mainly does as
 * its glyph. An offered card (no uid) takes the one given. `o` is the observation the card is shown in, for the run's
 * tuning.
 */
export function faceOf(c: CardFaceView & { readonly uid?: number }, uid: number = c.uid ?? 0, o: Pick<Observation, "run"> | null = null): BeastFace {
  const { word, plus } = c.tierMark;
  const title = word !== null ? cardLabel(c) : `${c.name}${"+".repeat(Math.max(0, plus - 1))}`;
  const loud = loudNumber(o, c);
  return {
    uid,
    title,
    text: c.text,
    kind: KIND_WORD[c.type] ?? c.type,
    rarity: c.rarity,
    art: look.cardArt(c.card as string),
    glyph: cardGlyph(o, c),
    cost: title.length > LOUD_TITLE_MOST ? null : loud,
    loud,
    upgraded: plus > 0,
  };
}

/**
 * A face with its Loud number kept beside the cost slot (`loud`): a face whose title or width leaves its chip no room
 * beside the title draws the chip off the title (fight.tsx `LoudOver`), never none. Regression (the looker-screen, T7 r5,
 * 2026-12-12): And the Prize Is... is Loud 1 and wore no Loud chip anywhere, and on the Read page at 1024 by 768
 * no card wore one.
 */
export type BeastFace = CardFace & { readonly loud: number | null };

/** The face its Loud chip is drawn from: its Loud number in the cost slot, wherever the chip stands. */
export const loudFace = (f: CardFace): CardFace => ({ ...f, cost: (f as Partial<BeastFace>).loud ?? f.cost });

// ---- a thing's plate, its statuses and its intent --------------------------------------------------------------------------

/** A status's words for its tooltip: the game's note on it, after its name ("Shaken: with its Fright at half..."). */
export function statusLine(id: string): string {
  const def = (game.statuses ?? []).find((d) => d.id === id);
  if (def === undefined) return id;
  const note = def.note ?? def.name;
  const cut = note.startsWith(`${def.name}: `) ? note.slice(def.name.length + 2) : note;
  return `${cut.charAt(0).toUpperCase()}${cut.slice(1)}.`;
}

/** A status's name, for a tooltip's title. */
export const statusName = (id: string): string => (game.statuses ?? []).find((d) => d.id === id)?.name ?? id;

/**
 * A status by the glyph its chip is drawn with (`data-status`, which the truth check reads against the frames' facts):
 * the Counting Man's count, kept under the classic Grit key, is his count's; every other by its id.
 */
export const statusGlyph = (key: string): GlyphName => (key === COUNTED ? "counted" : (key as GlyphName));

/** Each status a figure holds as a chip under it, by its glyph, with the game's note on it. */
export function statusChips(s: Statuses): StatusChip[] {
  return (Object.keys(s) as (keyof Statuses)[]).flatMap((k) => {
    const n = s[k];
    if (n === 0) return [];
    return [{ glyph: statusGlyph(k as string), n: Math.abs(n), tip: statusLine(k as string) }];
  });
}

/** An enemy's word to the pen, as its intent's glyph: a guard's Cut the Bars, the Hall Monitor's Shut the Door, the Porter's After You. */
const PEN_INTENT: Readonly<Record<string, GlyphName>> = { cut: "cut", shut: "shuts", open: "opens" };

/**
 * One part of a thing's intent as its chip, with its own words (the move's name and what this part does): a blow, a
 * status, a word to the pen. The frames' facts read the same chips (facts.tsx `intentChips`), so a part the page drew
 * that the facts leave out would be a false intent: a part of any other kind (none of beast's things has one) is not
 * drawn, as the facts hold it.
 */
/**
 * Why a hit lands at its number, from the statuses it counts by then (core `ByThen`): "It's Shaken, so it hits a quarter
 * softer." or "It will be Riled 3 by then, so each hit lands 3 harder." Empty for a plain hit. Regression (the lookers,
 * T7 r1 p1, 2026-12-11): a moth's hit went 5, 3, 6 and 10 while its tooltip only ever said "Batter: it hits you for 10.",
 * so a burst's cost and a scare's softening were never said.
 */
export function hitWhy(byThen: readonly { readonly status: string; readonly on: string; readonly stacks: number }[], now: Readonly<Record<string, number>> = {}): string {
  // A status the hit counts that is on it now (its chip under it) counts as much as one it will have by then: core's
  // `byThen` lists only what the screen does not show yet. Regression (the lookers, T7 r2, 2026-12-11): with a Shaken
  // chip under it, a moth's hit said "it hits you for 5" and nothing of why its 7 was 5.
  const shown = Object.entries(now).filter(([k, n]) => n > 0 && !byThen.some((b) => b.on === "it" && b.status === k)).map(([status, stacks]) => ({ status, on: "it", stacks, shown: true }));
  const why = [...shown, ...byThen.map((b) => ({ ...b, shown: false }))].flatMap((b) => {
    if (b.on !== "it" || b.stacks <= 0) return [];
    const def = (game.statuses ?? []).find((d) => d.id === b.status);
    const name = def?.name ?? b.status;
    // Each reason is said as part of the number already given ("that's"), never as more on top of it. Regression (the
    // first-timer, T7 r3, 2026-12-12): "it hits you for 21. ... it gets out Riled 14: each hit lands 14 harder." read as
    // 35, while 21 already counted the 14.
    if (def?.behaviour === "dealsLess") return [b.shown ? `It's ${name}, and that takes a quarter off.` : `Its Fright is at half its nerve, so it will be ${name} by then, and that takes a quarter off.`];
    // Riled comes from a burst alone (content/statuses.ts): the cause is said before its cost. Regression (the
    // first-timer, T7 r2, 2026-12-11): "It will be Riled 3, so each hit lands 3 harder." with nothing saying why.
    if (def?.behaviour === "hitBonus") return [b.shown ? `It's ${name} ${b.stacks}, and that adds ${b.stacks} to each hit.` : `The pen bursts when you end the turn and it gets out ${name} ${b.stacks}, and that adds ${b.stacks} to each hit.`];
    return [];
  });
  return why.join(" ");
}

export function chipsOf(p: PartView, i: Pick<IntentView, "name" | "text">, now: Readonly<Record<string, number>> = {}): IntentChip[] {
  const said = (line: string) => `${i.name}: ${line}.`;
  switch (p.part) {
    case "hit": {
      const why = hitWhy(p.byThen as readonly { readonly status: string; readonly on: string; readonly stacks: number }[], now);
      // With its reasons, the number is said as the whole of it ("in all"), and the reasons as what it counts.
      const all = why === "" ? "" : " in all";
      // Several hits say their sum as the whole ("2 times, 2 each: 4 in all"), never "2 each in all" (the looker-rules,
      // T7 r4, 2026-12-12).
      return [{ glyph: "hit", n: p.perHit, times: p.hits, tip: `${said(p.hits > 1 ? `it hits you ${p.hits} times, for ${p.perHit} each${all === "" ? "" : `: ${p.hits * p.perHit} in all`}` : `it hits you for ${p.perHit}${all}`)}${why === "" ? "" : ` ${why}`}` }];
    }
    case "status": {
      // What the status does, said with it: its note. Regression (the looker-rules, T7 r3, 2026-12-12): the boss's intent
      // said "Ready or Not: it gives itself 2 Counted." and nothing of what Counted does until its chip stood under it.
      const note = (game.statuses ?? []).find((d) => d.id === p.status)?.note;
      const what = note === undefined ? "" : ` ${note.replace(/\.?$/, ".")}`;
      return [{ glyph: statusGlyph(p.status as string), n: p.stacks, times: 1, tip: `${said(`it gives ${p.on === "you" ? "you" : p.on === "self" ? "itself" : "each of them"} ${p.stacks} ${statusName(p.status as string)}`)}${what}` }];
    }
    case "mech": {
      const glyph = PEN_INTENT[p.ev];
      return glyph === undefined ? [] : [{ glyph, n: p.ev === "cut" ? p.n : null, times: 1, tip: said(p.text.replace(/\.$/, "")) }];
    }
    default:
      return [];
  }
}

/** What the "lost" chip says: a thing that loses its next move. */
export const LOST_TIP = "It does nothing on its next turn.";

/** What the cage chip says: a thing the press with the door in force shuts in a cell, so it never moves again. */
export const CAUGHT_TIP = "The door shuts on it when you end the turn: it's caught in a cell and never moves again.";

/**
 * A thing's intent as chips, each with its own words (synthesis 2.8): a thing the press with the door in force catches
 * (`caught`: a shut, or the door's lock) shows the cage, since it never moves again; the unread stamp while it is hidden;
 * a thing held behind the door shows its rattle where its intent was; one that loses its next move (core's Hesitate) a
 * move lost; else each part. Null for a thing with none. Regression (the looker-rules, T7 r3, 2026-12-12): with the door
 * set to Shut, two held moths still said they would rattle and chalk a day each, and a guard running in said it would
 * skip its move, while the press caged them all.
 */
export function intentOf(e: Pick<EnemyView, "intent" | "intentHidden"> & Partial<Pick<EnemyView, "statuses">>, line: ThingLine | null, caught = false): Intent | null {
  if (caught) return { chips: [{ glyph: "cage", n: null, times: 1, tip: CAUGHT_TIP }], unread: false };
  if (e.intentHidden === true) return { chips: [], unread: true };
  if (line?.inside === true) return { chips: [{ glyph: "rattle", n: line.rattle, times: 1, tip: `It's held in the pen, so on its turn it does nothing but rattle ${line.rattle} ${line.rattle === 1 ? "bar" : "bars"} off, and you chalk a day on the door for each one.` }], unread: false };
  const i = e.intent;
  if (i === null) return null;
  if (i.hesitate) return { chips: [{ glyph: "lost", n: null, times: 1, tip: LOST_TIP }], unread: false };
  const now = (e.statuses ?? {}) as unknown as Readonly<Record<string, number>>;
  return { chips: i.parts.flatMap((p) => chipsOf(p, i, now)), unread: false };
}

/** The presented numbers of the fight. */
type Presented = NonNullable<View["encounter"]>;

/** The Beast's plate: his health, his Block and his statuses, as the replay has folded them. */
export function heroPlate(o: Observation, enc: EncounterView, v: Presented | null, hp: number): PlateModel {
  return { figure: HERO, hp, maxHp: o.run.maxHp, block: v?.block ?? enc.block, owner: "hero", statuses: statusChips(v?.statuses ?? enc.statuses), intent: null };
}

/**
 * A thing as its plate shows it: its Fright against its nerve (panic included, so the bar runs past its end), what it
 * would push with, its class and rattle, its Block and statuses as the replay has folded them, and how it stands.
 * During a replay its Fright follows the presented view (its nerve left), with the panic of the page's observation.
 */
export type ThingShown = {
  readonly uid: number;
  readonly figure: FigureId;
  readonly name: string;
  readonly line: ThingLine | null;
  readonly fright: number;
  readonly nerve: number;
  readonly panic: number;
  readonly block: number;
  readonly statuses: readonly StatusChip[];
  readonly intent: Intent | null;
  readonly stand: ThingStand;
};

export function thingShown(e: EnemyView, pen: PenShown | null, v: Presented | null, caught = false): ThingShown {
  const uid = e.uid as unknown as number;
  const line = lineOf(pen, uid);
  const now = v?.enemies.find((x) => x.uid === e.uid);
  const nerve = line?.nerve ?? e.maxHp;
  const hp = now?.hp ?? e.hp;
  // Fright past its nerve is only ever on a thing at its nerve (its nerve left 0): a replay that has folded a burst's calm
  // (its nerve given back) shows none. Regression (the looker-screen, T7 r5, 2026-12-12): in the Tenant's burst the moth's
  // plate held "7/8" with "+3" for 2.2 s, the calm's nerve with the panic the burst had already taken, then "4/8".
  const panic = hp > 0 ? 0 : (line?.panic ?? 0);
  const fright = now === undefined ? (line?.fright ?? nerve - hp) : nerve - hp + panic;
  return {
    uid,
    figure: thingFigure(uid),
    name: e.name,
    line,
    fright,
    nerve,
    panic,
    block: now?.block ?? e.block,
    statuses: statusChips(now?.statuses ?? e.statuses),
    intent: intentOf(e, line, caught),
    stand: line?.inside === true ? "held" : "loose",
  };
}

/**
 * What the plan for the door in force says of a thing at the press: it runs in frightened, the pot brings it in, the
 * shut door catches it, or nothing. A held thing the shut catches is "caught"; one already in and held stays "held".
 */
export type AtPress = "runs" | "lured" | "caught" | null;

/**
 * What a thing's press tick claims (page.ts `Says`; LN116): the press with the door in force takes it from where it
 * stands, into a cell (caught) or into a pen that holds it (it runs in or the pot brings it, and it is held after). The
 * generated sweep (harness/checks/page/sweep.tsx) takes the press with the engine's own step and holds the claim to it.
 * None off a plan, and none for a thing that runs into a pen that does not hold it (a burst lets it out again).
 */
export function pressSays(plan: DoorPlan | null, uid: number): Says | null {
  if (plan === null) return null;
  const comes = (plan.runs.includes(uid) || plan.lured.includes(uid)) && plan.held.includes(uid);
  return plan.caught.includes(uid) || comes ? { what: "leaves", of: WHERE.thing(uid), n: null, on: [plan.key] } : null;
}

export function atPress(plan: DoorPlan | null, line: ThingLine | null, uid: number): AtPress {
  if (plan !== null) {
    if (plan.caught.includes(uid)) return "caught";
    if (plan.lured.includes(uid)) return "lured";
    if (plan.runs.includes(uid)) return "runs";
    return null;
  }
  if (line === null || line.inside) return null;
  return line.runs === "prize" ? "lured" : line.runs === "frightened" ? "runs" : null;
}
