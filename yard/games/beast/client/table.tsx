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
import { figureScale, look } from "./art.tsx";
import type { Dress } from "./dress.tsx";
import type { BeastObs, DoorPlan, EncounterOf, GlyphName, Model, PenShown, PenTurn, SceneOf, ThingLine, ThingStand } from "./shape.tsx";
import { HERO, WHERE, thingFigure } from "./shape.tsx";
import type { Says } from "../../../packages/shell/src/page.ts";
import { COUNTED } from "../content/keys.ts";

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
  /** The table's card slots for a hand of `n`, inside `hand`: side by side while they fit, else fanned (ui/hand.ts). */
  slots(n: number): readonly HandSlot[];
  readonly figures: readonly Placed[];
};

/** The band at the page's foot: its height, the piles' column at its left and the pen's column at its right. */
export const BAND_H = 214;
export const HAND_X = 80;
export const PEN_COLUMN = 312;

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
    door: { x: x + 8, y: 60, w: 88, h: 84 },
    hits: { x: x + 8, y: 152, w: 88, h: 34 },
    disc: { x: x + 116, y: 82, w: 84, h: 84 },
    label: { x: x + 108, y: 170, w: 100, h: 30 },
    beside: { x: x + 104, y: 54, w: PEN_COLUMN - 112, h: 26 },
    undo: { x: x + 216, y: 120, w: PEN_COLUMN - 224, h: 44 },
  };
}

/**
 * The fight's layout for a box and the places on the stage (`rosterOf`), left to right. `framed`: the window the page
 * stands in and the bar's height over it, for a dressed game (dress.tsx); without one, the whole page under the bar.
 * `scales` gives each place's figure its height beside the Beast's, as the style stood them (art.tsx `figureScale`: a moth
 * is half his height, the Counting Man his own); a place it leaves out stands at the template's height for a thing.
 */
export function layoutOf(box: Pick<DesignBox, "size">, things: readonly number[], framed: { readonly window: Rect; readonly bar: number } | null = null, scales: ReadonlyMap<number, number> = new Map()): Layout {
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
  const n = Math.max(1, things.length);
  const from = win.x + w * 0.4;
  const to = win.x + w - EDGE;
  const plateW = Math.min(PLATE_W, (to - from - GAP * (n - 1)) / n);
  const first = from + (to - from - (n * plateW + (n - 1) * GAP)) / 2 + plateW / 2;
  const heroH = Math.min(HERO_TALLEST, stage.h * 0.78);
  const hero = place(HERO, win.x + w * 0.17, heroH, Math.min(PLATE_W + 10, w * 0.24));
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
    slots: (count) => handRow(count, handW, SLOT, SLOT.gap, SLOTS),
    figures: [
      hero,
      ...things.map((uid, i) => place(thingFigure(uid), first + i * (plateW + GAP), heroH * (scales.get(uid) ?? THING_SCALE), plateW)),
    ],
  };
}

/** How heavy a thing moves, by its role. */
export function weightOf(def: string): Weight {
  const role = game.content.enemies[def as keyof typeof game.content.enemies]?.role;
  return role === "boss" ? "boss" : role === "elite" ? "heavy" : "medium";
}

/** Each place's figure's height beside the Beast's, as the style stood it (art.tsx `figureScale`). */
function scalesOf(m: Pick<Model, "obs" | "shown" | "view">): ReadonlyMap<number, number> {
  return new Map(placesOf(m).map((x) => [x.uid, figureScale(look.figureArt(x.enemy))]));
}

/** The layout of the model's fight at a box: its places, and the window its dress gives, or none. */
export function layoutOfModel(m: Pick<Model, "obs" | "shown" | "view">, box: Pick<DesignBox, "size">, framed: { readonly window: Rect; readonly bar: number } | null = null): Layout {
  return layoutOf(box, rosterOf(m), framed, scalesOf(m));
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
  if (def === null || def.type === "junk") return "loud";
  const face = c.tier > 0 ? def.upgraded : def.base;
  const evs = penOps(face).map((p) => p.ev);
  if (evs.some((e) => e === "scare" || e.startsWith("frightBy"))) return "scare";
  if (evs.some((e) => e === "bars" || e.startsWith("barsBy"))) return "bars";
  if (face.effect.some((op) => op.op === "block")) return "block";
  if (evs.includes("days") || evs.includes("daysDouble")) return "days";
  if (evs.includes("pot") || evs.includes("potDouble")) return "pot";
  if (evs.includes("hype")) return "hype";
  return "loud";
}

