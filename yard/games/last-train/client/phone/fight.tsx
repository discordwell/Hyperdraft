// The fight on a phone held sideways (the YARD kit, last-train-phone, 2026-12-19; DESIGN 1.1 to 1.4): the same parts as
// the desk's `trainLayout` (layout.tsx), arranged for 712 by 300 to 932 by 430 CSS px, where the desk's 214 px hand band
// alone would leave the train no room.
//
// Top to bottom:
//   the run bar, 48 tall, each of its buttons a finger's size;
//   the cars' chips over the train, a finger's size each (a coupled card's words, a marked card's lift);
//   the train on its rail, the engine at the left; under the rail one row of plates (Daisy's, each boarder's) a finger
//   tall;
//   the open ground: the boiler's gauge at its left corner, in the same place in every fight, the piles over it; right of
//   them the foes, those ahead first, each with its plate under its feet and what it means to do over its head. On a box
//   too low for that (`phoneRows` `clear`) the piles stand beside the gauge, foes ahead on the rail past the cowcatcher;
//   the band: the hand as a row of name tabs from the left corner to the lever, which stands in the right corner where
//   the right thumb rests, up over the ground.
// A tap on a hand tab picks the card up (or, for one that can't be played, only shows it): its whole face and words stand
// in a sheet over the bar and the chips' row (`phoneCardSheet`), and the targets it can go to are ringed on the stage
// under it, live for the next tap.
//
// The stage's rect reaches under the box: the painted backdrop covers it bottom up, its rail on row 0.39 of the picture
// (art.tsx `RAIL_ROW`), so the rect is as tall as puts that row on the layout's rail; the app clips what falls under
// the box. Pure: no React, no DOM.

import type { DesignBox, Point, Rect } from "../../../../packages/shell/src/game.ts";
import type { Said } from "../../../../packages/shell/src/ui/Caption.tsx";
import { CORNER_ROW, CORNER_SIGNS } from "../../../../packages/shell/src/ui/Corner.tsx";
import type { LeverPlace } from "../layout.tsx";
import { CAR, CAR_MOST, COUPLING, DECK, DROP_UNDER, FLATCARS_MOST, LEVER, MOON, RIDER, SITS_BACK, byTrain, crateRect, goesUnder, hasTrain, inMoon, isRider, leverPress, leverRows, moonOver, runsBeside, spread, stature, withComing, standsOn } from "../layout.tsx";
import type { Aspect, CarSpot, FoePlace, FoeSpot, LayoutInput, Spot, TrainLayout } from "../shape.tsx";
import { SIGHT } from "../ahead.tsx";
import { PURSE_SIGN } from "../clopper.tsx";
import { reachOf } from "../reach.ts";
import { cardParts } from "../sides.ts";
import type { TextPx } from "../text.ts";
import { DRAWN_PX, triedFrom } from "../text.ts";
import { ART, FIG } from "../shape.tsx";
import { BAR_H, FOOT, GAP, SIDE, TAP, TEXT_LEAST, lerp, lineH, meets, phoneFy, textW, wrap } from "./rect.tsx";

// ---- the fight's measures on a phone ---------------------------------------------------------------------------------

/** A hand tab's height at the smallest and largest phone height: a finger's, its name in two lines at 12 px. */
const TAB_H = { short: TAP, tall: 56 } as const;
/** The boiler's gauge at the ground's left corner: its dial (56 by 44) and its count; two piles are as wide over it. */
const GAUGE_W = 92;
/** The lever's scale on the shortest and the tallest phone (lever.tsx's units): each notch a finger's size, its words read. */
const LEVER_K = { least: 0.6, most: 0.7 } as const;
/** The piles' counts at the ground's left corner over the band: a glyph and a number, a tap's size. */
const PILE = { w: 56, h: TAP, gap: 4 } as const;
/** A plate on a phone: its one row, and the room of the row and the chips that hang under it (layout.tsx `PLATE`); Daisy's and a foe's widths, `column`: at most, where the counts are a column (`Way`). */
export const PLATE_ROW = 26;
const PLATE_H = PLATE_ROW + 2 + 21;
const HERO_PLATE = { most: 176, least: 120 } as const;
const FOE_PLATE = { most: 176, column: 156, least: 96 } as const;
/**
 * The least plate of a foe ahead on the rail, by how many stand there: its marks (a tap wide each) side by side under
 * its health, and for one alone the forecast beside them. Regression (Burning Ties at 750 by 340, 2026-12-22): at 96 px
 * Strength and Exposed stood one over the other, and the lower lay under the gauge.
 */
export const AHEAD_PLATE = [140, 104] as const;
/** Between two plates of one row, and between a plate and the feet or rail over it. */
export const PLATE_GAP = 6;
export const PLATE_UNDER = 4;
/**
 * A foe's intent: up to three chips at the phone's 0.8, each a tap's size wide (ui/plate/PlateParts.tsx `chipRoom`),
 * drawn `h` tall with a tap's press room round them; `gap` between its press room and the head under it.
 */
export const INTENT = { w: 3 * TAP + 8, h: 24, gap: 2 } as const;
/**
 * The room of an intent drawn as one joined plate (the shell's `IntentRow`), two marks with a two-digit number. Foes ahead
 * stand closer than two rows of chips are wide: as rows, one stood over both heads and the other at both feet, and
 * neither said whose it was.
 */
export const JOINED_W = 66;
/** An intent's press room over its point (the bottom middle of its drawn chips): a tap tall, about the drawn row. */
function intentPress(at: Point & { readonly w?: number }): Rect {
  const [w, pad] = [at.w ?? INTENT.w, (TAP - INTENT.h) / 2];
  return { x: at.x - w / 2, y: at.y - INTENT.h - pad, w, h: TAP };
}
/** A car's chip: a finger tall, as wide as a share of the car's length held between a finger's and `most`. */
export const CHIP = { share: 0.72, least: TAP, most: 56, h: TAP, gap: 4 } as const;
/** A chip's flatcar number: a square over its bottom left corner (fight.tsx `ChipFace`). */
export const NUMBER = { over: 6 } as const;
/** The engine's Heat and the caboose's Drag: a glyph and a number, a tap tall. */
export const COUNT = { w: TAP, h: TAP } as const;
/** The least of the width the foes ahead leave the train before they stand closer. */
const AHEAD_GAP = 8;
const AHEAD_OWN = 40;
const AHEAD_MOST = 0.36;
/**
 * The ground whose foes all have what they mean to do over their heads: how far over the middle its rail lies, which
 * gives the foes the height the train does not need, and the least a foe stands there. On a lower box foes stand taller
 * with what they mean to do beside them.
 */
const CLEAR = { up: 4, least: 52 } as const;
/** Foes alongside share the ground from this share of the width to the right edge (layout.tsx `ALONG_FROM`). */
const ALONG_FROM = 0.42;
const ALONG_SEEN = 0.8;
/** Daisy on the engine's footplate (layout.tsx `DECK`, `COW`). */
const COW = 0.31;
/**
 * An intent's room over a head: its drawn chips stand `INTENT.gap` over the head, and their press room reaches as far
 * again under their foot as over their top (into the head, which takes no press at rest).
 */
const INTENT_OVER = INTENT.gap + INTENT.h + (TAP - INTENT.h) / 2;
/** Daisy's least height on a phone: she is made out on her footplate however long the train (layout.tsx `HERO_LEAST`). */
export const HERO_LEAST_PX = 30;

/**
 * The moon over the train on a phone (layout.tsx `MOON`): its middle, a share of the width; the least he stands in it,
 * which the engine gives up its height for, down to `engine`. The track lies as low as the row of plates under it lets
 * it, the train ends before the lever, and his plate stands beside the moon with what he means to do over it.
 */
const NIGHT = { x: 0.42, tall: 100, engine: 40 } as const;

/** The painted backdrop: its size and its rail's row in it (art.tsx `RAIL_ROW`). */
const PLACE = { w: 1672, h: 941, rail: 0.39 } as const;

/**
 * The stage's height on a phone `W` wide with the rail at `rail`: what puts the backdrop's rail row on the rail when
 * the shell covers the stage with it bottom up (stage/backdrop.ts `coverRect`): the width's scale where the picture is
 * wider than the stage, else the height's.
 */
export function stageHigh(W: number, rail: number): number {
  const byWidth = rail + (1 - PLACE.rail) * PLACE.h * (W / PLACE.w);
  return Math.ceil(Math.max(byWidth, rail / PLACE.rail));
}

// ---- the shape ----------------------------------------------------------------------------------------------------

/** The phone's own parts of the fight, beside the desk's shape. */
export type PhoneFightParts = {
  /** The band's row: the tabs stand in it, and the lever's foot. */
  readonly band: Rect;
  /**
   * The boiler's gauge, on the ground's left corner in every fight (`GaugeAt`). Regression (last-train-phone verify
   * r1, handrow.mjs): in the band it took 98 px of the hand's row, and a hand of five scrolled at 750 and 800 wide.
   */
  readonly gauge: Rect;
  /** The hand's tabs' row, on to the lever (also the desk shape's `hand`). */
  readonly tabs: Rect;
  /** The lever, in the right corner; and in its place while the game waits on a choice, the choice's prompt over DONE. */
  readonly lever: LeverPlace;
  readonly prompt: Rect;
  readonly done: Rect;
  /** The draw pile's and the discard pile's places: over the gauge, or on a low box in a row after it. */
  readonly piles: readonly [Rect, Rect];
  /**
   * The room a raised card's sheet stands in: over the bar and the chips' row, the train and the foes live under it;
   * from the bar's money on (`MONEY_ROOM`), which stays in sight (LN294).
   */
  readonly sheet: Rect;
  /** A tab's height. */
  readonly tabH: number;
  /** Every foe's height at rest (the Devil riding stands RIDER times it). */
  readonly foeH: number;
};

