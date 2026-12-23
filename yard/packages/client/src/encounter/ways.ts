// Where the chips of someone or something off the fight line stand: the room's
// hazard (the drain, the water, the fire), a wave's tell at its way in, and an
// enemy a staged spend brings in. Each is placed here, in that order, against
// every enemy's chip column and against the rows placed before it, so no such
// row stands in a fighter's column (it would read as that fighter's move) or
// on another (screen look 3, defect 3, 2026-12-05: the drain's "2 come in" lay
// under the tell's "1"; the coal heap's tell stood over the first rat's bite;
// the Yard Bull's arrival stood over the road kid). A row that stands off what
// it is about runs a dashed tail down to it.

import type { Mark } from "@yard/core";
import type { ChipSlot } from "../shared/layout/encounter.ts";
import { CHIP_H } from "../shared/layout/encounter.ts";
import { standAt } from "../shared/layout/stand.ts";
import type { EncounterModel, Extra } from "./model.ts";

/** The gap a row keeps over what stands under it, beside an enemy's column, and over another row. */
const GAP = 6;
/** About an enemy's chip row's half width at u = 1: the column no other row stands in. */
const COLUMN_HALF = 48;
/** The smallest share of its width a row is drawn at to fit a stretch beside a column (ChipRow's own floor is 0.6). */
const FIT = 0.62;
/** About a room chip row's width at u = 1 (a glyph and a number). */
export const ROOM_W = 96;
/** About a door chip's width with one or two faces and a count, at u = 1. */
export const DOOR_W = 120;
/** About an intent chip's width at u = 1 (a glyph and a number, its small print), and the gap between two in a row. */
const CHIP_W = 84;
const CHIP_GAP = 6;
/** The next turn's move against this turn's. */
export const AHEAD = 0.8;
/** What rule 54's just-in mark adds to a row at u = 1 (half of it lies over the first chip's edge; ChipRow). */
const MARK_W = 22;

/**
 * About how wide an arrival's row is drawn at u = 1: its chips and the just-in mark before them, never under a door's.
 * Placed as a door's 120, a Guest from Below's two chips behind the mark (about 190) reached over a fighter's chips.
 */
export function arrivalW(chips: number, justIn: boolean): number {
  return Math.max(DOOR_W, chips * CHIP_W + Math.max(0, chips - 1) * CHIP_GAP + (justIn ? MARK_W : 0));
}

/** A door's row where what he comes in to do is told with it: its smaller chips and what stops them (IntentChips.tsx Ahead). */
export const doorAheadW = (chips: number): number => DOOR_W + AHEAD * (18 + (chips + 0.5) * (CHIP_W + CHIP_GAP));

/** A door's row behind the one whose fall opens it: a glyph and a face. */
export const doorFallW = DOOR_W + CHIP_W + CHIP_GAP;

/** A row to place: what it is about (its spot), where its foot stands before anything under it raises it, its width. */
export type WaySpec = {
  /** The point it is about, on the picture: the x it stands over when it can, and where its tail ends. */
  readonly spot: { readonly x: number; readonly y: number };
  /** Its foot before anything under it raises it. */
  readonly foot: number;
  /** About its width at u = 1. */
  readonly w: number;
  /** "far": a tail whenever it stands off its spot (the room's hazard, under the row); "aside": only when it stepped aside. */
  readonly tail: "far" | "aside";
  /**
   * Someone coming in: it stands above the Scene's lane where it crosses it (the room's own chips are not in the lane),
   * and may rise into the case band's strip right of its panel, as a big enemy's chips do; the room's chips stand under
   * the strip (Tar Street's fire, high in the picture).
   */
  readonly coming: boolean;
  /** From off the picture's right edge: its tail, when it steps aside, runs level from it to the edge, over every head. */
  readonly edge?: boolean;
};

/** Where a row stands, the spot it is about, whether a tail runs down to it, and about how wide it is drawn. */
export type WaySlot = ChipSlot & { readonly spot: { readonly x: number; readonly y: number }; readonly tail: boolean; readonly rowW: number };

/** The room's hazard at `at`: its foot on the spot, under the row. */
export function roomSpec(m: EncounterModel, at: Mark): WaySpec {
  const spot = standAt(m.layout.picture, at);
  return { spot: { x: spot.x, y: spot.y }, foot: spot.y, w: ROOM_W, tail: "far", coming: false };
}

/**
 * A row for someone not on the fight line yet: over the given waiting figures (its spot their heads), else over the
 * heads of who would stand at `at` (as small as the picture's perspective makes them there; its spot their feet), else
 * at the picture's right edge (its spot the edge, where they walk in from).
 */