/**
 * The longest title that shares the card's top with the Loud number: a longer one needs three lines beside it, which the
 * shell's frame cuts ("Never Seen Anything Like It" in Nan's hatch at 1024 by 768, screen.clipping, the integrator
 * 2026-12-11). Such a card says its Loud number in its text alone, as a small face does.
 */
export const LOUD_TITLE_MOST = 20;

/**
 * A card's face as the shell's frame draws it: its Loud number in the cost slot (the skin draws it as a speaker and a
 * number) when its title leaves room for it, its picture where the style painted one for it, and what it mainly does as
 * its glyph. An offered card (no uid) takes the one given. `o` is the observation the card is shown in, for the run's
 * tuning.
 */
export function faceOf(c: CardFaceView & { readonly uid?: number }, uid: number = c.uid ?? 0, o: Pick<Observation, "run"> | null = null): CardFace {
  const { word, plus } = c.tierMark;
  const title = word !== null ? cardLabel(c) : `${c.name}${"+".repeat(Math.max(0, plus - 1))}`;
  return {
    uid,
    title,
    text: c.text,
    kind: c.type,
    rarity: c.rarity,
    art: look.cardArt(c.card as string),
    glyph: cardGlyph(o, c),
    cost: title.length > LOUD_TITLE_MOST ? null : loudNumber(o, c),
    upgraded: plus > 0,
  };
}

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
export function chipsOf(p: PartView, i: Pick<IntentView, "name" | "text">): IntentChip[] {
  const said = (line: string) => `${i.name}: ${line}.`;
  switch (p.part) {
    case "hit":
      return [{ glyph: "hit", n: p.perHit, times: p.hits, tip: said(p.hits > 1 ? `${p.hits} hits of ${p.perHit} on you` : `it hits you for ${p.perHit}`) }];
    case "status":
      return [{ glyph: statusGlyph(p.status as string), n: p.stacks, times: 1, tip: said(`${p.stacks} ${statusName(p.status as string)} ${p.on === "you" ? "on you" : p.on === "self" ? "on itself" : "on every thing"}`) }];
    case "mech": {
      const glyph = PEN_INTENT[p.ev];
      return glyph === undefined ? [] : [{ glyph, n: p.ev === "cut" ? p.n : null, times: 1, tip: said(p.text.replace(/\.$/, "")) }];
    }
    default:
      return [];
  }
}

/** What the "lost" chip says: a thing that loses its next move. */
export const LOST_TIP = "It loses its next move.";

/**
 * A thing's intent as chips, each with its own words (synthesis 2.8): the unread stamp while it is hidden; a thing held
 * behind the door shows its rattle where its intent was; one that loses its next move (core's Hesitate) a move lost; else
 * each part. Null for a thing with none.
 */
export function intentOf(e: Pick<EnemyView, "intent" | "intentHidden">, line: ThingLine | null): Intent | null {
  if (e.intentHidden === true) return { chips: [], unread: true };
  if (line?.inside === true) return { chips: [{ glyph: "rattle", n: line.rattle, times: 1, tip: `Behind the door it loses its move and rattles ${line.rattle} ${line.rattle === 1 ? "bar" : "bars"} off as the things' turn ends. Each bar chalks a day.` }], unread: false };
  const i = e.intent;
  if (i === null) return null;
  if (i.hesitate) return { chips: [{ glyph: "lost", n: null, times: 1, tip: LOST_TIP }], unread: false };
  return { chips: i.parts.flatMap((p) => chipsOf(p, i)), unread: false };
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

export function thingShown(e: EnemyView, pen: PenShown | null, v: Presented | null): ThingShown {
  const uid = e.uid as unknown as number;
  const line = lineOf(pen, uid);
  const now = v?.enemies.find((x) => x.uid === e.uid);
  const nerve = line?.nerve ?? e.maxHp;
  const panic = line?.panic ?? 0;
  const hp = now?.hp ?? e.hp;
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
    intent: intentOf(e, line),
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
