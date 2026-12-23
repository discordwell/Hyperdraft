// The fight on a phone held sideways (the YARD kit, delve stage 1, 2026-12-19; DESIGN 1.1 to 1.4): the same parts as
// the desk's `fightLayout` (table.tsx), arranged for 660 by 340 to 932 by 430 CSS px, where the desk's stack of bar,
// stage, plates, course and hand needs 433 px before a figure stands (games map, "delve").
//
// Top to bottom (the reasons are the notes' "fight"):
//   the run bar, 44 tall, so each of its buttons is a finger's size;
//   the stage, full width, Wren at the left and the foes toward the rim, each foe's intent over its head, its plate
//   folded under its feet (health and Guard on one row, its bar a strip under it, its statuses and marks one row under
//   that; past what the row holds, a "+N" chip, the rest in the foe's words);
//   the course along the floor: UNDO at the left edge, the things beside the course, the blocks, WORK at the far end,
//   reaching down to the page's foot in the right corner where the right thumb rests;
//   the hand under it, a row of tabs, each card's name whole on its tab, between the piles' one control at the left
//   corner and WORK at the right.
// A tap on a hand card raises it (`phoneCardSheet`): its whole face, its words and its raised face (the peek) stand over
// the bar and the stage, and the course and the hand stay live under it, so the next tap lays it on a block.
//
// Pure: no React, no DOM. `phoneFightLayout` takes what `fightLayout` takes and returns the same shape with the phone's
// own parts beside it, so the wiring branches at the top of `fightLayout` on `box.form`.

import type { DesignBox, FigureId, Rect } from "../../../../packages/shell/src/game.ts";
import type { CourseBox, FightLayout, FigureShapes, Placed } from "../table.tsx";
import { HERO, foeFigure, toldFigure } from "../shape.tsx";
import { DEN, denW } from "../skin/den.ts";
import { BELT, FRAMED, LIP, WALL } from "../frame/asked.ts";
import { syllables } from "../../../../packages/shell/src/ui/card/name.ts";
import { BAR_H, FOOT, RULES_LEAST, SIDE, TAP, TEXT_LEAST, lerp, lineH, phoneFx, phoneFy, textW, wrap } from "./rect.tsx";

// ---- the fight's measures on a phone ---------------------------------------------------------------------------------

/** The gap between the page's parts. */
export const GAP = 6;
/** The column at the page's left edge: UNDO on the course's row, the piles' control on the hand's. */
export const LEFT_W = 48;
/** The column of things beside the course, left of its first block: one tap shows what stands there. */
export const BESIDE_W = 44;
/** The row of the forecast's marks over the blocks (a fire's tier, a count, the seam's ore). */
export const MARKS_H = 20;
export const BLOCK_GAP = 4;
/** A block's size at the phone's smallest and largest height: the least is a finger's (`TAP`). */
export const BLOCK = { least: TAP, short: TAP, tall: 64 } as const;
/** WORK's width at the narrowest and widest phone: "WORK" and its glyph at 16 px, and room for a thumb. */
export const WORK_W = { narrow: 84, wide: 104 } as const;
/**
 * A hand tab's height at the smallest and largest phone height: a finger's, its name in two lines at 12 px with the
 * card's width as marks before its first word, and three lines on a tall phone (kit stage 2: a phone's Chrome is 300
 * tall, where a row of marks under the name left the stage under its figures' floor).
 */
export const TAB_H = { short: TAP, tall: 60 } as const;
/** The gap between two tabs, and the least a tab is wide (a finger's). */
export const TAB_GAP = 3;
/**
 * A plate's height: the shell's phone plate (ui/plate/Plate.tsx: health, its bar and the statuses in one row, a tap's
 * height at least); what one row cannot hold is in the figure's words, a tap on its column away.
 */
export const PLATE_H = TAP;
/**
 * Wren's plate's width: her health, her Guard and the lights lit (A4 r2, LN444: the count on the page's left), and what
 * the Work as laid leaves of her, in the phone plate's one row (stage 2: at 116 the lights wrapped to a second row, over
 * Undo).
 */
export const HERO_PLATE_W = 176;
/** A foe's place: its least (a plate that holds "999/999" and a Guard shield at 11 px, and the gap), its most. */
export const FOE_GAP = 4;
export const FOE_PLATE_LEAST = 80;
export const FOE_SLOT = { least: FOE_PLATE_LEAST + FOE_GAP, comfy: 100, most: 260 } as const;
export const FOE_PLATE_MOST = 180;
/** The room an intent's chips take over a foe's head (chips at 0.8: 21 px, and the unread stamp's 22), and its gap. */
export const INTENT_H = 24;
export const INTENT_ROOM = 4 + INTENT_H + 2;
/**
 * With Names on, an intent's chip writes its name under it and on a phone stands a finger's height, its name inside
 * (the shell's `chipRoom` keeps no negative margins with names): its room over a foe's head then. Regression
 * (delve-merge, 2026-12-20): the layout kept the chip's room without names, and at 750 by 340 a foe's "Hidden" stood
 * 14 px into the run bar, over the deck's button.
 */
export const INTENT_NAMED_H = TAP;
/** The unread stamp's height at a head's scale of 1 (the shell's `UnreadStamp`: 28 a scale), the tallest intent drawn. */
const STAMP_H = 28;
/**
 * Without Names an intent's chip is drawn 26 px high, the unread stamp 28 (the shell's `UnreadStamp`), each pressed in a
 * tap's height round it (the shell's `chipRoom`): the stamp's press reaches this far over the row's foot, half the tap
 * past its ink. Regression (delve-merge, 2026-12-20; the phone checks): kept to its ink's room, a tall foe's chip took
 * the foot of the run bar's act and deck from a finger. Regression (delve-wiki, 2026-12-21): kept to a chip's 26, the
 * stamp's press stood 1 px into the bar.
 */