export function standSpec(m: EncounterModel, waiting: readonly Extra[], at: Mark | null, tallest: number, w = DOOR_W): WaySpec {
  const l = m.layout;
  const gap = GAP * l.u;
  if (waiting.length > 0) {
    const x = waiting.reduce((s, e) => s + e.feet.x, 0) / waiting.length;
    const top = Math.min(...waiting.map((e) => e.box.y));
    return { spot: { x, y: top }, foot: top - gap, w, tail: "aside", coming: true };
  }
  if (at !== null) {
    const mark = standAt(l.picture, at);
    return { spot: { x: mark.x, y: mark.y }, foot: mark.y - l.figureH * tallest * mark.scale - gap, w, tail: "aside", coming: true };
  }
  // From off the picture's right edge: the row over the heads' line there, its tail (when it steps aside) level to the
  // edge itself, so it ends on no one standing at the right.
  return { spot: { x: l.backdrop.w, y: l.floor - l.figureH }, foot: l.floor - l.figureH - gap, w, tail: "aside", coming: true, edge: true };
}

/**
 * Places each row in order: clear of every enemy's chip column, above whatever stands under it, and above every row
 * before it that it overlaps; where there is no room above that row under the run bar, beside it instead.
 */
export function placeWays(m: EncounterModel, specs: readonly WaySpec[]): WaySlot[] {
  const placed: WaySlot[] = [];
  for (const s of specs) {
    const over = placeOne(m, s, placed, []);
    const slot = over.crowded ? placeOne(m, s, [], placed).slot : over.slot;
    // Stacked over a row about the same spot (the drain's arrivals and the tell at the drain), it shares that row's tail.
    const shared = placed.some((p) => p.tail && Math.abs(p.over - slot.over) < 2 && Math.hypot(p.spot.x - slot.spot.x, p.spot.y - slot.spot.y) < 4);
    placed.push(shared ? { ...slot, tail: false } : slot);
  }
  return placed;
}

type Span = { readonly from: number; readonly to: number; readonly foot: number };

/** On a phone, where the odd rule's line starts and ends under the menu buttons (SpendClip.tsx), as wide as its letters come to. */
export function ruleLine(m: EncounterModel): { readonly from: number; readonly foot: number } | null {
  const { phone, runBar, u } = m.layout;
  const room = m.enc.mech?.["case"] as { readonly says?: { readonly short: string } | null; readonly now?: { readonly left?: { readonly of: number } } | null } | undefined;
  if (phone !== true || room?.says == null || room.says.short === "") return null;
  const size = Math.max(13, 17 * u);
  return { from: runBar.x + runBar.w - 20 - 0.62 * size * room.says.short.length - (room.now?.left?.of ?? 0) * 9, foot: runBar.y + runBar.h + 1.5 * size };
}

/**
 * One row: `before`, rows it stands above where it overlaps them; `beside`, rows it steps aside from as it does from an
 * enemy's column. `crowded`: standing above `before` would put it under the run bar, where it is pushed back down.
 */