/** The desk's shape with the phone's parts. */
export type PhoneTrainLayout = TrainLayout & { readonly form: "phone"; readonly phone: PhoneFightParts };

/** Whether a fight's layout is a phone's. */
export const isPhoneLayout = (l: TrainLayout): l is PhoneTrainLayout => (l as Partial<PhoneTrainLayout>).form === "phone";

/** The rail's row, the foes' height and the train's most height on a phone box: pure functions of its size. */
function phoneRows(W: number, H: number) {
  const fy = phoneFy({ w: W, h: H });
  const tabH = Math.round(lerp(TAB_H.short, TAB_H.tall, fy));
  const bandY = H - FOOT - tabH;
  const groundFoot = bandY - GAP;
  const alongPlateY = groundFoot - PLATE_H;
  const alongFeet = alongPlateY - PLATE_UNDER / 2;
  // One height for every foe: a foe ahead stands on the rail with its intent over its head under the bar; a foe
  // alongside from its plate up to the flatcars' drop, its intent over its plate's end where its head has no room.
  const aheadRoom = BAR_H + 2 + INTENT_OVER;
  const alongRoom = DROP_UNDER + 1;
  const chipRow = BAR_H + CHIP.h + CHIP.gap;
  // Where the box is high enough every foe stands on the ground with what it means to do over its head, under the rail.
  // Regression (looked at, 2026-12-23): it stood on their legs and wheels, and half beside them, at 844 by 390.
  const high = Math.round((alongFeet + BAR_H + 1) / 2) - CLEAR.up;
  const tall = alongFeet - high - 1 - INTENT_OVER;
  const pileRow = groundFoot - 2 * PILE.h - PILE.gap;
  if (tall >= CLEAR.least && pileRow >= high + PLATE_UNDER + PLATE_H) return { tabH, bandY, groundFoot, alongPlateY, alongFeet, rail: high, foeH: tall, engineMost: Math.min(high - BAR_H - 2, (high - chipRow) / CAR_MOST), chipRow, clear: true };
  const rail = Math.round((alongFeet - alongRoom + aheadRoom) / 2);
  const foeH = Math.floor(Math.min(rail - aheadRoom, alongFeet - rail - alongRoom));
  return { tabH, bandY, groundFoot, alongPlateY, alongFeet, rail, foeH, engineMost: rail - chipRow, chipRow, clear: false };
}

/** Where the lever stands on a phone: in the right corner, as large as leaves the row of plates under the rail clear of it, and never under a finger's size. */
export function phoneLeverPlace(size: { readonly w: number; readonly h: number }): LeverPlace {
  const { rail } = phoneRows(size.w, size.h);
  const foot = size.h - FOOT - 2;
  const k = Math.max(LEVER_K.least, Math.min(LEVER_K.most, (foot - (rail + PLATE_UNDER + PLATE_H + 2)) / (LEVER.press + LEVER.foot)));
  return { k, hub: { x: size.w - GAP - LEVER.right * k, y: foot - LEVER.foot * k } };
}

/**
 * The fight's layout on a phone: what `trainLayout` takes (layout.tsx), the same shape, the phone's parts beside it.
 * The desk's rules stand where a phone keeps them (one height for every foe; the train shrinks as one; a boarder's
 * plate beside its car's chip under its car; a foe alongside clear of the flatcars' drop; an intent over its head where
 * there is room, else over its plate's end), every pressed part a finger's size.
 */
export function phoneTrainLayout(box: Pick<DesignBox, "size">, input: LayoutInput, aspect: Aspect): PhoneTrainLayout {
  if (input.foes.some((f) => inMoon(f.kind))) return arrange(box, input, aspect, { gaugeAt: "ground", beside: false, joins: false }).l;
  // One with a train of its own stands under hers from its engine on, so the counts leave that corner to it where they can.
  const [lone, ...others] = input.foes;
  const low = lone !== undefined && others.length === 0 && hasTrain(lone.kind) ? LOW_WAYS.toSorted((x, y) => Number(y.gaugeAt === "rail") - Number(x.gaugeAt === "rail")) : LOW_WAYS;
  // Two as wide as the Hangman and the Hook Car on the lowest phone leave no room for two rows of chips: joined, they have it.
  const lowBox = ([false, true] as const).flatMap((joins) => low.map((x) => ({ ...x, joins })));
  const ways: readonly Way[] = [...(phoneRows(box.size.w, box.size.h).clear ? COLUMNS : []), ...lowBox];
  let best: ReturnType<typeof arrange> | null = null;
  for (const which of ways) {
    const way = arrange(box, input, aspect, which);
    if (way.unplaced === 0) return way.l;
    if (best === null || way.unplaced < best.unplaced) best = way;
  }
  return best!.l;
}

/** How far a point of the page is from a figure, to its side; and the furthest a joined intent's middle stands from its own. */
const besideFigure = (box: Rect, x: number): number => Math.max(0, box.x - x, x - box.x - box.w);
const BESIDE = 0.6 * JOINED_W;

/**
 * Where the boiler's gauge stands on a low box: on the ground's left corner before the piles, so the hand's row runs from
 * the band's left corner; or, where that corner leaves a foe's intent no place clear of the rest (three foes alongside at
 * 712 by 300), with the piles at the right under the rail; or at the band's left, the tabs after it.
 */
type GaugeAt = "ground" | "rail" | "band";

/**
 * A way to arrange the fight. `column`: on a box high enough (`phoneRows` clear) the gauge and the piles are a column at
 * the ground's left and every foe not aboard stands right of it, what it means to do over its head, drawn as chips
 * `apart` or, in a crowd, as one plate (`joined`); `whole`: its figure too is clear of the chips that hang under the
 * plates of the row over it, and shows nearly all of itself beside the next (`OVERLAP`). Else as a low box has it: the piles beside the gauge, foes ahead on the
 * rail; `beside`: a lone foe alongside's plate gives up what its intent takes, which stands at the plate's right.
 */
type Way = { readonly column: "apart" | "joined"; readonly whole: boolean } | (LowWay & { readonly column?: never; /** Two foes alongside draw what they mean to do joined, as three do. */ readonly joins: boolean });
type LowWay = { readonly gaugeAt: GaugeAt; readonly beside: boolean };
const COLUMNS: readonly Way[] = ([true, false] as const).flatMap((whole) => [{ column: "apart", whole }, { column: "joined", whole }] as const);
const LOW_WAYS: readonly LowWay[] = [{ gaugeAt: "ground", beside: false }, { gaugeAt: "ground", beside: true }, { gaugeAt: "rail", beside: false }, { gaugeAt: "band", beside: false }];

/** How near two figures side by side stand, as a share of what they take side by side: with room, and three great ones in a crowd. */
const OVERLAP = { whole: 0.9, crowd: 0.55 } as const;

/** Each foe's middle in a row of foes on the ground: see `standRow`. */
type RowOf = {
  /** Where each would stand, left to right, and how wide its figure is. */
  readonly wish: readonly number[];
  readonly wide: readonly number[];
  /** The room of what each means to do, over its head (`whole`: and of its figure, where that is wider); and what stands in that row already. */
  readonly meant: number;
  readonly whole: boolean;
  readonly taken: readonly Rect[];
  /** The least between two middles, for their plates; the ground's two ends. */
  readonly step: number;
  readonly lo: number;
  readonly hi: number;
};
/**
 * The middles nearest the wishes, all told, where every figure stands inside the ground in its order and what each means
 * to do is over its own head, clear of the row's plates and of its neighbour's; null where there is no such row.
 */
function standRow(r: RowOf): readonly number[] | null {
  const grid = 4;
  const xs = Array.from({ length: Math.max(0, Math.floor((r.hi - r.lo) / grid) + 1) }, (_, i) => r.lo + i * grid);
  const free = (x: number, w: number): boolean => r.taken.every((t) => x + w / 2 + PLATE_GAP / 2 <= t.x || x - w / 2 - PLATE_GAP / 2 >= t.x + t.w);
  // For each foe and each place: the least cost of the row up to it with it there or left of there, and where it stands then.
  let before: readonly { readonly cost: number; readonly at: readonly number[] }[] | null = null;
  for (const [i, wish] of r.wish.entries()) {
    const w = r.wide[i]!;
    const apart = i === 0 ? 0 : Math.max(r.step, r.meant + PLATE_GAP, ((r.whole ? OVERLAP.whole : OVERLAP.crowd) * (w + r.wide[i - 1]!)) / 2);
    const row: { cost: number; at: readonly number[] }[] = [];
    xs.forEach((x, k) => {
      const left = k === 0 ? { cost: Infinity, at: [] } : row[k - 1]!;
      const j = Math.floor((x - apart - r.lo) / grid);
      const prior = before === null ? { cost: 0, at: [] } : j < 0 ? { cost: Infinity, at: [] } : before[j]!;
      const cost = x - w / 2 < r.lo - 0.5 || x + w / 2 > r.hi + 0.5 || !free(x, r.whole ? Math.max(w, r.meant) : r.meant) ? Infinity : prior.cost + (x - wish) ** 2;
      row.push(cost < left.cost ? { cost, at: [...prior.at, x] } : left);
    });
    before = row;
  }
  const best = before?.at(-1);
  return best === undefined || best.cost === Infinity ? null : best.at;
}

