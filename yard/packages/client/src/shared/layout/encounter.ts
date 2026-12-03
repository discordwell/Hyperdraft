// The encounter screen's rectangles (SPEC §5.2, §5.3, §5.5): the 1440 by 900
// and 1024 by 768 tables, interpolated by `between`, the crowding rules for
// enemies, steps and the hand, and the whole-picture stage. Pure, so tests
// check that no two regions overlap at every size and count the spec names.
//
// The stage (the maintainer's ruling, 2026-12-03): "a background is shown
// whole, behind the whole encounter screen, with the characters' heads at about
// 40% of its height and their feet at about 82%, and the hand of cards over its
// bottom edge." The picture is the screen's width at its own 16:9 shape. The
// screen stacks, top to bottom: the run bar and the case band, the intent lane,
// the figures, their plates under their feet, and the hand. Where the picture's
// full height leaves no room for the plates above the hand (1440 by 900, 1280 by
// 720), its top rises above the screen by what is missing, never its bottom or
// its sides, and never more than 12% of it (the maintainer's ruling, 2026-12-03,
// replacing "shown whole": "the picture keeps its full width and its bottom, and
// up to 12% of its top may stand behind the run bar and case band").
//
// The lane holds a whole intent (three lines) under the case band, and no head
// of the detective's height stands in it (VERIFY-client-b defect 2, at 1280 a
// three-line intent covered the Goon's head). A big enemy's head may rise into
// it, up to its top, and that enemy's bubble then stands beside its head (the
// maintainer's ruling, 2026-12-03): the lane's bubbles are laid round every
// head in it. In a fight whose case can bring an enemy taller than that room
// allows, every figure is drawn shorter as one, by at most an eighth, so the
// big one stands nearer its story size.

import type { Frame, Point, Rect } from "./screens.ts";
import { between, bottom, rect, right } from "./screens.ts";

export type EncounterCounts = {
  /**
   * Each enemy on the board, in order: its story height as a share of the detective's (layout/figures.ts
   * `heightShare`: Big Sal 1.2, the Peacoat 1.5, a rat 0.4).
   */
  readonly heights: readonly number[];
  /** The tallest share among every enemy the case can bring (layout/figures.ts `tallestOfCase`), so a fight keeps one scale. */
  readonly tallest: number;
  readonly steps: number;
  readonly hand: number;
  /** An optional step or a rival: the case band's side column. */
  readonly side: boolean;
  /**
   * The lines under NEXT TURN on the player plate (the observation's `nextTurn`, and the bill's `bill.next.text`):
   * each grows the plate upward by as many lines as its words take at the plate's width.
   */
  readonly nextTurn: readonly string[];
  /** The Scene plaque carries a Stalling line. */
  readonly stalling: boolean;
  readonly spendSlots: number;
};

