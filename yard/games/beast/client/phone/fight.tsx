// The fight on a phone held sideways (the YARD kit, beast stage 1, 2026-12-19; DESIGN 1.1 to 1.4): the same parts as the
// desk's `layoutFrom` (table.tsx), arranged for 660 by 340 to 932 by 430 CSS px (and the shell's shorter 712 by 300),
// where the desk's window, band and lines leave the stage 36 px tall at 844 by 390 (the kit's map, "beast").
//
// Top to bottom (the reasons are in the notes' "fight"):
//   the run bar, 48 tall, with the piles and UNDO in it (bar.tsx);
//   the caption band under it, the whole width: the lines said over the stage, two lines at 13 px (down to 11 for the
//     longest beat), a height that never changes, so the figures never move when a line is said;
//   the stage: him at the left with his camera on the floor behind him and his counts (Hype, the big noise, the chalk,
//     the powers) in a row over his head; the open cage beside him; every thing's home across the rest, each with its
//     intent over its head; in the right corner, over the ends, his channel's mark, his dares and notes;
//   the plates under the feet, one row a tap tall: his (health, Block, statuses), the cage's (bars, push, short), and a
//     line for each thing at its home (its Fright against its nerve, its class, its push; the rest one tap away);
//   the hand at the foot, a row of tabs, each card's name whole, and in the right corner, the right thumb's, the ends of
//     the turn: END TURN on the play disc, HOLD DOOR stacked over it while the pack offers it.
// A fight of more things than one row of lines a finger wide holds (the front gate: SCP-3125 and nine walked past)
// stands its things' lines in two rows, each line two homes wide, their intents in their lines, and the things on the
// floor behind the second row (`crowded`).
//
// A tap on a hand card picks it: its name and words stand in the read band over the bar and the captions, and the
// forecast stands where it always does, on the lines, the cage's plate, his plate, his counts and under END TURN, all in
// sight; a tap on a thing's column (or its line) plays it there, a second tap on the card plays a card with no thing to
// aim at. A finger held on a card shows its whole face while it is down (`heldFace`); the band's face opens the card's
// sheet, the made-better one beside it (`phoneCardSheet`).
//
// Pure: no React, no DOM. `phoneFightLayout` takes what `layoutFrom` takes and returns the desk's shape with the phone's
// own parts beside it, so the wiring branches at the top of `layoutFrom` on the box's form.

import type { FigureId, Point, Rect } from "../../../../packages/shell/src/game.ts";
import type { HandSlot } from "../../../../packages/shell/src/ui/hand.ts";
import type { Floor } from "../fallen.tsx";
import { signsLaid } from "../one-hand.tsx";
import type { Feet } from "../one-hand.tsx";
import type { Placed } from "../shape.tsx";
import { HERO, thingFigure } from "../shape.tsx";
import { atSideDoor, sideDoor } from "../side-door.ts";
import type { FigureSize, FightLayout, LayoutInput, Stand } from "../table.tsx";
import { CAGE_BODY, HUDDLE, backToFront, cagedSpots, gapStand, lastRoom, lineUp, rowRoom, sharesOf } from "../shares.ts";
import { fightBarSlots } from "./bar.tsx";
import { LOOK } from "../look.ts";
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
export const ENDS_W = { narrow: 120, wide: 140 } as const;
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
/** His channel's mark in the stage's top right corner. */
export const MARK = 28;
/** The desk's figure measures (table.tsx), kept: a box at least 0.3 of the height each side, the cage's huddle (shares.ts). */
const BOX_HALF = 0.3;
const THING_SCALE = 0.9;
const CAGE_LEAST = 0.5;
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
  /** The read band: a picked card's name and words, over the bar and the captions, the stage in sight under it. */
  readonly band: Rect;
  /** His column (his counts, his figure, his plate), the cage's (its intents, the cage, its plate), each thing's. */
  readonly heroColumn: Rect;
  readonly cageColumn: Rect;
  readonly columns: readonly Column[];
  /** Each thing's intent's room, by uid: over its head, in the top of its line in a crowd, over the cage for one in it, or
      over its own line where the cage is too narrow for the signs of all in it. */
  readonly intents: ReadonlyMap<number, Rect>;
  /** Whether the things' lines stand in two rows (a crowd), and the floor the things stand on then. */
  readonly crowded: boolean;
  readonly thingsGround: number;
  /** The ends' column split for HOLD DOOR over END TURN. */
  readonly split: { readonly top: Rect; readonly bottom: Rect };
  /** The right corner over the ends: his channel's mark, his dares and notes. */
  readonly mark: Rect;
  /** The video's timeline: a strip under the feet, no words, no pointer. */
  readonly timeline: Rect;
  /** The floor the fallen are laid on (fallen.tsx `fallenPlaces`, `fallenCarried`). */
  readonly floor: Floor;
  /** A hand tab's height. */
  readonly tabH: number;
};

