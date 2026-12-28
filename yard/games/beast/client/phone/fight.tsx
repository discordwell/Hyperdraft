// The fight on a phone held sideways (the YARD kit, beast stage 1, 2026-12-19; DESIGN 1.1 to 1.4): the same parts as the
// desk's `layoutFrom` (table.tsx), arranged for 660 by 340 to 932 by 430 CSS px (and the shell's shorter 712 by 300),
// where the desk's window, band and lines leave the stage 36 px tall at 844 by 390 (the kit's map, "beast").
//
// Top to bottom (the reasons are in the notes' "fight"):
//   the corners of his camera along the top, 48 tall, with UNDO in them (bar.tsx);
//   the caption band under it, the whole width: the lines said over the stage, two lines at 13 px (down to 11 for the
//     longest beat), a height that never changes, so the figures never move when a line is said;
//   the stage: him at the left with his camera on the floor behind him and his counts (Hype, the turn's Loud, the chalk,
//     the powers) in a row over his head; the open cage beside him; every thing's home across the rest, each with its
//     intent over its head; in the right corner, over the ends, his dares and notes;
//   the plates under the feet, one row a tap tall: his two piles (his health is the battery above), the cage's (bars, push, short), and a
//     line for each thing at its home (its Fright against its nerve, its class, its push; the rest one tap away);
//   the hand at the foot, a row of tabs, each card's name whole, and in the right corner, the right thumb's, the ends of
//     the turn: END TURN on the play disc, HOLD DOOR stacked over it while the pack offers it.
// A fight of more things than one row of lines a finger wide holds (the front gate: SCP-3125 and nine walked past)
// stands its things' lines in two rows, each line two homes wide, their intents in their lines, and the things on the
// floor behind the second row (`crowded`).
//
// A tap on a hand card picks it: it stands large over his side with all its words (`heldFace`), and the forecast stands
// where it always does, on the lines, the cage's plate, his plate, his counts and under END TURN, all in sight; a tap on
// a thing's column (or its line) plays it there, and a card with no thing to aim at anywhere in the lit room. A finger
// held on a card in the hand shows it in the same place while it is down; held on the card picked it opens the card's
// sheet, the made-better one beside it (`phoneCardSheet`).
//
// Pure: no React, no DOM. `phoneFightLayout` takes what `layoutFrom` takes and returns the desk's shape with the phone's
// own parts beside it, so the wiring branches at the top of `layoutFrom` on the box's form.

import type { FigureId, Point, Rect, Size } from "../../../../packages/shell/src/game.ts";
import type { HandSpot } from "../../../../packages/shell/src/ui/hand/lay.ts";
import { fallenLaid } from "../fallen.tsx";
import { signsLaid } from "../one-hand.tsx";
import type { Feet } from "../one-hand.tsx";
import { HERO, thingFigure } from "../shape.tsx";
import { TAG_ABOVE } from "../skin.tsx";
import { SIDE_DOOR_HALF, atSideDoor, sideDoor } from "../side-door.ts";
import type { FigureSize, FightLayout, LayoutInput, Stand } from "../table.tsx";
import { overItsEye, underRoof } from "../table.tsx";
import { TRAY } from "../tray.ts";
import { CAGE_BODY, HAND_ON, HUDDLE, LOCKS_OVER, atFurnace, backFirst, behindThem, cageLeast, cagedLines, halfIn, barsRound, gapStand, inRanks, lastRoom, rowRoom, sharesOf, standsBehind, cellReach } from "../shares.ts";
import { rightCorner } from "./bar.tsx";
import { nameIn, nameSize } from "../reads.ts";
import type { NameSet } from "../reads.ts";
import { BAR_H, FOOT, RULES_LEAST, SIDE, TAP, TEXT_LEAST, lerp, lineH, phoneFx, phoneFy, textW, wrap } from "./rect.tsx";

// ---- the fight's measures on a phone ---------------------------------------------------------------------------------

/** The gap between the page's parts. */
export const GAP = 6;
/** A plate's height: one row in a tap's height, as the shell's phone plate stands (statuses beside its health). */
export const PLATE_H = TAP;
/** Between the two rows of a crowd's lines; between the feet and the plates. */
export const ROW_GAP = 4;
export const UNDER_FEET = 6;
/** A hand tab's height at the smallest and largest phone height: a name in two lines and its marks' row. */
export const TAB_H = { short: 56, tall: 64 } as const;
/** The ends' column at the narrowest and widest phone: END TURN's disc and words in a row, its forecast's chips under. */
const ENDS_W = { narrow: 120, wide: 140 } as const;
/** The lines said over the stage: two lines at 13 px (11 at the least for the longest beat), and the band's room. */
export const CAPTION_PX = 13;
export const CAPTION_LINES = 2;
export const CAPTION_H = CAPTION_LINES * lineH(CAPTION_PX) + 4;
/** His counts' row over his head (chips at 12 px, 24 tall), and a thing's intent's over its head (the shell's at 0.8). */
export const COUNTS_ROOM = 28;
export const INTENT_H = 24;
export const INTENT_ROOM = INTENT_H + 6;
/** The width the sign of a next move needs: two hits of three ("2×3") is drawn 49 px wide. */
export const MARK_W = 50;
/** His plate: health "100/100" at 13 px, the Block shield, a status and "+N" (the shell's phone plate), at least. */
export const HERO_PLATE = { least: 112, most: 150 } as const;
/** The open cage's width: its plate's "bars 12 / push 12" and "short 3" at 12 px, at least. */
export const CAGE_W = { least: 104, most: 150 } as const;
/**
 * A thing's line on a phone: at its least a tap wide, its Fright against its nerve ("12/14") over the nerve's strip; from
 * `full` its class mark and its push beside; the desk's line at most.
 */