export type EncounterLayout = {
  readonly runBar: Rect;
  readonly caseBand: Rect;
  readonly titleBlock: Rect;
  readonly steps: readonly Rect[];
  readonly side: Rect | null;
  /** The whole screen: the stage's canvas, behind everything. */
  readonly backdrop: Rect;
  /** Where the background picture is drawn: the screen's width at the plates' shape; its top may sit above the screen. */
  readonly picture: Rect;
  /** The band the figures act in, from the case band to the hand: where a card dropped plays. */
  readonly stage: Rect;
  readonly inPlay: Rect;
  /** The stage between Augie's reach and the enemies' row, from the case band to the bottom band: the Scene plaque's column. */
  readonly midStage: Rect;
  readonly scene: Rect;
  readonly intentLane: Rect;
  /** Augie's feet, and the detective's idle height: the ruling's 40% to 82% of the picture, or less where the lane needs the room. */
  readonly augie: { readonly feet: Point; readonly height: number };
  /** Where Augie's back stands (his idle's reach left of his feet): what stands in the left margin stops short of it. */
  readonly augieBack: number;
  readonly enemySlots: readonly Rect[];
  readonly enemyFeet: readonly Point[];
  /** Each enemy's idle height on screen, before a crowded row's fit (`rowFit`) shrinks the row. */
  readonly enemyHeights: readonly number[];
  /** Each enemy's head where it rises into the intent lane, or null for one under the lane: what the bubbles stand clear of. */
  readonly heads: readonly (Rect | null)[];
  /** The picture's height on screen: the stage unit every figure's manifest height is a share of. */
  readonly unit: number;
  /** The highest a head of the detective's height or less stands: under the whole intent lane. */
  readonly ceiling: number;
  readonly enemyPlates: readonly Rect[];
  /** Each enemy's intent bubble at its fullest (three lines); it hangs from the lane's foot and grows up to fit. */
  readonly bubbles: readonly Rect[];
  /**
   * Where each bubble's tail points from: down from its foot over its enemy's feet, or, for a big enemy's bubble
   * beside its head, from its side toward the face.
   */
  readonly tails: readonly BubbleTail[];
  readonly playerPlate: Rect;
  /** How many lines of words the NEXT TURN block holds, each growing the plate by NEXT_TURN_LINE; 0 for none. */
  readonly nextTurnLines: number;
  readonly bottom: Rect;
  readonly leftColumn: Rect;
  readonly hand: Rect;
  readonly handCards: readonly Rect[];
  readonly card: { readonly w: number; readonly h: number };
  readonly clip: Rect;
  readonly clipSlots: readonly Rect[];
  readonly endTurn: Rect;
};

/** Every top-level region by its `data-region` name, for `__yard.layout()` and the overlap test. */
export function namedRegions(l: EncounterLayout): Record<string, Rect> {
  const out: Record<string, Rect> = {
    "run-bar": l.runBar,
    "case-band": l.caseBand,
    title: l.titleBlock,
    stage: l.stage,
    "in-play": l.inPlay,
    scene: l.scene,
    "intent-lane": l.intentLane,
    "player-plate": l.playerPlate,
    "left-column": l.leftColumn,
    hand: l.hand,
    clip: l.clip,
    "end-turn": l.endTurn,
  };
  if (l.side !== null) out["side"] = l.side;
  l.steps.forEach((r, i) => (out[`step-${i + 1}`] = r));
  l.enemyPlates.forEach((r, i) => (out[`enemy-plate-${i + 1}`] = r));
  return out;
}

/**
 * The whole-picture stage as shares of the picture (tools/art/finals.ts `STAGE`, the maintainer's ruling 2026-12-03;
 * review.py stands the detective at 0.17 of the width and one to three enemies at 0.62, 0.77 and 0.92). A plate is
 * 1672 by 941.
 */
export const STAGE = { head: 0.4, feet: 0.82, detectiveX: 0.17, enemyX: [0.62, 0.77, 0.92], aspect: 941 / 1672 } as const;

/**
 * Four to six enemies (worked out 2026-12-03, notes/client-stage-b.notes.md): centres evenly from 0.48 to 0.92 of the
 * width, so the slots stay 0.088 of the width at six (90 px at 1024, a plate of 82) and the first leaves the gap
 * after Augie for the Scene plaque and the played card. The row is then shrunk as one (`rowFit`) until no two
 * neighbours overlap by more than a fifth of the narrower.
 */
export const CROWD = { from: 0.48, to: 0.92 } as const;

/** A figure on the enemies' row at its own scale: its feet's x, and how far it reaches left and right of them. */
export type RowFigure = { readonly x: number; readonly left: number; readonly right: number };

/** Neighbours may overlap by this share of the narrower figure. */
export const ROW_OVERLAP = 0.2;

/**
 * The one scale for the enemies' row, 1 when they fit: the largest at which no two neighbours overlap by more than
 * a fifth of the narrower. A figure's reach is lopsided (a rat's body runs far ahead of its feet), so each pair is
 * measured, not each width against its slot.
 */