export const INTENT_PRESS_TOP = (STAMP_H + TAP) / 2;
/** Where the page begins under the run bar; with her frame, whose belt lies at the foot, at its top. */
const TOP_Y = FRAMED ? 0 : BAR_H;
/** The room over a foe's head its intent takes, by Names: its press under the run bar. */
export const intentRoom = (names: boolean): number => 4 + (names ? INTENT_NAMED_H + 2 : INTENT_PRESS_TOP);
/**
 * The highest a foe's intent's foot stands on a phone, by Names: its press under the run bar. Lifted over its line's rows
 * (fight.tsx `headOver`), it stops here, drawn over the line's top where the rows reach higher (712 by 300, a crawler's
 * three rows beside its forecast's tag).
 */
export const headFootLeast = (names: boolean): number => TOP_Y + intentRoom(names) - 4;
/**
 * One mark of a foe's intent as its row reckons it: its number's digits (0: none), the hits of a blow that lands more
 * than once ("2×": its digits, 0 for one hit), and the letters of its name where Names prints it.
 */
export type HeadMark = { readonly digits: number; readonly hits: number; readonly name: number };

/**
 * How a foe's intent is drawn over its head: each mark with a press of its own, or `joined`, all of them on one plate
 * that is one press (its figure's words, which list every mark); `u` its scale.
 */
export type HeadRow = { readonly joined: boolean; readonly u: number };

/**
 * A mark as the shell draws it at a scale of 1 (PlateParts.tsx `ChipFace`): its glyph, its frame and padding, its number;
 * and a joined row's one plate (IntentChips.tsx `IntentRow`): its frame and padding, and the room between two marks on it.
 * The tests hold them to what the shell draws.
 */
export const HEAD_MARK = { glyph: 20, frame: 13, gap: 2, px: 18, hitsPx: 12.6, plate: 11, joined: 4 } as const;
/**
 * A row by form: the least a mark is wide (a finger's on a phone), the room between two, and whether a row too wide for
 * its place is joined. A mouse reads each mark by its own hover, so a desk's row only shrinks.
 */
const HEAD_FORM = { phone: { least: TAP, gap: 0, joins: true }, desk: { least: 0, gap: 6, joins: false } } as const;
export type HeadForm = keyof typeof HEAD_FORM;
/** The least a foe's marks shrink: a number never under a phone's text. */
export const HEAD_U_LEAST = TEXT_LEAST / HEAD_MARK.px;
/** The room between two foes' rows. */
export const HEAD_GAP = 2;

const markInk = (m: HeadMark): number => HEAD_MARK.glyph + (m.digits > 0 ? HEAD_MARK.gap + textW(m.digits, HEAD_MARK.px, "digits") + (m.hits > 0 ? textW(m.hits + 1, HEAD_MARK.hitsPx, "digits") : 0) : 0);

/** A row's width as it is drawn. */
export function headWidth(marks: readonly HeadMark[], row: HeadRow, form: HeadForm): number {
  if (marks.length === 0) return 0;
  const { least, gap } = HEAD_FORM[form];
  if (row.joined) return row.u * (HEAD_MARK.plate + marks.reduce((w, m) => w + markInk(m), 0) + (marks.length - 1) * HEAD_MARK.joined);
  return marks.reduce((w, m) => w + Math.max(least, row.u * (HEAD_MARK.frame + markInk(m)), textW(m.name, TEXT_LEAST)), 0) + (marks.length - 1) * gap * row.u;
}

/**
 * How each foe's intent is drawn over its head, left to right (`x` its middle), so no row lies over another nor past
 * `right`. A row that has its room is drawn whole. Where two meet, the longer gives way: on a phone it is joined on one
 * plate, and in either form drawn smaller, down to a phone's least text; where that is not enough, so is the row beside
 * it. Regression (2026-12-22): on every phone, and at 1024 by 768 beside four miners, the King's marks in the light (his
 * Stand in the Dark has five) lay over the numbers of the miners beside him, and a miner's hit of 17 read "1".
 */
export function headRows(rows: readonly { readonly x: number; readonly marks: readonly HeadMark[] }[], right: number, form: HeadForm): HeadRow[] {
  const out = rows.map((): HeadRow => ({ joined: false, u: 1 }));
  const half = (i: number): number => headWidth(rows[i]!.marks, out[i]!, form) / 2;
  const beside = (i: number): number[] => [i - 1, i + 1].filter((j) => rows[j] !== undefined && rows[j]!.marks.length > 0);
  const tight = (i: number): boolean => half(i) > Math.min(right - rows[i]!.x, ...beside(i).map((j) => Math.abs(rows[j]!.x - rows[i]!.x) - half(j) - HEAD_GAP)) + 0.01;
  const longest = rows.map((_, i) => i).filter((i) => rows[i]!.marks.length > 1).sort((a, b) => rows[b]!.marks.length - rows[a]!.marks.length || a - b);
  const gave = longest.filter((i) => {
    if (!tight(i)) return false;
    if (HEAD_FORM[form].joins) out[i] = { joined: true, u: 1 };
    return true;
  });
  const shrink = (pick: () => number[]): void => {
    const able = () => pick().filter((i) => out[i]!.u > HEAD_U_LEAST);
    for (let at = able(); at.length > 0; at = able()) for (const i of at) out[i] = { ...out[i]!, u: Math.max(HEAD_U_LEAST, out[i]!.u - 0.02) };
  };
  shrink(() => gave.filter(tight));
  shrink(() => [...new Set(gave.filter(tight).flatMap(beside))]);
  return out;
}

