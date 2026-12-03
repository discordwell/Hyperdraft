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
// 720), its top rises above the screen by what is missing, never its bottom.
// The lane holds a whole intent (three lines) under the case band, and no head
// stands in it: where the band leaves less room above the feet than the ruling's
// figure, every figure is drawn that much shorter (VERIFY-client-b defect 2, at
// 1280 a three-line intent covered the Goon's head).

import type { Frame, Point, Rect } from "./screens.ts";
import { between, bottom, rect, right } from "./screens.ts";

export type EncounterCounts = {
  readonly enemies: number;
  readonly steps: number;
  readonly hand: number;
  /** An optional step or a rival: the case band's side column. */
  readonly side: boolean;
  /** Lines under NEXT TURN on the player plate. */
  readonly nextTurn: number;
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
  /** The picture's height on screen: the stage unit every figure's manifest height is a share of. */
  readonly unit: number;
  /**
   * The highest any head may stand: under the whole intent lane. A figure the story makes taller than the stage can
   * show under the lane is drawn only this tall, so no intent, however long, covers a face.
   */
  readonly ceiling: number;
  readonly enemyPlates: readonly Rect[];
  readonly bubbles: readonly Rect[];
  readonly playerPlate: Rect;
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
  // its 82% line is the feet, never lower than its top at the screen's top.
  const plateH = y(N.plateH, W.plateH);
  const unit = W_ * STAGE.aspect;
  const feetY = Math.min(STAGE.feet * unit, bandTop - GAP - plateH - GAP);
  const picture = rect(0, feetY - STAGE.feet * unit, W_, unit);
  const plateY = feetY + GAP;
  const below = bottom(caseBand);
  const stage = rect(0, below, W_, bandTop - below);
  // The lane holds three lines under the case band; no head stands in it. Each bubble hangs from the lane's foot,
  // just over the heads, and a longer intent grows up the lane.
  const laneH = y(N.laneH, W.laneH);
  const laneY = below + GAP;
  const ceiling = laneY + laneH + GAP;
  const figureH = Math.min((STAGE.feet - STAGE.head) * unit, feetY - ceiling);

  // Enemies across the right, Augie at the left.
  const augieX = STAGE.detectiveX * W_;
  const shares = enemyCentres(c.enemies);
  const slotW = slotShare(Math.max(1, c.enemies)) * W_;
  const enemySlots = shares.map((s) => rect(s * W_ - slotW / 2, below, slotW, feetY - below));
  const enemyFeet = shares.map((s) => ({ x: s * W_, y: feetY }));
  const minPlate = x(N.minPlate, W.minPlate);
  const plateW = Math.max(minPlate, slotW - 8);
  const enemyPlates = enemySlots.map((s) => rect(s.x + (s.w - plateW) / 2, plateY, plateW, plateH));

  // The bubbles over their enemies, in the lane.
  const rowX = enemySlots[0]?.x ?? STAGE.enemyX[0] * W_;
  const rowRight = enemySlots.length > 0 ? right(enemySlots[enemySlots.length - 1]!) : W_ - 16;
  const intentLane = rect(rowX, laneY, rowRight - rowX, laneH);
  const bubbles = enemySlots.map((s) => rect(s.x + 2, intentLane.y, s.w - 4, intentLane.h));

  // The Scene plaque stands in the gap between Augie's reach and the first enemy's slot, under the case band.
  const gapFrom = augieX + AUGIE_REACH.right * W_ + 8;
  const gapTo = rowX - 8;
  const sceneW = Math.min(x(N.scene.w, W.scene.w), gapTo - gapFrom);
  const sceneH = y(N.scene.h, W.scene.h) + (c.stalling ? y(N.stallingLine, W.stallingLine) : 0);
  const scene = rect(gapFrom + (gapTo - gapFrom - sceneW) / 2, below + 6, sceneW, sceneH);
  const midStage = rect(gapFrom, below, gapTo - gapFrom, bandTop - below);

  // The player plate under Augie's feet; NEXT TURN lines grow it upward.
  const grow = c.nextTurn * NEXT_TURN_LINE;
  const pp = { x: x(N.playerPlate.x, W.playerPlate.x), w: x(N.playerPlate.w, W.playerPlate.w), h: y(N.playerPlate.h, W.playerPlate.h) };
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
    unit,
    ceiling,
    enemyPlates,
    bubbles,
    playerPlate,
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