/**
 * The desk's shape with the phone's parts. Its `piles.draw` and `.discard` are the bar's items; `.played` and
 * `exhausted` the discard pile's item too (the cards out and used up stand in the bar where its row has room for them,
 * bar.tsx, else in the discard pile's drawer); `undo` is the bar's; `ends` the right corner's column; `choice` the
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
 * window round the page). `lay` lays the fallen on the floor (fallen.tsx: `fallenPlaces`, or `fallenCarried` with the
 * input's `fallenShares`); none are laid without it.
 */
export function phoneFightLayout(i: LayoutInput, lay: (floor: Floor) => readonly Placed[] = () => []): PhoneFightLayout {
  const { w: W, h: H } = i.box.size;
  const fx = phoneFx(i.box.size);
  const fy = phoneFy(i.box.size);
  const bar: Rect = { x: 0, y: 0, w: W, h: BAR_H };
  // In the look being tried (look.ts) the picture goes to the top edge, behind what stands in its corners.
  const top = LOOK === null ? BAR_H : 0;
  const win: Rect = { x: 0, y: top, w: W, h: H - top };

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
  const stage: Rect = { x: 0, y: top, w: W, h: plateTop - top };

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
  const cageFrom = Math.round(Math.max(heroPlate.x + heroPlate.w, heroX + BOX_HALF * heroH) + GAP);
  const cageTo = cageFrom + cageW;

  // The things' homes across the rest, to the ends' column; a crowd where a home would be narrower than a line's least.
  const { from, to, row, spots, cell, ceiling, door: roomDoor } = lastRoom(i, cageTo + GAP, endsX - GAP, capBottom, ground, heroH, CROWD_SHARE, TAP);
  const n = row.length;
  const crowded = n > 0 && (to - from + LINE_GAP) / n < CROWD_SHARE;
  const upperTop = plateTop - PLATE_H - ROW_GAP;
  // A spider's push and growing damage stack above its narrow plate.
  const script = rowRoom(i).last === "script";
  const chipRoom = script ? 20 : 0;
  const front = crowded ? upperTop - UNDER_FEET : ground - chipRoom;
  const tallest = crowded ? front - capBottom - 4 : ground - capBottom - INTENT_ROOM;
  const size = (uid: number): FigureSize => i.sizes.get(uid) ?? { scale: THING_SCALE, reach: LINE.most / 2 / (heroH * THING_SCALE) };
  const styled = (uid: number): number => Math.min(tallest, heroH * size(uid).scale);
  const wants = row.map((uid) => 2 * size(uid).reach * styled(uid) + LINE_GAP);
  // A crowd's homes share the room evenly (kept wider, the boss and the Hard ones left the regulars a few px each), its
  // figures huddling over them; its lines stand apart from its homes.
  const line = crowded || !script ? null : lineUp(i, row, { from: from - LINE_GAP / 2, to: to + LINE_GAP / 2, least: CROWD_SHARE, most: LINE.full, tall: Math.min(front - capBottom - INTENT_ROOM, ...row.map(styled)), under: front - ceiling - INTENT_ROOM });
  const widths = line !== null ? row.map((uid) => line.get(uid)!.share) : crowded ? row.map(() => (to - from + LINE_GAP) / n) : sharesOf(to - from + LINE_GAP, wants, CROWD_SHARE, row.map((uid) => size(uid).keep === true));
  const starts = widths.map((_, k) => line?.get(row[k]!)!.start ?? from - LINE_GAP / 2 + widths.slice(0, k).reduce((a, b) => a + b, 0));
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

  const stands = new Map<FigureId, Stand>([[HERO, heroStand], ...(roomDoor === null ? [] : [[roomDoor.id, roomDoor] as const])]);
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
    const whole = (huddle * share) / 2 / Math.max(size(uid).reach, BOX_HALF);
    const at = line?.get(uid);
    const height = at?.height ?? Math.max(1, Math.min(styled(uid), whole, thingsGround - ceiling - (crowded ? 4 : INTENT_ROOM)));
    const y = thingsGround - (at?.lift ?? 0);
    const s: Stand = { id: thingFigure(uid), feet: { x: at?.x ?? x, y }, height, intent: crowded ? intentIn(row1) : { x: at?.x ?? x, y: y - height * (1 + (size(uid).air ?? 0)) - 4 } };
    homeStands.set(uid, s);
    intents.set(uid, crowded ? { x: row1.x + 4, y: row1.y + 2, w: row1.w - 8, h: INTENT_H - 4 } : { x: row1.x, y: Math.round(s.intent.y - INTENT_H), w: row1.w, h: INTENT_H });
    homes.push(boxOf(s, size(uid).reach), ...(crowded ? [] : [intents.get(uid)!]));
    if (i.stands.get(uid) === "cage") return;
    const waits = i.sideDoor?.has(uid) === true ? atSideDoor(s, W) : null;
    if (waits !== null) doors.push(sideDoor(waits));
    const stood = waits !== null && i.sideDoor?.get(uid) === "waits" ? waits : s;
    // His signs are over him at the door too; in a crowd they are in his line, and stay there.
    if (stood !== s && !crowded) intents.set(uid, { ...intents.get(uid)!, x: Math.round(intents.get(uid)!.x + stood.feet.x - s.feet.x), y: Math.round(stood.intent.y - INTENT_H) });
    stands.set(s.id, stood);
    things.push({ figure: s.id, box: boxOf(stood, size(uid).reach), uid, stand: i.stands.get(uid) ?? "loose", nth: line?.get(uid)?.nth ?? 0 });
  });
  backToFront(things);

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
  const tall = (uid: number): number => Math.min(styled(uid), cageMost - 2 * CAGE_PAD);
  // Each as wide as the box it stands in (`boxOf`: at least BOX_HALF of its height each side), so a figure drawn narrower
  // than that (the Director) is not huddled past the bars.
  const { inCage, fit, x: middle } = cagedSpots(i, cageRoom, (uid) => 2 * Math.max(BOX_HALF, size(uid).reach) * tall(uid));
  let high = Math.min(cageMost, heroH * CAGE_LEAST);
  inCage.forEach((uid) => {
    const at = cageFrom + CAGE_PAD + middle.get(uid)!;
    const home = homeStands.get(uid)!;
    const height = tall(uid) * fit;
    const s: Stand = { id: thingFigure(uid), feet: { x: at, y: ground }, height, intent: crowded ? home.intent : { x: at, y: ground - height * (1 + (size(uid).air ?? 0)) - 4 } };
    high = Math.max(high, Math.min(cageMost, s.height + 2 * CAGE_PAD));
    stands.set(s.id, s);
    things.push({ figure: s.id, box: boxOf(s, size(uid).reach), uid, stand: "cage" });
  });
  const cageH = Math.round(high);
  const cage: Rect = { x: cageFrom, y: Math.round(ground + 2 - cageH), w: cageW, h: cageH };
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
  const overLines = !crowded && all.length > 0 && cageW / all.length < MARK_W;
  if (!crowded)
    all.forEach((uid, k) => {
      const s = stands.get(thingFigure(uid))!;
      stands.set(s.id, { ...s, intent: { x: s.feet.x, y: Math.min(s.intent.y, cage.y - 4) } });
      const per = cageW / all.length;
      const y = Math.max(capBottom + 2, cage.y - 4 - INTENT_H);
      const line = lines.get(uid)!;
      intents.set(uid, overLines ? { x: line.x, y, w: line.w, h: INTENT_H } : { x: Math.round(cageFrom + k * per + 1), y, w: Math.floor(per - 2), h: INTENT_H });
    });
  const plate: Rect = { x: cageFrom, y: plateTop, w: cageW, h: PLATE_H };

  // The columns a tap opens (rule 1), or plays a picked card on.
  const heroColumn: Rect = { x: heroPlate.x, y: counts.y, w: heroPlate.w, h: heroPlate.y + heroPlate.h - counts.y };
  const cageTop = crowded ? cage.y : Math.max(capBottom + 2, cage.y - INTENT_ROOM);
  const cageColumn: Rect = { x: cageFrom, y: cageTop, w: cageW, h: plate.y + plate.h - cageTop };
  const columns: Column[] = [...spots.keys(), ...row].map((uid) => {
    const line = lines.get(uid)!;
    // In a crowd, or in the cage (its figure and intent in the cage's column), a thing's column is its line.
    if ((spots.has(uid) && (script || i.stands.get(uid) !== "shut")) || (crowded && !spots.has(uid)) || (i.stands.get(uid) === "cage" && !overLines)) return { id: thingFigure(uid), r: line };
    const top = intents.get(uid)!.y;
    return { id: thingFigure(uid), r: { x: line.x, y: top, w: line.w, h: line.y + line.h - top } };
  });

  // The right corner over the ends: the channel's mark at its top right, the dares and notes beside and under it.
  const mark: Rect = { x: W - SIDE - MARK, y: capBottom + 4, w: MARK, h: MARK };
  const dares: Rect = { x: endsX, y: capBottom + 4, w: endsW - MARK - 4, h: Math.max(TAP, plateTop - UNDER_FEET - 4 - (capBottom + 4)) };
  const timeline: Rect = { x: 0, y: handTop - 7, w: endsX - 4, h: 8 };

  // The fallen lie on the floor clear of him, his camera, every home, the open cage at its largest and the right corner
  // (the dares) over the ends.
  const corner: Rect = { x: endsX, y: capBottom, w: endsW, h: ground - capBottom };
  const floor: Floor = { stage, ground, tall: heroH, standing: [boxOf(heroStand, 0.32), camera, ...homes, corner], cage: { x: cageFrom, y: Math.round(ground + 2 - cageMost), w: cageW, h: Math.round(cageMost) } };
  const fallen = lay(floor);

  const bars = fightBarSlots(W);
  // Where his health stood under him, in the look with the battery in the corner: the two piles, beside the hand they feed.
  const slots = LOOK === null ? bars : { ...bars, draw: { x: SIDE, y: plateTop, w: 58, h: PLATE_H }, discard: { x: SIDE + 62, y: plateTop, w: 58, h: PLATE_H } };
  return {
    size: { w: W, h: H },
    bar,
    window: win,
    stage,
    bandTop: crowded ? upperTop : plateTop,
    ground,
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
    undo: slots.undo,
    // A choice's prompt ("ON TOP 2", what it does, how to pick) stands where the captions stand, the whole width, while
    // the hand is its choices; DONE stands over the ends' place, never on it (table.tsx `done`: the click that ended a turn).
    choice: caption,
    done: { x: endsX, y: plateTop - GAP - TAP, w: endsW, h: TAP },
    exhausted: slots.discard,
    piles: { draw: slots.draw, discard: slots.discard, played: slots.discard },
    camera,
    slots: (count) => equalTabs(count, hand),
    form: "phone",
    phone: { caption, band: { x: 0, y: 0, w: W, h: capBottom + 2 }, heroColumn, cageColumn, columns, intents, crowded, thingsGround, split, mark, timeline, floor, tabH },
  };
}

