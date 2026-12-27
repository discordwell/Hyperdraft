// The fight on a phone held sideways (the YARD kit, delve stage 1, 2026-12-19; DESIGN 1.1 to 1.4): the same parts as
// the desk's `fightLayout` (table.tsx), arranged for 660 by 340 to 932 by 430 CSS px, where the desk's stack of
// stage, plates, course and hand needs 433 px before a figure stands (games map, "delve").
//
// Top to bottom (the reasons are the notes' "fight"):
//   the stage, full width, Wren at the left and the foes toward the rim, each foe's blow or its one sign over its head,
//   its plate under its feet (health, Guard and its bar on one row; under it the one sign of its own rule, what it carries now,
//   and what the Work as laid leaves of it). Its other signs are listed by its column. Nothing stands over a body;
//   the course along the floor: UNDO at the left edge, the things beside the course, the blocks, WORK at the far end;
//   the hand under it, a row of tabs, each as wide as the blocks its card takes, its name whole on it;
//   the piles' one control on the belt under it, beside the pack.
// A tap on a hand card picks it up: its name and all its words stand over Wren (small.tsx), the stage in sight, and the next
// tap lays it on a block. A finger held on it opens its sheet (`phoneCardSheet`): its whole face, its words and the card a
// level higher (the peek), over the stage.
//
// Pure: no React, no DOM. `phoneFightLayout` takes what `fightLayout` takes and returns the same shape with the phone's
// own parts beside it, so the wiring branches at the top of `fightLayout` on `box.form`.

import type { DesignBox, FigureId, Rect } from "../../../../packages/shell/src/game.ts";
import { foeHeight, isHeavy, type FoeRoom } from "../foe-heights.ts";
import type { CourseBox, FightLayout, FigureShapes, Placed } from "../table.tsx";
import { POCKET, pocketed } from "../table.tsx";
import { HERO, foeFigure, toldFigure } from "../shape.tsx";
import { nameEms } from "../type.ts";
import { DEN, denW } from "../skin/den.ts";
import { BACK, BELT, LIP, PILES, STONE, WALL, cornerFoot, pilesEnd } from "../frame/room.ts";
import { FOOT, RULES_LEAST, SIDE, TAP, TEXT_LEAST, lerp, lineH, mostPx, phoneFx, phoneFy, textW, wrap } from "./rect.tsx";

// ---- the fight's measures on a phone ---------------------------------------------------------------------------------

/** The gap between the page's parts. */
export const GAP = 6;
/** The column at the page's left edge: UNDO on the course's row. */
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
 * A hand tab's height at the smallest and largest phone height: a finger's, its name in two lines at 12 px (kit stage 2: a
 * phone's Chrome is 300 tall, where a row more left the stage under its figures' floor); on a phone 390 tall and more
 * three lines and the card's sign under them, for a name on one block of a full hand.
 */
export const TAB_H = { short: TAP, tall: 64 } as const;
/** The gap between two tabs; and in a hand so full that its row would scroll with it: 2026-12-26, fourteen cards with every keepsake held, and the last was cut at the page's edge (BRIEF 5.193). */
const TAB_GAP = 4, TAB_CLOSE = 1;
/**
 * A plate's height: the shell's phone plate (ui/plate/Plate.tsx: health and its bar in one row, a tap's height at least),
 * the foe's line under them (fight.tsx `FoeLine`); what they cannot hold is in the figure's words, a tap on its column away.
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
const FOE_PLATE_LEAST = 80;
export const FOE_SLOT = { least: FOE_PLATE_LEAST + FOE_GAP, comfy: 100, most: 260 } as const;
export const FOE_PLATE_MOST = 180;
/** The room an intent's chips take over a foe's head (chips at 0.8: 21 px, and the unread stamp's 22), and its gap. */
export const INTENT_H = 24;
export const INTENT_ROOM = 4 + INTENT_H + 2;
/**
 * With Names on, an intent's chip writes its name under it and on a phone stands a finger's height, its name inside
 * (the shell's `chipRoom` keeps no negative margins with names): its room over a foe's head then. Regression
 * (delve-merge, 2026-12-20): the layout kept the chip's room without names, and at 750 by 340 a foe's "Hidden" stood
 * 14 px over the stage's top, on the deck's button of then.
 */