/** The fight's layout on a phone arranged so, and how many foes' intents found no place clear of the rest. */
function arrange(box: Pick<DesignBox, "size">, input: LayoutInput, aspect: Aspect, way: Way): { readonly l: PhoneTrainLayout; readonly unplaced: number } {
  const column = way.column !== undefined;
  const [gaugeAt, beside] = way.column === undefined ? [way.gaugeAt, way.beside] : (["ground", false] as const);
  const { w: W, h: H } = box.size;
  const night = input.foes.some((f) => inMoon(f.kind));
  const rows = phoneRows(W, H);
  const { tabH, bandY, groundFoot, alongPlateY, alongFeet } = rows;
  const bar: Rect = { x: 0, y: 0, w: W, h: BAR_H };
  const bandTop = groundFoot;
  const flatcars = Math.max(0, Math.min(FLATCARS_MOST, Math.floor(input.flatcars)));
  const wide = (art: string): number => {
    const a = aspect(art);
    return Number.isFinite(a) && a > 0 ? a : 1;
  };
  const lever = phoneLeverPlace(box.size);
  const leverAt = leverPress(lever);
  const leverAll = leverRows(lever);

  // ---- the rail, and how large the train is there
  const units = 1 + (flatcars + 1) * (CAR + COUPLING);
  const engineAspect = wide(ART.engine);
  /** Where a train with its rail at `y` ends: before the lever, whose rows are the narrower the higher they lie. */
  const trainTo = (y: number): number => Math.min(W - SIDE, ...leverAll.filter((r) => r.y < y).map((r) => r.x - GAP));
  // Under the moon the rail lies as low as the row of plates lets it. A long train on a small phone is higher up beside
  // the lever, where it is as long as its chips need.
  const lowest = groundFoot - PLATE_H - PLATE_UNDER;
  const chipsNeed = (units * CHIP.least) / (CAR + COUPLING) + 1;
  const nightRails = [lowest, ...leverAll.map((r) => r.y).filter((y) => y < lowest).sort((m, n) => n - m)];
  const rail = night ? (nightRails.find((y) => trainTo(y) - SIDE >= chipsNeed) ?? nightRails.at(-1)!) : rows.rail;
  /** How high the carriages' chips stand over the rail with the engine `Eh` high. */
  const chipsUp = (Eh: number): number => CAR_MOST * Eh + CHIP.gap + CHIP.h;
  const engineMost = night ? Math.min((trainTo(rail) - SIDE) / units / engineAspect, Math.max(NIGHT.engine, Math.min(rows.engineMost, (rail - chipsUp(0) - BAR_H - MOON.top - NIGHT.tall) / CAR_MOST))) : rows.engineMost;
  const moon = night ? moonOver(NIGHT.x * W, BAR_H + MOON.top, rail - chipsUp(engineMost) - MOON.top, MOON.r * H) : null;

  // A foe ahead on the rail stands under the bar with what it means to do over its head.
  const usual = !column && input.foes.some((f) => f.place.at === "ahead") ? Math.min(rows.foeH, rail - BAR_H - 2 - INTENT_OVER) : rows.foeH;
  // One taller than usual is so as far as what it means to do still has its place between its head and the train.
  const underTrain = (alongFeet - rail - DROP_UNDER - (column ? INTENT_OVER : 1)) / usual;
  const foeH = (kind: string): number => usual * (!isRider(kind) ? (column ? Math.max(1, Math.min(stature(kind), underTrain)) : stature(kind)) : column ? 1 : Math.max(1, Math.min(RIDER, (rail - BAR_H - 2) / usual, underTrain)));

  // ---- the band: the tabs, and the lever in the corner; the gauge and the piles on the ground over it
  const band: Rect = { x: 0, y: bandY, w: W, h: tabH };
  const done: Rect = { x: leverAt.x, y: bandY, w: leverAt.w, h: tabH };
  const prompt: Rect = { x: leverAt.x, y: bandY - GAP - TAP, w: leverAt.w, h: TAP };
  const placeOf = (p: FoePlace): FoePlace => (p.at === "aboard" && (p.flatcar < 1 || p.flatcar > flatcars) ? { at: "alongside" } : p);
  const foes = withComing(input.foes).map((f) => ({ ...f, place: placeOf(f.place), art: ART.foe(f.kind), h: moon !== null && inMoon(f.kind) ? MOON.tall * moon.r : foeH(f.kind) }));
  const ahead = foes.filter((f) => f.place.at === "ahead");
  const past = column || night ? [] : ahead;
  /** The foes on the ground, left to right: those ahead first, then those alongside. */
  const ground = [...(column ? ahead : []), ...foes.filter((f) => f.place.at === "alongside" && !inMoon(f.kind))];

  const rowY = rail + PLATE_UNDER;
  /** Where the row under the rail ends: on the shorter phones the lever's top reaches the row's foot. */
  const rowEnd = Math.min(W - SIDE, ...leverAll.filter((r) => r.y < rowY + PLATE_H).map((r) => r.x - PLATE_GAP));
  const pilesW = 2 * PILE.w + PILE.gap;
  /** Whether the counts stand at the right under the rail, the ground's left corner left to the foes. */
  const countsUp = gaugeAt === "rail";
  const pileY = countsUp ? rowY : groundFoot - PILE.h;
  const countsFrom = countsUp ? rowEnd - pilesW - GAUGE_W - PILE.gap : SIDE;
  const gauge: Rect = gaugeAt !== "band" ? { x: countsFrom, y: pileY, w: GAUGE_W, h: PILE.h } : { x: SIDE, y: bandY, w: GAUGE_W, h: tabH };
  const tabsFrom = gaugeAt !== "band" ? SIDE : gauge.x + gauge.w + GAP;
  const tabs: Rect = { x: tabsFrom, y: bandY, w: leverAt.x - GAP - tabsFrom, h: tabH };
  const pilesFrom = gaugeAt !== "band" ? gauge.x + gauge.w + PILE.gap : countsFrom;
  const half = (GAUGE_W - PILE.gap) / 2;
  const over = gauge.y - PILE.gap - PILE.h;
  const pile = (nth: 0 | 1): Rect => (column ? { x: SIDE + nth * (half + PILE.gap), y: over, w: half, h: PILE.h } : { x: pilesFrom + nth * (PILE.w + PILE.gap), y: pileY, w: PILE.w, h: PILE.h });
  const piles: readonly [Rect, Rect] = [pile(0), pile(1)];
  const pilesEnd = column ? gauge.x + gauge.w : piles[1].x + piles[1].w;
  /** Where the row under the rail begins: past the piles where they stand in it. */
  const rowFrom = night || (column && piles[0].y < rowY + PLATE_H + PLATE_GAP) ? pilesEnd + PLATE_GAP : SIDE;

  // ---- the foes ahead on the rail past the cowcatcher, on a low phone: the room they take
  // The train keeps each car's chip a finger wide and apart: the foes ahead stand closer before it shortens further.
  const trainLeast = (units * (CHIP.least + 2)) / (CAR + COUPLING);
  const aheadW = past.map((f) => f.h * wide(f.art));
  const aheadTotal = aheadW.reduce((n, w) => n + w, 0) + AHEAD_GAP * Math.max(0, past.length - 1);
  const aheadRoom = Math.max(0, Math.min(Math.max(Math.min(aheadTotal, AHEAD_MOST * W), Math.max(0, ...aheadW) + AHEAD_OWN * Math.max(0, past.length - 1)), W - 2 * SIDE - AHEAD_GAP - trainLeast));
  const squeeze = aheadTotal > aheadRoom && past.length > 1 ? Math.max(0, (aheadRoom - aheadW.at(-1)!) / (aheadTotal - aheadW.at(-1)!)) : 1;
  let cum = 0;
  const aheadLeft = aheadW.map((w) => {
    const x = SIDE + cum * squeeze;
    cum += w + AHEAD_GAP;
    return x;
  });
  // A foe ahead wider than the room its turn leaves stands narrower there (its picture is drawn by its height: its box
  // is held inside the room so its drop never reaches the cowcatcher).
  const trainFrom = past.length > 0 ? SIDE + aheadRoom + AHEAD_GAP : SIDE;

  // ---- the train: its largest size, then every vehicle shrunk by one share until the row fits
  const most = engineMost * engineAspect;
  const room = (night ? trainTo(rail) : W - SIDE) - trainFrom;
  const El = Math.max(1, Math.min(most, room / units));
  const scale = El / most;
  const Eh = El / engineAspect;
  const Cl = CAR * El;
  const gap = COUPLING * El;
  const x0 = trainFrom + (room - El * units) / 2;
  const vehicle = (id: string, art: string, x: number, len: number): Spot => {
    const h = len / wide(art);
    return { id, art, feet: { x: x + len / 2, y: rail }, height: h, box: { x, y: rail - h, w: len, h } };
  };
  const engine = vehicle(FIG.engine, ART.engine, x0, El);
  const carSpots = Array.from({ length: flatcars }, (_, i) => {
    const n = i + 1;
    return { n, spot: vehicle(FIG.car(n), input.cars[String(n)] ?? ART.empty, x0 + El + gap + i * (Cl + gap), Cl) };
  });
  const caboose = vehicle(FIG.caboose, ART.caboose, x0 + El + gap + flatcars * (Cl + gap), Cl);
  const trainTop = Math.min(engine.box.y, caboose.box.y, ...carSpots.map((c) => c.spot.box.y));

  // ---- Daisy, whole on the footplate at the train's scale
  const heroH = Math.max(COW * Eh, HERO_LEAST_PX);
  const heroFeet = { x: x0 + DECK.at * El, y: rail - Eh + DECK.floor * Eh };
  const standing = (feet: Point, w: number, h: number): Rect => ({ x: feet.x - w / 2, y: feet.y - h, w, h });
  const heroBox = standing(heroFeet, heroH * wide(ART.hero), heroH);

  // ---- a car's chip: a finger tall, as wide as a share of the car's length
  const chipW = Math.max(CHIP.least, Math.min(CHIP.most, Cl * CHIP.share));
  const boardedCars = [...new Set(foes.flatMap((f) => (f.place.at === "aboard" ? [f.place.flatcar] : [])))].sort((a, b) => a - b);

  // ---- the row under the rail: Daisy's plate, each foe's on the rail or aboard, and each boarded car's chip
  const plateWish = (centre: number, w: number, p: { readonly most: number; readonly least: number }) => ({ centre, w: Math.max(p.least, Math.min(p.most, w)) });
  const carCentre = (n: number): number => carSpots[n - 1]!.spot.feet.x;
  const rowFoes = foes.filter((f) => f.place.at === "aboard" || past.includes(f));
  const to = leverAt.x - GAP;
  const groundFrom = countsUp ? SIDE : pilesEnd + GAP;
  // One who goes under her train is no wider than the room before its first wagon: under a long train, whose carriages are
  // small, so is it. Its picture ends a little inside its box.
  const [lone] = ground, [first] = carSpots;
  const under = ground.length === 1 && goesUnder(lone!.kind);
  if (under && first !== undefined) lone!.h = Math.min(lone!.h, (first.spot.box.x + 0.1 * Cl - groundFrom) / wide(lone!.art));
  const groundW = ground.map((f) => f.h * wide(f.art));
  const alongWant = groundW.reduce((n, w, i) => n + (i === 0 ? w : w * ALONG_SEEN), 0);
  const groundEnd = countsFrom - PLATE_GAP;
  /** The room of what a foe on the ground means to do. */
  const meantW = way.column === "joined" ? JOINED_W : INTENT.w;
  // Over the column her plate begins where the engine does, beside a crowd at the row's left end, and gives up what the
  // foes' intents beside it need.
  const heroX = ground.length > 2 ? rowFrom : Math.max(rowFrom, x0);
  const heroTo = heroX + El * 0.9 - (ground.length > 2 ? 0 : heroX - x0);
  const heroW = plateWish(0, column ? Math.min(heroTo - heroX, to - heroX - ground.length * (meantW + PLATE_GAP)) : El * 0.9, HERO_PLATE).w;
  const heroWish = { centre: column ? heroX + heroW / 2 : engine.feet.x, w: heroW };
  const boarderW = plateWish(0, Cl - chipW - PLATE_GAP, FOE_PLATE).w;
  const row = spread(
    [
      heroWish,
      ...rowFoes.map((f) => {
        const p = f.place;
        if (p.at === "aboard") return { centre: carCentre(p.flatcar) + (chipW + PLATE_GAP) / 2, w: boarderW };
        const i = past.indexOf(f);
        return plateWish(aheadLeft[i]! + aheadW[i]! / 2, aheadW[i]!, { ...FOE_PLATE, least: AHEAD_PLATE[past.length - 1] ?? FOE_PLATE.least });
      }),
      ...boardedCars.map((n) => ({ centre: carCentre(n) - (boarderW + PLATE_GAP) / 2, w: chipW })),
    ],
    rowFrom,
    countsUp ? groundEnd : rowEnd,
    PLATE_GAP,
  );
  const heroPlate: Rect = { x: row[0]!.x, y: rowY, w: row[0]!.w, h: PLATE_H };
  const rowPlate = new Map(rowFoes.map((f, i) => [f.uid, { x: row[i + 1]!.x, y: rowY, w: row[i + 1]!.w, h: PLATE_H } satisfies Rect]));
  const rowChip = new Map(
    boardedCars.map((n, i) => {
      const r = row[1 + rowFoes.length + i]!;
      const w = Math.max(CHIP.least, Math.min(r.w, chipW));
      return [n, { x: r.x + (r.w - w) / 2, y: rowY, w, h: CHIP.h } satisfies Rect];
    }),
  );

  // ---- foes alongside: side by side over the ground's right part, each plate under its feet; never over the piles
  /** Where the last of several stands: clear of the counts, where they are over that end of the ground. */
  const standTo = countsUp ? groundEnd : to;
  const n = ground.length;
  const from = column ? groundFrom : n < 2 ? Math.max(groundFrom, ALONG_FROM * W) : countsUp ? SIDE : Math.max(groundFrom, Math.min(ALONG_FROM * W, to - Math.max(alongWant, n * (FOE_PLATE.least + PLATE_GAP) - PLATE_GAP)));
  const nAlong = Math.max(1, n);
  const intentW = beside && nAlong === 1 ? INTENT.w + PLATE_GAP : 0;
  const alongPlateW = Math.max(FOE_PLATE.least, Math.min(column ? FOE_PLATE.column : FOE_PLATE.most, (to - (intentW > 0 ? groundFrom : from) - intentW - PLATE_GAP * (nAlong - 1)) / nAlong));
  // One alone with a train of its own stands by hers, and nothing moves it from there: one who goes under her train clear of its
  // first wagon, what it means to do beside her plate where that is over its head. Regression (a stranger's look, 2026-12-24): at
  // 844 by 390 it stood right of that plate, over the first copy.
  const own = n === 1 && hasTrain(ground[0]!.kind) ? Math.min(to - groundW[0]! / 2, byTrain(ground[0]!.kind, groundW[0]!, groundFrom, engine.box, carSpots.map((c) => c.spot.box), input.beside ?? 1)) : null;
  const inRow = [heroPlate, ...rowPlate.values(), ...rowChip.values()];
  /** Beside the column: spread evenly from the lever back, the open ground left at the counts' side; a lone one where one alongside stands on every phone. */
  const stood = !column || n === 0 ? null : own !== null ? [own] : (() => {
    const room = groundW.map((w) => Math.max(w, meantW));
    const past = heroPlate.x + heroPlate.w + PLATE_GAP;
    const gap = (to - past - room.reduce((a, b) => a + b, 0)) / n;
    let x = past + gap;
    const wish = n === 1 ? [(ALONG_FROM * W + to) / 2] : room.map((w) => ((x += w + gap), x - gap - w / 2));
    return standRow({ wish, wide: groundW, meant: meantW, whole: way.column !== undefined && way.whole, taken: inRow, step: FOE_PLATE.least + PLATE_GAP, lo: groundFrom, hi: to });
  })();
  const alongCentres: readonly number[] = stood ?? (() => {
    if (own !== null) return [own];
    if (n < 2) return [clearOf(inRow, from + (to - from) / 2, groundW[0] ?? 0, SIDE, to)];
    const first = from + groundW[0]! / 2;
    const last = standTo - groundW.at(-1)! / 2;
    const step = (last - first) / (n - 1);
    const plateStep = alongPlateW + PLATE_GAP;
    if (step >= plateStep) return groundW.map((_, i) => first + step * i);
    const left = from + (to - from - (nAlong * alongPlateW + (nAlong - 1) * PLATE_GAP)) / 2 + alongPlateW / 2;
    return groundW.map((_, i) => left + plateStep * i);
  })();
  const alongPlates = spread(alongCentres.map((c) => ({ centre: c, w: alongPlateW })), n < 2 ? Math.min(groundFrom, from) : from, to - intentW, PLATE_GAP);

  // ---- the cars' chips: each over its own car, under the bar; a car a foe stands on has its chip under the rail
  const laden = new Set(input.laden ?? []);
  const cars: CarSpot[] = carSpots.map(({ n, spot }) => {
    const under = rowChip.get(n);
    const loadTop = laden.has(n) ? Math.min(spot.box.y, crateRect(spot.box).y) : spot.box.y;
    const chip: Rect = under ?? { x: spot.feet.x - chipW / 2, y: Math.max(BAR_H, loadTop - CHIP.gap - CHIP.h), w: chipW, h: CHIP.h };
    const top = under === undefined ? trainTop : spot.box.y;
    return { ...spot, flatcar: n, drop: { x: spot.box.x - gap / 2, y: top, w: Cl + gap, h: rail + DROP_UNDER - top }, chip };
  });
  // The engine's Heat on the engine, clear of Daisy; the caboose's Drag over its roof, as a car's chip stands, right of
  // the last car's chip.
  const heat: Rect = { x: Math.max(SIDE, x0 + 0.3 * El - COUNT.w / 2), y: Math.min(rail - COUNT.h, rail - 0.55 * Eh - COUNT.h / 2), w: COUNT.w, h: COUNT.h };
  const lastChip = cars.length === 0 ? null : cars[cars.length - 1]!.chip;
  const dragX = Math.max(lastChip === null || lastChip.y > rail ? 0 : lastChip.x + lastChip.w + 2, caboose.feet.x - COUNT.w / 2);
  const dragY = Math.max(BAR_H, caboose.box.y - (input.roof ?? 0) * engine.box.h - CHIP.gap - COUNT.h);
  const dragCount: Rect = { x: Math.min(W - SIDE - COUNT.w, dragX), y: dragY, w: COUNT.w, h: COUNT.h };

  // ---- every foe's spot and plate, then its intent's point (the bottom middle of its drawn chips)
  const inBox = (x: number, w: number): number => Math.max(SIDE + w / 2, Math.min(W - SIDE - w / 2, x));
  const meets = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  type Placed = Omit<FoeSpot, "intent"> & { readonly row: boolean };
  /** A foe ahead whose picture is `w` wide about `middle`, on the row `y`: it stands by its feet, facing Daisy (scene.tsx `facesOf`). */
  const drawnAt = (f: { readonly art: string; readonly h: number }, middle: number, w: number, y: number): { readonly feet: Point; readonly box: Rect } => {
    const left = middle - w / 2;
    return { feet: { x: left + reachOf(f.art, middle < heroFeet.x ? "right" : "left").left * w, y }, box: { x: left, y: y - f.h, w, h: f.h } };
  };
  const placed: Placed[] = foes.map((f): Placed => {
    const p = f.place;
    const w = f.h * wide(f.art);
    if (moon !== null && inMoon(f.kind)) {
      const feet = { x: moon.x, y: moon.y + MOON.feet * moon.r };
      // Beside the middle of the moon; on the lowest phones higher, over the carriages' chips.
      const plate: Rect = { x: moon.x + moon.r + GAP, y: Math.min(moon.y - PLATE_ROW / 2 + TAP / 2, rail - chipsUp(Eh) - PLATE_H - 1), w: FOE_PLATE.column, h: PLATE_H };
      return { id: FIG.foe(f.uid), art: f.art, feet, height: f.h, box: standing(feet, w, f.h), uid: f.uid, place: p, plate, row: true };
    }
    if (p.at === "aboard") {
      const car = carSpots[p.flatcar - 1]!.spot;
      const feet = { x: inBox(car.feet.x, w), y: standsOn(car, f.h, BAR_H, rail) };
      return { id: FIG.foe(f.uid), art: f.art, feet, height: f.h, box: standing(feet, w, f.h), uid: f.uid, place: p, plate: rowPlate.get(f.uid)!, row: true };
    }
    if (ground.includes(f)) {
      const i = ground.indexOf(f);
      const plate = alongPlates[i]!;
      // Regression (a player's look, 2026-12-24): the Riverboat Queen's box lay round her feet, which are right of her
      // picture's middle, and her line was written over her rake and the chip on it.
      const { left, right } = reachOf(f.art, "left");
      const x = Math.max(SIDE + left * w, Math.min(W - SIDE - right * w, alongCentres[i]!));
      const { feet, box } = p.at === "ahead" ? drawnAt(f, inBox(alongCentres[i]!, w), w, alongFeet) : { feet: { x, y: alongFeet }, box: { x: x - left * w, y: alongFeet - f.h, w, h: f.h } };
      return { id: FIG.foe(f.uid), art: f.art, feet, height: f.h, box, uid: f.uid, place: p, plate: { x: plate.x, y: alongPlateY, w: plate.w, h: PLATE_H }, row: false };
    }
    const i = past.indexOf(f);
    const { feet, box } = drawnAt(f, aheadLeft[i]! + aheadW[i]! / 2, aheadW[i]!, rail);
    return { id: FIG.foe(f.uid), art: f.art, feet, height: f.h, box, uid: f.uid, place: p, plate: rowPlate.get(f.uid)!, row: true };
  });
  // What an intent stands clear of: everything else a finger presses at rest, and the band.
  const taken: readonly Rect[] = [bar, heroPlate, heat, dragCount, gauge, ...piles, band, ...leverAll, ...placed.map((f) => f.plate), ...cars.map((c) => c.chip)];
  const pad = (TAP - INTENT.h) / 2;
  type Meant = FoeSpot["intent"];
  /** On a low box foes ahead side by side draw their intents joined, each over its own head or beside its own figure; so do three alongside, and two where they must (`joins`). */
  const joined = (f: Placed): boolean => (column ? !f.row && way.column === "joined" : f.place.at === "ahead" ? ahead.length > 1 : f.place.at === "alongside" && ground.length > (way.joins ? 1 : 2));
  const at = (f: Placed, y: number): Meant => (joined(f) ? { x: inBox(f.feet.x, JOINED_W), y, w: JOINED_W } : { x: inBox(f.feet.x, INTENT.w), y });
  /**
   * Where a foe's intent stands: in the first of its rows (over its head, over its plate, beside its plate, and for a foe
   * of the rail's row under its plate) with a place near the foe, clear of every pressed part and of the intents placed
   * before it; where no row has one near, the nearest place of any row; null where no row has room. Over the column
   * (`Way`) a foe on the ground has its own over its head or nowhere.
   */
  const intentOf = (f: Placed, taken: Rect[]): Meant | null => {
    const own = joined(f) ? { w: JOINED_W } : {};
    const w = own.w ?? INTENT.w;
    const top = f.feet.y - f.height;
    const p = f.plate;
    // The rows an intent may stand in, best first (each its point's y): over the head; over its plate; beside its plate,
    // in the plate's own row; for a foe of the rail's row, last, under its plate on the open ground.
    const headY = top - INTENT.gap;
    const underY = p.y + p.h + pad + INTENT.h + 1;
    const overY = p.y - pad - 1;
    const besideY = p.y + pad + INTENT.h;
    // In each row, the place nearest over the foe's middle in the stretches clear of everything pressed there.
    const onGround = column && !f.row;
    // Three alongside on a low box have narrow plates: what each means to do keeps to the left of its own, the sight at the right end.
    const back = !f.row && ground.length === 1 && runsBeside(ground[0]!.kind) ? SITS_BACK * f.box.w : 0;
    const mid = back + (onGround ? f.box.x + f.box.w / 2 : joined(f) && f.place.at === "alongside" ? Math.min(f.feet.x, p.x + p.w - SIGHT - w / 2) : f.feet.x);
    const ys = onGround ? [headY] : [headY, overY, besideY, ...(f.row ? [underY] : [])];
    const vehicles = [engine, caboose, ...carSpots.map((c) => c.spot)].map((v) => v.box);
    const placeIn = (y: number): Meant | null => {
      const band = intentPress({ x: mid, y, ...own });
      if (band.y < BAR_H || band.y + band.h > groundFoot) return null;
      // A foe alongside's intent never stands over the train (layout.tsx: it read as the train's).
      if (!f.row && band.y < rail + (column ? 0 : DROP_UNDER)) return null;
      const blocks = [...taken, p, ...(f.row ? [] : vehicles)].filter((t) => t.y < band.y + band.h && band.y < t.y + t.h).map((t) => [t.x, t.x + t.w] as const).sort((m, n) => m[0] - n[0]);
      let best: number | null = null;
      let from: number = SIDE;
      for (const [x0, x1] of [...blocks, [W - SIDE, W - SIDE] as const]) {
        if (x0 - from >= w) {
          const x = Math.max(from + w / 2, Math.min(x0 - w / 2, mid));
          if (best === null || Math.abs(x - mid) < Math.abs(best - mid)) best = x;
        }
        from = Math.max(from, x1);
      }
      return best === null ? null : { x: best, y, ...own };
    };
    // Near: over the foe's plate or figure, so the eye takes it as the foe's and not a neighbour's; of foes ahead side by
    // side, the figure.
    const reach = Math.max(p.w, f.box.w) / 2 + w / 2;
    const isNear = (x: number): boolean => (joined(f) && f.place.at === "ahead" ? besideFigure(f.box, x) <= BESIDE : Math.abs(x - mid) <= reach);
    const places = ys.flatMap((y) => placeIn(y) ?? []);
    const got = places.find((q) => isNear(q.x)) ?? places.reduce<Meant | null>((a, q) => (a === null || Math.abs(q.x - mid) < Math.abs(a.x - mid) ? q : a), null);
    if (got !== null) taken.push(intentPress(got));
    return got;
  };
  // The foes alongside first, their intents having the fewest places clear of the train; where that leaves one with no
  // place, the foes of the rail's row first; where neither does, the order that places more, the rest over their heads.
  const placeAll = (order: readonly Placed[]): Map<number, Meant | null> => {
    const room = [...taken];
    return new Map(order.map((f) => [f.uid, intentOf(f, room)] as const));
  };
  const along = placed.filter((x) => !x.row);
  const rowed = placed.filter((x) => x.row);
  const tries = [placeAll([...along, ...rowed]), placeAll([...rowed, ...along])];
  const unplaced = (m: Map<number, Meant | null>): number => [...m.values()].filter((x) => x === null).length;
  const intents = tries.reduce((a, b) => (unplaced(b) < unplaced(a) ? b : a));
  const unplacedNow = unplaced(intents);
  const foeSpots: FoeSpot[] = placed.map((f) => {
    const { row: _row, ...spot } = f;
    if (moon !== null) {
      // Over his plate; on the lowest phones, where that is under the bar, past its end.
      const over = { x: f.plate.x + f.plate.w / 2, y: f.plate.y - pad - 1 };
      return { ...spot, intent: intentPress(over).y >= BAR_H ? over : { x: f.plate.x + f.plate.w + GAP + INTENT.w / 2, y: Math.max(BAR_H, f.plate.y) + pad + INTENT.h } };
    }
    return { ...spot, intent: intents.get(f.uid) ?? at(f, f.feet.y - f.height - INTENT.gap) };
  });
  const gone = new Set(foes.flatMap((f) => (f.gone === true ? [f.uid] : [])));
  const sheet: Rect = { x: MONEY_ROOM, y: 0, w: W - MONEY_ROOM, h: rows.chipRow };
  const l: PhoneTrainLayout = {
    bar,
    stage: { x: 0, y: 0, w: W, h: stageHigh(W, rail) },
    bandTop,
    rail,
    scale,
    engine,
    cars,
    caboose,
    hero: { id: FIG.hero, art: ART.hero, feet: heroFeet, height: heroH, box: heroBox, plate: heroPlate },
    foes: gone.size === 0 ? foeSpots : foeSpots.filter((f) => !gone.has(f.uid)),
    ...(moon === null ? {} : { moon }),
    heat,
    drag: dragCount,
    hand: tabs,
    counters: { x: gauge.x, y: piles[0].y, w: pilesEnd - gauge.x, h: groundFoot + GAP + tabH - piles[0].y },
    endColumn: { x: leverAt.x, y: bandY, w: W - leverAt.x, h: tabH },
    form: "phone",
    phone: { band, gauge, tabs, lever, prompt, done, piles, sheet, tabH, foeH: rows.foeH },
  };
  // Foes crowded on the rail by a long train: what one means to do over another's head is as good as unplaced, and so is a
  // row on the ground that does not fit.
  const [ahead1, ...more] = l.foes.filter((f) => f.place.at === "ahead");
  const crossed = more.length === 0 ? 0 : [ahead1!, ...more].filter((f, _i, all) => besideFigure(f.box, f.intent.x) > BESIDE || all.some((o) => o !== f && besideFigure(o.box, f.intent.x) < besideFigure(f.box, f.intent.x))).length;
  // So is what one beside the train means to do where it stands off its picture and its plate, at the other end of the ground.
  // Regression (2026-12-23): on the lowest phone the Hook Car's stood 400 px from it, under the engine.
  const offIt = (r: Rect, { x, w = INTENT.w }: FoeSpot["intent"]): boolean => besideFigure(r, x) > w / 2 + 0.5;
  const astray = l.foes.filter((f) => f.place.at === "alongside" && offIt(f.box, f.intent) && offIt(f.plate, f.intent)).length;
  return { l, unplaced: unplacedNow + crossed + astray + (column && n > 0 && stood === null ? 1 : 0) };
}