export const LINE = { least: TAP, full: 96, most: 150 } as const;
export const LINE_GAP = 4;
/** The least share of the room a home takes before the room is a crowd: a line a tap wide and its gap. */
export const CROWD_SHARE = LINE.least + LINE_GAP;
/** The desk's figure measures (table.tsx), kept: a box at least 0.3 of the height each side, the cage's huddle (shares.ts). */
const BOX_HALF = 0.3;
const THING_SCALE = 0.9;
const CAGE_MOST = 1.08;
const CAGE_PAD = 8;
/**
 * How much of the floor's height the signs before the things may take in a one-hand room: all they want but for five
 * things on the shortest phone, whose signs stand in two rows and the upper one's paper touches the feet behind it.
 */
const SIGNS_MOST = 0.4;
/** His camera on the floor at his left: this share of his height wide, its drawing's height to its width, the share of it clear of him. */
const CAMERA_SHARE = 0.26;
const CAMERA_TALL = 88 / 120;
const CAMERA_TUCK = 0.5;

const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));

// ---- the shape ----------------------------------------------------------------------------------------------------

/** What a tap on a figure opens (rule 1), or plays a picked card on: from its intent's chips to its line's foot. */
export type Column = { readonly id: FigureId; readonly r: Rect };

/** The phone's own parts of the fight, beside the desk's shape. */
export type PhoneFightParts = {
  /** The lines said over the stage: under the bar, the whole width, its height fixed. */
  readonly caption: Rect;
  /** His column (his counts, his figure, his plate), the cage's (its intents, the cage, its plate), each thing's. */
  readonly heroColumn: Rect;
  readonly cageColumn: Rect;
  readonly columns: readonly Column[];
  /** Each thing's intent's room, by uid: over its head, in the top of its line in a crowd, over the cage for one in it, or
      over its own line where the cage is too narrow for the signs of all in it. */
  readonly intents: ReadonlyMap<number, Rect>;
  /** The one height over every sign of those in the cage, where it stands and where it will once they are out; null in a crowd and with none in. */
  readonly overSigns: number | null;
  /** Whether the things' lines stand in two rows (a crowd), and the floor the things stand on then. */
  readonly crowded: boolean;
  readonly thingsGround: number;
  /** The ends' column split for HOLD DOOR over END TURN. */
  readonly split: { readonly top: Rect; readonly bottom: Rect };
  /** The rail the snapshots hang on: a strip under the feet, no words, no pointer. */
  readonly rail: Rect;
  /** A hand tab's height. */
  readonly tabH: number;
};

/**
 * The desk's shape with the phone's parts. Its `piles.draw` and `.discard` stand under him; `.played` and
 * `exhausted` the discard pile's item too (the cards out and used up stand in its drawer); `undo` is the bar's; `ends` the right corner's column; `choice` the
 * captions' room and `done` the ends' column while a choice is pending; `dares` and `notes` the right corner's room over the ends; `counts`
 * the row over his head.
 */
export type PhoneFightLayout = FightLayout & { readonly form: "phone"; readonly phone: PhoneFightParts };

/** A body's spot to tap for its words (rule 1): its box, grown about its middle to a finger's size. */
export function phoneFallenSpot(box: Rect): Rect {
  const w = Math.max(TAP, box.w);
  const h = Math.max(TAP, box.h);
  return { x: Math.round(box.x + box.w / 2 - w / 2), y: Math.round(box.y + box.h / 2 - h / 2), w, h };
}

/**
 * The fight's layout on a phone, from what `layoutFrom` takes (its `framed` is the desk's window: the phone draws no
 * window round the page).
 */