export const INTENT_NAMED_H = TAP;
/** The unread stamp's height at a head's scale of 1 (the shell's `UnreadStamp`: 28 a scale), the tallest intent drawn. */
const STAMP_H = 28;
/**
 * Without Names an intent's chip is drawn 26 px high, the unread stamp 28 (the shell's `UnreadStamp`), each pressed in a
 * tap's height round it (the shell's `chipRoom`): the stamp's press reaches this far over the row's foot, half the tap
 * past its ink. Regression (delve-merge, 2026-12-20; the phone checks): kept to its ink's room, a tall foe's chip took
 * the foot of what stood over the stage from a finger. Regression (delve-wiki, 2026-12-21): kept to a chip's 26, the
 * stamp's press stood 1 px past the stage's top.
 */
const INTENT_PRESS_TOP = (STAMP_H + TAP) / 2;
/** The room over a foe's head its intent takes, by Names: its press under the page's top. */
export const intentRoom = (names: boolean): number => 4 + (names ? INTENT_NAMED_H + 2 : INTENT_PRESS_TOP);
/**
 * One mark of a foe's intent as its row reckons it: its number's digits (0: none), the hits of a blow that lands more
 * than once ("2×": its digits, 0 for one hit), and the letters of its name where Names prints it.
 */
export type HeadMark = { readonly digits: number; readonly hits: number; readonly name: number; /** It has a second glyph after its number. */ readonly ends?: true };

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
const HEAD_MARK = { glyph: 20, frame: 13, gap: 2, px: 18, hitsPx: 12.6, plate: 11, joined: 4 } as const;
/**
 * A row by form: the least a mark is wide (a finger's on a phone), the room between two, the size of a name under one
 * (a desk's is skin.tsx `NAMED_PX`: this file reads no look), and whether a row too wide for
 * its place is joined. A mouse reads each mark by its own hover, so a desk's row only shrinks.
 */
const HEAD_FORM = { phone: { least: TAP, gap: 0, joins: true, namePx: TEXT_LEAST }, desk: { least: 0, gap: 6, joins: false, namePx: 12.6 } } as const;
type HeadForm = keyof typeof HEAD_FORM;
/** The least a foe's marks shrink: a number never under a phone's text. */
export const HEAD_U_LEAST = TEXT_LEAST / HEAD_MARK.px;
/** The room between two foes' rows. */
export const HEAD_GAP = 2;

const markInk = (m: HeadMark): number => HEAD_MARK.glyph + (m.digits > 0 ? HEAD_MARK.gap + textW(m.digits, HEAD_MARK.px, "digits") + (m.hits > 0 ? textW(m.hits + 1, HEAD_MARK.hitsPx, "digits") : 0) : 0) + (m.ends === true ? HEAD_MARK.gap + HEAD_MARK.glyph : 0);

