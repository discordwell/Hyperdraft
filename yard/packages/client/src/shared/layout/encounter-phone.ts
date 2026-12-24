// The encounter screen on the phone form (DESIGN 1.1; unit hermark-phone): a phone held sideways, 712 to 932 design
// pixels wide and 300 to 430 tall at scale 1, so a design pixel is a CSS pixel and 44 is 44. Not the desk's tables
// shrunk: the desk stacks the run bar, the case band's strip, the intent lane, the figures, their plates and a hand of
// whole cards; at 390 tall that leaves the figures a few pixels. Here:
// - the case band's panel stands at the top left and the run bar's buttons at the top right, in one strip;
// - each figure's intent chips stand over its own head (no lane of their own);
// - the hand is a row of tabs along the foot, each card's name in sight, its whole face one tap away (PhoneHand.tsx);
// - END TURN, big, at the bottom right under the right thumb, the spend clip's slots beside it, and the energy and
//   the piles in a column at the bottom left under the left thumb;
// - the figures, their plates and the picture take everything between.
// The picture keeps its width and its 82% line on the feet; its top goes behind the strip as far as it must.

import type { ChipSlot, EncounterCounts, EncounterLayout } from "./encounter.ts";
import { AUGIE_AHEAD, AUGIE_PLATE, AUGIE_REACH, BAND, BIG_SHRINK, CHIP_H, ENEMY_AHEAD, ENEMY_PLATE_MAX, HEAD, OWED, ROW_CLEAR, SCENE_MIN, enemyCentres, favorRects, laneBubbles, lieOver, slotShare, symbolScale } from "./encounter.ts";
import { PHONE } from "./phone.ts";
import type { Frame, Rect } from "./screens.ts";
import { hisPlaces } from "./his.ts";
import { bottom, rect, right } from "./screens.ts";
import { STAGE, markLift, seatAt, standAt } from "./stand.ts";
import { skin } from "../theme/skin.ts";

/** The phone's encounter sizes, in design (= CSS) pixels. */
export const PHONE_ENC = {
  /** The bottom row's height, and a hand tab's under its picture: a finger's press and a name in two lines. */
  row: 48,
  /**
   * How much of its picture a hand tab shows over its name: of a screen's height over `from` its half, which the figures
   * give up, at most `most`, and none where it is less than `least`. Asked for by the owner of every game, 2026-12-23:
   * what stays in sight of each card is "cost, name, picture".
   */
  picture: { from: 340, least: 10, most: 24 },
  /** The room under the bottom row and round the screen's edge. */
  edge: 6,
  /** END TURN's width: the biggest press on the screen, under the right thumb. */
  endTurn: 124,
  /** A spend slot in the clip: a small card's picture over its symbols, a press wide. */
  slot: { w: 44, h: 48 },
  /**
   * How many slots lie side by side. Where he can spend more, the clip keeps their width, as tall as the hand, and is one
   * place to let go on: what is spent lies in it as slips of its symbols (`phoneSlipRects`). Regression (a player with a
   * phone, 2026-12-24): Dot's ten slots took the foot of the screen, and the hand was tabs with a number and a symbol.
   */
  slots: 2,
  /** The left column's width: the energy burst and the piles, each a press. */
  column: 56,
  /** At the top right: the first thing he keeps, how many there are, and the corner's four signs. */
  bar: 256,
  /**
   * What the last act's kit adds to the bar: its four slots, two over two, `kitSlot` each (His.tsx), and the room before
   * it. Regression (unit hermark-phone, mend r1): in act 3 the bar ran 66 px left of its 300 (more with ten relics), its
   * Relics over the band's optional-step press. Again (the court on a phone, 2026-12-24): in one row they were wider than
   * this, and the first lay over the case's last step.
   */
  kit: 84,
  kitSlot: 23,
  /** An enemy's plate: its HP bar and number, its statuses under. */
  plateH: 44,
  /** How far a tab that serves the open step stands over the others. */
  stands: 9,
  /** The widest a hand tab is: a long name on one line. */
  tabMax: 132,
} as const;

/** Where the piles lie in the left column, from its foot up (Piles.tsx): the block, with the energy over it, and the cards played and gone. */
export const PHONE_PILES = {
  draw: { left: 0, bottom: 0, w: 66, h: 44 },
  discard: { left: 5, bottom: 104, w: 44, h: 44 },
  exhausted: { left: 5, bottom: 152, w: 44, h: 44 },
} as const;