/**
 * The corner his dares are read by; none where nothing of a finger's size is left of it. While a choice's DONE stands in
 * its foot it ends over DONE. Regression (Act 1 by finger, 2026-12-23): it lay on DONE in a fight with a dare, and a
 * finger there opened the dares' words, all but on the last 32 px.
 */
export function cornerOf(l: Pick<FightLayout, "dares" | "done">, done: boolean): Rect | null {
  const h = done ? Math.min(l.dares.h, l.done.y - 2 - l.dares.y) : l.dares.h;
  return h < TAP ? null : { ...l.dares, h };
}

/** The desk's `slots(n)` on a phone: tabs of one width, a finger's at least, that scroll past the row (`phoneHandSlots` is the named row). */
function equalTabs(count: number, hand: Rect): readonly HandSlot[] {
  if (count === 0) return [];
  const w = Math.max(TAP, Math.floor((hand.w - (count - 1) * TAB_GAP) / count));
  return Array.from({ length: count }, (_, k) => ({ x: k * (w + TAB_GAP), y: 0, w, h: hand.h, spine: false, inSight: k * (w + TAB_GAP) + w <= hand.w + 0.5 ? 1 : 0 }));
}

// ---- the hand: a row of tabs ---------------------------------------------------------------------------------------

/** A tab's words: the card's name at 12 px, its marks under it at 11 (its Loud number, what it mainly does and how much). */
export const TAB_NAME_PX = 12;
export const TAB_PAD = 4;
/** What a tab's border and padding take of its width: a name measured without the border broke "DUCK" over two lines (2026-12-22). */
export const TAB_IN = 2 * (TAB_PAD + 2);
/** Between two tabs: the shell's `PHONE.gap` (8) less what the hand's row cannot spare, so a finger between two finds one. */
export const TAB_GAP = 6;
const TAB_MARKS_H = 13;