/**
 * The middle nearest `wish` where a thing `w` wide stands inside [lo, hi] clear of every rect of a row over it, or the
 * wish where none does. Regression (a player's run, 2026-12-22): a Rustler's plate, under the carriage he stood on, lay
 * over the head of the dog running below it, with the ground beside them bare.
 */
export function clearOf(row: readonly Rect[], wish: number, w: number, lo: number, hi: number): number {
  const least = lo + w / 2;
  const most = hi - w / 2;
  if (most < least) return wish;
  const at = Math.max(least, Math.min(most, wish));
  const covered = (x: number): number => row.reduce((n, r) => n + Math.max(0, Math.min(x + w / 2, r.x + r.w + 2) - Math.max(x - w / 2, r.x - 2)), 0);
  const tries = [at, ...row.flatMap((r) => [r.x - 2 - w / 2, r.x + r.w + 2 + w / 2])].filter((x) => x >= least && x <= most);
  return tries.reduce((best, x) => (covered(x) < covered(best) - 0.5 || (covered(x) < covered(best) + 0.5 && Math.abs(x - wish) < Math.abs(best - wish)) ? x : best));
}

// ---- the line said as a fight opens ----------------------------------------------------------------------------------

/**
 * The opening line's room on a phone: its least and the width it takes first, its least height (two lines at 13 px),
 * its gap; and how a caption is drawn there (shell ui/Caption.tsx): its words at `px` (else `small`, where a room holds
 * them only so), the speaker's name 2 px under them, 8 between, each breath a bubble padded 3 by 12, 6 between two.
 */
