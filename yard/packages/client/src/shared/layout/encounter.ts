// The encounter screen's rectangles (SPEC §5.2, §5.3, §5.5): the 1440 by 900
// and 1024 by 768 tables, interpolated by `between`, and the crowding rules
// for enemies, steps and the hand. Pure, so tests check that no two regions
// overlap at every size and count the spec names.

import type { Frame, Point, Rect } from "./screens.ts";
import { between, bottom, rect } from "./screens.ts";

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
  readonly stage: Rect;
  readonly inPlay: Rect;
  readonly scene: Rect;
  readonly intentLane: Rect;
  /** Augie's feet and idle height. */
  readonly augie: { readonly feet: Point; readonly height: number };
  readonly enemySlots: readonly Rect[];
  readonly enemyFeet: readonly Point[];
  /** The tallest a person may stand in a slot (a rat is about half). */
  readonly personHeight: number;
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

const N = {
  runBar: rect(0, 0, 1024, 30),
  caseBand: rect(0, 30, 1024, 120),
  titleBlock: rect(12, 36, 136, 108),
  stepsFrom: 156,
  stepsToSide: 896,
  stepsTo: 1012,
  side: rect(904, 36, 108, 108),
  stage: rect(0, 150, 1024, 350),
  inPlay: rect(12, 156, 148, 220),
  scene: rect(760, 156, 252, 48),
  stallingLine: 16,
  intentLane: rect(400, 214, 600, 54),
  augie: { x: 200, y: 436, h: 220 },
  enemyRow: { from: 400, to: 1000, maxSlot: 170, person: 160, minPlate: 80 },
  playerPlate: rect(16, 442, 368, 52),
  plateY: 442,
  plateH: 54,
  bottom: rect(0, 500, 1024, 268),
  leftColumn: rect(12, 508, 148, 252),
  hand: rect(168, 508, 616, 252),
  card: { w: 120, h: 180 },
  clip: rect(792, 508, 220, 252),
  slot: { w: 104, h: 56 },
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
  stage: rect(0, 184, 1440, 424),
  inPlay: rect(16, 192, 200, 280),
  scene: rect(1104, 192, 320, 56),
  stallingLine: 20,
  intentLane: rect(600, 272, 800, 60),
  augie: { x: 300, y: 528, h: 280 },
  enemyRow: { from: 600, to: 1400, maxSlot: 220, person: 190, minPlate: 96 },
  playerPlate: rect(32, 536, 544, 68),
  plateY: 536,
  plateH: 68,
  bottom: rect(0, 608, 1440, 292),
  leftColumn: rect(16, 616, 224, 276),
  hand: rect(256, 616, 816, 276),
  card: { w: 152, h: 212 },
  clip: rect(1088, 616, 336, 276),
  slot: { w: 156, h: 72 },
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

export function encounterLayout(f: Frame, c: EncounterCounts): EncounterLayout {
  const x = (n: number, w: number) => lerp(n, w, f.fx);
  const y = (n: number, w: number) => lerp(n, w, f.fy);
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

  const stage = between(N.stage, W.stage, f);
  const sceneBase = between(N.scene, W.scene, f);
  const scene = c.stalling ? { ...sceneBase, h: sceneBase.h + y(N.stallingLine, W.stallingLine) } : sceneBase;
  // At 1024 a Stalling line would reach into the intent lane; the lane moves down to clear it.
  const laneBase = between(N.intentLane, W.intentLane, f);
  const intentLane = { ...laneBase, y: Math.max(laneBase.y, bottom(scene) + 4) };

  const row = { from: x(N.enemyRow.from, W.enemyRow.from), to: x(N.enemyRow.to, W.enemyRow.to) };
  const maxSlot = x(N.enemyRow.maxSlot, W.enemyRow.maxSlot);
  const minPlate = x(N.enemyRow.minPlate, W.enemyRow.minPlate);
  const count = Math.max(1, c.enemies);
  const slotW = Math.min(maxSlot, (row.to - row.from) / count);
  const used = slotW * c.enemies;
  const rowStart = row.from + (row.to - row.from - used) / 2;
  const plateY = y(N.plateY, W.plateY);
  const plateH = y(N.plateH, W.plateH);
  const feetY = y(N.augie.y, W.augie.y);
  const enemySlots = Array.from({ length: c.enemies }, (_, i) => rect(rowStart + i * slotW, stage.y, slotW, feetY - stage.y));
  const enemyFeet = enemySlots.map((s) => ({ x: s.x + s.w / 2, y: feetY }));
  const plateW = Math.max(minPlate, slotW - 8);
  const enemyPlates = enemySlots.map((s) => rect(s.x + (s.w - plateW) / 2, plateY, plateW, plateH));
  const bubbles = enemySlots.map((s) => rect(s.x + 2, intentLane.y, s.w - 4, intentLane.h));

  const plateBase = between(N.playerPlate, W.playerPlate, f);
  const grow = c.nextTurn * NEXT_TURN_LINE;
  const playerPlate = { ...plateBase, y: plateBase.y - grow, h: plateBase.h + grow };

  const hand = between(N.hand, W.hand, f);
  const card = { w: x(N.card.w, W.card.w), h: y(N.card.h, W.card.h) };
  const cardY = bottom(hand) - 4 - card.h;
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

  const clip = between(N.clip, W.clip, f);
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
    stage,
    inPlay: between(N.inPlay, W.inPlay, f),
    scene,
    intentLane,
    augie: { feet: { x: x(N.augie.x, W.augie.x), y: feetY }, height: y(N.augie.h, W.augie.h) },
    enemySlots,
    enemyFeet,
    personHeight: y(N.enemyRow.person, W.enemyRow.person),
    enemyPlates,
    bubbles,
    playerPlate,
    bottom: between(N.bottom, W.bottom, f),
    leftColumn: between(N.leftColumn, W.leftColumn, f),
    hand,
    handCards,
    card,
    clip,
    clipSlots,
    endTurn,
  };
}