/** The rim of the light at the stage's right: room for a told arrival a person can make out at 660 px. */
export const RIM_LEAST = 64;
/** Each later told arrival's chip stands this much higher (a chip at 0.64, with no name under it on a phone). */
export const TOLD_CHIP_H = 18;
/** Wren's height as a share of the figures' room, and a foe's (the desk's are 0.74 and 0.68). */
export const HERO_SHARE = 0.78;
const FOE_SHARE = 0.68;
const FOE_SPREAD = 1.15;
const COMMON_PACK = 3;
const TOLD_STEP = 0.5;
const EXIT_SLIDE = 30;

/**
 * Where the chips over the waiting figures stand, each given its own figure's head: from the lowest up, one that would
 * lie on the chip under it stands `step` over it, and one that is clear already stays at its head. Regression (a player's
 * notes on a Hard run, 2026-12-22): each later chip was lifted by its place alone, so the chip of a wolf in front of a
 * Mender, twice its height, was lifted onto the Mender's own and hid it.
 */
export function chipsApart(heads: readonly number[], step: number): readonly number[] {
  const out = [...heads];
  let under = Infinity;
  for (const i of heads.map((_, k) => k).sort((a, b) => heads[b]! - heads[a]! || a - b)) under = out[i] = Math.min(heads[i]!, under - step);
  return out;
}
/** The line over a waiting figure's chip, its name or its count of turns (fight.tsx `Told`). */
export const TOLD_LINE_H = 17;
/** How far Wren's figure reaches in front of her feet, as a share of her height (table.tsx `HERO_FRONT`). */
const HERO_FRONT = 0.3;
/** The blocks the course is drawn for at full size (table.tsx `COURSE_SPAN`): a prop moves only WORK up to it. */
export const PHONE_SPAN = 8;

/**
 * The room Wren's hit pose needs behind her feet at a window `w` wide and her height `h`: table.tsx `hitRoom`, its
 * numbers written here so this file reads nothing of the shell but its types (the director's medium knock of 34 and
 * shake of 5 at 1440, the third blow knocking twice; her hit pose reaching a third of her height: the voxel figure's
 * hit pose is 26 wide to her idle 39 tall, table.tsx `HIT_REACH`, measured since the lane's voxel scene). The tests
 * hold the two equal on every phone size, so a change to either fails there.
 */
export const phoneHitRoom = (w: number, h: number): number => (26 / 78) * h + (34 * 2 + 5) * (w / 1440);

// ---- the shape ----------------------------------------------------------------------------------------------------

/** What a tap on a figure opens: its words and every chip's on it. A figure's column is its intent, figure and plate. */
export type Column = { readonly id: FigureId; readonly r: Rect };

/** The phone's own parts of the fight, beside the desk's shape. */
export type PhoneFightParts = {
  /** The piles' one control at the hand's left: the draw pile's, the discard pile's and the used-up count on it. */
  readonly piles: Rect;
  /** Each figure's column, Wren first: one tap opens its words (rule 1). The rim is the told arrivals' one column. */
  readonly columns: readonly Column[];
  /** The room a raised card stands in: everything over the course, the bar too; the course and the hand stay live. */
  readonly sheet: Rect;
  /** The course's window. A course too long for its blocks at a finger's size scrolls inside it (`scrolls`). */
  readonly courseView: Rect;
  readonly scrolls: boolean;
  /** The blocks the course holds now (its length, up to its cap). */
  readonly blocks: number;
  /** A hand tab's height. */
  readonly tabH: number;
  /** The plates' height (one row on a phone; with Names on the chips' names are in each figure's words, a tap away). */
  readonly plateH: number;
};

/** The desk's shape with the phone's parts. Its `piles.draw`, `.discard` and `.exhausted` are all the one control. */
export type PhoneFightLayout = FightLayout & { readonly form: "phone"; readonly phone: PhoneFightParts };

/**
 * The fight's layout on a phone, from what `fightLayout` takes: the foes standing (their uids, left to right), the
 * arrivals told, the course's length, its cap (0: no top), the figures' shapes, the most foes the fight stands at once,
 * the group laid out now and whether Names is on. `reach` is Wren's hit room (`phoneHitRoom`).
 */