export const PHONE_CAPTION = { least: 200, most: 420, high: 2 * lineH(13) + 8, gap: 6, px: 14, small: 12, padX: 12, padY: 3, between: 8 } as const;

/** Where the opening line stands on a phone, the size its words are drawn at there, and its breaths as they are drawn there. */
export type CaptionRoom = Rect & { readonly px: number; readonly lines: readonly Said[] };

/** An item of the run bar on a phone: its glyph (18; her card, `sign`), its gap (5) and `chars` digits at 16 px. */
const barItem = (chars: number, sign = 18): number => sign + 5 + Math.ceil(textW(chars, 16, "digits"));

/**
 * What stands on the bar at a phone's left (the bar's side, three digits of money, the 14 px between items, a day of
 * two digits, "10/12") and right (UNDO, and the signs of the corner, the deck's as wide as its number), and what each fitting held adds. Regression
 * (seen at 750 by 340, 2026-12-22): the right was counted as four taps alone, without the 14 px between them, the bar's
 * side and the deck's wider number, so the opening line lay over UNDO. And (played at 844 by 390, the same day) the left
 * was counted as two taps and 40 px, and a line of two rows cut the day's "2/12". And (a player, 2026-12-27) with the corner's
 * fifth sign, the sound's, the line lay over UNDO again: the signs are counted where they stand now.
 */