export function rowFit(row: readonly RowFigure[]): number {
  const by = [...row].sort((a, b) => a.x - b.x);
  let k = 1;
  for (let i = 1; i < by.length; i++) {
    const a = by[i - 1]!;
    const b = by[i]!;
    const reach = a.right + b.left - ROW_OVERLAP * Math.min(a.left + a.right, b.left + b.right);
    if (reach > 0) k = Math.min(k, (b.x - a.x) / reach);
  }
  return Math.max(0.05, k);
}

/** The enemies' centres as shares of the width. */
export function enemyCentres(n: number): number[] {
  if (n <= STAGE.enemyX.length) return STAGE.enemyX.slice(0, n);
  const step = (CROWD.to - CROWD.from) / (n - 1);
  return Array.from({ length: n }, (_, i) => CROWD.from + i * step);
}

/** The width each enemy's slot takes, as a share of the width: the spacing of the centres. */
export function slotShare(n: number): number {
  return n <= STAGE.enemyX.length ? STAGE.enemyX[1] - STAGE.enemyX[0] : (CROWD.to - CROWD.from) / (n - 1);
}

/** How far Augie's idle reaches left and right of his feet, as shares of the width (style B's idle at 1440: 59 and 80 px). */
const AUGIE_REACH = { left: 0.041, right: 0.056 } as const;

/**
 * An enemy's head as shares of its drawn height, with room to spare: how far it reaches ahead of its feet (every enemy
 * faces left, toward the detective), how far behind, and how deep it stands from the top. Measured 2026-12-03 on style
 * B's finals, the idle's top 15%: Big Sal 0.078 ahead and 0.105 behind, the Peacoat 0.059 and 0.126, the Butler 0.033
 * and 0.09, a Goon 0.062 and 0.127.
 */
export const HEAD = { ahead: 0.09, behind: 0.14, deep: 0.15 } as const;

/** In a fight with a big enemy every figure is drawn at most this much of the ruling's height (an eighth shorter). */
export const BIG_SHRINK = 0.875;

/** The most of the picture's top that may stand above the screen (the maintainer's ruling, 2026-12-03). */
export const MAX_TOP_CUT = 0.12;

/** The room between two bubbles, and between a bubble and a head in the lane. */
const BUBBLE_GAP = 4;
/** A bubble that slides along the lane keeps this share of a slot's bubble over its own enemy's feet. */
const OVER_FEET = 0.1;
/** A big enemy's bubble goes on the far side of its head when the side it faces cannot give it this share of a slot's bubble. */
const BIG_BUBBLE_MIN = 0.5;
/** No bubble is made narrower than this share of a slot's bubble; past it a stretch of lane is shared out evenly. */
const SPLIT_FLOOR = 0.4;

/** A bubble's tail: the point on the bubble's edge it leaves from, and the way it points. */
export type BubbleTail = { readonly x: number; readonly y: number; readonly to: "down" | "left" | "right" };

/** A figure as the intent lane lays its bubble: its feet's x, and its head's span where it rises into the lane, or null. */
export type LaneFigure = { readonly x: number; readonly head: { readonly from: number; readonly to: number } | null };

type Span = { from: number; to: number };

/**
 * The bubbles along the lane, one per figure, as spans of x. With no head in the lane each is a slot's bubble (`w`)
 * over its feet. A head in the lane is room no bubble takes, and that enemy's own bubble stands against it, on the
 * side it faces (the left) or, when that side cannot give it `BIG_BUBBLE_MIN` of a bubble, on the other. Bubbles that
 * would overlap first slide apart, each keeping `OVER_FEET` of a bubble over its own enemy's feet, then give way to
 * each other between their enemies; a stretch of lane too crowded for that is shared out evenly, in order. No bubble
 * crosses a head, another bubble, `from` or `to`.
 */