export function phoneFightLayout(i: LayoutInput): PhoneFightLayout {
  const { w: W, h: H } = i.box.size;
  const fx = phoneFx(i.box.size);
  const fy = phoneFy(i.box.size);
  const bar: Rect = { x: 0, y: 0, w: W, h: BAR_H }, { undo, health } = rightCorner(W);
  // The picture goes to the top edge, behind what stands in its corners (corners.ts).
  const win: Rect = { x: 0, y: 0, w: W, h: H };

  // The foot, from the bottom up: the hand's row and the ends; the plates' row.
  const tabH = Math.round(lerp(TAB_H.short, TAB_H.tall, fy));
  const handTop = H - FOOT - tabH;
  const endsW = Math.round(lerp(ENDS_W.narrow, ENDS_W.wide, fx));
  const endsX = W - SIDE - endsW;
  const plateTop = handTop - GAP - PLATE_H;
  const ends: Rect = { x: endsX, y: plateTop, w: endsW, h: H - FOOT - plateTop };
  const split = { top: { x: endsX, y: plateTop, w: endsW, h: PLATE_H }, bottom: { x: endsX, y: handTop, w: endsW, h: tabH } };
  const hand: Rect = { x: SIDE, y: handTop, w: endsX - GAP - SIDE, h: tabH };

  // The top: the captions under the bar.
  const caption: Rect = { x: SIDE, y: BAR_H + 4, w: W - 2 * SIDE, h: CAPTION_H };
  const capBottom = caption.y + caption.h;
  const ground = plateTop - UNDER_FEET;
  const stage: Rect = { x: 0, y: 0, w: W, h: plateTop };

  // Him, his camera behind him, his plate under him.
  const heroH = Math.round(ground - capBottom - COUNTS_ROOM);
  const heroPlateW = Math.round(clamp(W * 0.15, HERO_PLATE.least, HERO_PLATE.most));
  // His camera stands on the floor at his left, half of it behind him (the desk stands it clear of him; a phone's width
  // is the things' homes').
  const heroX = Math.round(Math.max(W * 0.12, SIDE + CAMERA_TUCK * CAMERA_SHARE * heroH + BOX_HALF * heroH, SIDE + heroPlateW / 2));
  const heroPlate: Rect = { x: Math.round(Math.max(SIDE, heroX - heroPlateW / 2)), y: plateTop, w: heroPlateW, h: PLATE_H };
  const camW = Math.round(CAMERA_SHARE * heroH);
  const camera: Rect = { x: SIDE, y: ground - Math.round(camW * CAMERA_TALL), w: camW, h: Math.round(camW * CAMERA_TALL) };
  const counts: Rect = { x: heroPlate.x, y: capBottom + 2, w: heroPlateW, h: INTENT_H };
  const heroStand: Stand = { id: HERO, feet: { x: heroX, y: ground }, height: heroH, intent: { x: heroX, y: ground - heroH - 4 } };
  const boxOf = (s: Stand, reach: number): Rect => {
    const half = Math.max(s.height * BOX_HALF, reach * s.height);
    return { x: Math.round(s.feet.x - half), y: Math.round(s.feet.y - s.height), w: Math.round(2 * half), h: Math.round(s.height) };
  };

  // The open cage beside him, its plate under it.
  const cageW = Math.round(clamp(W * 0.16, CAGE_W.least, CAGE_W.most));
  const cageFrom = Math.round(Math.max(heroPlate.x + heroPlate.w, heroX + BOX_HALF * heroH) + GAP + (i.chains === true ? HAND_ON * heroH : 0));
  const cageTo = cageFrom + cageW;

  // The things' homes across the rest, to the ends' column; a crowd where a home would be narrower than a line's least.
  const { from, to, row, spots, cell, ceiling, furnace, gapAt } = lastRoom(i, cageTo + GAP, endsX - GAP, capBottom, ground, heroH, CROWD_SHARE, TAP, stage);
  const n = row.length;
  const crowded = n > 0 && (to - from + LINE_GAP) / n < CROWD_SHARE;
  const upperTop = plateTop - PLATE_H - ROW_GAP;
  // A limb's push and growing damage stack above its narrow plate.
  const script = rowRoom(i).last === "script";
  const chipRoom = script ? 20 : 0;
  const front = crowded ? upperTop - UNDER_FEET : ground - chipRoom;
  const tallest = crowded ? front - capBottom - 4 : ground - capBottom - INTENT_ROOM;
  const size = (uid: number): FigureSize => i.sizes.get(uid) ?? { scale: THING_SCALE, reach: LINE.most / 2 / (heroH * THING_SCALE) };
  const styled = (uid: number): number => Math.min(tallest, heroH * size(uid).scale);
  const wants = row.map((uid) => 2 * size(uid).reach * styled(uid) + LINE_GAP);
  // A crowd's homes share the room evenly (kept wider, the boss and the Hard ones left the regulars a few px each), its
  // figures huddling over them; its lines stand apart from its homes.
  const ranks = crowded || !script ? null : inRanks(i, row, { from: from - LINE_GAP / 2, to: to + LINE_GAP / 2, tall: Math.min(front - capBottom - INTENT_ROOM, ...row.map(styled)), under: front - ceiling - INTENT_ROOM });
  const widths = ranks !== null ? row.map((uid) => ranks.get(uid)!.share) : crowded ? row.map(() => (to - from + LINE_GAP) / n) : sharesOf(to - from + LINE_GAP, wants, CROWD_SHARE, row.map((uid) => size(uid).keep === true));
  const starts = widths.map((_, k) => ranks?.get(row[k]!)!.start ?? from - LINE_GAP / 2 + widths.slice(0, k).reduce((a, b) => a + b, 0));
  // Behind their signs in a one-hand room (table.tsx's rule), as far as leaves them the most of the floor.
  const middles = row.map((uid, k) => ({ uid, x: starts[k]! + widths[k]! / 2 }));
  const signed = signsLaid(i.oneHand, middles, to + LINE_GAP / 2, true);
  const thingsGround = front - Math.round(Math.min(signed.deep, SIGNS_MOST * (front - capBottom)));
  const signs = new Map<number, Feet>(i.oneHand === undefined ? [] : middles.map(({ uid, x }) => [uid, { x: signed.x.get(uid) ?? x, y: front, beside: x }]));

  // Each thing's line: under its home in one row; in a crowd, the homes taken in turn to a lower and an upper row (the
  // first, third, fifth below; the second, fourth above), each row's lines sharing the homes' whole width evenly, so
  // each is about two homes wide and stands under the two homes it names.
  const lineOf = (k: number): Rect => {
    const share = widths[k]!;
    const x = starts[k]! + share / 2;
    if (!crowded) {
      const w = Math.floor(Math.min(LINE.most, share - LINE_GAP));
      return { x: Math.round(x - w / 2), y: plateTop, w, h: PLATE_H };
    }
    const upper = k % 2 === 1;
    const count = upper ? Math.floor(n / 2) : Math.ceil(n / 2);
    const w = (to - from - (count - 1) * LINE_GAP) / count;
    const j = Math.floor(k / 2);
    return { x: Math.round(from + j * (w + LINE_GAP)), y: upper ? upperTop : plateTop, w: Math.floor(w), h: PLATE_H };
  };

  const stands = new Map<FigureId, Stand>([[HERO, heroStand]]);
  const lines = new Map<number, Rect>();
  const intents = new Map<number, Rect>();
  const homes: Rect[] = [];
  const homeStands = new Map<number, Stand>();
  const things: FightLayout["things"][number][] = [];
  const intentIn = (line: Rect): Point => ({ x: line.x + line.w / 2, y: line.y + INTENT_H - 2 });
  for (const [uid, s] of spots) {
    const box = boxOf(s, size(uid).reach);
    stands.set(s.id, s);
    homes.push(box);
    // A cell's place to tap is a finger wide, or its even share of the cells' room where that is less: they touch, and
    // none lies over the next (2026-12-23). In the script's room it is no taller than the cell, clear of what is under it.
    const shut = i.stands.get(uid) === "shut";
    const wide = phoneFallenSpot(box);
    const x = Math.max(Math.round(s.feet.x - wide.w / 2), Math.round(s.feet.x - cell / 2));
    const spot = !shut ? wide : { ...(script ? box : wide), x, w: Math.min(x + wide.w, Math.round(s.feet.x + cell / 2)) - x };
    lines.set(uid, spot);
    intents.set(uid, shut && !script ? { x: spot.x, y: spot.y - INTENT_H, w: spot.w, h: INTENT_H } : box);
    things.push({ figure: s.id, box, uid, stand: i.stands.get(uid) ?? "loose" });
  }
  const doors: Stand[] = [];
  row.forEach((uid, k) => {
    const share = widths[k]!;
    const x = starts[k]! + share / 2;
    const row1 = lineOf(k);
    lines.set(uid, row1);
    // In a crowd the figures huddle as the cage's do, each over its neighbours by HUDDLE of its width at most (the outer
    // two held to their homes, clear of the cage and the corner).
    const huddle = crowded && k > 0 && k < n - 1 ? 1 / (1 - HUDDLE) : 1;
    const behind = behindThem(row, furnace, size(uid));
    const whole = (behind ? to - from + LINE_GAP : huddle * share) / 2 / Math.max(size(uid).reach, BOX_HALF);
    const at = ranks?.get(uid);
    const height = at?.height ?? Math.max(1, Math.min(styled(uid), whole, thingsGround - ceiling - (crowded ? 4 : INTENT_ROOM)));
    const y = thingsGround - (at?.lift ?? 0);
    const stoodAt = at?.x ?? (behind ? standsBehind(x, size(uid).reach * height, from, furnace) : x);
    const s: Stand = { id: thingFigure(uid), feet: { x: stoodAt, y }, height, intent: crowded ? intentIn(row1) : { x: stoodAt, y: y - height * (1 + (size(uid).air ?? 0)) - 4 } };
    homeStands.set(uid, s);
    intents.set(uid, crowded ? { x: row1.x + 4, y: row1.y + 2, w: row1.w - 8, h: INTENT_H - 4 } : { x: behind ? Math.round(stoodAt - row1.w / 2) : row1.x, y: Math.round(s.intent.y - INTENT_H), w: row1.w, h: INTENT_H });
    if (atFurnace(furnace, size(uid))) intents.set(uid, { x: furnace!.x, y: furnace!.y - INTENT_H - 2, w: furnace!.w, h: INTENT_H });
    homes.push(boxOf(s, size(uid).reach), boxOf(s, Math.max(cellReach(size(uid).reach), size(uid).right ?? 0)), ...(crowded ? [] : [intents.get(uid)!]));
    if (i.stands.get(uid) === "cage") return;
    const waits = i.sideDoor?.has(uid) === true ? atSideDoor(s, W) : null;
    if (waits !== null) {
      doors.push(sideDoor(waits, waits.feet.y));
      homes.push(boxOf(waits, Math.max(size(uid).reach, SIDE_DOOR_HALF)));
    }
    const stood = waits !== null && i.sideDoor?.get(uid) === "waits" ? waits : s;
    // His signs are over him at the door too; in a crowd they are in his line, and stay there.
    if (stood !== s && !crowded) intents.set(uid, { ...intents.get(uid)!, x: Math.round(intents.get(uid)!.x + stood.feet.x - s.feet.x), y: Math.round(stood.intent.y - INTENT_H) });
    stands.set(s.id, stood);
    things.push({ figure: s.id, box: boxOf(stood, size(uid).reach), uid, stand: i.stands.get(uid) ?? "loose", ...(at?.back === true || behind ? { back: true as const } : {}) });
  });
  backFirst(things);

  // A cell of more than one thing stands together where its things' homes are (table.tsx's rule): across their homes
  // where they stand side by side, else at the first one's home, huddled and shrunk to fit.
  const cells: FigureId[][] = [];
  for (const group of i.cells ?? i.roster.filter((uid) => i.stands.get(uid) === "shut").map((uid) => [uid])) {
    const members = i.roster.filter((uid) => group.includes(uid) && i.stands.get(uid) === "shut");
    if (members.length === 0) continue;
    cells.push(members.map(thingFigure));
    if (members.length < 2 || spots.has(members[0]!)) continue;
    const ks = members.map((uid) => i.roster.indexOf(uid));
    const side = ks.every((k, m) => m === 0 || k === ks[m - 1]! + 1);
    const first = ks[0]!;
    const last = side ? ks[ks.length - 1]! : first;
    const left = starts[first]! + LINE_GAP / 2;
    const roomW = starts[last]! + widths[last]! - LINE_GAP / 2 - left;
    const tallOf = (uid: number): number => Math.min(styled(uid), roomW / 2 / Math.max(size(uid).reach, BOX_HALF));
    const wideOf = members.map((uid) => 2 * Math.max(size(uid).reach, BOX_HALF) * tallOf(uid));
    const span = wideOf.reduce((a, x, m) => a + x - (m === 0 ? 0 : HUDDLE * Math.min(x, wideOf[m - 1]!)), 0);
    const fit = span <= roomW ? 1 : roomW / span;
    let x0 = left + (roomW - span * fit) / 2;
    members.forEach((uid, m) => {
      const w = wideOf[m]! * fit;
      if (m > 0) x0 -= HUDDLE * Math.min(w, wideOf[m - 1]! * fit);
      const home = homeStands.get(uid)!;
      const st: Stand = { ...home, feet: { x: x0 + w / 2, y: thingsGround }, height: tallOf(uid) * fit };
      x0 += w;
      stands.set(st.id, st);
      const t = things.findIndex((x) => x.uid === uid);
      if (t >= 0) things[t] = { ...things[t]!, box: boxOf(st, size(uid).reach) };
    });
  }

  // The things in the cage, huddled inside its bars (table.tsx's rule), the cage as tall as what stands in it, its top
  // under the room its things' intents take over it (none in a crowd: theirs are in their lines).
  const cageRoom = (cageTo - cageFrom) * CAGE_BODY - 2 * CAGE_PAD;
  const cageMost = Math.min(heroH * CAGE_MOST, ground + 2 - capBottom - (crowded ? 4 : INTENT_ROOM));
  const tall = (uid: number): number => (size(uid).lies?.whole === true ? styled(uid) : Math.min(styled(uid), cageMost - 2 * CAGE_PAD));
  // Each as wide as the box it stands in (`boxOf`: at least BOX_HALF of its height each side), so a figure drawn narrower
  // than that (the Director) is not huddled past the bars.
  const alone = i.roster.filter((uid) => i.stands.get(uid) === "cage").length === 1;
  const caged = cagedLines(i, cageRoom, (uid) => 2 * halfIn(size(uid), BOX_HALF, alone) * tall(uid), (uid) => size(uid).heaps, tall, cageMost - 2 * CAGE_PAD);
  const inCage = caged.map((x) => x.uid);
  let high = Math.min(cageMost, heroH * cageLeast(i.roster, size));
  caged.forEach(({ uid, fit, x, up, line }) => {
    const at = cageFrom + CAGE_PAD + x;
    const home = homeStands.get(uid)!;
    const height = tall(uid) * fit;
    const s: Stand = { id: thingFigure(uid), feet: { x: at, y: ground - up * height }, height, intent: crowded ? home.intent : { x: at, y: ground - height * (1 + (size(uid).air ?? 0)) - 4 } };
    const bars = height * barsRound(size(uid), up, i.shut === true) * (uid === i.leads ? LOCKS_OVER : 1) + 2 * CAGE_PAD;
    // As on the desk: shut in, one that looked out over the top is in it whole.
    high = Math.max(high, i.shut === true && size(uid).lies?.whole === true ? bars : Math.min(cageMost, bars));
    stands.set(s.id, s);
    things.push({ figure: s.id, box: boxOf(s, size(uid).lies?.reach ?? size(uid).reach), uid, stand: "cage", line });
  });
  const cageH = Math.round(high);
  const cage: Rect = { x: cageFrom, y: Math.round(ground + 2 - cageH), w: cageW, h: cageH };
  underRoof(inCage.filter((uid) => size(uid).roof === true), cage, stands, things);
  const inGap = gapStand(i, cage, tall);
  if (inGap !== null) {
    const { uid, stand: s } = inGap;
    stands.set(s.id, crowded ? { ...s, intent: homeStands.get(uid)!.intent } : s);
    things.push({ figure: s.id, box: boxOf(s, size(uid).reach), uid, stand: "cage" });
  }
  const all = inGap === null ? inCage : [...inCage, inGap.uid];
  // A caged thing's intent stands over the cage, clear of its bars (the desk's rule), in the cage's column: each its
  // share of the cage's width, in the order they stand in it. Its line stays under its empty home, and where the shares
  // are too narrow for the signs, each sign stands over its own line, at the same height.
  // Over the head of one that looks out over the cage's top.
  const overCage = Math.min(cage.y, ...inCage.filter((uid) => size(uid).lies?.whole === true || size(uid).lies?.out !== undefined).map((uid) => { const s = stands.get(thingFigure(uid))!; return Math.round(s.feet.y - s.height * (size(uid).lies?.out ?? 1)); }));
  const overLines = !crowded && all.length > 0 && cageW / all.length < MARK_W * Math.max(...all.map((uid) => size(uid).marks ?? 1));
  if (!crowded)
    all.forEach((uid, k) => {
      const s = stands.get(thingFigure(uid))!;
      stands.set(s.id, { ...s, intent: { x: s.feet.x, y: Math.min(s.intent.y, cage.y - 4) } });
      const per = cageW / all.length;
      const y = Math.max(capBottom + 2, overCage - 4 - INTENT_H);
      const line = lines.get(uid)!;
      intents.set(uid, overLines ? { x: line.x, y, w: line.w, h: INTENT_H } : { x: Math.round(cageFrom + k * per + 1), y, w: Math.floor(per - 2), h: INTENT_H });
    });
  const overSigns = crowded || all.length === 0 ? null : Math.min(...all.flatMap((uid) => [intents.get(uid)!.y, Math.round(homeStands.get(uid)!.intent.y - INTENT_H)]));
  const plate: Rect = { x: cageFrom, y: plateTop, w: cageW, h: PLATE_H };

  // The columns a tap opens (rule 1), or plays a picked card on.
  const heroColumn: Rect = { x: heroPlate.x, y: counts.y, w: heroPlate.w, h: plateTop - UNDER_FEET - counts.y };
  const cageTop = crowded ? cage.y : Math.max(capBottom + 2, overCage - INTENT_ROOM);
  const cageColumn: Rect = { x: cageFrom, y: cageTop, w: cageW, h: plate.y + plate.h - cageTop };
  const columns: Column[] = [...spots.keys(), ...row].map((uid) => {
    const line = lines.get(uid)!;
    // In a crowd, or in the cage (its figure and intent in the cage's column), a thing's column is its line.
    if ((spots.has(uid) && (script || i.stands.get(uid) !== "shut")) || (crowded && !spots.has(uid)) || (i.stands.get(uid) === "cage" && !overLines)) return { id: thingFigure(uid), r: line };
    const top = intents.get(uid)!.y;
    // The Doorman's furnace is his: a tap on it reads him.
    const x = !atFurnace(furnace, size(uid)) || spots.has(uid) ? line.x : Math.min(line.x, furnace!.x);
    return { id: thingFigure(uid), r: { x, y: top, w: line.x + line.w - x, h: line.y + line.h - top } };
  });

  // The right side over the ends: the dares and notes.
  const dares: Rect = { x: endsX, y: capBottom + 4, w: endsW, h: Math.max(TAP, plateTop - UNDER_FEET - 4 - (capBottom + 4)) };
  const rail: Rect = { x: 0, y: handTop - 7, w: endsX - 4, h: 8 };

  // The fallen lie past the last home (fallen.tsx), on the floor over the ends.
  const fallen = fallenLaid(i.fallen, { ground, tall: heroH, right: W - SIDE, standing: [cage, ...homes] });

  // His two piles stand under him, beside the hand they feed: his health is the battery in the corner.
  const draw: Rect = { x: SIDE, y: plateTop, w: 58, h: PLATE_H };
  const discard: Rect = { ...draw, x: SIDE + 62 };
  return {
    size: { w: W, h: H },
    bar,
    window: win,
    stage,
    bandTop: crowded ? upperTop : plateTop,
    ground,
    ...(furnace === null ? {} : { furnace }),
    ...(gapAt === undefined ? {} : { gapAt: overItsEye(stage) }),
    hero: { figure: HERO, box: boxOf(heroStand, 0.32) },
    heroPlate,
    cage,
    plate,
    things,
    fallen,
    stands,
    lines,
    doors,
    signs,
    cells,
    counts,
    dares,
    notes: dares,
    hand,
    ends,
    undo,
    // A choice's prompt ("ON TOP 2", what it does, how to pick) stands where the captions stand, the whole width, while
    // the hand is its choices; DONE stands over the ends' place, never on it (table.tsx `done`: the click that ended a turn).
    choice: caption,
    done: { x: endsX, y: plateTop - GAP - TAP, w: endsW, h: TAP },
    exhausted: discard,
    after: { x: health.x + health.w - 70, y: BAR_H + 2, w: 70, h: 48 },
    piles: { draw, discard, played: discard },
    camera,
    slots: (count) => equalTabs(count, hand),
    form: "phone",
    phone: { caption, heroColumn, cageColumn, columns, intents, overSigns, crowded, thingsGround, split, rail, tabH },
  };
}