/** The most lines a name takes on a tab of height `h`: what is left over the marks' row and the padding. */
export const tabLines = (h: number, px = TAB_NAME_PX): number => Math.floor((h - 2 * TAB_PAD - TAB_MARKS_H) / lineH(px));

/**
 * The width a name needs on a tab to stand whole in at most `lines` lines at `px` (its longest word at least), in the
 * face the tab draws it in: the display face, in capitals. Regression (beast-wiki, 2026-12-20): measured in the body
 * face, "Surprise!" was cut mid-glyph on a tab of a hand of nine at 750 by 340 in Chromium.
 */
export function nameNeed(name: string, lines: number, px = TAB_NAME_PX): number {
  const words = name.split(/\s+/).filter((x) => x !== "");
  const longest = Math.max(0, ...words.map((x) => x.length));
  let per = longest;
  while (wrap(name, px, textW(per, px, "display") + 0.01, "display").lines > lines) per++;
  return Math.ceil(textW(per, px, "display") + TAB_IN);
}

/** The hand's tabs: where each card's tab stands in the hand's rect (relative to it), and how they were fitted. */
export type HandTabs = { readonly slots: readonly Rect[]; readonly px: number; readonly lines: number; readonly scrolls: boolean; readonly span: number };

/**
 * Each hand card's tab, by its name, left to right in the hand's rect (relative to it): every tab as wide as its name
 * needs to stand whole in two lines at 12 px, a finger's width at least; where the row is too short for that, at 11 px;
 * the room left over shared out evenly, up to a tab a raised face's width. A row still too short keeps the tabs at
 * their need and scrolls (`scrolls`), so no name is ever cut: a swipe along the hand shows the rest, and the desk's
 * fan of nameless spines past seven cards is gone.
 */