function placeOne(m: EncounterModel, s: WaySpec, before: readonly WaySlot[], beside: readonly WaySlot[]): { readonly slot: WaySlot; readonly crowded: boolean } {
  const l = m.layout;
  const u = l.u;
  const half = (s.w * u) / 2;
  const spot = s.spot;
  const enemies: Span[] = l.chips.flatMap((c) => (c === undefined ? [] : [{ from: c.over - COLUMN_HALF * u, to: c.over + COLUMN_HALF * u, foot: c.foot }]));
  // On a phone the IN PLAY rail stands from the stage's top beside the left column: a row keeps off it as off a column
  // (unit hermark-phone, mend r1: a wave's clock lay over the rail's MORE).
  const rail: Span[] = l.phone === true && m.pv.habits.length > 0 ? [{ from: l.inPlay.x, to: l.inPlay.x + l.inPlay.w, foot: l.inPlay.y + l.inPlay.h }] : [];
  const columns = [...enemies, ...rail, ...beside.map((p) => ({ from: p.over - p.rowW / 2, to: p.over + p.rowW / 2, foot: p.foot }))].sort((a, b) => a.from - b.from);
  // The free stretches along the chips' line, between the columns and the screen's edges.
  const gaps: { from: number; to: number }[] = [];
  // On a phone the left column (the piles under the left thumb) stands from the foot up: a row keeps right of it, so it
  // never lies over the draw pile (unit hermark-phone, verify r1: the Coal Chute's "Boarded up" over the draw pile).
  const left = l.phone === true ? l.leftColumn.x + l.leftColumn.w + 4 : 4;
  let edge = left;
  for (const c of columns) {
    if (c.from - GAP * u > edge) gaps.push({ from: edge, to: c.from - GAP * u });
    edge = Math.max(edge, c.to + GAP * u);
  }
  gaps.push({ from: edge, to: l.backdrop.w - 4 });
  const x0 = Math.max(left + half, Math.min(l.backdrop.w - 4 - half, spot.x));
  const near = (g: { from: number; to: number }) => Math.abs(x0 - Math.max(g.from, Math.min(g.to, x0)));
  // Over its spot when no column stands there; else the nearest stretch the row fits in (drawn smaller to fit,
  // ChipRow) within a column's reach; else, in a row too crowded for that, over the chips' line astride the two columns
  // nearest the spot, its middle in the gap between them, so it is neither's: a stretch at the row's far end would run
  // its tail across every enemy (six rats in skin A at 1440).
  const reach = 2 * COLUMN_HALF * u + half + GAP * u + beside.reduce((n, p) => n + p.rowW + GAP * u, 0);
  const gap = gaps.filter((g) => g.to - g.from >= FIT * s.w * u && near(g) <= reach).sort((a, b) => near(a) - near(b))[0];
  const free = gap !== undefined && near(gap) === 0 && x0 - half >= gap.from && x0 + half <= gap.to;
  const between = columns.slice(1).map((c, i) => (columns[i]!.to + c.from) / 2).sort((a, b) => Math.abs(a - x0) - Math.abs(b - x0))[0];
  const astride = !free && gap === undefined && between !== undefined;
  const span = free || (gap === undefined && !astride) ? { from: Math.max(left, x0 - 2 * half), to: Math.min(l.backdrop.w - 4, x0 + 2 * half) } : astride ? { from: Math.max(left, between! - half), to: Math.min(l.backdrop.w - 4, between! + half) } : gap!;
  const room = Math.min(half, (span.to - span.from) / 2);
  const x = astride ? between! : Math.max(span.from + room, Math.min(span.to - room, x0));
  const under = (a: number, w: number) => a < x + half && a + w > x - half;
  let foot = s.foot;
  // Above every enemy's head under it, and above the chips of any column it stands in.
  l.enemySlots.forEach((sl, i) => {
    if (!under(sl.x, sl.w)) return;
    const chips = l.chips[i];
    const inColumn = chips !== undefined && chips.over + COLUMN_HALF * u > x - half && chips.over - COLUMN_HALF * u < x + half;
    foot = Math.min(foot, l.enemyFeet[i]!.y - (l.enemyDrawn[i] ?? 0) - GAP * u, inColumn ? chips.foot - CHIP_H * u - GAP * u : Infinity);
  });
  // Stepped aside, it stands over the chips' line beside it too, so it never reads as one more chip of that row.
  if (!free) for (const c of enemies) if (c.from < x + 2 * half && c.to > x - 2 * half) foot = Math.min(foot, c.foot - CHIP_H * u - GAP * u);
  if (under(l.augie.feet.x - l.augie.height * 0.2, l.augie.height * 0.4)) foot = Math.min(foot, l.augie.feet.y - l.augie.height - GAP * u);
  if (s.coming && under(l.scene.x, l.scene.w)) foot = Math.min(foot, l.scene.y - GAP * u);
  // Above every row placed before it that it would overlap (the drain's arrivals and the wave's tell, both at the drain).
  for (const p of before) if (p.over - p.rowW / 2 < x + half && p.over + p.rowW / 2 > x - half) foot = Math.min(foot, p.foot - CHIP_H * u - GAP * u);
  // Under the run bar; the room's chips under the case band's strip too.
  const top = (!s.coming && under(l.band.x, l.band.w) ? Math.max(l.band.y + l.band.h, l.runBar.y + l.runBar.h) : l.runBar.y + l.runBar.h) + CHIP_H * u + 4;
  const crowded = foot < top && before.some((p) => p.over - p.rowW / 2 < x + half && p.over + p.rowW / 2 > x - half && p.foot - CHIP_H * u < top + GAP * u);
  foot = Math.max(top, foot);
  const to = s.edge === true ? { x: spot.x, y: foot - (CHIP_H * u) / 2 } : spot;
  const off = Math.hypot(to.x - x, to.y - foot) >= 12 * u;
  const tail = s.tail === "far" ? off : off && Math.abs(x - x0) > 2;
  // Lifted onto the odd rule's line, it stands beside that instead, where the case leaves it the room.
  const rule = ruleLine(m);
  const aside = rule === null ? x : rule.from - GAP * u - half;
  if (rule !== null && aside < x && foot - CHIP_H * u < rule.foot && aside - half > l.band.x + l.band.w)
    return { slot: { x: aside - half, w: 2 * half, foot, over: aside, align: "centre", spot: to, tail: true, rowW: 2 * half }, crowded };
  // No room beside it (two who come in at once, with the kit's places in the strip): right under it, where nobody's chips stand.
  if (rule !== null && x + half > rule.from && foot - CHIP_H * u < rule.foot && !enemies.some((c) => c.from < span.to && c.to > span.from)) foot = rule.foot + CHIP_H * u + 2;
  return { slot: { x: span.from, w: span.to - span.from, foot, over: x, align: "centre", spot: to, tail, rowW: 2 * half }, crowded };
}