/**
 * The corner his dares are read by; none where nothing of a finger's size is left of it. While a choice's DONE stands in
 * its foot it ends over DONE, and over whoever lies there. Regression (Act 1 by finger, 2026-12-23): it lay on DONE in a fight with a dare, and a
 * finger there opened the dares' words, all but on the last 32 px.
 */
export function cornerOf(l: Pick<FightLayout, "dares" | "done" | "fallen">, done: boolean): Rect | null {
  const h = Math.min(l.dares.h, ...(done ? [l.done.y] : []).concat(l.fallen.map((p) => p.box.y)).map((y) => y - 2 - l.dares.y));
  return h < TAP ? null : { ...l.dares, h };
}

/** The desk's `slots(n)` on a phone: tabs of one width, a finger's at least (`phoneHandSlots` is the row by its names). */
const equalTabs = (count: number, hand: Rect): readonly HandSpot[] => phoneHandSlots({ hand }, Array.from({ length: count }, () => "")).slots.map((r) => ({ ...r, narrow: false, inSight: r.w }));

// ---- the hand: a row of tabs ---------------------------------------------------------------------------------------

/**
 * A tab's name stands on one line (as asked, 2026-12-24): all of a row at one size, picked by the tabs' width between
 * these two; at the lower its capitals are as high as those of a phone's least text. A name too long for it comes closer
 * and then smaller by itself, down to `TAB_NAME_LEAST`; one that needs more has wider tabs. And how high its line is.
 */