export function phoneHandSlots(l: Pick<FightLayout, "hand">, names: readonly string[]): HandTabs {
  const n = names.length;
  if (n === 0) return { slots: [], px: TAB_NAME_PX, lines: 2, scrolls: false, span: 0 };
  const room = l.hand.w - (n - 1) * TAB_GAP;
  const tries = [
    { px: TAB_NAME_PX, lines: tabLines(l.hand.h, TAB_NAME_PX) },
    { px: TEXT_LEAST, lines: tabLines(l.hand.h, TEXT_LEAST) },
  ].filter((t) => t.lines >= 1);
  let pick = tries[tries.length - 1]!;
  let need = names.map((x) => Math.max(TAP, nameNeed(x, pick.lines, pick.px)));
  for (const t of tries) {
    const w = names.map((x) => Math.max(TAP, nameNeed(x, t.lines, t.px)));
    if (w.reduce((a, b) => a + b, 0) <= room) {
      pick = t;
      need = w;
      break;
    }
  }
  const total = need.reduce((a, b) => a + b, 0);
  const scrolls = total > room + 0.5;
  const extra = scrolls ? 0 : Math.min((room - total) / n, Math.max(0, 140 - Math.max(...need)));
  const widths = need.map((w) => Math.floor(w + extra));
  const span = widths.reduce((a, b) => a + b, 0) + (n - 1) * TAB_GAP;
  let x = scrolls ? 0 : Math.round((l.hand.w - span) / 2);
  const slots = widths.map((w) => {
    const r = { x, y: 0, w, h: l.hand.h };
    x += w + TAB_GAP;
    return r;
  });
  return { slots, px: pick.px, lines: pick.lines, scrolls, span };
}