export function phoneFightLayout(box: Pick<DesignBox, "size">, foes: readonly number[], told: number, len: number, cap = 8, shapes: FigureShapes = {}, pack = 0, group = foes.length, names = false, reach: (w: number, h: number) => number = phoneHitRoom): PhoneFightLayout {
  const { w: W, h: H } = box.size;
  const fx = phoneFx(box.size);
  const fy = phoneFy(box.size);
  const bar: Rect = FRAMED ? { x: 0, y: H - BELT.phone, w: W, h: BELT.phone } : { x: 0, y: 0, w: W, h: BAR_H };

  // The bottom band, from the foot up: the hand's row, then the course's.
  // With her frame a one-block name may take three lines, its sign under them.
  const tabH = Math.round(lerp(TAB_H.short, TAB_H.tall, fy)) + (FRAMED ? 8 : 0);
  const handBottom = FRAMED ? H - BELT.phone - LIP.phone + 1 : H - FOOT;
  const handTop = handBottom - tabH;
  const workW = Math.round(lerp(WORK_W.narrow, WORK_W.wide, fx));
  const workX = W - (FRAMED ? WALL.phone + 6 : SIDE) - workW;
  const besideX = SIDE + LEFT_W + GAP;
  const courseX = besideX + BESIDE_W + GAP;
  const room = workX - GAP - courseX;
  const span = cap > 0 ? cap : Math.max(PHONE_SPAN, len);
  const fit = (room - span * BLOCK_GAP) / (span + DEN.w / DEN.h);
  const n = Math.max(1, cap > 0 ? Math.min(len, cap) : len);
  const want = Math.floor(Math.min(fit, lerp(BLOCK.short, BLOCK.tall, fy)));
  // A course too long for blocks a finger can press keeps them at a finger's size and scrolls in its window.
  const block = Math.max(BLOCK.least, want);
  // Before it scrolls it gives up its gaps: under Double or Nothing the last act's twelve blocks and the seam at their end
  // stand whole on a phone 750 wide (2026-12-22).
  const close = n < 2 ? BLOCK_GAP : Math.max(0, Math.min(BLOCK_GAP, Math.floor((room - n * block) / (n - 1))));
  const scrolls = n * block + (n - 1) * close > room + 0.5;
  const gap = scrolls ? BLOCK_GAP : close;
  const blockTop = handTop - GAP - block;
  const course: CourseBox = { x: courseX, y: blockTop - MARKS_H, block, gap, marks: MARKS_H, cell: block };
  const courseView: Rect = { x: courseX, y: course.y, w: room, h: MARKS_H + block };
  const end = courseX + n * (block + gap);
  const denIn = scrolls || end + denW(block) <= workX - GAP;
  const den: Rect = { x: end, y: blockTop, w: denIn ? denW(block) : 0, h: block };
  // With her frame a card is as wide as its blocks, so the hand has the whole row and Work stands beside the course.
  const work: Rect = FRAMED ? { x: workX, y: course.y + 6, w: workW, h: handTop - GAP - course.y - 6 } : { x: workX, y: blockTop, w: workW, h: handBottom - blockTop };
  const beside: Rect = { x: besideX, y: course.y, w: BESIDE_W, h: MARKS_H + block };
  const undo: Rect = { x: SIDE, y: course.y, w: LEFT_W, h: MARKS_H + block };
  const piles: Rect = FRAMED ? { x: W - WALL.phone - 72 - LEFT_W, y: H - BELT.phone - 2, w: LEFT_W, h: BELT.phone } : { x: SIDE, y: handTop, w: LEFT_W, h: tabH };
  const hand: Rect = FRAMED ? { x: 6, y: handTop, w: W - WALL.phone - 12, h: tabH } : { x: besideX, y: handTop, w: workX - GAP - besideX, h: tabH };

  // The plates under the feet, and the stage over them.
  // Names on adds no line on a phone: a tap on a figure's column lists every chip by name with its words (stage 2: a
  // line more left the stage under its figures' floor on a phone's Chrome, 300 tall).
  const plateH = PLATE_H;
  const plateTop = course.y - 4 - plateH;
  const ground = plateTop - 4;
  const stage: Rect = { x: 0, y: TOP_Y, w: W, h: plateTop - TOP_Y };
  const figRoom = ground - TOP_Y;
  const place = (id: FigureId, x: number, height: number, plateW: number): Placed => ({
    id,
    feet: { x, y: ground },
    height,
    plate: { x: Math.round(x - plateW / 2), y: plateTop, w: Math.round(plateW), h: plateH },
    intent: { x, y: ground - height - 4 },
  });
  const rimW = Math.round(Math.max(W * 0.085, RIM_LEAST));
  const rim: Rect = { x: W - (FRAMED ? WALL.phone + 6 : SIDE) - rimW, y: TOP_Y, w: rimW, h: ground - TOP_Y };
  const heroH = Math.round(figRoom * HERO_SHARE);
  const heroX = Math.max(Math.round(W * 0.13), SIDE + HERO_PLATE_W / 2, Math.ceil(reach(W, heroH)));
  // The foes share the stage right of Wren's plate and inside the rim, each in a place of its own, sized for the most the
  // fight stands at once (`pack`), so one keeps its size when another falls (the desk's rules, table.tsx).
  const k = Math.max(1, foes.length, group);
  const most = Math.max(k, pack);
  const to = rim.x - GAP;
  // Wren's plate stands under her, its right edge at her front; where a crowded fight's foes would stand in places too
  // narrow for their plates, it moves toward the page's edge first (a tall narrow phone stands her far in for her hit).
  const roomy = to - most * FOE_SLOT.least - FOE_GAP - HERO_PLATE_W;
  const heroPlateX = Math.round(Math.max(SIDE, Math.min(heroX - HERO_PLATE_W / 2, heroX + HERO_FRONT * heroH - HERO_PLATE_W, roomy)));
  const heroEnd = heroPlateX + HERO_PLATE_W + FOE_GAP;
  const open = W * 0.4;
  const from = (to - open) / most >= FOE_SLOT.comfy ? open : Math.max(heroEnd, to - most * FOE_SLOT.comfy);
  const slot = Math.min(FOE_SLOT.most, (to - from) / most);
  const plateW = Math.min(FOE_PLATE_MOST, slot - FOE_GAP);
  const first = from + (to - from - k * slot) / 2 + slot / 2;
  const foeH = Math.round(figRoom * FOE_SHARE);
  const tallest = figRoom - intentRoom(names);
  const fits = (full: number, w: number, aspect: number | undefined): number => Math.round(Math.min(full, (w * FOE_SPREAD) / Math.max(0.1, aspect ?? 1)));
  const common = Math.min(slot, (to - from) / Math.max(most, COMMON_PACK));
  const full = (i: number): number => {
    const t = shapes.tall?.[i];
    return Math.min(tallest, t === undefined ? foeH : heroH * t);
  };
  const hero = place(HERO, heroX, heroH, HERO_PLATE_W);
  const figures: Placed[] = [{ ...hero, plate: { ...hero.plate, x: heroPlateX } }, ...foes.map((uid, i) => place(foeFigure(uid), first + i * slot, fits(full(i), shapes.heavy?.[i] === true ? slot : common, shapes.foes?.[i]), plateW))];
  const inner = rimW - Math.ceil((EXIT_SLIDE * W) / 1440) - 2;
  const toldW = told <= 1 ? inner : inner / (1 + TOLD_STEP * (told - 1));
  const waiting: Placed[] = Array.from({ length: told }, (_, i) => {
    const height = Math.round(Math.min(foeH * 0.7, toldW / Math.max(0.1, shapes.told?.[i] ?? 1)));
    const p = place(toldFigure(i), rim.x + inner - toldW / 2 - i * toldW * TOLD_STEP, height, rimW);
    return p;
  });
  // With a line over them they stand as much further apart, as far as the run bar leaves room (2026-12-23: two who join a
  // fight on turn two lay one over the other, name and turn).
  const heads = waiting.map((p) => p.intent.y), high = TOLD_CHIP_H + (shapes.lined === true ? TOLD_LINE_H : 0);
  const chipsY = chipsApart(heads, Math.max(TOLD_CHIP_H + 4, Math.min(high + 4, (Math.max(...heads) - TOP_Y - high) / Math.max(1, told - 1))));

  // What a tap on a figure opens: from its intent's chips to its plate's foot, a finger wide at least, and never past the
  // course's top, where the blocks' marks are read: a foe's plate reaches into their row on a short phone (verify-r1).
  const columns: Column[] = [
    ...figures.map((f): Column => {
      const w = Math.max(f.plate.w, TAP);
      const top = Math.max(TOP_Y, f.id === HERO ? f.feet.y - f.height : f.intent.y - (names ? INTENT_NAMED_H : INTENT_H));
      return { id: f.id, r: { x: Math.round(f.plate.x + (f.plate.w - w) / 2), y: top, w, h: Math.min(f.plate.y + f.plate.h, course.y) - top } };
    }),
    ...(told > 0 ? [{ id: "rim" as FigureId, r: rim }] : []),
  ];

  // The raised card's room: over the course, the bar's top to the marks' row.
  const sheet: Rect = { x: 0, y: 0, w: W, h: course.y - 2 };

  return {
    size: box.size,
    bar,
    stage,
    ground,
    bandTop: handTop,
    figures,
    told: waiting.map((p, i) => ({ ...p, intent: { x: p.intent.x, y: Math.max(TOP_Y + INTENT_H, chipsY[i]!) } })),
    rim,
    course,
    beside,
    den,
    work,
    hand,
    card: readFace(sheet),
    piles: { draw: piles, discard: piles, exhausted: piles },
    undo,
    form: "phone",
    phone: { piles, columns, sheet, courseView, scrolls, blocks: n, tabH, plateH },
  };
}