const GAP = 4;
/**
 * How far a head reaches ahead of its feet on a phone, where whatever a man will do stands beside it: enough for the strongman at the bell, chin up
 * (0.12). Regression (a first half hour, 2026-12-24): his fist lay on his face.
 */
const AHEAD = 0.13;
/** The slip with his health under the file: over the heads it is read as fast as the steps are. */
export const HEALTH = { w: 104, h: 40 } as const;
/** What the band plays hangs there first (Tune.tsx), so tall with its shadow, and his health under it. */
const TUNE = 42;
const TAB_GAP = 4;

/**
 * The raised card's controls column (PhoneHand.tsx): wide enough for PLAY ON and a long enemy's name on two lines;
 * `rows` presses a tap tall (its close mark, PLAY or AIM, SPEND), `gap` apart, the column `apart` from the face and
 * `edge` from the screen's sides.
 */
export const RAISED = { controls: 132, rows: 3, gap: 6, apart: 8, edge: 8 } as const;

/** The raised card's face and its controls column, on a phone. */
export type RaisedRects = { readonly face: Rect; readonly controls: Rect };

/** What covering a part costs where the raised card stands: the marked foe's plate, a foe's plate, a foe's figure. */
const COVER = { marked: 1e6, plate: 1e4, figure: 1e3 } as const;

/**
 * Where a raised card's face and its controls stand (PhoneHand.tsx `RaisedFace`). `targets` are the indexes (into the
 * layout's plates) of the enemies the card can be played on, `marked` the one the guided cellar marks.
 *
 * The controls column stands beside the face's top, its close mark first, so no control reaches down to the plates'
 * row and a tap on a plate is always the plate's. A card that takes no foe stands over its tab, its controls on its
 * right where they fit. A card that takes a foe stands where it covers no target's plate (the marked one above all),
 * then no target's figure, as near its tab as that allows, its controls on whichever side does that: the player taps
 * the card and then the foe (LN503). Regression (unit hermark-phone, verify r2): with one foe, a card raised from the
 * third tab stood its controls over the foe's plate, SPEND on its middle, and the tap that should have played it spent it.
 */
export function phoneRaisedRects(l: EncounterLayout, tab: Rect, targets: readonly number[] = [], marked: number | null = null): RaisedRects {
  const W_ = l.backdrop.w;
  const card = l.card;
  const top = l.bottom.y - 6 - card.h;
  const h = RAISED.rows * PHONE.tap + (RAISED.rows - 1) * RAISED.gap;
  const step = card.w + RAISED.apart;
  const want = tab.x + tab.w / 2 - card.w / 2;
  const place = (x: number, side: "right" | "left"): RaisedRects => ({ face: rect(x, top, card.w, card.h), controls: rect(side === "right" ? x + step : x - RAISED.apart - RAISED.controls, top, RAISED.controls, h) });
  const hits = (a: Rect, b: Rect) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 0.5 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 0.5;
  const cost = (r: RaisedRects): number => {
    let c = 0;
    for (const i of targets) {
      const plate = l.enemyPlates[i];
      const slot = l.enemySlots[i];
      if (plate !== undefined && (hits(r.face, plate) || hits(r.controls, plate))) c += i === marked ? COVER.marked : COVER.plate;
      if (slot !== undefined && (hits(r.face, slot) || hits(r.controls, slot))) c += COVER.figure;
    }
    return c;
  };
  const sides = [
    { side: "right" as const, from: RAISED.edge, to: W_ - RAISED.edge - step - RAISED.controls },
    { side: "left" as const, from: RAISED.edge + RAISED.controls + RAISED.apart, to: W_ - RAISED.edge - card.w },
  ];
  // Where the face may stand: over its tab, at each end of its room, and just clear of each target's plate and figure.
  const edges = targets.flatMap((i) => [l.enemyPlates[i], l.enemySlots[i]].flatMap((r) => (r === undefined ? [] : [r.x - card.w - 1, r.x + r.w + 1, r.x - step - RAISED.controls - 1, r.x + r.w + RAISED.apart + RAISED.controls + 1])));
  let best: { readonly r: RaisedRects; readonly score: number } | null = null;
  for (const s of sides) {
    if (s.to < s.from) continue;
    for (const x0 of [want, s.from, s.to, ...edges]) {
      const r = place(Math.max(s.from, Math.min(s.to, x0)), s.side);
      // A cover first, then the way from the tab; the right side where all else is equal.
      const score = cost(r) + Math.abs(r.face.x - want) + (s.side === "left" ? 0.5 : 0);
      if (best === null || score < best.score) best = { r, score };
    }
  }
  return best?.r ?? place(Math.max(RAISED.edge, Math.min(W_ - RAISED.edge - step - RAISED.controls, want)), "right");
}