export const BAR_PARTS = { money: SIDE + barItem(3, PURSE_SIGN.w) + 14, left: SIDE + barItem(3, PURSE_SIGN.w) + 14 + barItem(5) + GAP, right: (1 + CORNER_SIGNS) * TAP + 14 + (CORNER_SIGNS - 1) * CORNER_ROW.phone.gap + CORNER_ROW.phone.edge + 18, fitting: TAP + 4 } as const;

/** DETAILS on the bar, and the gap beside it. */
const DETAILS_W = 62 + 14;
/** Where a tip of one row stands on the bar, between the day and DETAILS, so that it lies over nobody. */
export const phoneTipRoom = (l: PhoneTrainLayout, fittings: number): Rect => ({ x: BAR_PARTS.left, y: 0, w: l.bar.w - BAR_PARTS.left - BAR_PARTS.right - fittings * BAR_PARTS.fitting - DETAILS_W, h: l.bar.h });

/** One speaker's breaths as one line: a phone has the height for one bubble a speaker where the desk has it for each breath. */
export function oneBreath(lines: readonly Said[]): readonly Said[] {
  return lines.reduce<Said[]>((out, s) => (s.by === null && out.length > 0 ? [...out.slice(0, -1), { ...out.at(-1)!, text: `${out.at(-1)!.text} ${s.text}` }] : [...out, s]), []);
}

/**
 * The speaker's name beside a caption's words at `px` on a phone: 2 px under them, never under the phone's least.
 * Regression (last-train-phone verify r1, frames.mjs): at 12 px words the name stood at 10 (the Brand Inspector at 844 by
 * 390, Clinker at 750 by 340).
 */
export const captionNamePx = (px: number): number => Math.max(TEXT_LEAST, px - 2);

/** The height the breaths `lines` take as captions `w` wide at `px` (the speaker's at `namePx`) on a phone: Infinity where a word is wider than its bubble. */
function captionNeed(lines: readonly Said[], w: number, px: number = PHONE_CAPTION.px, namePx: number = captionNamePx(px)): number {
  const c = PHONE_CAPTION;
  return lines.reduce((t, s, i) => {
    const name = s.by === null ? 0 : textW(s.by.length, namePx, "caps") + c.between;
    const rows = wrap(s.text, px, w - 2 * c.padX - name, "body");
    return t + (i > 0 ? c.gap : 0) + (rows.fits ? rows.lines * lineH(px) + 2 * c.padY : Infinity);
  }, 0);
}