/** The room a forecast's tag takes over its plate's top on a phone (fight.tsx `AfterTag`: 26 tall, `AFTER_OVER` 2 up). */
export const AFTER_ROOM = 28;

/** How many rows items of `widths` take in `w`, `gap` between them, each row as full as it holds. */
export function rowsOf(widths: readonly number[], w: number, gap: number): number {
  let rows = 1;
  let used = 0;
  for (const x of widths) {
    if (used > 0 && used + gap + x > w) {
      rows++;
      used = x;
    } else used += (used > 0 ? gap : 0) + x;
  }
  return rows;
}

/**
 * Where a foe's status line (its statuses and its marks: fight.tsx `FoeLine`) stands on a phone: over its plate's top
 * edge at the left, as its forecast's tag stands at the right, its rows growing up over the figure's feet; over the tag
 * where the room beside it holds not its widest item. Null for a line with nothing on it. `widths` are its items' widths,
 * `rowH` a row's height, `tagW` the forecast's tag's width (0: none), `gap` the room between items. A phone's plate is
 * one row a finger tall, with no room under its health. Regression (delve-merge, 2026-12-20; the second touch player at
 * 750): the line stood in the plate's foot as on the desk, and its rows ran down into the course's marks.
 *
 * The rect is the line's room: `w` the most it stands across, `y + h` its foot, `h` its rows as estimated here. FoeLine
 * draws the line on that foot, its own width and height its chips' as the browser lays them, so a row more than the
 * estimate grows up over the figure's feet, never down. Regression (delve-merge verify-r1): the line's box was the
 * estimate's, as wide as its chips were reckoned; chips drawn wider wrapped into a row more, and the line's reversed rows
 * spilled it down over the plate's health ("50/50" under Ravenous 3 in both browsers at every phone size).
 *
 * `w` is the room the rows were reckoned in, rounded up (under a pixel into the pad or the gap before the tag): rounded
 * down to 64 at 750 by 340, a crawler's line the reckoning stood in two rows took three in both browsers, as it had
 * two at 65 before (verify-r2). Whatever rows the browser lays, the foe's intent stands over them (fight.tsx `headOver`).
 */