// ---- a picked card's read band ------------------------------------------------------------------------------------

/** The band's words: the card's name at 15 px in the display face, its rules at 13 px, 12 where 13 does not hold them. */
export const BAND_TITLE_PX = 15;
export const BAND_RULES_PX = 13;

/** The parts of a picked card's read band. */
export type ReadBand = {
  readonly box: Rect;
  /** Opens the card's whole face (`phoneCardSheet`): its picture, a finger wide. */
  readonly face: Rect;
  /** Its name, its kind and Loud, then its rules. */
  readonly words: Rect;
  /** Lets go of the card. */
  readonly close: Rect;
  /** Plays a card that aims at no thing (the desk's free play): the tap-then-tap play beside a tap on him or the cage; null for a card aimed at a thing. */
  readonly play: Rect | null;
};

/** The read band's PLAY: its words at 14 px in the display face. */
export const BAND_PLAY_W = 76;

/**
 * A picked card's read band in the fight's `band`: the face's control at the left, the words, PLAY for a card with no
 * thing to aim at, the close mark at the right.
 */
export function phoneReadBand(room: Rect, free = false): ReadBand {
  const pad = 4;
  const face: Rect = { x: room.x + SIDE, y: room.y + pad, w: TAP, h: Math.min(room.h - 2 * pad, Math.round(TAP * 1.4)) };
  const close: Rect = { x: room.x + room.w - SIDE - TAP, y: room.y + pad, w: TAP, h: TAP };
  const play: Rect | null = free ? { x: close.x - GAP - BAND_PLAY_W, y: room.y + pad, w: BAND_PLAY_W, h: Math.min(room.h - 2 * pad, 56) } : null;
  const right = play === null ? close.x : play.x;
  const words: Rect = { x: face.x + face.w + GAP, y: room.y + pad, w: right - GAP - (face.x + face.w + GAP), h: room.h - 2 * pad };
  return { box: room, face, words, close, play };
}

/** The px a band's words set a card's words at, or null where they do not stand whole at 12: its name on its own line. */
export function bandHolds(words: Pick<Rect, "w" | "h">, name: string, text: string): number | null {
  const title = wrap(name, BAND_TITLE_PX, words.w, "display");
  if (!title.fits || title.lines > 1) return null;
  for (const px of [BAND_RULES_PX, RULES_LEAST]) {
    const body = wrap(text, px, words.w);
    if (body.fits && lineH(BAND_TITLE_PX) + body.lines * lineH(px) <= words.h) return px;
  }
  return null;
}

// ---- a card's whole face: its face, its words and its made-better face --------------------------------------------------

/** The least a raised face is wide where the box has room for it: the shell's card face stops drawing narrow at 136. */
export const READ_FACE_LEAST = 136;
/** A raised face's most: the desk's reward card (views.tsx `CARD`). */
export const READ_FACE_MOST = { w: 152, h: 212 } as const;
export const SHEET_PAD = 5;
export const SHEET_TITLE_PX = 16;
export const SHEET_RULES_PX = 13;
/** The sheet's own action (TAKE, BUY, MAKE BETTER): its words at 14 px in the display face, over what the card does to the bag at 12 (bag.tsx `bagStep`). */
export const ACT_W = 180;

/** A raised face's size in a sheet's room: as tall as the room lets it be, at the card's 1.4, up to the desk's card. */
export function readFace(sheet: Pick<Rect, "h">): { readonly w: number; readonly h: number } {
  const h = Math.min(READ_FACE_MOST.h, sheet.h - 2 * SHEET_PAD);
  const w = Math.min(READ_FACE_MOST.w, Math.round(h / 1.4));
  return { w, h: Math.round(w * 1.4) };
}