/**
 * The phone clip's spend slots, in one row ending at the clip's right end: a card that opens one more (rules 11 and 13)
 * draws it at the row's left, over the hand's end, until it closes.
 */
export function phoneSlotRects(clip: Rect, slot: { readonly w: number; readonly h: number }, n: number): Rect[] {
  const from = right(clip) - n * (slot.w + TAB_GAP);
  return Array.from({ length: n }, (_, i) => rect(from + i * (slot.w + TAB_GAP), clip.y, slot.w, slot.h));
}

/** How far the slips keep from the clip's edge and from each other, and how many lie under each other. */
const SLIPS = { edge: 4, gap: 3, rows: 3 } as const;

/**
 * Where what is spent lies in a clip of more places than `PHONE_ENC.slots`: `n` slips under each other, column after column.
 * Up to three places take one, up to six two, and never larger for being few, so that those that lie there stay where they
 * are as the next one comes.
 */
export function phoneSlipRects(clip: Rect, n: number, limit: number): Rect[] {
  const columns = Math.max(n, Math.min(limit, 2 * SLIPS.rows)) <= SLIPS.rows ? 1 : n <= 2 * SLIPS.rows ? 2 : 3;
  const rows = Math.max(SLIPS.rows, Math.ceil(n / columns));
  const w = (clip.w - 2 * SLIPS.edge - (columns - 1) * SLIPS.gap) / columns;
  const h = (clip.h - 2 * SLIPS.edge - (rows - 1) * SLIPS.gap) / rows;
  return Array.from({ length: n }, (_, i) => rect(clip.x + SLIPS.edge + Math.floor(i / rows) * (w + SLIPS.gap), clip.y + SLIPS.edge + (i % rows) * (h + SLIPS.gap), w, h));
}