const TAB_NAME = { most: 13, least: 10 } as const;
export const TAB_NAME_LEAST = 8;
export const TAB_LINE = 1.06;
/** The room inside a tab's border, and at its top, where its name stands clear of the clip over it. */
export const TAB_PAD = 1, TAB_TOP = 3;
/** What a tab's border and padding take of its width. */
export const TAB_IN = 2 * (TAB_PAD + 2);
/** What of its width a tab has for its name, which may stand half a px into the padding at each side: so the starter's ten cards stand at once on the shortest phone. */
const tabNameRoom = (w: number): number => w - TAB_IN + 1;
/** Between two tabs. */
const TAB_GAP = 4;
/** The row of a tab's marks at its foot, 11 px high. */
export const TAB_MARKS_H = 13;
/**
 * The widest a tab is, and the narrowest that says what its card does: a narrower one shows its name, his face and its noise (2026-12-23), and the
 * first number of what it does where that has room beside the noise (2026-12-26: from eight cards on a hand told none).
 */
const TAB_WIDE = 140;
export const TAB_SAYS_W = 84;

/** The size of all names of a row of tabs `w` px wide, and a card's own on its tab. `larger`: how many times the normal size the player has the text. */
export const tabNamePx = (w: number, larger = 1): number => Math.max(TAB_NAME.least, nameSize(tabNameRoom(w), TAB_NAME.most * larger));
export const tabName = (name: string, w: number, larger = 1): NameSet => nameIn(name, tabNameRoom(w), tabNamePx(w, larger));