export function phoneFoeLine(plate: Rect, widths: readonly number[], rowH: number, tagW: number, gap: number): Rect | null {
  if (widths.length === 0) return null;
  const pad = 3;
  const room = plate.w - 2 * pad - (tagW > 0 ? tagW + gap : 0);
  const beside = room >= Math.max(...widths);
  const w = beside ? room : plate.w - 2 * pad;
  const rows = rowsOf(widths, w, gap);
  const h = rows * rowH + (rows - 1) * gap;
  const bottom = plate.y - 2 - (beside ? 0 : AFTER_ROOM);
  return { x: plate.x + pad, y: bottom - h, w: Math.ceil(w), h };
}

/**
 * Where a refused lay's words stand on a phone: over the stage, above the plates and their forecasts' tags, centred on
 * the block, inside the page (fight.tsx `refusalBox` stands them over the forecast's marks on the desk). Two lines at 13
 * px. Regression (delve-merge, 2026-12-20; the second touch player at 932): they stood in the plates' row, and on the
 * blocks at the left hid Wren's plate, her health and what the course will leave her.
 */
export function phoneRefusal(l: Pick<FightLayout, "course" | "size" | "figures">, block: number, point?: { readonly x: number; readonly y: number }): Rect {
  const w = Math.min(300, l.size.w - 2 * SIDE);
  const mid = point?.x ?? l.course.x + block * (l.course.block + l.course.gap) + l.course.block / 2;
  const h = 2 * lineH(13) + 8;
  const plates = Math.min(l.course.y, ...l.figures.map((f) => f.plate.y));
  // A card let go away from every block (the lane's `refusalBox`): its words over the point, clear of the finger and of
  // the card flying back from there, inside the page under the run bar; under the point where the bar leaves no room
  // over it.
  const above = point === undefined ? 0 : point.y - AWAY_OVER - h;
  const y = point === undefined ? plates - AFTER_ROOM - GAP - h : above >= TOP_Y + GAP ? above : Math.min(point.y + AWAY_OVER, l.size.h - FOOT - h);
  return { x: Math.round(Math.max(SIDE, Math.min(mid - w / 2, l.size.w - SIDE - w))), y: Math.max(TOP_Y + GAP, y), w, h };
}

/** How far over the point a card was let go its words stand on a phone: a fingertip's room and the card's lift. */
export const AWAY_OVER = TAP;

// ---- the hand: a row of tabs ---------------------------------------------------------------------------------------

/** A tab's words: the card's name at 12 px; the card's width as pips along its top edge; its tier is its frame's ink. */
export const TAB_NAME_PX = 12;
export const TAB_PAD = 4;
/**
 * A width pip: a short bar in the tab's top padding, one a block the card takes (stage 2: a row of marks under the name
 * left the stage under its figures' floor at 300 tall, and a column of them at the left kept eight names from the row).
 */
export const TAB_PIP = { w: 8, h: 3, gap: 2 } as const;

/** The most lines a name takes on a tab of height `h`: what is left inside the padding and the border. */
export const tabLines = (h: number, px = TAB_NAME_PX): number => Math.floor((h - 2 * (TAB_PAD + TAB_BORDER)) / lineH(px));

/** The width a tab's name has: the tab's, less its padding. */
export const tabNameW = (tabW: number): number => tabW - 2 * TAB_PAD;

/** A tab's name is drawn in the display face's capitals (rect.tsx `EM.caps`). */
export const TAB_FACE = "caps" as const;

/** The width a tab needs for its name to stand whole in at most `lines` lines at `px` (its longest word at least). */
export function nameNeed(name: string, lines: number, px = TAB_NAME_PX): number {
  const words = name.split(/\s+/).filter((x) => x !== "");
  const longest = Math.max(0, ...words.map((x) => x.length));
  // The narrowest line width, in letters, at which the name breaks into `lines` lines or fewer.
  let per = longest;
  while (wrap(name, px, textW(per, px, TAB_FACE) + 0.01, TAB_FACE).lines > lines) per++;
  return Math.ceil(textW(per, px, TAB_FACE) + 2 * TAB_PAD);
}

/** The hand's tabs: where each card's tab stands in the hand's rect (relative to it), and how they were fitted. */
export type HandTabs = { readonly slots: readonly Rect[]; readonly px: number; readonly lines: number; readonly lh: number; readonly whole: boolean; readonly scrolls: boolean; readonly span: number; /** How tall a card's main sign stands under its name, in px; 0 where the names take the room. */ readonly sign: number };

/** The least and the most a tab's sign is drawn at (2026-12-23: a phone's hand said names only, and a card held had to be opened to know what it does). */
export const TAB_SIGN = { least: TEXT_LEAST, most: 20 } as const;

/** A tab's border, a side (hand.tsx `Tab`). */
export const TAB_BORDER = 2;
/**
 * A tab's name lines at their tightest: 11 px capitals a line of 12 px (capitals reach under no line), so a short
 * phone's tab, 49 tall at 340, holds three. Regression (delve-merge, 2026-12-20): the lane's longer names (Prospector's
 * Lamp, Keld's Commission) took six tabs of two lines past the hand's room from 746 to 799 px, and the row scrolled.
 */
export const TAB_TIGHT_LH = 12;

/**
 * Each hand card's tab, by its name, left to right in the hand's rect (relative to it): every tab as wide as its name
 * needs to stand whole in two lines at 12 px, a finger's width at least; where the row is too short for that, three
 * lines, then 11 px, then 11 px at its tightest lines (`TAB_TIGHT_LH`); the room left over shared out evenly. A row still too short keeps the tabs at their need and
 * scrolls (`scrolls`), so no name is ever cut: a swipe along the hand shows the rest (the notes' "hand"). Under a name of
 * two lines stands the card's main sign (`sign`), where the row holds every name so.
 */