export function phoneEncounterLayout(f: Frame, c: EncounterCounts): EncounterLayout {
  const u = symbolScale(f);
  const W_ = f.size.w;
  const H_ = f.size.h;
  const E = PHONE_ENC;

  // The top strip: the band's panel at the left, the bar's buttons at the right, as tall as the panel.
  const bandTop = E.edge;
  const panelH = (2 * BAND.pad + 2 * BAND.tray + BAND.tile) * u + 4;
  const barW = E.bar + (c.kit === true ? E.kit : 0);
  const runBar = rect(W_ - barW, 0, barW, Math.max(PHONE.tap, Math.ceil(hisPlaces(f.size, "phone").tab.h)));
  const band = rect(E.edge, bandTop, W_ - barW - 2 * E.edge, panelH);
  const stripFoot = Math.max(bandTop + panelH, bottom(runBar)) + GAP;
  const caseBand = rect(0, 0, W_, stripFoot);

  // The bottom row: the hand's tabs, the clip and END TURN, on the screen's foot.
  const rowY = H_ - E.edge - E.row;
  const endTurn = rect(W_ - E.edge - E.endTurn, rowY, E.endTurn, E.row);
  // The undo press stands left of END TURN (SpendClip.tsx), a press square.
  const undoW = PHONE.tap + 12;
  const slips = c.spendSlots > E.slots;
  const clipW = TAB_GAP + Math.min(E.slots, Math.max(1, c.spendSlots)) * (E.slot.w + TAB_GAP);
  const clipX = endTurn.x - undoW - GAP - clipW;
  const leftColumnW = E.column;
  const handX = E.edge + leftColumnW + 2 * GAP;
  const handW = Math.max(0, clipX - 2 * GAP - handX);
  // One row of tabs while each is a press wide; a bigger hand takes a second row over the first, each a press tall.
  const perRow = Math.max(1, Math.floor((handW + TAB_GAP) / (PHONE.tap + TAB_GAP)));
  const rows = c.hand > perRow ? 2 : 1;
  const spare = Math.min(E.picture.most, Math.floor((H_ - E.picture.from) / 2));
  const shown = rows === 1 && spare >= E.picture.least ? spare : 0;
  const tabH = rows === 1 ? E.row + shown : PHONE.tap;
  const handY = rows === 1 ? rowY - shown : H_ - E.edge - 2 * PHONE.tap - TAB_GAP;
  const hand = rect(handX, handY, handW, H_ - E.edge - handY);
  const clipY = slips ? Math.min(handY, rowY - E.stands - GAP) : rowY;
  const clip = rect(clipX, clipY, clipW, H_ - E.edge - clipY);
  const clipSlots = slips ? Array.from({ length: c.spendSlots }, () => clip) : phoneSlotRects(clip, E.slot, c.spendSlots);
  const tableTop = handY - (rows === 1 ? E.stands : 0) - GAP;
  const handCards: Rect[] = [];
  if (c.hand > 0) {
    const first = rows === 1 ? c.hand : Math.ceil(c.hand / 2);
    const tabW = Math.min(E.tabMax, (handW - (first - 1) * TAB_GAP) / first);
    for (let i = 0; i < c.hand; i++) {
      const row = i < first ? 0 : 1;
      const k = row === 0 ? i : i - first;
      // In a hand of two rows none stands up, or it would lie on the row over it.
      const up = rows === 1 && c.stands?.[i] === true ? E.stands : 0;
      handCards.push(rect(handX + k * (tabW + TAB_GAP), handY + row * (tabH + TAB_GAP) - up, tabW, tabH));
    }
  }
  // A card's whole face where it stands raised over its tab, and as it is carried: the desk's wide card, over the
  // strip where the stage is shorter than it (it is put back with a tap).
  const faceRoom = tableTop - 2 * GAP - E.edge;
  const faceH = Math.min(212, faceRoom);
  const card = { w: Math.round((faceH * 152) / 212), h: faceH };

  // The figures between the strip and the bottom row: the chips over the heads, the plates over the bottom row.
  const unit = W_ * STAGE.aspect;
  const plateH = E.plateH;
  const feetY = tableTop - GAP - plateH - GAP;
  const plateY = feetY + GAP;
  const picture = rect(0, feetY - STAGE.feet * unit, W_, unit);
  const below = stripFoot;
  const stage = rect(0, below, W_, tableTop - below);
  const laneH = CHIP_H * u;
  const laneY = below + GAP;
  const ceiling = laneY + laneH + GAP;
  const ruling = (STAGE.feet - STAGE.head) * unit;
  const bigRoom = feetY - below;
  const tallest = Math.max(1, c.tallest, ...c.heights);
  const base = Math.min(ruling, feetY - ceiling);
  const figureH = tallest <= 1 ? base : Math.min(base, Math.max(bigRoom / tallest, BIG_SHRINK * base));
  const heights = c.heights.map((share) => Math.min(share * figureH, share > 1 ? bigRoom : feetY - ceiling));
  // Between the case band's panel and the menu there is nothing over a seat but the screen's edge.
  const seats = heights.map((h, i) => (c.seats?.[i] ? seatAt(picture, c.seats[i], h, 2 * GAP) : null));
  const enemyHeights = heights.map((h, i) => seats[i]?.height ?? h);

  const spot = standAt(picture, c.augie);
  const augieX = spot.x;
  const augieH = figureH * spot.scale;
  const clear = markLift(c.augie) > 0 ? 0 : (augieX + AUGIE_AHEAD[c.pose ?? "idle"] * W_ * (augieH / ruling) + ENEMY_AHEAD * figureH * Math.max(1, c.heights[0] ?? 1) * Math.min(1, c.rowK ?? 1) + ROW_CLEAR * u) / W_;
  const shares = enemyCentres(c.heights.length, clear, c.near).map((at, i) => (seats[i] ? seats[i].x / W_ : at));
  const slotW = slotShare(Math.max(1, c.heights.length), clear) * W_;
  const enemySlots = shares.map((s) => rect(s * W_ - slotW / 2, below, slotW, feetY - below));
  const enemyFeet = shares.map((s, i) => ({ x: s * W_, y: seats[i]?.y ?? feetY }));
  const fits = slotW - 8;
  const plateW = Math.min(ENEMY_PLATE_MAX * u, fits);
  const enemyPlates = enemySlots.map((s) => rect(Math.min(W_ - E.edge - plateW, s.x + (s.w - plateW) / 2), plateY, plateW, plateH));
  const enemyDrawn = enemyHeights.map((h) => h * Math.min(1, c.rowK ?? 1));
  const heads = enemyFeet.map((p, i) => {
    const h = enemyDrawn[i]!;
    return p.y - h < laneY + laneH ? rect(p.x - AHEAD * h, p.y - h, (AHEAD + HEAD.behind) * h, HEAD.deep * h) : null;
  });

  const rowX = enemySlots[0]?.x ?? STAGE.enemyX[0] * W_;
  const rowRight = enemySlots.length > 0 ? right(enemySlots[enemySlots.length - 1]!) : W_ - 16;
  const reach = augieH / ruling;
  const augieBack = augieX - AUGIE_REACH.left * W_ * reach;
  const ahead = { from: augieX + AUGIE_REACH.right * W_ * reach + 8, to: rowX - 8 };
  const behind = { from: E.edge + leftColumnW + GAP, to: augieBack - 8 };
  const gap = ahead.to - ahead.from >= SCENE_MIN * u || behind.to - behind.from <= ahead.to - ahead.from ? ahead : behind;
  const sceneW = Math.max(0, Math.min(252, gap.to - gap.from));
  const scene = rect(gap.from + (gap.to - gap.from - sceneW) / 2, laneY, sceneW, laneH);
  const midStage = rect(gap.from, below, Math.max(0, gap.to - gap.from), tableTop - below);

  // Each figure's chips over its own head, in its slot's stretch, a head's too that rises to the strip where there is a
  // chip's height under the run bar; else, or where the file's panel stands over it, beside it. Regression (2026-12-24):
  // at the Lamplighters' Round the third man's chips stood beside his head, on the second man's.
  const topAt = enemyFeet.map((p, i) => p.y - enemyDrawn[i]! * (1 + skin.motion.breathScale));
  const overHead = heads.map((h, i) => h !== null && topAt[i]! - GAP - CHIP_H * u >= bottom(runBar) + GAP);
  const lane = (inLane: (i: number) => boolean) => laneBubbles(right(scene) + 2 * GAP, W_ - 8, slotW, enemyFeet.map((p, i) => ({ x: p.x, head: heads[i] === null || !inLane(i) ? null : { from: heads[i]!.x, to: right(heads[i]!) } })));
  const spans = lane((i) => !overHead[i]);
  const crowded = lane(() => true);
  const laneFoot = laneY + laneH;
  const chips = spans.map((sp, i): ChipSlot => {
    const head = heads[i];
    const over = enemyFeet[i]!.x;
    const slot = { x: sp.from, w: sp.to - sp.from, over };
    if (head === null || head === undefined) return { ...slot, foot: Math.max(laneFoot, topAt[i]! - GAP), align: "centre" };
    const by = crowded[i]!;
    const beside: ChipSlot = { x: by.from, w: by.to - by.from, over, foot: laneFoot, align: by.to <= head.x + 1e-9 ? "end" : "start" };
    return overHead[i] ? { ...slot, foot: topAt[i]! - GAP, align: "centre", beside } : beside;
  });
  const laneFrom = Math.min(rowX, ...spans.map((sp) => sp.from));
  const intentLane = rect(laneFrom, laneY, Math.max(rowRight, ...spans.map((sp) => sp.to)) - laneFrom, laneH);

  // Augie's plate under his feet, clear of the left column and of the first enemy's plate.
  const pw = Math.min(AUGIE_PLATE.w * u, (enemyPlates[0]?.x ?? W_) - 2 * GAP - (E.edge + leftColumnW + 2 * GAP));
  const plateTo = (enemyPlates[0]?.x ?? W_) - 2 * GAP - pw;
  const playerPlate = rect(Math.max(E.edge + leftColumnW + 2 * GAP, Math.min(plateTo, augieX - AUGIE_PLATE.left * pw)), plateY, pw, plateH);
  // The left column: the piles over the energy, from the bottom row's foot up.
  const columnH = Math.min(tableTop - below, 3 * (PHONE.tap + GAP) + E.row + 8, H_ - E.edge - (below + 2 + HEALTH.h + PHONE.tap + 2 * GAP));
  const leftColumn = rect(E.edge, H_ - E.edge - columnH, leftColumnW, columnH);
  // Beside the left column, from under the strip to over the plate: the cards in play, or who owes you one from its foot
  // up, with no heading, or before the detective where he stands there; in more columns than one where that is too low for them.
  // His health hangs under the file in one place for the whole fight: the odd rule's slip comes out beside it (Says.tsx).
  // Regression (a player with a phone, 2026-12-24): it hung under the slip in the first turn, went up as the second began,
  // and lay on what the band plays.
  const health = rect(E.edge, below + (c.tune === true ? TUNE : 2), HEALTH.w, HEALTH.h);
  const marginY = bottom(health) + GAP;
  const margin = rect(E.edge + leftColumnW + 2 * GAP, marginY, 110, Math.max(0, playerPlate.y - GAP - marginY));
  const owed = c.owed ?? 0;
  const owedAt = (x: number): Rect[] => {
    const columns = Math.ceil(owed / Math.max(1, Math.floor(margin.h / (PHONE.tap + OWED.gap))));
    return favorRects(x, playerPlate.y - GAP, columns > 1 ? 92 : margin.w, PHONE.tap, owed, columns);
  };
  const inMargin = owedAt(margin.x);
  const before = owedAt(ahead.from + 2 * GAP);
  const onHim = (r: Rect): boolean => right(r) > augieBack + GAP;
  const favors = inMargin.some(onHim) && before.every((r) => right(r) <= ahead.to) ? before : inMargin;
  // Whoever stands by there is seen whole (Dot behind him, out of the cage).
  const rail = { ...margin, h: (c.inPlay ?? 0) * (PHONE.tap + GAP) };
  const onSomebody = (c.inPlay ?? 0) > 0 && (c.by ?? []).some((mark) => {
    const s = standAt(picture, mark);
    const tall = figureH * s.scale;
    return lieOver(rail, rect(s.x - tall / 8, s.y - tall, tall / 4, tall));
  });
  // The cards in play: where they would lie on him or on those, a count of them under his health (InPlayRail.tsx), or
  // beside the column where there is no room between his health and the pile of cards gone for good. Regression (a player
  // with a phone, 2026-12-24): under what the band plays in the Dance the one number lay on the other.
  const noRoom = marginY + PHONE.tap > H_ - E.edge - PHONE_PILES.exhausted.bottom - PHONE_PILES.exhausted.h && !onSomebody && !favors.some((r) => lieOver({ ...margin, w: PHONE.tap }, r));
  const folded = noRoom ? { ...margin, w: PHONE.tap, h: PHONE.tap } : { ...margin, x: E.edge, w: leftColumnW, h: PHONE.tap };
  const inPlay = !onHim(margin) && !onSomebody && !favors.some((r) => lieOver(margin, r)) ? margin : folded;

  return {
    u,
    phone: true,
    runBar,
    caseBand,
    band,
    backdrop: rect(0, 0, W_, H_),
    picture,
    stage,
    inPlay,
    favors,
    favorsHead: null,
    midStage,
    asides: { ahead: rect(ahead.from, below, Math.max(0, ahead.to - ahead.from), tableTop - below), behind: rect(behind.from, below, Math.max(0, behind.to - behind.from), tableTop - below) },
    scene,
    intentLane,
    augie: { feet: { x: augieX, y: spot.y }, height: augieH },
    augieBack,
    floor: feetY,
    figureH,
    enemySlots,
    enemyFeet,
    enemyHeights,
    enemyDrawn,
    heads,
    unit,
    ceiling,
    enemyPlates,
    chips,
    playerPlate,
    health,
    bottom: rect(0, tableTop, W_, H_ - tableTop),
    leftColumn,
    hand,
    handCards,
    raisedTop: handY - E.stands,
    raisedW: card.w,
    card,
    clip,
    clipSlots,
    ...(slips ? { slips: true as const } : {}),
    spendSlot: E.slot,
    endTurn,
  };
}