/** The hand's tabs: where each card's tab stands in the hand's rect (relative to it), and whether they reach past it. */
export type HandTabs = { readonly slots: readonly Rect[]; readonly scrolls: boolean; readonly span: number };

/** Mr. Deeds at the tabs' left end (deeds.tsx): how large he is there, how far the tab on his tray stands over the others, and how much of its height that and his hand under it take. */
export const TAB_TRAY = { u: 0.5, up: 5, less: 12 } as const;
const TRAYED = (TRAY.glove + 2 * TRAY.rim + TRAY.gap) * TAB_TRAY.u;

/**
 * Each hand card's tab, left to right in the hand's rect (relative to it): all of one width, as asked, 2026-12-23. The
 * row is laid for the most cards the hand had this turn and for all their names (`laid`), so a card played moves none
 * before it. Where a name needs more than its share every tab is as wide as that name needs, and a row too long for its
 * room scrolls. `tray`: the first place is Mr. Deeds' tray, and the row has the rest.
 */
export function phoneHandSlots(l: Pick<FightLayout, "hand">, names: readonly string[], laid: { readonly n: number; readonly names: readonly string[] } = { n: names.length, names }, tray = false): HandTabs {
  const { w: whole, h } = l.hand, room = tray ? whole - TRAYED + TAB_GAP : whole;
  if (names.length === 0) return { slots: [], scrolls: false, span: 0 };
  let w = Math.max(TAP, Math.min(TAB_WIDE, Math.floor((room + TAB_GAP) / laid.n) - TAB_GAP));
  while (w < TAB_WIDE && laid.names.some((x) => tabName(x, w).px < TAB_NAME_LEAST)) w++;
  const wide = (count: number): number => count * (w + TAB_GAP) - TAB_GAP;
  if (tray) {
    const own: Rect = { x: (TRAY.glove + TRAY.rim) * TAB_TRAY.u, y: -TAB_TRAY.up, w, h: h - TAB_TRAY.less }, from = TRAYED + w, span = from + wide(names.length - 1);
    const x1 = Math.max(from, Math.round((whole - wide(laid.n - 1)) / 2));
    return { slots: names.map((_, k) => (k === 0 ? own : { x: x1 + (k - 1) * (w + TAB_GAP), y: 0, w, h })), scrolls: span > whole, span };
  }
  const x0 = Math.max(0, Math.round((room - wide(laid.n)) / 2));
  return { slots: names.map((_, k) => ({ x: x0 + k * (w + TAB_GAP), y: 0, w, h })), scrolls: wide(names.length) > room, span: wide(names.length) };
}