export function laneBubbles(from: number, to: number, w: number, figures: readonly LaneFigure[]): Span[] {
  // The heads in the lane, with room round them, merged where they touch; the stretches of lane between them.
  const blocks: Span[] = [];
  for (const h of figures.flatMap((f) => (f.head === null ? [] : [f.head])).sort((a, b) => a.from - b.from)) {
    const last = blocks[blocks.length - 1];
    if (last !== undefined && h.from - BUBBLE_GAP <= last.to) last.to = Math.max(last.to, h.to + BUBBLE_GAP);
    else blocks.push({ from: h.from - BUBBLE_GAP, to: h.to + BUBBLE_GAP });
  }
  const stretches: Span[] = [];
  let at = from;
  for (const b of blocks) {
    if (b.from > at) stretches.push({ from: at, to: b.from });
    at = Math.max(at, b.to);
  }
  if (to > at) stretches.push({ from: at, to });
  if (stretches.length === 0) stretches.push({ from, to });
  const away = (x: number, s: Span) => (x < s.from ? s.from - x : x > s.to ? x - s.to : 0);
  const nearest = (x: number) => stretches.reduce((best, s, i) => (away(x, s) < away(x, stretches[best]!) ? i : best), 0);
  const keep = OVER_FEET * w;

  /** A bubble in a stretch: the box it wants, and either the feet it stays over or the edge it is pinned to. */
  type Want = { stretch: number; box: Span; feet: number | null; pin: "from" | "to" | null };
  const wants = (behind: ReadonlySet<number>): Want[] =>
    figures.map((f, i) => {
      const bw = w - BUBBLE_GAP;
      if (f.head === null) return { stretch: nearest(f.x), box: { from: f.x - bw / 2, to: f.x + bw / 2 }, feet: f.x, pin: null };
      const block = blocks.find((b) => b.from <= f.head!.from && f.head!.to <= b.to)!;
      const before = stretches.findLastIndex((s) => s.to <= block.from);
      const after = stretches.findIndex((s) => s.from >= block.to);
      if (after < 0 || (before >= 0 && !behind.has(i))) return { stretch: Math.max(0, before), box: { from: block.from - bw, to: block.from }, feet: null, pin: "to" };
      return { stretch: after, box: { from: block.to, to: block.to + bw }, feet: null, pin: "from" };
    });

  const place = (ws: readonly Want[]): Span[] => {
    const out: Span[] = ws.map(() => ({ from: 0, to: 0 }));
    stretches.forEach((s, si) => {
      // In order along the stretch; a bubble pinned against a head stays next to it, at the stretch's end.
      const order = (x: Want) => (x.pin === "from" ? -Infinity : x.pin === "to" ? Infinity : x.box.from + x.box.to);
      const mine = ws.flatMap((x, i) => (x.stretch === si ? [{ ...x, i }] : [])).sort((a, b) => order(a) - order(b));
      // Each box's width, at most the stretch's; the range its left edge may slide in.
      const boxes = mine.map((x) => {
        const width = Math.min(x.box.to - x.box.from, s.to - s.from);
        const lo = x.pin === "to" ? s.to - width : x.pin === "from" ? s.from : Math.max(s.from, x.feet! + keep - width);
        const hi = x.pin === "to" ? s.to - width : x.pin === "from" ? s.from : Math.min(s.to - width, x.feet! - keep);
        return { from: Math.min(hi, Math.max(lo, x.box.from)), width, lo, hi };
      });
      // Slide apart: rightward, then leftward, each within its range.
      for (let k = 1; k < boxes.length; k++) boxes[k]!.from = Math.min(boxes[k]!.hi, Math.max(boxes[k]!.from, boxes[k - 1]!.from + boxes[k - 1]!.width + BUBBLE_GAP));
      for (let k = boxes.length - 2; k >= 0; k--) boxes[k]!.from = Math.max(boxes[k]!.lo, Math.min(boxes[k]!.from, boxes[k + 1]!.from - BUBBLE_GAP - boxes[k]!.width));
      const spans = boxes.map((b) => ({ from: b.from, to: b.from + b.width }));
      // Still overlapping: the two give way at the middle of the overlap, each keeping its feet or its pinned edge.
      let even = false;
      for (let k = 1; k < spans.length; k++) {
        const a = spans[k - 1]!;
        const b = spans[k]!;
        if (a.to + BUBBLE_GAP <= b.from) continue;
        const wa = mine[k - 1]!;
        const wb = mine[k]!;
        const low = wa.feet !== null ? wa.feet + keep : a.from + SPLIT_FLOOR * w;
        const high = (wb.feet !== null ? wb.feet - keep : b.to - SPLIT_FLOOR * w) - BUBBLE_GAP;
        if (low > high) even = true;
        const cut = Math.min(high, Math.max(low, (b.from + a.to - BUBBLE_GAP) / 2));
        a.to = Math.min(a.to, cut);
        b.from = Math.max(b.from, cut + BUBBLE_GAP);
      }
      if (spans.some((sp) => sp.to - sp.from < SPLIT_FLOOR * w)) even = true;
      const each = (s.to - s.from - BUBBLE_GAP * (spans.length - 1)) / Math.max(1, spans.length);
      spans.forEach((sp, k) => (out[mine[k]!.i] = even ? { from: s.from + k * (each + BUBBLE_GAP), to: s.from + k * (each + BUBBLE_GAP) + each } : sp));
    });
    return out;
  };

  // Each big enemy's bubble on the side it faces, unless that leaves it too narrow and the other side does better.
  const behind = new Set<number>();
  let spans = place(wants(behind));
  figures.forEach((f, i) => {
    const width = spans[i]!.to - spans[i]!.from;
    if (f.head === null || width >= BIG_BUBBLE_MIN * w) return;
    const other = place(wants(new Set(behind).add(i)));
    if (other[i]!.to - other[i]!.from > width) {
      behind.add(i);
      spans = other;
    }
  });
  return spans;
}