/** What stands between a foe's intent and the words by it ("Next turn", the move after it), and the furthest they stand past its end. */
const WORDS_GAP = 2;
const WORDS_OFF = 12;
/** The head of one who sits at the back of a carriage of his own (layout.tsx `runsBeside`), under what he means to do; of any other, nothing. */
const headAtTable = ({ art, feet, box }: FoeSpot): readonly Rect[] => (runsBeside(art.replace(/^enemy\//, "")) ? [{ x: feet.x + (SITS_BACK - 0.15) * box.w, y: box.y, w: 0.3 * box.w, h: 0.35 * box.h }] : []);
/**
 * Where the words by a foe's intent stand on a phone, `w` by `h` px, their top left; `chips` is how wide the intent is
 * drawn. Over it, else under it, else at its side, else over or under it as near its middle as is clear: of every plate, of
 * what the other foes mean to do, and of all else a finger presses. Regression (looked at, 2026-12-23): for a foe ahead,
 * whose intent stands right under Daisy's plate, they lay on what hangs under her health, and in some fights on her health.
 * `struck`: where the blows stand at the carriages. Regression (every move of every foe held by finger, 2026-12-23): the
 * Devil's second move lay under the sign of his first at the carriage over his head. And (a player's look, 2026-12-24) under
 * the signs of the Devil at his table they hid his whole head: they go beside those, over the roof of his kitchen.
 * `tall`: how high the intent is drawn.
 */
export function wordsBy(l: PhoneTrainLayout, uid: number, chips: number, w: number, h: number, struck: readonly Rect[] = [], tall: number = INTENT.h): Point {
  const f = l.foes.find((x) => x.uid === uid)!;
  const drawn = (at: FoeSpot["intent"], wide: number, h: number = INTENT.h): Rect => ({ x: at.x - wide / 2, y: at.y - h, w: wide, h });
  const own = drawn(f.intent, f.intent.w ?? chips, tall);
  const taken: readonly Rect[] = [l.bar, l.hero.plate, l.heat, l.drag, l.phone.gauge, ...l.phone.piles, ...leverRows(l.phone.lever), ...l.cars.map((c) => c.chip), ...l.foes.flatMap((x) => [x.plate, ...(x === f ? [] : [drawn(x.intent, x.intent.w ?? INTENT.w)])]), ...headAtTable(f), ...struck];
  const [left, right] = [SIDE / 2, l.stage.w - SIDE / 2 - w];
  const mid = f.intent.x - w / 2;
  const off = (x: number): number => Math.abs(x - mid);
  const rows = [own.y - WORDS_GAP - h, own.y + own.h + WORDS_GAP];
  const beside = own.y + (own.h - h) / 2;
  // In its rows: at an edge of what is in the way, on either side, the nearest first.
  const slid = [left, right, ...taken.flatMap((t) => [t.x - w, t.x + t.w])].filter((x) => off(x) <= (own.w + w) / 2 + WORDS_OFF).sort((a, b) => off(a) - off(b));
  const places: readonly Point[] = [...rows.map((y) => ({ x: mid, y })), { x: own.x + own.w + 2 * WORDS_GAP, y: beside }, { x: own.x - 2 * WORDS_GAP - w, y: beside }, ...slid.flatMap((x) => rows.map((y) => ({ x, y })))];
  // The first that hides nothing; where every one hides something (three foes ahead of nine carriages on the narrowest phone), the one that hides least.
  const over = (a: number, aw: number, b: number, bw: number): number => Math.max(0, Math.min(a + aw, b + bw) - Math.max(a, b));
  const hides = (p: Point): number => taken.reduce((sum, t) => sum + over(t.x, t.w, p.x, w) * over(t.y, t.h, p.y, h), 0);
  return places.filter((p) => p.x >= left && p.x <= right).reduce((a, p) => (hides(p) < hides(a) ? p : a), { x: Math.max(left, Math.min(right, mid)), y: rows[0]! });
}

/**
 * Where the line said as a fight opens stands on a phone: in the open ground under the row of plates, in the leftmost
 * stretch clear of every figure, plate, intent and count reaching into it; first down to the band (beside the piles),
 * else above the piles; PHONE_CAPTION.most wide, else the whole stretch; its words at 14 px, else 12; the first that
 * holds every breath of `lines` (`captionNeed`), else one bubble a speaker. Where none does (two foes alongside take the
 * ground), that stands on the bar between the day and the deck (`fittings` held stand there too), then in the day's place too, else over the engine, under the bar.
 * Regression (a player's run, 2026-12-22): where the ground had no room the line was not said at all, and the first
 * fight's is the one that says which carriage the dogs go for. And (played, 2026-12-22) under the plates by their first
 * line alone, the line said lay over the foot of Daisy's once the turn's own number stood in her second.
 */
export function phoneCaptionRoom(l: PhoneTrainLayout, lines: readonly Said[], fittings = 0, tx: TextPx = DRAWN_PX): CaptionRoom {
  const taken: Rect[] = [l.hero.plate, l.hero.box, l.heat, l.drag, l.engine.box, l.caboose.box, l.phone.gauge, ...leverRows(l.phone.lever), ...l.phone.piles, ...l.foes.flatMap((f) => [f.plate, f.box, intentPress(f.intent)]), ...l.cars.flatMap((c) => [c.chip, c.box])];
  // Every plate of the row under the rail stands at one height, Daisy's among them.
  const top = l.hero.plate.y + PLATE_H + PHONE_CAPTION.gap;
  const said = oneBreath(lines);
  for (const bottom of [l.phone.band.y - PHONE_CAPTION.gap, l.phone.piles[0].y - PHONE_CAPTION.gap]) {
    if (bottom - top < PHONE_CAPTION.high) continue;
    const spans = taken
      .filter((r) => r.y < bottom && r.y + r.h > top)
      .map((r) => [r.x - PHONE_CAPTION.gap, r.x + r.w + PHONE_CAPTION.gap] as const)
      .sort((a, b) => a[0] - b[0]);
    let x: number = SIDE;
    for (const [a, b] of spans) {
      if (a - x >= PHONE_CAPTION.least) break;
      x = Math.max(x, b);
    }
    const end = Math.min(l.stage.w - SIDE, ...spans.filter(([a]) => a >= x).map(([a]) => a));
    for (const px of triedFrom([PHONE_CAPTION.px, PHONE_CAPTION.small], tx))
      for (const says of [lines, said])
        for (const w of [Math.min(PHONE_CAPTION.most, end - x), end - x])
          if (w >= PHONE_CAPTION.least && captionNeed(says, w, px) <= bottom - top) return { x, y: top, w, h: bottom - top, px, lines: says };
  }
  return phoneBarRoom(l, said, fittings, tx);
}

/**
 * What the working of what comes at Daisy (ahead.tsx `comesPlace`) keeps clear of on a phone; it stands under the bar, whose
 * controls all stay. Regression (by finger at 844 by 390, 2026-12-24): it lay over the whole bar and the upper half of every
 * carriage's card for as long as the details were on, so no turn could be taken back and neither the deck, the map nor the
 * wiki opened.
 */
export const phoneTaken = (l: PhoneTrainLayout): readonly Rect[] => [
  l.hero.plate,
  l.hero.box,
  l.heat,
  l.drag,
  l.phone.gauge,
  ...l.phone.piles,
  ...leverRows(l.phone.lever),
  ...l.foes.flatMap((f) => [f.plate, f.box, intentPress(f.intent)]),
  ...l.cars.flatMap((c) => [c.chip, c.box]),
];

/** The same on the run bar, or in the sky under it where the bar has no room. */
function phoneBarRoom(l: PhoneTrainLayout, said: readonly Said[], fittings: number, tx: TextPx): CaptionRoom {
  const barFrom = (x: number): Rect => ({ x, y: 3, w: Math.min(PHONE_CAPTION.most + 60, l.bar.w - x - BAR_PARTS.right - fittings * BAR_PARTS.fitting), h: l.bar.h - 4 });
  const bar = barFrom(BAR_PARTS.left);
  // The day's room too, where the line needs it: the page draws no day beside it then.
  const long = barFrom(BAR_PARTS.money);
  const sky = { x: SIDE, y: l.bar.h + 3, w: Math.max(PHONE_CAPTION.least, (l.cars[0]?.chip.x ?? l.stage.w) - 2 * SIDE), h: Math.min(l.engine.box.y + 16, l.heat.y - 2) - l.bar.h - 3 };
  // Over the engine only where nobody stands or strikes there (a foe on the rail ahead has pushed the train along).
  const open = ![...l.foes.flatMap((f) => [f.box, intentPress(f.intent)]), l.hero.box].some((t) => meets(sky, t));
  const fit = [bar, long, ...(open ? [sky] : [])].flatMap((r) => triedFrom([PHONE_CAPTION.px, PHONE_CAPTION.small], tx).map((px) => ({ ...r, px, lines: said }))).find((r) => r.w >= PHONE_CAPTION.least && captionNeed(said, r.w, r.px) <= r.h);
  // The longest of them, on the narrowest phones, hang a line under the bar.
  return fit ?? { ...(long.w >= PHONE_CAPTION.least ? long : sky), px: PHONE_CAPTION.small, lines: said };
}

/**
 * Where a phone says why the card in the air would do nothing: on the bar beside the fittings held, or in their room
 * (`alone`) where it does not fit beside them. Never in the sky, which the card is carried through.
 */
export function phoneIdleRoom(l: PhoneTrainLayout, why: string, fittings: number, tx: TextPx = DRAWN_PX): CaptionRoom & { readonly alone: boolean } {
  const said: readonly Said[] = [{ by: null, text: why }];
  const beside = phoneBarRoom(l, said, fittings, tx);
  const fits = beside.y < l.bar.h && captionNeed(said, beside.w, beside.px) <= beside.h;
  return fits ? { ...beside, alone: false } : { ...phoneBarRoom(l, said, 0, tx), alone: true };
}

// ---- the hand: a row of small tickets ----------------------------------------------------------------------------------

/** A tab's name: its size in the cut's narrowest capitals, and the least of it. */
export const TAB_NAME = { px: 13, least: 11 } as const;
export const TAB_PAD = 4;
/** The rim of a tab's ticket at each side (phone/band.tsx). */
export const TAB_BORDER = 2;
/** The cost disc at a tab's left, and its gap to the name. */
export const TAB_COST = 18;
export const TAB_GAP = 3;
/** The stub at a tab's right, which says what its carriage gives. */
export const TAB_STUB = 26;
/** The disc of what coupling costs, on the stub over what the carriage gives, and the height a tab is low under: there all three stand a little smaller. */
export const TAB_LAY = 15;
export const TAB_LOW = 50;
/** The most a tab grows past its name's need, so a short hand is not a row of wide empty tabs. */
export const TAB_MOST = 150;
/**
 * How far a tab picked up stands out of its row: up to the foot of the gauge and the piles, which lie over the row while a
 * card is held. Regression (by finger at 844 by 390, 2026-12-24): it stood 16 px out, and the gauge lay on the upper half of
 * the first card's name.
 */
export const TAB_UP = GAP;
/**
 * How far over its top edge a tab takes a finger all the same: the empty strip to the counts' feet and a little of the open
 * ground. Regression (by finger at 844 by 390, 2026-12-24): a drag begun 7 px over a name took nothing and said nothing.
 */
export const TAB_REACH = GAP + 2;
/** What a card gives, on its tab: the signs' size and the least of it, and the row they stand in. */
export const TAB_SIGN = { px: 14, least: 12, h: 16 } as const;

/**
 * How the hand's tabs are written: the name's size and most lines, and whether what the card gives stands under its name
 * (the cost beside it) or, in a hand too full for that, over it, beside the cost.
 */
export type TabWriting = { readonly px: number; readonly lines: number; readonly over: boolean };

/** What a tab's name has beside or round it, across. */
const beside = (over: boolean): number => 2 * TAB_BORDER + 2 * TAB_PAD + TAB_STUB + (over ? 0 : TAB_COST + TAB_GAP);
/** The room a tab `w` wide has for its name. */
const nameRoom = (w: number, over: boolean): number => w - beside(over);
/** The room it has for the signs of what the card gives played: under the name, or beside the cost, as far as the tear. */
export const signRoom = (w: number, over: boolean): number => nameRoom(w, over) - (over ? TAB_COST + TAB_GAP : 0) + TAB_PAD - 1;

/** The width a tab needs for its name to stand whole, written so. */
function nameNeed(name: string, { px, lines, over }: TabWriting): number {
  let per = Math.max(0, ...name.split(/\s+/).map((x) => x.length));
  while (wrap(name, px, textW(per, px, "slip") + 0.01, "slip").lines > lines) per++;
  return Math.ceil(Math.max(textW(per, px, "slip"), over ? TAB_COST + TAB_GAP + 2 * TAB_SIGN.px : 0) + beside(over));
}

/** What a tab has to hold: its card's name, and how wide the first sign of what it gives is. */
export type TabHolds = { readonly name: string; readonly sign: number };

/** How wide a tab has to be for that, written so: a finger's width at least. */
export const tabNeed = ({ name, sign }: TabHolds, way: TabWriting): number => Math.max(TAP, nameNeed(name, way), Math.ceil(sign - signRoom(0, way.over)));

/** How the tabs of such a row can be written, one after the other as it holds more of them. */
export function tabWays(row: Pick<Rect, "h">): readonly TabWriting[] {
  const written = (px: number, over: boolean): TabWriting => ({ px, over, lines: Math.max(1, Math.floor((row.h - 2 * TAB_BORDER - (over ? TAB_COST : TAB_SIGN.h)) / px)) });
  return [written(TAB_NAME.px, false), written(12, false), written(12, true), written(TAB_NAME.least, true)];
}

/** The hand's tabs: where each card's tab stands in the tabs' row (relative to it), and how they were fitted. */
export type HandTabs = TabWriting & { readonly slots: readonly Rect[]; readonly scrolls: boolean; readonly span: number };

/**
 * Each hand card's tab, by its name, left to right in the row (relative to it): every tab as wide as its name needs to
 * stand whole and the first sign of what it gives needs (`signs`, how wide each is at its least), a finger's width at
 * least; where the row is too short for that, the name smaller, then under the signs, the whole width its own; the room
 * left over shared out evenly. A row still too short keeps the tabs at their need and scrolls sideways by finger
 * (`scrolls`), so no name is ever cut.
 */
export function phoneHandTabs(row: Pick<Rect, "w" | "h">, names: readonly string[], signs: readonly number[] = []): HandTabs {
  const n = names.length;
  const tries = tabWays(row).map((way) => {
    const need = names.map((name, i) => tabNeed({ name, sign: signs[i] ?? 0 }, way));
    return { way, need, total: need.reduce((a, b) => a + b, 0) };
  });
  const room = row.w - Math.max(0, n - 1) * TAB_GAP;
  const { way, need, total } = tries.find((t) => t.total <= room) ?? tries.reduce((a, b) => (b.total < a.total ? b : a));
  const scrolls = total > room + 0.5;
  const extra = scrolls || n === 0 ? 0 : Math.min((room - total) / n, Math.max(0, TAB_MOST - Math.max(...need)));
  const widths = need.map((w) => Math.floor(w + extra));
  const span = widths.reduce((a, b) => a + b, 0) + Math.max(0, n - 1) * TAB_GAP;
  let x = scrolls ? 0 : Math.round((row.w - span) / 2);
  const slots = widths.map((w) => {
    const r = { x, y: 0, w, h: row.h };
    x += w + TAB_GAP;
    return r;
  });
  return { ...way, slots, scrolls, span };
}

// ---- a raised card: its face and its words ---------------------------------------------------------------------------

/**
 * The run bar's money at its left on a phone, as the shell's RunBar and BarItem draw it: the bar's padding, the money's
 * card (`PURSE_SIGN`) and its gap (5), three digits at 16 px; and a gap after it. A raised card's sheet stands from there on, so
 * the money stays in sight while a card is held (LN294: the run's money on screen at every point of a run).
 * Regression (last-train-phone verify r1 13 and r2, textcover.mjs at every phone size): the sheet stood over the whole
 * bar, and while a card was held the money lay under the card's face.
 */
const MONEY_ROOM = SIDE + barItem(3, PURSE_SIGN.w) + GAP;

/** The room round the sheet's parts. */
export const SHEET_PAD = 4;
/** The words' sizes in the sheet: the card's name, the rules (the card's own words). */
export const SHEET_TITLE_PX = 15;
export const SHEET_RULES_PX = 13;
/** The name over rules that stand larger than `SHEET_RULES_PX` is larger by as much. */
export const sheetTitlePx = (px: number): number => (SHEET_TITLE_PX * Math.max(px, SHEET_RULES_PX)) / SHEET_RULES_PX;
/** A card's face's height over its width (layout.tsx `SLOT`). */
export const FACE_RATIO = 196 / 134;

/** The parts of a raised card's sheet. */
export type CardSheet = {
  readonly box: Rect;
  /** The card's face, small, at its left. */
  readonly face: Rect;
  /** Its words: the name, then the card's rules at `rulesPx`, then how it is played. */
  readonly words: Rect;
  /** Shuts the sheet (and puts back a card picked up). */
  readonly close: Rect;
  /** The way to the card's wiki page, beside the close mark: the sheet is too low for it to stand under. */
  readonly page: Rect;
  /** UNDO, which the sheet covers in the bar: beside the page's mark. */
  readonly undo: Rect;
};

/**
 * A raised card's sheet in `room` (the fight's `phone.sheet`; a page's whole box for a card shown on the reward, the
 * shop, the shed or the deck): the face at the left, its words beside it, the close mark at the top right, in the
 * corner a right thumb reaches.
 */
export function phoneCardSheet(room: Rect): CardSheet {
  const faceH = room.h - 2 * SHEET_PAD;
  const face: Rect = { x: room.x + SIDE, y: room.y + SHEET_PAD, w: Math.floor(faceH / FACE_RATIO), h: faceH };
  const close: Rect = { x: room.x + room.w - SIDE - TAP, y: room.y + SHEET_PAD, w: TAP, h: TAP };
  const page: Rect = { ...close, x: close.x - GAP - TAP };
  const undo: Rect = { ...close, x: page.x - GAP - TAP };
  const wx = face.x + face.w + 2 * GAP;
  const words: Rect = { x: wx, y: room.y + SHEET_PAD, w: undo.x - GAP - wx, h: faceH };
  return { box: room, face, words, close, page, undo };
}

/**
 * The part of `room` a held card's sheet takes: from its top down only as far as the card's `name` and `text` need at
 * the size the whole room gives them, the bar's height at the least. Regression (played at 844 by 390, 2026-12-22): every
 * sheet took the whole room, and a card of one line hid the head of a foe aboard, whom it was held to strike.
 */
export function sheetRoom(room: Rect, name: string, text: string, tx: TextPx = DRAWN_PX): Rect {
  const px = sheetHolds(phoneCardSheet(room).words, name, text, tx);
  if (px === null) return room;
  for (let h = BAR_H; h < room.h; h += 2) if (sheetHolds(phoneCardSheet({ ...room, h }).words, name, text, tx) === px) return { ...room, h };
  return room;
}

/** How much wider the names a card's parts begin with stand than their sentence (cardwords.ts `[data-side-name]`). */
const CUT_NAME = 1.5;

/**
 * The px a sheet's words set a card's words at, or null when they do not stand whole at the rules' least (12): its name
 * on one line at 15 px in the display face, then its words broken at spaces, every word whole. What it does laid
 * runs on after what it does played (cardwords.ts `[data-sheet-line]`): a line each would take a third line from a Headbutt.
 */
export function sheetHolds(words: Pick<Rect, "w" | "h">, name: string, text: string, tx: TextPx = DRAWN_PX): number | null {
  for (const px of triedFrom([SHEET_RULES_PX, 12], tx)) {
    const head = sheetTitlePx(px);
    const title = wrap(name, head, words.w, "display");
    const body = wrap(cardParts(text)?.map((p) => "x".repeat(Math.ceil(p.name.length * CUT_NAME)) + (p.glyph === undefined ? "" : "xx ") + p.mark + p.text).join("") ?? text, px, words.w);
    if (title.fits && body.fits && title.lines * lineH(head) + body.lines * lineH(px) <= words.h) return px;
  }
  return null;
}