/** How many tabs of a row that scrolls are not whole in sight past its left end and past its right, `x` px along it. */
export const beyondRow = (slots: readonly Pick<Rect, "x" | "w">[], x: number, w: number): { readonly left: number; readonly right: number } => ({ left: slots.filter((r) => r.x < x - 2).length, right: slots.filter((r) => r.x + r.w > x + w + 2).length });

// ---- a card's whole face: its face, its words and its made-better face --------------------------------------------------

/** The least a raised face is wide where the box has room for it: the shell's card face stops drawing narrow at 136. */
export const READ_FACE_LEAST = 136;
/** A raised face's most: the desk's reward card (views.tsx `CARD`). */
export const READ_FACE_MOST = { w: 152, h: 212 } as const;
export const SHEET_PAD = 5;
/** The sheet's own action (TAKE, BUY, MAKE BETTER): its words at 14 px in the display face. */
export const ACT_W = 180;
/** The least width of what a sheet says beside its cards in a fight (`sheetNote`). */
const NOTE_W = 96;
/** Between the card as it is and the card made better, where the arrow stands. */
export const SHEET_BETWEEN = 36;

/** The card picked, or the one a finger is held on: the tallest it stands and the least its words need, the room left over his plate for what it adds there, and its words' size. */
const HELD_H = { least: 176, most: 241 } as const, HELD_OVER_PLATE = 30, HELD_IN = 4;
export const HELD_PX = 13;

/**
 * Where the card picked, or the one a finger is held on, stands with all its words: one place, over him and his counts,
 * so what it would do to his plate, the cage and the things stands in sight, and under the corners where the phone is
 * tall enough. A strip over the whole top told the card picked a second time, over the corners and a third of the room
 * (out as asked, 2026-12-23).
 */
export function heldFace(l: Pick<PhoneFightLayout, "heroPlate" | "phone">): Rect {
  const foot = l.heroPlate.y - HELD_OVER_PLATE, y = Math.max(HELD_IN, Math.min(BAR_H + 2, foot - HELD_H.least));
  const h = Math.min(HELD_H.most, foot - y);
  return { x: HELD_IN, y, w: Math.min(READ_FACE_MOST.w, l.phone.cageColumn.x - HELD_IN), h };
}

/** The parts of a card's sheet. */
export type CardSheet = {
  readonly box: Rect;
  readonly face: Rect;
  /** The card made better, beside it; null for a card with none. */
  readonly peek: Rect | null;
  readonly close: Rect;
  /** The way to the card's wiki page, under the close mark. */
  readonly page: Rect;
  /** The page's action on the card (TAKE, BUY, MAKE BETTER), under them; null where the sheet only reads. */
  readonly act: Rect | null;
};