// x and w of the stage's regions come from the tables; their y comes from the stack (encounterLayout).
const N = {
  runBar: rect(0, 0, 1024, 30),
  caseBand: rect(0, 30, 1024, 120),
  titleBlock: rect(12, 36, 136, 108),
  stepsFrom: 156,
  stepsToSide: 896,
  stepsTo: 1012,
  side: rect(904, 36, 108, 108),
  inPlay: { x: 12, w: 148 },
  // The Scene plaque's most: its name and two lines of intent (VERIFY-client-b defect 3: one line's room cut the
  // rival's "Advance 1").
  scene: { w: 252, h: 60 },
  stallingLine: 16,
  laneH: 54,
  minPlate: 80,
  playerPlate: { x: 16, w: 368, h: 52 },
  plateH: 54,
  leftColumn: { x: 12, w: 148 },
  hand: { x: 168, w: 616 },
  card: { w: 120, h: 180 },
  clip: { x: 792, w: 220 },
  // The clip's slots gave back the 12 px the bottom band lost when the slot numbers moved onto the cards.
  slot: { w: 104, h: 44 },
  endTurn: { w: 140, h: 48 },
} as const;

const W = {
  runBar: rect(0, 0, 1440, 36),
  caseBand: rect(0, 36, 1440, 148),
  titleBlock: rect(16, 44, 216, 132),
  stepsFrom: 240,
  stepsToSide: 1240,
  stepsTo: 1424,
  side: rect(1248, 44, 176, 132),
  inPlay: { x: 16, w: 200 },
  scene: { w: 320, h: 70 },
  stallingLine: 20,
  laneH: 60,
  minPlate: 96,
  playerPlate: { x: 32, w: 544, h: 68 },
  plateH: 68,
  leftColumn: { x: 16, w: 224 },
  hand: { x: 256, w: 816 },
  card: { w: 152, h: 212 },
  clip: { x: 1088, w: 336 },
  slot: { w: 156, h: 60 },
  endTurn: { w: 200, h: 56 },
} as const;

const lerp = (a: number, b: number, f: number): number => a + (b - a) * f;