export function phoneHandSlots(l: Pick<FightLayout, "hand">, names: readonly string[]): HandTabs {
  const n = names.length;
  if (n === 0) return { slots: [], px: TAB_NAME_PX, lines: 2, lh: lineH(TAB_NAME_PX), whole: true, scrolls: false, span: 0, sign: 0 };
  const room = l.hand.w - (n - 1) * TAB_GAP;
  const lh = TAB_TIGHT_LH + 1;
  const sign = Math.min(TAB_SIGN.most, l.hand.h - 2 * (TAB_PAD + TAB_BORDER) - 2 * lh);
  const tries: readonly { readonly px: number; readonly lines: number; readonly lh: number; readonly sign?: number }[] = [
    ...(sign >= TAB_SIGN.least ? [{ px: TAB_NAME_PX, lines: 2, lh, sign }] : []),
    { px: TAB_NAME_PX, lines: 2, lh: lineH(TAB_NAME_PX) },
    { px: TAB_NAME_PX, lines: tabLines(l.hand.h, TAB_NAME_PX), lh: lineH(TAB_NAME_PX) },
    { px: TEXT_LEAST, lines: tabLines(l.hand.h, TEXT_LEAST), lh: lineH(TEXT_LEAST) },
    { px: TEXT_LEAST, lines: Math.floor((l.hand.h - 2 * (TAB_PAD + TAB_BORDER)) / TAB_TIGHT_LH), lh: TAB_TIGHT_LH },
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
  // The room left over goes to every tab alike, up to a tab as wide as a raised face's third, so a short hand is not a
  // row of wide empty tabs; the row stands centred.
  const extra = scrolls ? 0 : Math.min((room - total) / n, Math.max(0, 140 - Math.max(...need)));
  const widths = need.map((w) => Math.floor(w + extra));
  const span = widths.reduce((a, b) => a + b, 0) + (n - 1) * TAB_GAP;
  let x = scrolls ? 0 : Math.round((l.hand.w - span) / 2);
  const slots = widths.map((w) => {
    const r = { x, y: 0, w, h: l.hand.h };
    x += w + TAB_GAP;
    return r;
  });
  return { slots, px: pick.px, lines: pick.lines, lh: pick.lh, whole: true, scrolls, span, sign: pick.sign ?? 0 };
}

/** A name whose long words may break at a syllable, for a tab one block wide. */
const breaking = (name: string): string => name.split(/(\s+)/).map((w) => (w.length < 7 ? w : w.replace(COMPOUND, "$1\u00AD") === w ? syllables(w) : w.replace(COMPOUND, "$1\u00AD"))).join("");
/** Two words in one break where they meet. */
const COMPOUND = /^(lamp|dry|wheel|blue|land|stand|crow|foot|head|mill|sun|glow|tail)(?=[a-z]{3})/i;
/** The lines a name takes on a tab `w` wide at `px`, a word broken at a syllable where it must be. */
function linesOf(name: string, w: number, px: number): number {
  const per = Math.floor((w - 2 * (TAB_PAD + TAB_BORDER)) / (px * 0.7));
  let lines = 1, used = 0;
  for (const word of breaking(name).split(/\s+/)) {
    if (used > 0 && used + 1 + word.replace(/\u00AD/g, "").length <= per) used += 1 + word.replace(/\u00AD/g, "").length;
    else {
      if (used > 0) lines++, (used = 0);
      for (const part of word.split("\u00AD")) {
        if (used > 0 && used + part.length > per) lines++, (used = 0);
        used += part.length;
      }
    }
  }
  return lines;
}
/**
 * The hand with her frame on a phone: a tab as wide as the blocks its card takes, one, two or three, all of them in one row (as
 * asked, 2026-12-23). In a full hand a name breaks at a syllable before it is drawn smaller than a phone's least; its sign stays.
 */
export function phoneBlockTabs(l: Pick<FightLayout, "hand">, names: readonly string[], takes: readonly number[]): HandTabs & { readonly names: readonly string[] } {
  const gap = 4, blocks = Math.max(1, takes.reduce((a, n) => a + n, 0));
  const one = Math.min(96, (l.hand.w + gap) / blocks - gap), wide = (n: number): number => n * (one + gap) - gap;
  const most = (px: number): number => Math.max(0, ...names.map((x, i) => linesOf(x, wide(takes[i]!), px)));
  const px = most(TAB_NAME_PX) <= 2 ? TAB_NAME_PX : TEXT_LEAST, lines = Math.min(3, most(px));
  let x = (l.hand.w - wide(blocks)) / 2;
  const slots = takes.map((n) => {
    const r = { x: Math.round(x), y: 0, w: Math.floor(wide(n)), h: l.hand.h };
    x += wide(n) + gap;
    return r;
  });
  return { slots, px, lines, lh: TAB_TIGHT_LH, whole: true, scrolls: false, span: wide(blocks), sign: Math.min(TAB_SIGN.most, Math.max(14, l.hand.h - 2 * (TAB_PAD + TAB_BORDER) - lines * TAB_TIGHT_LH)), names: names.map(breaking) };
}

// ---- a raised card: its face, its words and its raised face ----------------------------------------------------------

/** The least a card face offered on a page is wide: the shell's card face stops drawing as narrow at 136 (Card.tsx `NARROW_UNDER`). */
export const READ_FACE_LEAST = 136;
/**
 * The least a raised card's face is wide in its sheet: its words stand beside it at 13 px, so on the shortest phone (300
 * tall, a phone's Chrome) the face is the picture of the card, drawn narrow, and the words are read beside it.
 */
export const SHEET_FACE_LEAST = 100;
/** A raised face's most: the desk's reward card (views.tsx `CARD`). */
export const READ_FACE_MOST = { w: 152, h: 212 } as const;
/** The room round the sheet's parts. */
export const SHEET_PAD = 5;
/** The words' sizes in the sheet: the card's name, the tier's line, the rules. */
export const SHEET_TITLE_PX = 16;
export const SHEET_RULES_PX = 13;

/** A raised face's size in a sheet's room: as tall as the room lets it be, at the card's 1.4, up to the desk's card. */
export function readFace(sheet: Pick<Rect, "h">): { readonly w: number; readonly h: number } {
  const h = Math.min(READ_FACE_MOST.h, sheet.h - 2 * SHEET_PAD);
  const w = Math.max(SHEET_FACE_LEAST, Math.min(READ_FACE_MOST.w, Math.floor(h / 1.4)));
  return { w, h: Math.floor(w * 1.4) };
}

/** The parts of a raised card's sheet. */
export type CardSheet = {
  readonly box: Rect;
  /** The card's face at its tier. */
  readonly face: Rect;
  /** Its words: the name, the tier's line, the rules (the card's sentence) at `rulesPx`. */
  readonly words: Rect;
  readonly rulesPx: number;
  /** The card one tier up (the peek): a tap on it puts its words in `words`, and a tap on `face` puts back the card's. */
  readonly peek: Rect;
  /** Shuts the sheet (and lets go of an aimed card). */
  readonly close: Rect;
  /** The way to the card's wiki page, under the close mark. */
  readonly page: Rect;
  /**
   * Under the face, across the sheet: the words of the thing held when it is more than its card (a forge's tile: what
   * the raise costs and what the card will read), or null where the room under the face holds no title and one line.
   */
  readonly note: Rect | null;
};

/** The least room a sheet's note takes: its title at 16 px and one line of rules at 12. */
export const SHEET_NOTE_LEAST = lineH(SHEET_TITLE_PX) + lineH(RULES_LEAST);

/**
 * A raised card's sheet in `room` (the fight's `phone.sheet`; a page's whole box for a card held on the reward, the
 * trader, the forge or a drawer): the face at the left, its words beside it, the raised face, and the close mark at the
 * top right, in the corner a right thumb reaches. The words' box is the room the rules have at `SHEET_RULES_PX` (13), or
 * 12 where 13 does not hold the longest sentence (`sheetHolds`).
 */
export function phoneCardSheet(room: Rect): CardSheet {
  const face = readFace(room);
  const top = room.y + SHEET_PAD;
  const close: Rect = { x: room.x + room.w - SIDE - TAP, y: top, w: TAP, h: TAP };
  const page: Rect = { ...close, y: close.y + TAP + GAP };
  const peek: Rect = { x: close.x - GAP - face.w, y: top, w: face.w, h: face.h };
  const f: Rect = { x: room.x + SIDE, y: top, w: face.w, h: face.h };
  const words: Rect = { x: f.x + f.w + 2 * GAP, y: top, w: peek.x - 2 * GAP - (f.x + f.w + 2 * GAP), h: face.h };
  const under: Rect = { x: f.x, y: top + face.h + GAP, w: close.x + close.w - f.x, h: room.y + room.h - SHEET_PAD - (top + face.h + GAP) };
  return { box: room, face: f, words, rulesPx: SHEET_RULES_PX, peek, close, page, note: under.h >= SHEET_NOTE_LEAST ? under : null };
}

/**
 * The px the sheet's words set a card's words at, or null when they do not stand whole at the rules' least (12): its
 * name at 16 px in the display face, its tier's line at 11, then its sentence broken at spaces, every word whole.
 */
export function sheetHolds(words: Pick<Rect, "w" | "h">, name: string, text: string): number | null {
  const title = wrap(name, SHEET_TITLE_PX, words.w, "display");
  if (!title.fits) return null;
  for (const px of [SHEET_RULES_PX, RULES_LEAST]) {
    const body = wrap(text, px, words.w);
    if (body.fits && title.lines * lineH(SHEET_TITLE_PX) + lineH(TEXT_LEAST) + 4 + body.lines * lineH(px) <= words.h) return px;
  }
  return null;
}

/** The px a sheet's note sets its line at under its title, 13 or the rules' least, or null where neither holds it whole. */
export function noteHolds(note: Pick<Rect, "w" | "h">, name: string, text: string): number | null {
  const title = wrap(name, SHEET_TITLE_PX, note.w, "display");
  const holds = (px: number): boolean => {
    const body = wrap(text, px, note.w);
    return title.fits && body.fits && title.lines * lineH(SHEET_TITLE_PX) + body.lines * lineH(px) <= note.h;
  };
  return [SHEET_RULES_PX, RULES_LEAST].find(holds) ?? null;
}

/** Whether a fight's layout is a phone's (`fightLayout` on a phone's box). */
export const isPhone = (l: FightLayout): l is PhoneFightLayout => "phone" in l;

/** A figure's column on a phone (its figure's box where it has none). */
export const columnOf = (l: PhoneFightLayout, id: FigureId, fallback: Rect): Rect => l.phone.columns.find((c) => c.id === id)?.r ?? fallback;

/** The least scale a foe's line of chips draws at on a phone: its numbers at 11 px (a chip's number is 13.5 at 1). */
export const PHONE_CHIP_U = 0.82;