/** The room of a sheet on a phone `size` large: all under the bar, whose signs stay in reach while a card is read (as asked, 2026-12-24: the map can be pulled up over any page). */
export const sheetRoom = (size: Size): Rect => ({ x: 0, y: BAR_H, w: size.w, h: size.h - BAR_H });
/** A sheet lies over its page and under what is opened over that, the map; one opened out of a drawer lies over the drawer. */
export const SHEET_OVER = { page: "var(--z-inspect)", drawer: "calc(var(--z-dialog) + 1)" } as const;

/**
 * A card's sheet in `room` (`sheetRoom`: the fight's hold on a card, a card on the reward, the shop, Ruth's page or a
 * drawer): the card as large as the room lets it be and, where it has one (`pair`), the card made better as large beside
 * it; at the right the close mark, where a right thumb reaches, the way to the wiki and the page's action. The card says
 * its words itself: they stood once more between the two, and both cards stood small for it (as asked, 2026-12-23).
 * `note`: it says something beside them.
 */
export function phoneCardSheet(room: Rect, act = false, pair = true, note = false): CardSheet {
  const top = room.y + TAG_ABOVE + 2, end = room.y + room.h - SHEET_PAD - 2, right = room.x + room.w - SIDE;
  const close: Rect = { x: right - TAP, y: room.y + SHEET_PAD, w: TAP, h: TAP };
  const page: Rect = { ...close, y: close.y + TAP + GAP };
  const a: Rect | null = act ? { x: right - ACT_W, y: end - TAP, w: ACT_W, h: TAP } : null;
  const left = room.x + SIDE, across = right - (act ? ACT_W : note ? NOTE_W : TAP) - 2 * GAP - left;
  const w = Math.floor(Math.min((across - SHEET_BETWEEN) / 2, (end - top) / 1.4)), h = Math.round(w * 1.4);
  const both = pair ? 2 * w + SHEET_BETWEEN : w;
  const face: Rect = { x: left + Math.round((across - both) / 2), y: top + Math.round((end - top - h) / 2), w, h };
  return { box: room, face, peek: pair ? { ...face, x: face.x + w + SHEET_BETWEEN } : null, close, page, act: a };
}

/** Beside a sheet's cards, under its two controls: what the card does now, or why it can't be played. */
export function sheetNote(s: CardSheet): Rect {
  const last = s.peek ?? s.face, x = last.x + last.w + 2 * GAP, y = s.page.y + s.page.h + GAP;
  return { x, y, w: s.close.x + s.close.w - x, h: (s.act?.y ?? s.box.y + s.box.h - SHEET_PAD) - GAP - y };
}

/** The gap between two marks in an end's row, and a mark's picture. */
export const END_ROW = { gap: 5, glyph: 12 } as const;
/**
 * The row of what an end costs, in `w`: its letters' size, and whether the bars that break stand in it (`broken`: how many,
 * 0 for none), at `most` px as the player has the words. The health (`price`, its words; "" for none) and the rare marks (`rare` of them) always do. Regression (a
 * fight by finger, 2026-12-23): with three in a short cage "−14 −28 HEALTH" and what stood before it ran past both of
 * END TURN's edges. The bars lost are in the button's own words too.
 */
export function endRow(w: number, of: { readonly broken: number; readonly price: string; readonly rare: number; /** What it does to his Hype, "−3", "+9". */ readonly hype?: readonly string[] }, most: number = CAPTION_PX - 1): { readonly px: number; readonly bars: boolean } {
  const wide = (px: number, bars: boolean): number => {
    const parts = [...(bars ? [END_ROW.glyph + textW(`−${of.broken}`, px, "display")] : []), ...Array.from({ length: of.rare }, () => END_ROW.glyph + textW("2", px, "display")), ...(of.hype ?? []).map((x) => END_ROW.glyph + textW(x, px, "display")), ...(of.price !== "" ? [textW(of.price, px, "display")] : [])];
    return parts.reduce((n, x) => n + x, 0) + END_ROW.gap * Math.max(0, parts.length - 1);
  };
  for (const bars of of.broken > 0 ? [true, false] : [false]) for (const px of [most, CAPTION_PX - 1, TEXT_LEAST]) if (wide(px, bars) <= w) return { px, bars };
  return { px: TEXT_LEAST, bars: false };
}

/** The most the price of an end that takes half or more of his health is written at, and what its colour has at each side. */
const HALF = { px: 18, side: 5 } as const;
/** The same row for such an end (cage.tsx `takesHalf`): the price as large as there is room for in `w`, the rare marks and the Hype; the bars lost are in the button's words. */
export function halfRow(w: number, of: { readonly price: string; readonly rare: number; readonly hype?: readonly string[] }): { readonly px: number; readonly side: number } {
  const marks = [...Array.from({ length: of.rare }, () => "2"), ...(of.hype ?? [])].reduce((n, x) => n + END_ROW.glyph + textW(x, TEXT_LEAST, "display") + END_ROW.gap, 0);
  const room = w - 2 * HALF.side - marks;
  let px: number = HALF.px;
  while (px > TEXT_LEAST && textW(of.price, px, "display") > room) px--;
  return { px, side: HALF.side };
}

/** The px the caption band sets a beat at (its lines run on, each speaker named before their line), `most` at the largest, or null past 11 px. */
export function captionHolds(band: Pick<Rect, "w" | "h">, beat: string, most: number = CAPTION_PX): number | null {
  for (const px of [most, CAPTION_PX, 12, TEXT_LEAST]) {
    const lines = wrap(beat, px, band.w);
    if (lines.fits && lines.lines * lineH(px) <= band.h) return px;
  }
  return null;
}