const STEP_GAP = 10;
const STEP_MAX = 240;
/** The narrowest a step card gets before the side column stops widening, and the side column's widest. */
const STEP_MIN = { n: 180, w: 240 } as const;
const SIDE_MAX = { n: 232, w: 176 } as const;
const HAND_GAP = 12;
export const NEXT_TURN_LINE = 22;
/** The NEXT TURN lines' size (`.small`, 12 px) and a generous average glyph width for the body face, as shares of it. */
const NEXT_TURN_FONT = 12;
const NEXT_TURN_CHAR = 0.52;
/**
 * A slot number is a badge on its card's top-left corner and stands this far above the card (styles.ts
 * `.enc-slot-no`). Regression (2026-12-03, VERIFY-client-b defects 1 and 2): a row of numbers over the cards took
 * 22 px the plates and the lane needed.
 */
const SLOT_NO = 6;
/** The gap between stacked regions. */
const GAP = 4;

export function encounterLayout(f: Frame, c: EncounterCounts): EncounterLayout {
  const x = (n: number, w: number) => lerp(n, w, f.fx);
  const y = (n: number, w: number) => lerp(n, w, f.fy);
  const W_ = f.size.w;
  const H_ = f.size.h;
  const caseBand = between(N.caseBand, W.caseBand, f);
  const titleBlock = between(N.titleBlock, W.titleBlock, f);
  // Steps share the band from the title block to the side column (SPEC §5.2's table).
  const from = x(N.stepsFrom, W.stepsFrom);
  const n = Math.max(1, c.steps);
  // The side column widens into what the steps leave above their least width: at 1024 SPEC §5.3's 108 px cut the
  // optional step's and the rival's lines mid-glyph, and every case with a side column has 3 steps or fewer.
  const sideBase = between(N.side, W.side, f);
  const spare = x(N.stepsTo, W.stepsTo) - from - n * x(STEP_MIN.n, STEP_MIN.w) - STEP_GAP * (n - 1) - (sideBase.x - x(N.stepsToSide, W.stepsToSide));
  const sideW = Math.max(sideBase.w, Math.min(x(SIDE_MAX.n, SIDE_MAX.w), spare));
  const side = c.side ? { ...sideBase, x: sideBase.x + sideBase.w - sideW, w: sideW } : null;
  const to = side !== null ? side.x - (sideBase.x - x(N.stepsToSide, W.stepsToSide)) : x(N.stepsTo, W.stepsTo);
  const stepW = Math.min(STEP_MAX, (to - from - STEP_GAP * (n - 1)) / n);
  const steps = Array.from({ length: c.steps }, (_, i) => rect(from + i * (stepW + STEP_GAP), titleBlock.y, stepW, titleBlock.h));

  // The hand sits on the screen's foot; its slot numbers stand over the cards, and the bottom band starts there.
  const card = { w: x(N.card.w, W.card.w), h: y(N.card.h, W.card.h) };
  const handBottom = H_ - 8;
  const cardY = handBottom - 4 - card.h;
  const bandTop = cardY - SLOT_NO - GAP;

  // The stack from the foot up: the plates over the bottom band, the feet over the plates, and the picture placed so
  // its 82% line is the feet, never lower than its top at the screen's top, and never more than 12% of it above the
  // screen (the plates give up what that costs: under a pixel at 1280 by 720).
  const unit = W_ * STAGE.aspect;
  const feetY = Math.min(STAGE.feet * unit, Math.max(bandTop - GAP - y(N.plateH, W.plateH) - GAP, (STAGE.feet - MAX_TOP_CUT) * unit));
  const plateH = Math.min(y(N.plateH, W.plateH), bandTop - GAP - feetY - GAP);
  const picture = rect(0, feetY - STAGE.feet * unit, W_, unit);
  const plateY = feetY + GAP;
  const below = bottom(caseBand);
  const stage = rect(0, below, W_, bandTop - below);
  // The lane holds three lines under the case band. No head of the detective's height stands in it; a big enemy's may
  // rise to its top. Each bubble hangs from the lane's foot and a longer intent grows up the lane.
  const laneH = y(N.laneH, W.laneH);
  const laneY = below + GAP;
  const ceiling = laneY + laneH + GAP;
  // Augie at the ruling's height, or what the lane leaves; in a fight that can bring a big enemy, shorter as one (by at
  // most an eighth) so the big one, its head at the lane's top, stands nearer its story size.
  const ruling = (STAGE.feet - STAGE.head) * unit;
  const bigRoom = feetY - laneY;
  const tallest = Math.max(1, c.tallest, ...c.heights);
  const base = Math.min(ruling, feetY - ceiling);
  const figureH = tallest <= 1 ? base : Math.min(base, Math.max(bigRoom / tallest, BIG_SHRINK * ruling));
  const enemyHeights = c.heights.map((share) => Math.min(share * figureH, share > 1 ? bigRoom : feetY - ceiling));

  // Enemies across the right, Augie at the left.
  const augieX = STAGE.detectiveX * W_;
  const shares = enemyCentres(c.heights.length);
  const slotW = slotShare(Math.max(1, c.heights.length)) * W_;
  const enemySlots = shares.map((s) => rect(s * W_ - slotW / 2, below, slotW, feetY - below));
  const enemyFeet = shares.map((s) => ({ x: s * W_, y: feetY }));
  const minPlate = x(N.minPlate, W.minPlate);
  const plateW = Math.max(minPlate, slotW - 8);
  const enemyPlates = enemySlots.map((s) => rect(s.x + (s.w - plateW) / 2, plateY, plateW, plateH));
  // A head that rises into the lane, every enemy facing left toward the detective.
  const heads = enemyFeet.map((p, i) => {
    const h = enemyHeights[i]!;
    return feetY - h < laneY + laneH ? rect(p.x - HEAD.ahead * h, feetY - h, (HEAD.ahead + HEAD.behind) * h, HEAD.deep * h) : null;
  });

  // The Scene plaque stands in the gap between Augie's reach and the first enemy's slot, under the case band.
  const rowX = enemySlots[0]?.x ?? STAGE.enemyX[0] * W_;
  const rowRight = enemySlots.length > 0 ? right(enemySlots[enemySlots.length - 1]!) : W_ - 16;
  const gapFrom = augieX + AUGIE_REACH.right * W_ + 8;
  const gapTo = rowX - 8;
  const sceneW = Math.min(x(N.scene.w, W.scene.w), gapTo - gapFrom);
  const sceneH = y(N.scene.h, W.scene.h) + (c.stalling ? y(N.stallingLine, W.stallingLine) : 0);
  // Centred in its gap; against Augie's side of it when a big head stands in the lane, so the lane has the room.
  const scene = rect(heads.some((h) => h !== null) ? gapFrom : gapFrom + (gapTo - gapFrom - sceneW) / 2, below + 6, sceneW, sceneH);
  const midStage = rect(gapFrom, below, gapTo - gapFrom, bandTop - below);

  // The bubbles along the lane, from the Scene plaque to the screen's edge, laid round the heads in it.
  const spans = laneBubbles(right(scene) + 2 * GAP, W_ - 8, slotW, enemyFeet.map((p, i) => ({ x: p.x, head: heads[i] === null ? null : { from: heads[i]!.x, to: right(heads[i]!) } })));
  const bubbles = spans.map((sp) => rect(sp.from, laneY, sp.to - sp.from, laneH));
  const laneFoot = laneY + laneH;
  // A one-line bubble's middle, where a side tail leaves: every bubble is at least that tall.
  const sideY = laneFoot - 11;
  const tails = bubbles.map((b, i): BubbleTail => {
    const head = heads[i];
    if (head !== null && head !== undefined && right(b) <= head.x) return { x: right(b), y: sideY, to: "right" };
    if (head !== null && head !== undefined && b.x >= right(head)) return { x: b.x, y: sideY, to: "left" };
    return { x: Math.min(right(b) - 12, Math.max(b.x + 12, enemyFeet[i]!.x)), y: laneFoot, to: "down" };
  });
  const laneFrom = Math.min(rowX, ...spans.map((sp) => sp.from));
  const intentLane = rect(laneFrom, laneY, Math.max(rowRight, ...spans.map((sp) => sp.to)) - laneFrom, laneH);

  // The player plate under Augie's feet; NEXT TURN lines grow it upward.
  const pp = { x: x(N.playerPlate.x, W.playerPlate.x), w: x(N.playerPlate.w, W.playerPlate.w), h: y(N.playerPlate.h, W.playerPlate.h) };
  const perLine = Math.max(1, Math.floor((pp.w - 16) / (NEXT_TURN_FONT * NEXT_TURN_CHAR)));
  // One line's growth per line of words; the heading stands in the room the plate's two rows leave, as it always has.
  const nextTurnLines = c.nextTurn.reduce((n, l) => n + Math.ceil(l.length / perLine), 0);
  const grow = nextTurnLines * NEXT_TURN_LINE;
  const playerPlate = rect(pp.x, plateY - grow, pp.w, pp.h + grow);
  // The IN PLAY rail and the margin notes stand in the left margin, from under the case band to over the plate.
  const ip = { x: x(N.inPlay.x, W.inPlay.x), w: x(N.inPlay.w, W.inPlay.w) };
  const inPlay = rect(ip.x, below + 8, ip.w, playerPlate.y - 8 - (below + 8));

  const bandRect = (t: { readonly x: number; readonly w: number }, u: { readonly x: number; readonly w: number }) => rect(x(t.x, u.x), bandTop, x(t.w, u.w), handBottom - bandTop);
  const hand = bandRect(N.hand, W.hand);
  // Up to 5 sit side by side; from 6 on they overlap evenly to fill the row (SPEC §5.5). At 1024 five cards
  // and four gaps (648 px) are wider than the row (616 px), so they overlap there too, never leaving the row.
  const handCards: Rect[] = [];
  if (c.hand > 0) {
    if (c.hand <= 5 && c.hand * card.w + (c.hand - 1) * HAND_GAP <= hand.w) {
      const total = c.hand * card.w + (c.hand - 1) * HAND_GAP;
      const start = hand.x + (hand.w - total) / 2;
      for (let i = 0; i < c.hand; i++) handCards.push(rect(start + i * (card.w + HAND_GAP), cardY, card.w, card.h));
    } else {
      const step = c.hand === 1 ? 0 : (hand.w - card.w) / (c.hand - 1);
      for (let i = 0; i < c.hand; i++) handCards.push(rect(hand.x + i * step, cardY, card.w, card.h));
    }
  }

  const clip = bandRect(N.clip, W.clip);
  const slot = { w: x(N.slot.w, W.slot.w), h: y(N.slot.h, W.slot.h) };
  const pad = 8;
  const slotsPerRow = Math.max(1, Math.floor((clip.w - pad) / (slot.w + pad)));
  const clipSlots = Array.from({ length: c.spendSlots }, (_, i) =>
    rect(clip.x + pad + (i % slotsPerRow) * (slot.w + pad), clip.y + 28 + Math.floor(i / slotsPerRow) * (slot.h + pad), slot.w, slot.h),
  );
  const et = { w: x(N.endTurn.w, W.endTurn.w), h: y(N.endTurn.h, W.endTurn.h) };
  const endTurn = rect(clip.x + clip.w - et.w - pad, bottom(clip) - et.h - 22, et.w, et.h);

  return {
    runBar: between(N.runBar, W.runBar, f),
    caseBand,
    titleBlock,
    steps,
    side,
    backdrop: rect(0, 0, W_, H_),
    picture,
    stage,
    inPlay,
    midStage,
    scene,
    intentLane,
    augie: { feet: { x: augieX, y: feetY }, height: figureH },
    augieBack: augieX - AUGIE_REACH.left * W_ * (figureH / ((STAGE.feet - STAGE.head) * unit)),
    enemySlots,
    enemyFeet,
    enemyHeights,
    heads,
    unit,
    ceiling,
    enemyPlates,
    bubbles,
    tails,
    playerPlate,
    nextTurnLines,
    bottom: rect(0, bandTop, W_, H_ - bandTop),
    leftColumn: bandRect(N.leftColumn, W.leftColumn),
    hand,
    handCards,
    card,
    clip,
    clipSlots,
    endTurn,
  };
}