/** A row's width as it is drawn. */
export function headWidth(marks: readonly HeadMark[], row: HeadRow, form: HeadForm): number {
  if (marks.length === 0) return 0;
  const { least, gap, namePx } = HEAD_FORM[form];
  if (row.joined) return row.u * (HEAD_MARK.plate + marks.reduce((w, m) => w + markInk(m), 0) + (marks.length - 1) * HEAD_MARK.joined);
  return marks.reduce((w, m) => w + Math.max(least, row.u * (HEAD_MARK.frame + markInk(m)), textW(m.name, namePx)), 0) + (marks.length - 1) * gap * row.u;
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
const HERO_SHARE = 0.78;
const FOE_SHARE = 0.68;
const FOE_SPREAD = 1.15;
const COMMON_PACK = 3;
const TOLD_STEP = 0.5;
/**
 * How wide one of `told` figures waiting past the light may stand, and how far in from the one before it each later one
 * does: half a figure in the rim's own room `inner`, or side by side where the line keeps empty places (`kept`) for those
 * who will come in (2026-12-23: the Hound and the Lamp-eater that wait beside the Lamp-thief lay in the dark as one beast).
 */
export function waitingApart(told: number, inner: number, kept: number): { readonly w: number; readonly step: number } {
  const packed = inner / (1 + TOLD_STEP * Math.max(0, told - 1)), each = (inner + kept) / Math.max(1, told);
  if (told <= 1 || each <= packed) return { w: packed, step: packed * TOLD_STEP };
  const w = Math.min(inner, each);
  return { w, step: Math.min(w * 1.06, (inner + kept - w) / (told - 1)) };
}
const EXIT_SLIDE = 30;

/**
 * Where the chips over the waiting figures stand, each given its own figure's head: one over the other, `step` apart,
 * all of them over the highest head, whose own is the lowest. The figures stand half behind each other, so a chip at a
 * lower head lay on the body beside it (2026-12-23, as asked: "one over the other above BOTH heads, or beside them, never
 * on a body"). Regression (a player's notes on a Hard run, 2026-12-22): the chip of a wolf in front of a Mender, twice
 * its height, lay on the Mender's own and hid it.
 */
export function chipsApart(heads: readonly number[], step: number): readonly number[] {
  const out = [...heads], top = Math.min(...heads);
  heads.map((_, k) => k).sort((a, b) => heads[a]! - heads[b]! || a - b).forEach((i, k) => (out[i] = top - k * step));
  return out;
}
/** The line over a waiting figure's chip, its name or its count of turns (fight.tsx `Told`). */
export const TOLD_LINE_H = 17;
/** The line under it with Names on, its symbol's name. */
const TOLD_NAME_H = 14;
/** As many who wait as have a second line; more have one each. */
const TOLD_LINED = 2;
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
const phoneHitRoom = (w: number, h: number): number => (26 / 78) * h + (34 * 2 + 5) * (w / 1440);

// ---- the shape ----------------------------------------------------------------------------------------------------

/** What a tap on a figure opens: its words and every chip's on it. A figure's column is its intent, figure and plate. */
export type Column = { readonly id: FigureId; readonly r: Rect };

/** The phone's own parts of the fight, beside the desk's shape. */
export type PhoneFightParts = {
  /** The three piles' one control on the belt. */
  readonly piles: Rect;
  /** Each figure's column, Wren first: one tap opens its words (rule 1). The rim is the told arrivals' one column. */
  readonly columns: readonly Column[];
  /** The room a raised card stands in: everything over the course; the course and the hand stay live. */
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
  /** Whether those who wait have one line each, one under the other: more than two of them, or two whose symbols' names have no room. */
  readonly toldSlim: boolean;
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

  // The bottom band, from the foot up: the hand's row, then the course's.
  const tabH = Math.round(lerp(TAB_H.short, TAB_H.tall, fy));
  const handBottom = H - BELT.phone - LIP.phone;
  const handTop = handBottom - tabH;
  const workW = Math.round(lerp(WORK_W.narrow, WORK_W.wide, fx));
  // Where the corner's stones reach down to the course, Work stands beside them.
  const highest = handTop - GAP - Math.floor(lerp(BLOCK.short, BLOCK.tall, fy)) - MARKS_H;
  const workX = W - (highest < cornerFoot("phone") ? STONE.phone.w + 2 : WALL.phone + 6) - workW;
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
  // A card is as wide as its blocks, so the hand has the row to the page's edge and Work stands beside the course.
  const work: Rect = { x: workX, y: course.y, w: workW, h: MARKS_H + block };
  const beside: Rect = { x: besideX, y: course.y, w: BESIDE_W, h: MARKS_H + block };
  const undo: Rect = { x: SIDE, y: course.y, w: LEFT_W, h: MARKS_H + block };
  const piles: Rect = { x: W - pilesEnd("phone"), y: H - TAP, w: 3 * PILES.phone.w, h: TAP };
  // On the lowest phones the corner's stones reach down to it: it ends before them.
  const hand: Rect = { x: 6, y: handTop, w: W - (handTop < cornerFoot("phone") ? STONE.phone.w - 2 : WALL.phone) - 12, h: tabH };

  // The plates under the feet, and the stage over them.
  // Names on adds no line on a phone: a tap on a figure's column lists every chip by name with its words (stage 2: a
  // line more left the stage under its figures' floor on a phone's Chrome, 300 tall).
  const plateH = PLATE_H;
  const plateTop = course.y - 4 - plateH - (shapes.lies === true ? BACK.phone : 0);
  const ground = plateTop - 4;
  const stage: Rect = { x: 0, y: 0, w: W, h: plateTop };
  const figRoom = ground;
  const place = (id: FigureId, x: number, height: number, plateW: number): Placed => ({
    id,
    feet: { x, y: ground },
    height,
    plate: { x: Math.round(x - plateW / 2), y: plateTop, w: Math.round(plateW), h: plateH },
    intent: { x, y: ground - height - 4 },
  });
  const rimW = Math.round(Math.max(W * 0.085, RIM_LEAST));
  // Who waits in it stands clear of the corner's stones; on his way out he slides under them.
  const slide = Math.ceil((EXIT_SLIDE * W) / 1440);
  const rim: Rect = { x: W - Math.max(WALL.phone + GAP, STONE.phone.w - slide) - rimW, y: 0, w: rimW, h: ground };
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
  const common = Math.min(slot, (to - from) / Math.max(most, COMMON_PACK));
  const holds: FoeRoom = { tallest: figRoom - intentRoom(names), her: heroH, standIn: foeH };
  const hero = place(HERO, heroX, heroH, HERO_PLATE_W);
  const figures: Placed[] = [{ ...hero, plate: { ...hero.plate, x: heroPlateX } }, ...foes.map((uid, i) => place(foeFigure(uid), first + i * slot, foeHeight(shapes, i, (isHeavy(shapes, i) ? slot : common) * FOE_SPREAD, holds), plateW))];
  const inner = rimW - slide - 2;
  const apart = waitingApart(told, inner, (k - foes.length) * slot);
  // Two who wait leave room over the taller one for both their chips, and the line over each (2026-12-24: a thin one had none).
  const theirs = told === TOLD_LINED && !names ? [0, 1].reduce((sum, i) => sum + TOLD_CHIP_H + (shapes.lined?.[i] === true ? TOLD_LINE_H : 0), 0) : 0;
  const waiting: Placed[] = Array.from({ length: told }, (_, i) => {
    const height = Math.round(Math.min(foeH * 0.7, ground - 4 - theirs, apart.w / Math.max(0.1, shapes.told?.[i] ?? 1)));
    const p = place(toldFigure(i), rim.x + inner - apart.w / 2 - i * apart.step, height, rimW);
    return p;
  });
  // Two who wait have a line of their own over their chips where the page has room for it, or their symbols' names under
  // them (2026-12-23: two who join a fight on turn two lay one over the other, name and turn). The one on top needs room for
  // a line only where he has one. More than two stand one under the other in one line each and with no name, the soonest on
  // top (as asked, 2026-12-24: at 667 by 331 one's name lay on another's chip, and that on the third's); so do two whose
  // symbols' names have no room.
  const heads = waiting.map((p) => p.intent.y), toldSlim = told > TOLD_LINED || (names && Math.min(...heads) < told * (TOLD_CHIP_H + TOLD_NAME_H)), high = (lined: boolean | undefined): number => TOLD_CHIP_H + (toldSlim ? 0 : names ? TOLD_NAME_H : lined === true ? TOLD_LINE_H : 0);
  const onTop = heads.reduce((at, y, i) => (y >= heads[at]! ? i : at), 0), tall = high(shapes.lined?.includes(true));
  const step = Math.min(tall + 4, Math.max(toldSlim || names ? tall : TOLD_CHIP_H + 4, (Math.min(...heads) - high(shapes.lined?.[onTop])) / Math.max(1, told - 1)));
  const soonest = waiting.map((_, i) => i).sort((a, b) => (shapes.soon?.[a] ?? 0) - (shapes.soon?.[b] ?? 0) || a - b), foot = Math.max(Math.min(...heads), TOLD_CHIP_H + (told - 1) * step);
  const chips = toldSlim ? waiting.map((_, i) => ({ x: rim.x + rim.w, y: foot - (told - 1 - soonest.indexOf(i)) * step })) : chipsApart(heads, step).map((y, i) => ({ x: waiting[i]!.intent.x, y: Math.max(high(shapes.lined?.[i]), y) }));

  const rimLeft = Math.min(rim.x, rim.x + inner - apart.w - (told - 1) * apart.step);
  // What a tap on a figure opens: from its intent's chips to its plate's foot, a finger wide at least, and never past the
  // course's top, where the blocks' marks are read: a foe's plate reaches into their row on a short phone (verify-r1).
  const columns: Column[] = [
    ...figures.map((f): Column => {
      const w = Math.max(f.plate.w, TAP);
      const top = Math.max(0, f.id === HERO ? f.feet.y - f.height : f.intent.y - (names ? INTENT_NAMED_H : INTENT_H));
      return { id: f.id, r: { x: Math.round(f.plate.x + (f.plate.w - w) / 2), y: top, w, h: Math.min(f.plate.y + f.plate.h, course.y) - top } };
    }),
    ...(told > 0 ? [{ id: "rim" as FigureId, r: { ...rim, x: rimLeft, w: Math.min(rim.x + rim.w, W - STONE.phone.w) - rimLeft } }] : []),
  ];

  // The raised card's room: over the course, from the page's top to the marks' row.
  const sheet: Rect = { x: 0, y: 0, w: W, h: course.y - 2 };

  return {
    size: box.size,
    stage,
    ground,
    bandTop: handTop,
    figures,
    told: waiting.map((p, i) => ({ ...p, intent: chips[i]! })),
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
    phone: { piles, columns, sheet, courseView, scrolls, blocks: n, tabH, plateH, toldSlim },
  };
}

/**
 * Where a refused lay's words stand on a phone: over the stage, above the plates, centred on
 * the block, inside the page (fight.tsx `refusalBox` stands them over the forecast's marks on the desk). Two lines at 13
 * px. Regression (delve-merge, 2026-12-20; the second touch player at 932): they stood in the plates' row, and on the
 * blocks at the left hid Wren's plate, her health and what the course will leave her. `clear`: a card picked up, whose words they stand beside.
 * They end before the corner's stones. Regression (2026-12-24): "Lay it on a block." ran under them, its sheet cut at the page's edge.
 */
export function phoneRefusal(l: Pick<FightLayout, "course" | "size" | "figures" | "hand">, block: number, point?: { readonly x: number; readonly y: number }, clear: Rect | null = null): Rect {
  const left = clear === null ? SIDE : clear.x + clear.w + GAP, right = l.size.w - STONE.phone.w - GAP, w = Math.min(300, right - left);
  const mid = point?.x ?? l.course.x + block * (l.course.block + l.course.gap) + l.course.block / 2;
  const h = 2 * lineH(13) + 8;
  const plates = Math.min(l.course.y, ...l.figures.map((f) => f.plate.y));
  // A card let go away from every block (the lane's `refusalBox`): its words over the point, clear of the finger and of
  // the card flying back from there, inside the page, and of the hand's other cards; under the point where the page leaves no room over it.
  const above = point === undefined ? 0 : Math.min(point.y - AWAY_OVER, l.hand.y - GAP) - h;
  const y = point === undefined ? plates - GAP - h : above >= GAP ? above : Math.min(point.y + AWAY_OVER, l.size.h - FOOT - h);
  return { x: Math.round(Math.max(left, Math.min(mid - w / 2, right - w))), y: Math.max(GAP, y), w, h };
}

/** How far over the point a card was let go its words stand on a phone: a fingertip's room and the card's lift. */
const AWAY_OVER = TAP;

// ---- the hand: a row of tabs ---------------------------------------------------------------------------------------

/** A card's name on its tab: on one line, as asked (2026-12-24), as large as the row has room for, one size on all of it. */
const TAB_NAME = { most: 16, least: TEXT_LEAST, line: 1.15 } as const;
export const TAB_PAD = 4;
/** Over and under them. */
export const TAB_PAD_Y = 3;

/** The hand's tabs: where each card's tab stands in the hand's rect (relative to it), and how they were fitted. */
export type HandTabs = { readonly slots: readonly Rect[]; readonly px: number; readonly lh: number; readonly scrolls: boolean; readonly span: number; /** How tall the first thing a card does stands under its name, in px; 0 where the names take the room. */ readonly first: number; /** The room at a tab's sides, inside its border. */ readonly pad: number };

/** The least and the most a tab says the first thing its card does at (2026-12-23: a phone's hand said names only, and a card held had to be opened to know what it does). */
const TAB_FIRST = { least: TEXT_LEAST, most: 20 } as const;

/** A tab's border, a side (hand.tsx `Tab`). */
const TAB_BORDER = 2;
/** How a hand's names are set: their size, a line's height, and that of the first thing a card does under it. */
type Setting = Pick<HandTabs, "px" | "lh" | "first" | "pad">;
/** The least width of the tab a name stands on as it is set. */
const nameNeed = (name: string, t: Pick<Setting, "px" | "pad">): number => Math.max(TAP, Math.ceil(nameEms(name) * t.px + 1) + 2 * (t.pad + TAB_BORDER));

/**
 * Each hand card's tab, left to right in the hand's rect (relative to it): as wide as the blocks its card takes, one, two
 * or three (as asked, 2026-12-23), a finger's width a block at least, all in one row. Its name stands whole on it, on one
 * line, with the first thing its card does under it (as asked, 2026-12-23: a tab says its name and that): at the largest
 * size at which the row has room for them all. In a full hand a tab whose name needs more than its blocks has it from the
 * others; where even that has no room the tabs stand close, and only then the row scrolls (`scrolls`): no name is ever cut. For a player
 * who has the text `larger` its names stand as much larger as the row holds them all, and what is under them stands no smaller than at normal.
 */
export function phoneHandSlots(l: Pick<FightLayout, "hand">, names: readonly string[], takes: readonly number[], larger = 1): HandTabs {
  const tabs = tabsApart(TAB_GAP, l, names, takes, larger);
  return tabs.scrolls ? tabsApart(TAB_CLOSE, l, names, takes, larger) : tabs;
}
function tabsApart(gap: number, l: Pick<FightLayout, "hand">, names: readonly string[], takes: readonly number[], larger: number): HandTabs {
  const blocks = takes.reduce((a, n) => a + n, 0), high = l.hand.h - 2 * (TAB_PAD_Y + TAB_BORDER), room = l.hand.w - (names.length - 1) * gap;
  const set = (px: number, pad: number): Setting => ({ px, pad, lh: Math.ceil(px * TAB_NAME.line), first: Math.min(Math.floor(TAB_FIRST.most * larger), high - Math.ceil(px * TAB_NAME.line)) });
  if (names.length === 0) return { slots: [], ...set(TAB_NAME.most, TAB_PAD), scrolls: false, span: 0 };
  const all: Setting[] = [];
  const least = Math.min(TAB_FIRST.most, set(TAB_NAME.most, TAB_PAD).first);
  for (let px = Math.floor(2 * TAB_NAME.most * larger) / 2; px >= TAB_NAME.least; px -= 0.5) if (px <= TAB_NAME.most || set(px, TAB_PAD).first >= least) all.push(set(px, px > 12 ? TAB_PAD : TAB_PAD / 2));
  const wide = (n: number, one: number): number => n * (one + gap) - gap;
  const widths = (t: Setting, one: number): readonly number[] => takes.map((n, i) => Math.max(wide(n, one), nameNeed(names[i]!, t)));
  const sum = (w: readonly number[]): number => w.reduce((a, b) => a + b, 0);
  const t = all.find((t) => sum(widths(t, TAP)) <= room) ?? all.at(-1)!;
  // The blocks as wide as a row set so leaves them.
  let one = Math.max(TAP, Math.min(TAB_BLOCK_MOST, (l.hand.w + gap) / blocks - gap));
  while (one > TAP && sum(widths(t, one)) > room) one = Math.max(TAP, one - 0.5);
  const own = widths(t, one), span = sum(own) + (names.length - 1) * gap, scrolls = span > l.hand.w + 0.5;
  let x = scrolls ? 0 : (l.hand.w - span) / 2;
  const slots = own.map((w) => {
    const r = { x: Math.round(x), y: 0, w: Math.floor(w), h: l.hand.h };
    x += w + gap;
    return r;
  });
  return { slots, ...t, scrolls, span };
}
/** `phoneHandSlots` with the first `kept` cards in the pocket (table.tsx `pocketed`); null: there is none. */
export function phoneHandPlaces(l: Pick<FightLayout, "hand">, names: readonly string[], takes: readonly number[], kept: number | null, larger = 1): HandTabs & { readonly pocket: Rect | null } {
  let tabs = phoneHandSlots(l, names, takes, larger);
  const { spots, pocket } = pocketed(takes, kept, POCKET.phone, (of, less) => (tabs = phoneHandSlots({ hand: { ...l.hand, w: l.hand.w - less } }, of.length > names.length ? ["", ...names] : names, of, larger)).slots);
  return { ...tabs, slots: spots, pocket };
}
/** The most a block of the hand is wide on a phone. */
const TAB_BLOCK_MOST = 96;

// ---- a raised card: its face, its words and its raised face ----------------------------------------------------------

/** The least a card face offered on a page is wide: the shell's card face stops drawing as narrow at 136 (Card.tsx `NARROW_UNDER`). */
export const READ_FACE_LEAST = 136;
/**
 * The least a raised card's face is wide in its sheet: its words stand beside it at 13 px, so on the shortest phone (300
 * tall, a phone's Chrome) the face is the picture of the card, drawn narrow, and the words are read beside it.
 */
export const SHEET_FACE_LEAST = 92;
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
 * name at 16 px in the display face, its tier's line at 11, then its sentence broken at spaces, every word whole. `more`:
 * the player has the words larger by that share, and all three are, as far as they stand whole.
 */
export function sheetHolds(words: Pick<Rect, "w" | "h">, name: string, text: string, more = 0): number | null {
  const holds = (px: number): boolean => {
    const { title, tier } = sheetTitles(px), named = wrap(name, title, words.w, "display"), body = wrap(text, px, words.w);
    return named.fits && body.fits && named.lines * lineH(title) + lineH(tier) + 4 + body.lines * lineH(px) <= words.h;
  };
  return mostPx(SHEET_RULES_PX, more, holds) ?? (holds(RULES_LEAST) ? RULES_LEAST : null);
}

/** The name and the tier's line over a sheet's words at `px`: larger where those are larger than their size. */
export function sheetTitles(px: number): { readonly title: number; readonly tier: number } {
  const k = Math.max(1, px / SHEET_RULES_PX);
  return { title: SHEET_TITLE_PX * k, tier: TEXT_LEAST * k };
}

/** The px a sheet's note sets its line at under its title, 13 (`more`: larger by that share, as far as it holds) or the rules' least, or null where neither holds it whole. */
export function noteHolds(note: Pick<Rect, "w" | "h">, name: string, text: string, more = 0): number | null {
  const holds = (px: number): boolean => {
    const { title } = sheetTitles(px), named = wrap(name, title, note.w, "display"), body = wrap(text, px, note.w);
    return named.fits && body.fits && named.lines * lineH(title) + body.lines * lineH(px) <= note.h;
  };
  return mostPx(SHEET_RULES_PX, more, holds) ?? (holds(RULES_LEAST) ? RULES_LEAST : null);
}

/** Whether a fight's layout is a phone's (`fightLayout` on a phone's box). */
export const isPhone = (l: FightLayout): l is PhoneFightLayout => "phone" in l;

/** A figure's column on a phone (its figure's box where it has none). */
export const columnOf = (l: PhoneFightLayout, id: FigureId, fallback: Rect): Rect => l.phone.columns.find((c) => c.id === id)?.r ?? fallback;