/** The face of the card a finger is held on: the largest, and the room left over his plate for what the card adds there. */
const HELD_FACE_H = 241, HELD_OVER_PLATE = 30, HELD_IN = 4;

/**
 * Where the face of a held card stands: at the top left, over him and his counts, so the finger on its tab hides none of
 * it and what the card would do to his plate, the cage and the things stands in sight.
 */
export function heldFace(l: Pick<PhoneFightLayout, "heroPlate">): Rect {
  const h = Math.min(HELD_FACE_H, l.heroPlate.y - HELD_OVER_PLATE - HELD_IN);
  return { x: HELD_IN, y: HELD_IN, w: Math.round(h / 1.4), h };
}

/** The card taken up, large under its words' band, on the side its place is not on: `right` where that is him or the cage. */
export function pickedFace(l: Pick<PhoneFightLayout, "heroPlate" | "phone" | "size">, right: boolean): Rect {
  const y = l.phone.band.y + l.phone.band.h + HELD_IN;
  const h = l.heroPlate.y - HELD_OVER_PLATE - y;
  const w = Math.round(h / 1.4);
  return { x: right ? l.size.w - HELD_IN - w : HELD_IN, y, w, h };
}

/** The parts of a card's sheet. */
export type CardSheet = {
  readonly box: Rect;
  readonly face: Rect;
  readonly words: Rect;
  readonly rulesPx: number;
  /** The card made better (the desk's raised face; `was` on Ruth's page): a tap puts its words in `words`, a tap on `face` puts them back. */
  readonly peek: Rect;
  readonly close: Rect;
  /** The way to the card's wiki page, under the close mark. */
  readonly page: Rect;
  /** The page's action on the card (TAKE, BUY, MAKE BETTER), under its words; null where the sheet only reads. */
  readonly act: Rect | null;
};

/**
 * A card's sheet in `room` (the whole box: the fight's hold on a card, a card on the reward, the shop, Ruth's page or a
 * drawer): its face at the left, its words beside it, its made-better face, the close mark at the top right where a
 * right thumb reaches, and the page's action on it under its words.
 */
export function phoneCardSheet(room: Rect, act = false): CardSheet {
  const face = readFace(room);
  const top = room.y + SHEET_PAD;
  const close: Rect = { x: room.x + room.w - SIDE - TAP, y: top, w: TAP, h: TAP };
  const page: Rect = { ...close, y: close.y + TAP + GAP };
  const peek: Rect = { x: close.x - GAP - face.w, y: top, w: face.w, h: face.h };
  const f: Rect = { x: room.x + SIDE, y: top, w: face.w, h: face.h };
  const wx = f.x + f.w + 2 * GAP;
  const ww = peek.x - 2 * GAP - wx;
  const a: Rect | null = act ? { x: wx + ww - Math.min(ACT_W, ww), y: top + face.h - TAP, w: Math.min(ACT_W, ww), h: TAP } : null;
  const words: Rect = { x: wx, y: top, w: ww, h: face.h - (a === null ? 0 : TAP + GAP) };
  return { box: room, face: f, words, rulesPx: SHEET_RULES_PX, peek, close, page, act: a };
}

/** The px a sheet's words set a card's words at, or null where they do not stand whole at 12: its name at 16, its kind's line at 11. */
export function sheetHolds(words: Pick<Rect, "w" | "h">, name: string, text: string): number | null {
  const title = wrap(name, SHEET_TITLE_PX, words.w, "display");
  if (!title.fits) return null;
  for (const px of [SHEET_RULES_PX, RULES_LEAST]) {
    const body = wrap(text, px, words.w);
    if (body.fits && title.lines * lineH(SHEET_TITLE_PX) + lineH(TEXT_LEAST) + 4 + body.lines * lineH(px) <= words.h) return px;
  }
  return null;
}

/** The px the caption band sets a beat at (its lines run on, each speaker named before their line), or null past 11 px. */
export function captionHolds(band: Pick<Rect, "w" | "h">, beat: string): number | null {
  for (const px of [CAPTION_PX, 12, TEXT_LEAST]) {
    const lines = wrap(beat, px, band.w);
    if (lines.fits && lines.lines * lineH(px) <= band.h) return px;
  }
  return null;
}
