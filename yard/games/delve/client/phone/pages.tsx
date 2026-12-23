// Every page but the fight on a phone held sideways (the YARD kit, delve stage 1, 2026-12-19; DESIGN 1.1 to 1.4), and
// the fight's page drawn whole from its layout (`phoneFightPage`). One function a page, each returning the page's parts
// as labelled rectangles (rect.tsx `Part`), what the tests hold to the phone's rules and the wireframes draw; a page's
// own numbers (where the map's stops stand, whether a row scrolls) stand beside its parts.
//
// The pages share one plan, in the room her frame leaves (../frame/room.ts `phoneRoom`): what the page is about at the left and in the
// middle; a column at the right (`COL_W`) holding what the right thumb presses, its way on at the foot (Skip, Leave) and
// the forge over it where the desk draws one. Pure: no React, no DOM.

import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import { BELT, LIP, NARROW, PAST, PILES_ON_BELT, STONE, phoneRoom } from "../frame/room.ts";
import { FOOT, SIDE, TAP, lineH, part, textW, wrap } from "./rect.tsx";
import type { Page, Part } from "./rect.tsx";
import type { PairBox } from "../pair.tsx";
import { STRIP } from "../listed.tsx";
import { EAVES } from "../skin/bunkhouse.ts";
import { ROWS } from "../skin/digs.ts";
import { CRUSHER, HONESTY, type CartAt } from "../skin/stall.ts";
import { GAP, phoneCardSheet, phoneHandSlots, READ_FACE_LEAST, READ_FACE_MOST, SHEET_FACE_LEAST } from "./fight.tsx";
import type { PhoneFightLayout } from "./fight.tsx";

// ---- her frame --------------------------------------------------------------------------------------------------------

/** What of her frame (../frame/frame.tsx) lies over a page `size` large: the belt and the pack on it, the two stones, and the rock under them, pressed down to `depthTo`. */
function frameParts({ w, h }: Size, depthTo = Infinity): readonly Part[] {
  const { w: sw, h: sh } = STONE.phone, belt = BELT.phone + LIP.phone, x = w - sw;
  return [
    part("belt", "area", { x: 0, y: h - belt, w, h: belt }),
    part("deck", "control", { x: w - PILES_ON_BELT.right, y: h - belt, w: PILES_ON_BELT.right, h: belt }, { in: "belt", px: 19 }),
    ...["settings", "rules"].map((name, i) => part(name, "control", { x, y: 1 + i * sh, w: sw, h: sh })),
    part("depth", "control", { x, y: 1 + 2 * sh, w: sw, h: Math.min(h - belt, depthTo) - 1 - 2 * sh }),
  ];
}

// ---- a popout --------------------------------------------------------------------------------------------------------

/** A popout's width on a phone, and its close mark's (DESIGN 1.1 rule 1). */
export const POPOUT_W = 300;

/**
 * Where a pinned popout stands for a thing at `anchor` (rule 1): over it where the room over it holds `h`, else under
 * it, else at the box's top; its left edge over the anchor's, inside the box; its close mark at its top right. A popout
 * taller than the box scrolls inside it.
 */
export function phonePopout(anchor: Rect, size: Size, h: number): { readonly box: Rect; readonly close: Rect; readonly scrolls: boolean } {
  const w = Math.min(POPOUT_W, size.w - 2 * SIDE);
  const most = size.h - 2 * FOOT;
  const height = Math.min(h, most);
  const y = anchor.y - GAP - height >= FOOT ? anchor.y - GAP - height : anchor.y + anchor.h + GAP + height <= size.h - FOOT ? anchor.y + anchor.h + GAP : FOOT;
  const x = Math.max(SIDE, Math.min(anchor.x + anchor.w / 2 - w / 2, size.w - SIDE - w));
  const box: Rect = { x: Math.round(x), y: Math.round(y), w, h: height };
  return { box, close: { x: box.x + box.w - TAP, y: box.y, w: TAP, h: TAP }, scrolls: h > most };
}

// ---- the fight's page, whole -------------------------------------------------------------------------------------

/** What the fight's page holds at the moment, besides its layout. */
export type FightNeeds = { /** Its cards' names, and how many blocks each takes. */ readonly hand: readonly string[]; readonly takes: readonly number[]; readonly raised: boolean };

/** The fight's page as parts, from its phone layout: what the tests hold and the wireframes draw. */
export function phoneFightPage(l: PhoneFightLayout, need: FightNeeds): Page & { readonly handScrolls: boolean } {
  const { size } = l;
  const parts: Part[] = [...frameParts(size, l.course.y - GAP)];
  // The stage is the picture behind the figures: a layer under the page's parts.
  parts.push(part("stage", "picture", l.stage, { layer: -1 }));
  for (const c of l.phone.columns) {
    const f = l.figures.find((x) => x.id === c.id);
    parts.push(part(`${c.id} column`, "explain", c.r));
    if (f !== undefined) {
      parts.push(part(`${c.id} plate`, "words", f.plate, { in: `${c.id} column`, px: 12 }));
      if (c.id !== "hero") parts.push(part(`${c.id} intent`, "words", { x: f.intent.x - 22, y: f.intent.y - 24, w: 44, h: 24 }, { in: `${c.id} column`, px: 12 }));
    }
  }
  parts.push(part("course", "area", l.phone.courseView));
  // The blocks the course's window shows whole; a longer course scrolls in it.
  const n = Math.min(l.phone.blocks, Math.floor((l.phone.courseView.w + l.course.gap + 0.5) / (l.course.block + l.course.gap)));
  for (let i = 0; i < n; i++) {
    const x = l.course.x + i * (l.course.block + l.course.gap);
    parts.push(part(`block ${i + 1}`, "control", { x, y: l.course.y + l.course.marks, w: l.course.block, h: l.course.block }, { in: "course" }));
    parts.push(part(`marks ${i + 1}`, "words", { x, y: l.course.y, w: l.course.block, h: l.course.marks }, { in: "course", px: 11 }));
  }
  parts.push(part("beside", "explain", l.beside));
  parts.push(part("undo", "control", l.undo));
  parts.push(part("work", "control", l.work, { px: 16 }));
  parts.push(part("piles", "control", l.phone.piles, { in: "belt", px: 12 }));
  parts.push(part("hand", "area", l.hand));
  const tabs = phoneHandSlots(l, need.hand, need.takes);
  tabs.slots.forEach((r, i) => {
    const at = { x: l.hand.x + r.x, y: l.hand.y + r.y, w: r.w, h: r.h };
    // A tab scrolled past the hand's window stands outside it: the wireframes draw it, the tests read the window.
    if (at.x + at.w <= l.hand.x + l.hand.w + 0.5) parts.push(part(`tab ${i + 1}`, "control", at, { in: "hand", px: tabs.px }));
  });
  if (need.raised) parts.push(...sheetParts(phoneCardSheet(l.phone.sheet), 2));
  return { size, parts, handScrolls: tabs.scrolls };
}

/** A raised card's sheet as parts, on `layer`. */
export function sheetParts(s: ReturnType<typeof phoneCardSheet>, layer: number): Part[] {
  return [
    part("sheet", "area", s.box, { layer }),
    part("face", "picture", s.face, { in: "sheet", layer }),
    part("words", "words", s.words, { in: "sheet", layer, px: s.rulesPx, rules: true }),
    part("peek", "control", s.peek, { in: "sheet", layer }),
    part("close", "control", s.close, { in: "sheet", layer }),
    part("page", "control", s.page, { in: "sheet", layer, px: 14 }),
    ...(s.note === null ? [] : [part("note", "words", s.note, { in: "sheet", layer, px: s.rulesPx, rules: true })]),
  ];
}

// ---- the right column: the forge and the way on --------------------------------------------------------------------

/** The right column's width: a forge tile and the slab's room round it. */
export const COL_W = 156;
/** A card of the forge in a phone's column (forge.tsx), the least of it that shows; and in the row at a won fight's foot, its name over two lines of its words. */
export const TILE = { w: 140, h: 52 } as const;
export const ROW_TILE = 60;
/** The most room the forge's cards take in the column of a phone too short for that row: one of them whole. */
const BESIDE = 124;
/** The most a won fight gives, one mark each: health, gold and three ores. */
const GAINS_MOST = 5;
/** The forge's head: its line ("Raise a card with ore.") in two lines at 12 px. */
export const FORGE_HEAD = 2 * lineH(12) + 4;
/** The least room the forge stands in: its head and the room round it. */
export const FORGE_LEAST = 4 + FORGE_HEAD + 4;
const TILE_GAP = 4;

/** The forge in the column's room `r`: its slab, its head, as many tiles as stand whole; the rest scroll. */
function forgeParts(r: Rect, tiles: number): { readonly parts: Part[]; readonly scrolls: boolean } {
  // A column too short for the forge's head scrolls down to it; one too short for a tile under the head (the opening's
  // lines over the forge on a short phone) shows the head, which says what a raise takes here, its tiles scrolling under.
  if (r.h < FORGE_LEAST) return { parts: [], scrolls: tiles > 0 };
  // The head alone is the forge's whole room then, so no tile stands cut at its foot.
  if (r.h < FORGE_LEAST + TILE.h + 4) return { parts: [part("forge", "area", { ...r, h: FORGE_LEAST }), part("forge head", "words", { x: r.x + 8, y: r.y + 4, w: r.w - 16, h: FORGE_HEAD }, { in: "forge", px: 12 })], scrolls: tiles > 0 };
  const parts: Part[] = [part("forge", "area", r), part("forge head", "words", { x: r.x + 8, y: r.y + 4, w: r.w - 16, h: FORGE_HEAD }, { in: "forge", px: 12 })];
  const top = r.y + 4 + FORGE_HEAD + 4;
  const fit = Math.max(0, Math.floor((r.y + r.h - 4 - top + TILE_GAP) / (TILE.h + TILE_GAP)));
  for (let i = 0; i < Math.min(fit, tiles); i++) parts.push(part(`tile ${i + 1}`, "control", { x: r.x + (r.w - TILE.w) / 2, y: top + i * (TILE.h + TILE_GAP), w: TILE.w, h: TILE.h }, { in: "forge", px: 12 }));
  return { parts, scrolls: tiles > fit };
}

/** The ways on at the column's foot (Skip, Leave, a leftover action each), from the foot up; returns their top. */
function wayParts(col: Rect, names: readonly string[]): { readonly parts: Part[]; readonly top: number } {
  const parts: Part[] = [];
  let y = col.y + col.h;
  for (const name of [...names].reverse()) {
    y -= TAP;
    parts.push(part(name, "control", { x: col.x, y, w: col.w, h: TAP }, { px: 14 }));
    y -= GAP;
  }
  return { parts, top: names.length === 0 ? col.y + col.h : y + GAP };
}

/** What stands over the ways on in the column: from its top to a gap over the ways, or to its foot with none. */
const over = (col: Rect, ways: { readonly parts: readonly Part[]; readonly top: number }, top = col.y): Rect => ({ x: col.x, y: top, w: col.w, h: ways.top - (ways.parts.length > 0 ? GAP : 0) - top });

/** The column's room: right of the page, from its top to its foot. */
const column = (size: Size): Rect => ({ x: size.w - SIDE - COL_W, y: GAP, w: COL_W, h: size.h - FOOT - GAP });

/** The page's room left of the column. */
const content = (size: Size, col: boolean): Rect => ({ x: SIDE, y: GAP, w: (col ? size.w - SIDE - COL_W - GAP : size.w - SIDE) - SIDE, h: size.h - FOOT - GAP });

// ---- the act's map, across ------------------------------------------------------------------------------------------

/** The map's stops on a phone: a finger's size at least, the desk's 60 at most; a stop's own marks under it. */
export const MAP_STOP = { least: TAP, most: 56 } as const;
export const UNDER_H = 16;
/** How much wider the boss's column is than another's, in columns. */
export const HALL_MORE = 0.6;

/**
 * The act's map drawn across (the shell's RunMap draws it up or down: ask the shell for "across", or the game draws its
 * own): the house at the left, each row a column, the boss's at the right, the stops of a row spread down its column.
 * Seven rows of 44 px stops do not stand down a phone's 230 px map, but stand across its 470 to 760.
 */
export function phoneMapGeometry(rows: number, widest: number, box: Rect): { readonly stop: number; readonly under: boolean; at(row: number, i: number, n: number): { readonly x: number; readonly y: number } } {
  // The boss's column is the wider one, for his hall.
  const cw = box.w / (Math.max(1, rows) + HALL_MORE), mid = (row: number): number => (row + 0.5 + (row === rows - 1 ? HALL_MORE / 2 : 0)) * cw;
  const ch = box.h / Math.max(1, widest);
  // A map too short for a stop and its marks under it (a phone's Chrome, 300 tall) drops the marks: a harder stop wears
  // its mark on its corner and says what it pays in its words, a tap away.
  const under = ch >= MAP_STOP.least + UNDER_H + 4;
  const stop = Math.max(MAP_STOP.least, Math.min(MAP_STOP.most, cw * 0.6, under ? ch - UNDER_H - 4 : ch - 2));
  const lift = under ? UNDER_H / 2 : 0;
  return { stop, under, at: (row, i, n) => ({ x: box.x + mid(row), y: box.y + ((i + 0.5) * box.h) / Math.max(1, n) - lift }) };
}

/** The run page's needs: the forge's tiles, the leftover actions, and the map's rows and widest row. */
export type RunNeeds = { readonly tiles: number; readonly leftover: number; readonly rows: number; readonly widest: number };

/** The run page: the place's name, the act's map across under it, the forge in the column. */
export function phoneRunLayout(size: Size, need: RunNeeds): Page & { readonly map: Rect; readonly stop: number; readonly under: boolean; readonly at: (row: number, i: number, n: number) => { readonly x: number; readonly y: number }; readonly forgeScrolls: boolean } {
  const col = column(size);
  const ways = wayParts(col, Array.from({ length: need.leftover }, (_, i) => `leftover ${i + 1}`));
  const forge = forgeParts(over(col, ways), need.tiles);
  const c = content(size, true);
  // The place's name on its slab with its dark's line, a tap's height: its words (what the digging is for) are a tap away (rule 1).
  const head: Rect = { x: c.x, y: c.y, w: Math.min(430, c.w), h: TAP };
  const map: Rect = { x: c.x, y: head.y + head.h + 4, w: c.w, h: c.y + c.h - (head.y + head.h + 4) };
  const g = phoneMapGeometry(need.rows, need.widest, map);
  const parts: Part[] = [...forge.parts, ...ways.parts, part("place", "explain", head, { px: 16 }), part("map", "area", map)];
  for (let r = 0; r < need.rows; r++) {
    const n = r === 0 || r === need.rows - 1 ? 1 : need.widest;
    for (let i = 0; i < n; i++) {
      const p = g.at(r, i, n);
      parts.push(part(`stop ${r}.${i}`, "control", { x: p.x - g.stop / 2, y: p.y - g.stop / 2, w: g.stop, h: g.stop }, { in: "map" }));
      if (g.under) parts.push(part(`under ${r}.${i}`, "words", { x: p.x - g.stop / 2, y: p.y + g.stop / 2 + 2, w: g.stop, h: UNDER_H - 2 }, { in: "map", px: 11 }));
    }
  }
  return { size, parts, map, stop: g.stop, under: g.under, at: g.at, forgeScrolls: forge.scrolls };
}

// ---- the rest -------------------------------------------------------------------------------------------------------

/** A way on from the rest: its stop and its kind's word under it. */
export const WAY = { w: 76, h: 76 } as const;

/** The bunk's choices on a phone: their names' type and their lines', the line over them and its type, the height of the words under each room, of those three lines long in a room less than so `wide`, of those under a name in two lines in one less than so `narrow`, and the gap between two. */
export const NIGHT_CHOICE = { title: 16, line: 13, head: { w: 196, px: 14 }, words: 66, says: 84, wide: 190, tall: 102, narrow: 130, gap: 8 } as const;

/** Where the night's three choices stand, side by side: the first one's place, a `gap` between two, and at each one's foot its `words`, its room of the bunk over them (bunk.tsx `NightsOpen`). */
export type NightRooms = Rect & { readonly gap: number; readonly words: number };

/** The choices on a phone, under the line that says there is one night. */
export function phoneNightRooms(size: Size): NightRooms {
  const c = content(size, true);
  const y = c.y + lineH(NIGHT_CHOICE.head.px) + 6 + GAP;
  const w = Math.floor(c.w / (3 + EAVES.right)) - NIGHT_CHOICE.gap;
  return { x: c.x, y, w, h: c.y + c.h - y, gap: NIGHT_CHOICE.gap, words: w < NIGHT_CHOICE.narrow ? NIGHT_CHOICE.tall : w < NIGHT_CHOICE.wide ? NIGHT_CHOICE.says : NIGHT_CHOICE.words };
}

/** The room the arrow takes between a card picked to raise and its raise, on a phone. */
const PICKED_ARROW = 56;

/** How far the tag that counts a listed card hangs under its frame, in px (bunk.tsx `NightPick`; the desk's list keeps the same). */
export const ALIKE_H = 24;

/** What a night did to a card, on a phone: the slab's room round it and between it and its words, and their width. */
const NIGHT_DONE = { pad: 8, words: 150 } as const;

/**
 * The rest's page: the bunk behind, what the night did, the ways on from it, the forge in the column. While the night is
 * still to spend (`choosing`; 2026-12-22), its line and its three choices side by side stand in their place. A night spent
 * on a card (`spent`) draws the card itself over the ways on, what became of it beside it.
 */
export function phoneRestLayout(size: Size, need: { readonly choosing?: boolean; readonly spent?: boolean; readonly ways: number; readonly tiles: number; readonly leftover: number }): Page & { readonly forgeScrolls: boolean } {
  const col = column(size);
  const ways = wayParts(col, Array.from({ length: need.leftover }, (_, i) => `leftover ${i + 1}`));
  const forge = forgeParts(over(col, ways), need.tiles);
  const c = content(size, true);
  const house = part("house", "picture", { x: 0, y: 0, ...size }, { layer: -1 });
  if (need.choosing === true) {
    const { gap, words, ...first } = phoneNightRooms(size);
    const head: Rect = { x: c.x, y: c.y, w: NIGHT_CHOICE.head.w, h: first.y - GAP - c.y };
    const choice = (name: string, i: number): Part => part(name, "control", { ...first, x: first.x + i * (first.w + gap) }, { px: NIGHT_CHOICE.line });
    return { size, parts: [house, ...forge.parts, ...ways.parts, part("line", "words", head, { px: NIGHT_CHOICE.head.px }), ...["sleep", "sit", "burn"].map(choice)], forgeScrolls: forge.scrolls };
  }
  const slab = { w: need.ways * WAY.w + (need.ways - 1) * 12 + 20, h: WAY.h + 16 };
  const on: Rect = { x: Math.round(c.x + (c.w - slab.w) / 2), y: c.y + c.h - slab.h, w: slab.w, h: slab.h };
  const parts: Part[] = [house, ...forge.parts, ...ways.parts, part("ways on", "area", on)];
  if (need.spent === true) {
    const h = on.y - GAP - c.y;
    const card = { h: h - 2 * NIGHT_DONE.pad, w: Math.floor((h - 2 * NIGHT_DONE.pad) / 1.4) };
    const w = card.w + NIGHT_DONE.words + 3 * NIGHT_DONE.pad;
    const done: Rect = { x: Math.round(c.x + (c.w - w) / 2), y: c.y, w, h };
    parts.push(part("done", "area", done));
    parts.push(part("done card", "explain", { x: done.x + NIGHT_DONE.pad, y: done.y + NIGHT_DONE.pad, ...card }, { in: "done", px: 13 }));
    parts.push(part("did", "words", { x: done.x + 2 * NIGHT_DONE.pad + card.w, y: done.y + NIGHT_DONE.pad, w: NIGHT_DONE.words, h: card.h }, { in: "done", px: 16 }));
  } else parts.push(part("slept", "explain", { x: c.x, y: c.y, w: 112, h: TAP }, { px: 20 }));
  for (let i = 0; i < need.ways; i++) parts.push(part(`way ${i + 1}`, "control", { x: on.x + 10 + i * (WAY.w + 12), y: on.y + 8, w: WAY.w, h: WAY.h }, { in: "ways on", px: 12 }));
  return { size, parts, forgeScrolls: forge.scrolls };
}

// ---- the reward -----------------------------------------------------------------------------------------------------

export type RewardNeeds = {
  readonly kind: "fight" | "opening";
  readonly cards: number;
  readonly relics: number;
  /** The marks of what the fight gave (health, gold, each metal dug, a harder fight's pay). */
  readonly gains: number;
  /** Whether one waits with the act's boss, where no dig on shows him. */
  readonly waits?: boolean;
  readonly next: boolean;
  readonly skip: boolean;
  readonly tiles: number;
  readonly leftover: number;
  /** The longest keepsake's name and words together, in letters (`KEEPSAKE_WORDS` and its name). */
  readonly relicChars: number;
  /** The opening's two lines, in letters. */
  readonly openingChars: number;
  /** Each card comes with its partner (pair.tsx): the row is of pairs. */
  readonly pairs?: boolean;
  /** The opening's offers leave her no room beside them: her plate stands in the page's corner, before the heading. */
  readonly corner?: boolean;
  /** The face still stands open after the fight (2026-12-22): dig on's control under the marks. */
  readonly digOn?: boolean;
};

/** A keepsake offered: its picture, and the control that takes it ("Take" at 14 px). */
export const RELIC_PIC = 44;
export const TAKE_W = 72;

/** Whether she stands at the left of the cards or keepsakes the opening offers; else they take her room, and her plate stands in the page's corner. */
export const besideOffer = (size: Size, cards: number, relics: number): boolean => cards < 4 && relics < 3 && content(phoneRoom(size, PAST), true).w >= cards * (READ_FACE_LEAST + GAP) - GAP;
/** Her plate where no offer leaves her room to stand beside it: the page's upper left corner. */
const cornerPlate = (c: Rect): Rect => ({ x: c.x, y: c.y, w: NARROW, h: TAP });
/** The row over the first morning's pairs, past her plate: its heading in two lines (in three where it is `narrow`), the next fight's line in two, and Skip at its end; and the height the pairs need `under` it. */
export const PAIRS_ROW = { head: 176, narrow: 122, next: 104, skip: 72, under: 218 } as const;
/** The first morning's lines in that row: three lines at this size stand in a finger's height. */
export const PAIRS_LINES_PX = 12;
export const PAIRS_LINES_H = 14;
/** A pair's slab: the room round its cards, its line at its size in two lines, in three on a slab less than so `wide`, and the least its two cards are wide. */
const SLAB = { pad: 5, says: 12, lineH: 15, wide: 218, least: 2 * SHEET_FACE_LEAST } as const;

/** Where a pair's parts stand on a slab `w` by at most `h`: the big card a little over half, its partner a step lower. */
function phonePair(w: number, h: number): PairBox {
  const inner = w - 2 * SLAB.pad, saysH = (w < SLAB.wide ? 3 : 2) * SLAB.lineH;
  const front = Math.round(inner * 0.54);
  const faceH = Math.min(READ_FACE_MOST.h, Math.round(front * 1.5), h - 2 * SLAB.pad - saysH - 3);
  const step = Math.round(faceH * 0.1);
  return {
    size: { w, h: 2 * SLAB.pad + faceH + 3 + saysH },
    front: { x: SLAB.pad, y: SLAB.pad, w: front, h: faceH },
    behind: { x: SLAB.pad + front, y: SLAB.pad + step, w: inner - front, h: faceH - step },
    says: { x: SLAB.pad, y: SLAB.pad + faceH + 3, w: inner, h: saysH },
    px: SLAB.says,
  };
}

/** The opening's heading's width beside the next fight's line. */
export const REWARD_HEAD_W = 170;

/** A gain's mark: its glyph and "+21" at 16 px. */
export const GAIN = { w: 50, h: TAP } as const;

/** Dig on's height in the column (digon.tsx), where it has the room: a line for the ore and the noise, and his health under the figure. */
export const PHONE_DIG_ON_H = 60;

/**
 * The reward: a won fight's end is a place (`wonLayout`). The run's opening has its heading by the next fight's line over
 * the cards offered (or the keepsakes, a row each), and in the column its two lines, the forge where it holds a raise, and
 * Skip. The cards keep the read face's least width (136); a row of four too wide for the room scrolls (`cardsScroll`).
 *
 * The first morning's three pairs (2026-12-22) take the page's whole width: six cards do not stand beside the column. Its
 * two lines, the next fight and Skip stand in the heading's row; with a raise to offer or a leftover action, which the
 * first morning has neither of, the column stays and the pairs scroll.
 */
export function phoneRewardLayout(size: Size, need: RewardNeeds): Page & { readonly face: { readonly w: number; readonly h: number }; readonly pair: PairBox | null; readonly cardsScroll: boolean; readonly relicsScroll: boolean; readonly forgeScrolls: boolean } {
  if (need.kind === "fight") return wonLayout(size, need);
  if (need.pairs === true && need.tiles === 0 && need.leftover === 0) return morningLayout(size, need);
  const col = column(size);
  const ways = wayParts(col, [...Array.from({ length: need.leftover }, (_, i) => `leftover ${i + 1}`), ...(need.skip ? ["skip"] : [])]);
  const parts: Part[] = [...ways.parts];
  let top = col.y;
  const foot = ways.top - (ways.parts.length > 0 ? GAP : 0);
  // The opening's two lines (views.tsx `OPENING_STORY`, `OPENING_RULE`) at 13 px in the column, over the forge if any.
  // The opening's lines take the column down to the ways on, less the forge's head where it holds raises; on a short
  // phone they scroll inside it. Regression (delve-merge, 2026-12-20; the second touch player at 800 and 750): they
  // took the whole column, the forge drew nothing, and its line of what a raise takes was missing.
  // A finger presses a tile in the forge's window, so it keeps a tile's room under the head (delve-merge, 2026-12-20, the
  // phone checks: at 800 and 750 the head alone stood in a 44 px window, each tile scrolled through it 40 px high).
  const forge = need.tiles > 0 ? FORGE_LEAST + TILE.h + 4 + GAP : 0;
  const h = Math.min((Math.ceil(textW(need.openingChars, 13) / (col.w - 16)) + 2) * lineH(13) + 8, foot - top - forge);
  parts.push(part("opening lines", "words", { x: col.x, y: top, w: col.w, h }, { px: 13 }));
  top += h + GAP;
  let forgeScrolls = false;
  if (need.tiles > 0) {
    const f = forgeParts({ x: col.x, y: top, w: col.w, h: foot - top }, need.tiles);
    parts.push(...f.parts);
    forgeScrolls = f.scrolls;
  }
  const c = content(size, true);
  // The heading and the next fight's line share a row: a phone's Chrome (300 tall) has room for one row over the cards.
  const plate = need.corner === true ? cornerPlate(c) : null, x = c.x + (plate === null ? 0 : plate.w + GAP), wide = c.x + c.w - x;
  const headW = need.next ? Math.min(REWARD_HEAD_W, Math.floor(wide / 2)) : wide;
  if (plate !== null) parts.push(part("health", "explain", plate, { px: 12 }));
  parts.push(part("heading", "words", { x, y: c.y, w: headW, h: TAP }, { px: 18 }));
  if (need.next) parts.push(part("next", "explain", { x: x + headW + GAP, y: c.y, w: wide - headW - GAP, h: TAP }, { px: 13 }));
  const y = c.y + TAP + 4;
  const room: Rect = { x: c.x, y, w: c.w, h: c.y + c.h - y };
  let face = { w: 0, h: 0 };
  let cardsScroll = false;
  let relicsScroll = false;
  let pair: PairBox | null = null;
  if (need.pairs === true) {
    const row = pairParts(room, need.cards);
    parts.push(...row.parts);
    ({ pair, scrolls: cardsScroll } = row);
  } else if (need.cards > 0) {
    const h = Math.min(READ_FACE_MOST.h, room.h);
    const w = Math.max(READ_FACE_LEAST, Math.min(READ_FACE_MOST.w, Math.floor(h / 1.4), Math.floor((room.w - (need.cards - 1) * GAP) / need.cards)));
    face = { w, h: Math.round(w * 1.4) };
    const span = need.cards * w + (need.cards - 1) * GAP;
    cardsScroll = span > room.w + 0.5;
    const x0 = cardsScroll ? room.x : Math.round(room.x + (room.w - span) / 2);
    parts.push(part("offer", "area", room));
    for (let i = 0; i < need.cards; i++) {
      const r = { x: x0 + i * (w + GAP), y: room.y, w, h: face.h };
      if (r.x + r.w <= room.x + room.w + 0.5) parts.push(part(`card ${i + 1}`, "control", r, { in: "offer" }));
    }
  } else if (need.relics > 0) {
    // Rows the room cannot hold scroll in it (`relicsScroll`).
    const r = relicParts(room, need.relics, need.relicChars);
    parts.push(...r.parts);
    relicsScroll = r.scrolls;
  }
  return { size, parts, face, pair, cardsScroll, relicsScroll, forgeScrolls };
}

/** What a slab's edge takes of a keepsake's row, at either end. */
const SLAB_EDGE = 6;
/** A keepsake's row `w` wide, `inset` from its slab's edges: the room its words have, and how high it is with `chars` letters of them. */
function relicRow(w: number, chars: number, inset = 0): { readonly words: number; readonly h: number } {
  const words = w - RELIC_PIC - TAKE_W - 3 * 8 - 2 * inset, lines = Math.ceil((textW(chars, 12) * 13) / 12 / Math.max(1, words));
  return { words, h: Math.max(56, lines * lineH(12) + 10) };
}

/** The keepsakes offered in `room`, a row each, and their parts: its picture, its name and words at 12 px, and the control that takes it, `inset` from a slab's edges. */
function relicParts(room: Rect, n: number, chars: number, inset = 0): { readonly parts: Part[]; readonly scrolls: boolean } {
  const { words, h } = relicRow(room.w, chars, inset), parts: Part[] = [part("offer", "area", room)];
  for (let i = 0; i < n; i++) {
    const y = room.y + i * (h + GAP);
    if (y + h > room.y + room.h + 0.5) break;
    parts.push(part(`relic ${i + 1}`, "picture", { x: room.x + inset, y: y + (h - RELIC_PIC) / 2, w: RELIC_PIC, h: RELIC_PIC }, { in: "offer" }));
    parts.push(part(`relic ${i + 1} words`, "words", { x: room.x + inset + RELIC_PIC + 8, y, w: words, h }, { in: "offer", px: 12 }));
    parts.push(part(`take ${i + 1}`, "control", { x: room.x + room.w - inset - TAKE_W, y: y + (h - TAP) / 2, w: TAKE_W, h: TAP }, { in: "offer", px: 14 }));
  }
  return { parts, scrolls: n * h + (n - 1) * GAP > room.h + 0.5 };
}

/** How far down a won fight's page she stands, a little over the row her tiles lie in, and how far up from there the rock's foot is (../slabs.tsx). */
export const wonGround = (size: Size): number => size.h - FOOT - ROW_TILE - 4 - 14;
export const WON_SILL = 18;

/**
 * The end of a won fight, a place (../slabs.tsx; 2026-12-23, asked for): what is offered stands in the rock at the
 * middle, and in the column the black way out over the hole she digs on in. What the fight gave stands at the left, over
 * Wren, and her pack's tiles in a row at the foot; a phone too short for that has them between the way out and the hole.
 */
function wonLayout(size: Size, need: RewardNeeds): ReturnType<typeof phoneRewardLayout> {
  const col = column(size), c = content(size, true), parts: Part[] = [], row = ROW_TILE + 4;
  // A boss's three keepsakes, their words beside her plate, may need more than a card does.
  const kept = need.relics * (relicRow(c.w - NARROW - GAP, need.relicChars, SLAB_EDGE).h + GAP) - GAP;
  const ledge = need.tiles > 0 && c.h - Math.max(Math.ceil(READ_FACE_LEAST * 1.4), kept) - GAP >= row;
  // Her plate at her boots, its row's first.
  const plate: Rect = { x: c.x, y: c.y + c.h - row + (row - TAP) / 2, w: NARROW, h: TAP };
  parts.push(part("health", "explain", plate, { px: 12 }));
  const room: Rect = { ...c, h: c.h - (ledge ? row + GAP : 0) };
  // The column, from its foot: the hole, a leftover action, and the way out takes what is left.
  let foot = col.y + col.h;
  // What the fight gave and her side of the page can't hold stands on past her plate, and the tiles after that; keepsakes
  // have that room, and there it stands in the column.
  const down = Math.floor((plate.y - 2 - c.y) / GAIN.h), more = need.cards === 0 || need.cards > 2 ? Math.max(0, need.gains - down) : 0, inColumn = more > 0 && need.relics > 0, past = NARROW + GAP + (inColumn ? 0 : more) * (GAIN.w + 3);
  const beside = need.tiles > 0 && !ledge && need.leftover === 0, low = TILE.h + 4, most = foot - col.y - (beside ? low + GAP : 0) - (need.leftover + (inColumn ? 1 : 0)) * (TAP + GAP) - TAP - GAP;
  if (need.digOn === true) {
    const h = Math.max(TAP, Math.min(PHONE_DIG_ON_H, most));
    parts.push(part("dig on", "control", { x: col.x, y: foot - h, w: col.w, h }, { px: 14 }));
    foot -= h + GAP;
  }
  // Who waits with the act's boss stands where the hole would: he is wider than what the fight gave.
  if (need.waits === true) {
    parts.push(part("waits", "explain", { x: col.x, y: foot - TAP, w: col.w, h: TAP }, { px: 12 }));
    foot -= TAP + GAP;
  }
  for (let i = need.leftover; i > 0; i--) {
    parts.push(part(`leftover ${i}`, "control", { x: col.x, y: foot - TAP, w: col.w, h: TAP }, { px: 14 }));
    foot -= TAP + GAP;
  }
  let forge: Rect | null = ledge ? { x: c.x + past, y: c.y + c.h - row, w: c.w - past, h: row } : null;
  if (beside) {
    // It stands as high whatever the fight gave: over it is room for the way out, and for what may stand in the column.
    const h = Math.max(low, Math.min(BESIDE, foot - col.y - (down < GAINS_MOST ? 2 : 1) * (TAP + GAP)));
    forge = { x: col.x, y: foot - h, w: col.w, h };
    foot -= h + GAP;
  }
  const extra = inColumn ? { x: col.x, y: foot - TAP } : { x: plate.x + NARROW + 3, y: plate.y };
  if (inColumn) foot -= TAP + GAP;
  if (forge !== null) {
    parts.push(part("forge", "area", forge));
    const fit = ledge ? Math.floor((forge.w - 4 + TILE_GAP) / (TILE.w + TILE_GAP)) : 1;
    for (let i = 0; i < Math.min(fit, need.tiles); i++) parts.push(part(`tile ${i + 1}`, "control", { x: forge.x + 2 + i * (TILE.w + TILE_GAP), y: forge.y + 2, w: TILE.w, h: forge.h - 4 }, { in: "forge", px: 12 }));
  }
  // The fight that comes next stands over the way to it, or on a short phone under what this one gave.
  const over = need.next && foot - col.y >= 2 * TAP + GAP;
  if (over) parts.push(part("next", "explain", { x: col.x, y: col.y, w: col.w, h: TAP }, { px: 13 }));
  const top = col.y + (over ? TAP + GAP : 0);
  if (need.skip) parts.push(part("skip", "control", { x: col.x, y: top, w: col.w, h: Math.max(TAP, Math.min(foot, wonGround(size) - WON_SILL) - top) }, { px: 14 }));
  const { cards: n } = need, strip = need.gains > 0 || (need.next && !over) ? GAIN.w + GAP : 0, open: Rect = { ...room, x: room.x + strip, w: room.w - strip, h: need.cards > 0 ? room.h : Math.min(room.h, plate.y - GAP - room.y) };
  let face = { w: 0, h: 0 }, pair: PairBox | null = null, cardsScroll = false, relicsScroll = false, left = open.x;
  if (need.pairs === true) {
    const r = pairParts(open, n);
    parts.push(...r.parts);
    ({ pair, scrolls: cardsScroll } = r);
  } else if (n > 0) {
    const wide = (h: number): number => Math.max(READ_FACE_LEAST, Math.min(READ_FACE_MOST.w, Math.floor(Math.min(READ_FACE_MOST.h, h) / 1.4), Math.floor((open.w - (n - 1) * GAP) / n)));
    // A row that reaches back over her plate, or what stands past it, ends over them.
    const hers = plate.x + plate.w + more * (GAIN.w + 3), over = open.x + open.w - n * wide(room.h) - (n - 1) * GAP < hers, clear = Math.min(room.h, plate.y - GAP - room.y), w = wide(over ? clear : room.h);
    face = { w, h: Math.round(w * 1.4) };
    const span = n * w + (n - 1) * GAP;
    cardsScroll = span > open.w + 0.5;
    left = cardsScroll ? open.x : open.x + open.w - span;
    const high = Math.max(face.h, left < hers ? clear : room.h);
    parts.push(part("offer", "area", { x: left, y: room.y, w: room.x + room.w - left, h: high }));
    for (let i = 0; i < n; i++) {
      const r = { x: left + i * (w + GAP), y: room.y, w, h: face.h };
      if (r.x + r.w <= room.x + room.w + 0.5) parts.push(part(`card ${i + 1}`, "control", r, { in: "offer" }));
    }
  } else if (need.relics > 0) {
    const over = relicParts(open, need.relics, need.relicChars, SLAB_EDGE), x = plate.x + plate.w + GAP;
    // More than stand over her plate stand past it, down the whole room.
    const r = over.scrolls && x > open.x ? relicParts({ ...room, x, w: room.x + room.w - x }, need.relics, need.relicChars, SLAB_EDGE) : over;
    parts.push(...r.parts);
    relicsScroll = r.scrolls;
  }
  const across = Math.max(1, Math.min(3, Math.floor((left - c.x) / (GAIN.w + 3)))), high = need.gains - more, side = plate.y - 2 - c.y;
  const gainRows = Math.ceil(high / across), step = Math.max(GAIN.h, Math.min(GAIN.h + 2, Math.floor(side / Math.max(1, gainRows))));
  for (let i = 0; i < need.gains; i++) parts.push(part(`gain ${i + 1}`, "explain", { ...(i < high ? { x: c.x + (i % across) * (GAIN.w + 3), y: c.y + Math.floor(i / across) * step } : { x: extra.x + (i - high) * (GAIN.w + 3), y: extra.y }), w: GAIN.w, h: GAIN.h }, { px: 16 }));
  if (need.next && !over) {
    const y = c.y + gainRows * step;
    if (y + TAP <= c.y + side) parts.push(part("next", "explain", { x: c.x, y, w: left - c.x - GAP, h: c.y + side - y }, { px: 11 }));
  }
  return { size, parts, face, pair, cardsScroll, relicsScroll, forgeScrolls: forge !== null && need.tiles * (TILE.w + TILE_GAP) > forge.w };
}

/** A row of `n` pairs across `room`, scrolling where two readable faces a pair do not fit it, and their parts. */
function pairParts(room: Rect, n: number): { readonly parts: Part[]; readonly pair: PairBox; readonly scrolls: boolean } {
  const w = Math.max(SLAB.least + 2 * SLAB.pad, Math.min(2 * READ_FACE_MOST.w, Math.floor((room.w - (n - 1) * GAP) / n)));
  const pair = phonePair(w, room.h);
  const span = n * w + (n - 1) * GAP;
  const scrolls = span > room.w + 0.5;
  const x0 = scrolls ? room.x : Math.round(room.x + (room.w - span) / 2);
  const y = Math.round(room.y + (room.h - pair.size.h) / 2);
  const parts: Part[] = [part("offer", "area", room)];
  for (let i = 0; i < n; i++) {
    const x = x0 + i * (w + GAP);
    if (x + w > room.x + room.w + 0.5) continue;
    const on = (r: Rect): Rect => ({ x: x + r.x, y: y + r.y, w: r.w, h: r.h });
    const name = `pair ${i + 1}`;
    parts.push(part(name, "area", { x, y, ...pair.size }, { in: "offer" }), part(`card ${i + 1}`, "control", on(pair.front), { in: name }), part(`partner ${i + 1}`, "control", on(pair.behind), { in: name }), part(`says ${i + 1}`, "words", on(pair.says), { in: name, px: pair.px, rules: true }));
  }
  return { parts, pair, scrolls };
}

/** The first morning's page: one row over the pairs, which take the page's whole width, her plate the row's first. */
function morningLayout(size: Size, need: RewardNeeds): ReturnType<typeof phoneRewardLayout> {
  const c = content(size, false), end = c.x + c.w - (need.skip ? PAIRS_ROW.skip + GAP : 0), plate = cornerPlate(c), at = plate.x + plate.w + GAP;
  const lines = (head: number) => {
    const x = at + head + GAP + (need.next ? PAIRS_ROW.next + GAP : 0);
    return { x, w: end - x, high: Math.ceil(textW(need.openingChars, PAIRS_LINES_PX) / (end - x) + 0.3) * PAIRS_LINES_H };
  };
  // Where the lines take more than a finger's height, the heading stands narrower, in three.
  const head = lines(PAIRS_ROW.head).high <= TAP ? PAIRS_ROW.head : PAIRS_ROW.narrow, says = lines(head);
  const h = Math.min(Math.max(TAP, says.high), Math.max(4 * PAIRS_LINES_H, c.h - GAP - PAIRS_ROW.under));
  const parts: Part[] = [part("health", "explain", plate, { px: 12 }), part("heading", "words", { x: at, y: c.y, w: head, h }, { px: 15 })];
  if (need.next) parts.push(part("next", "explain", { x: at + head + GAP, y: c.y, w: PAIRS_ROW.next, h: TAP }, { px: 13 }));
  parts.push(part("opening lines", "words", { x: says.x, y: c.y, w: says.w, h }, { px: PAIRS_LINES_PX }));
  if (need.skip) parts.push(part("skip", "control", { x: end + GAP, y: c.y, w: PAIRS_ROW.skip, h: TAP }, { px: 14 }));
  const y = c.y + h + GAP;
  const row = pairParts({ x: c.x, y, w: c.w, h: c.y + c.h - y }, need.cards);
  return { size, parts: [...parts, ...row.parts], face: { w: row.pair.front.w, h: row.pair.front.h }, pair: row.pair, cardsScroll: row.scrolls, relicsScroll: false, forgeScrolls: false };
}

// ---- an event ---------------------------------------------------------------------------------------------------------

/** What an event's page holds: its choices' words (a label, and what it costs and gives), or what came of one. */
export type EventNeeds = {
  /** Each choice drawn: its label, and its line of what it costs and gives (null for Walk on). */
  readonly choices: readonly { readonly label: string; readonly line: string | null }[];
  /** A choice taken: the page says what came of it, and Go on. */
  readonly chose: boolean;
  /** What the choice taken gave, over Go on: a keepsake with its words, a card, or marks of what is counted; absent, nothing. */
  readonly gave?: keyof typeof GAVE_H;
  /** The words under the picture: its way in, or what came of the choice. */
  readonly text: string;
  readonly leftover: number;
};

/** How tall what an event gave stands on its page, where the room has it: a card as tall as the desk's. */
export const GAVE_H = { keepsake: 104, card: 212, marks: TAP } as const;

/** The event's picture at most: the voxel vignettes' own shape, two wide to one high (views.tsx `EVENT_ART`). */
export const EVENT_ART_MOST = { w: 312, h: 156 } as const;
/** A choice's words: its label at 14 px, what it costs and gives at 12 (rules words), in its padding. */
export const CHOICE = { label: 14, line: 12, padX: 10, padY: 6 } as const;
/** Go on, once a choice is taken. */
export const GO_ON_W = 160;

/** A choice's height for its words in a `w` wide button: a finger's height at least. */
export function choiceH(c: { readonly label: string; readonly line: string | null }, w: number): number {
  const inner = w - 2 * CHOICE.padX;
  const label = wrap(c.label, CHOICE.label, inner).lines * lineH(CHOICE.label);
  const line = c.line === null ? 0 : wrap(c.line, CHOICE.line, inner).lines * lineH(CHOICE.line);
  return Math.max(TAP, 2 * CHOICE.padY + label + line);
}

/**
 * An event (the lane's A4 r3 page, views.tsx `EventPage`) on a phone: at the left its keeper and its name over its
 * picture, and under the picture its way in (or what came of the choice taken), scrolling where it runs long; at the
 * right its choices, each a button holding its label and what it costs and gives, or what the one taken gave and Go on; the
 * leftover actions at the right's foot. Choices the room cannot hold scroll in it (`choicesScroll`).
 */
export function phoneEventLayout(size: Size, need: EventNeeds): Page & { readonly choicesScroll: boolean; readonly textScrolls: boolean } {
  const c = content(size, false);
  const leftW = Math.min(EVENT_ART_MOST.w, Math.floor((c.w - GAP) * 0.42));
  const right: Rect = { x: c.x + leftW + GAP, y: c.y, w: c.w - leftW - GAP, h: c.h };
  const ways = wayParts(right, Array.from({ length: need.leftover }, (_, i) => `leftover ${i + 1}`));
  const parts: Part[] = [...ways.parts];
  parts.push(part("heading", "words", { x: c.x, y: c.y, w: leftW, h: TAP }, { px: 18 }));
  const pic: Rect = { x: c.x, y: c.y + TAP + GAP, w: leftW, h: Math.round(leftW / 2) };
  parts.push(part("picture", "picture", pic));
  const textTop = pic.y + pic.h + GAP;
  const text: Rect = { x: c.x, y: textTop, w: leftW, h: c.y + c.h - textTop };
  parts.push(part("text", "words", text, { px: 13 }));
  const textScrolls = wrap(need.text, 13, text.w).lines * lineH(13) > text.h + 0.5;
  const room = over(right, ways);
  let choicesScroll = false;
  if (need.chose) {
    const high = need.gave === undefined ? 0 : Math.min(GAVE_H[need.gave], room.h - TAP - GAP);
    if (high > 0) parts.push(part("gave", "explain", { x: right.x, y: right.y, w: right.w, h: high }));
    parts.push(part("go on", "control", { x: right.x, y: right.y + (high > 0 ? high + GAP : 0), w: Math.min(GO_ON_W, right.w), h: TAP }, { px: 14 }));
  } else {
    parts.push(part("choices", "area", room));
    let y = room.y;
    for (let i = 0; i < need.choices.length; i++) {
      const h = choiceH(need.choices[i]!, room.w);
      if (y + h > room.y + room.h + 0.5) {
        choicesScroll = true;
        break;
      }
      parts.push(part(`choice ${i + 1}`, "control", { x: room.x, y, w: room.w, h }, { in: "choices", px: CHOICE.line }));
      y += h + GAP;
    }
  }
  return { size, parts, choicesScroll, textScrolls };
}

// ---- the trader -----------------------------------------------------------------------------------------------------

/** The room over the trader's wares: why nothing trades, and the caption of the two for gold, at 12 px. */
export const WARE_CAP = lineH(12) + 2;
/** The least room why nothing trades stands in, on one line. */
const WHY_W = 430;
/** A ware's price under it: the gold glyph and the number at 16 px (views.tsx `WarePrice`) and the gap over them. */
export const WARE_PRICE = 26;
/** The gap between the trader's groups of wares (those traded for, the two for gold, the keepsakes) along the shelf. */
export const WARE_GROUP_GAP = 18;
/** A keepsake for sale is a fifth wider than a card: its picture, its name and its words at 12 px stand in it at rest. */
export const KEEPSAKE_WIDER = 1.2;
/** A keepsake's picture in its ware on a phone. */
export const KEEPSAKE_PIC = 40;

/** What the trader's page holds on a phone: the wares by group, the cards of Wren's pack, why nothing trades, and the ways on. */
export type TraderNeeds = {
  readonly first: number;
  readonly own: number;
  readonly keepsakes: number;
  readonly pack: number;
  /** Why nothing trades for the card just tried (stall.tsx `lineOf`), or "" for none. */
  readonly line: string;
  readonly leftover: number;
};

/** A card of the pack on a phone: its name on a tab in its metal, a finger high and the column wide. */
export const PACK_TAB_H = TAP;
export const PACK_TAB_GAP = 4;
/**
 * The ware at the room's edge is cut through, so the shelf says it goes on (2026-12-22: 720 wide showed three whole cards
 * and no fourth): at least `shown` of it in sight, and at least `hidden` of it not, or it reads as whole.
 */
export const SHELF_CUT = { shown: 22, hidden: 12 } as const;
/** How wide the crusher is on a phone. */
export const TAKE_OUT_W = 90;

/** A ware on a phone: which shelf it stands on, its place on the shelf (page px, the shelf unscrolled) and its price's. */
export type WareAt = { readonly group: "first" | "own" | "keepsake"; readonly r: Rect; readonly price: Rect };

type ShelfRow = { readonly w: number; readonly laid: readonly { readonly group: WareAt["group"]; readonly x: number; readonly w: number }[]; readonly caption: { readonly x: number; readonly w: number } | null; readonly span: number };
const keepsakeW = (w: number): number => Math.round(w * KEEPSAKE_WIDER);

/** The wares in one row from 0, each card `w` wide, `gap` between two of a group. */
function shelfRow(need: TraderNeeds, w: number, gap: number): ShelfRow {
  const laid: { readonly group: WareAt["group"]; readonly x: number; readonly w: number }[] = [];
  let x = 0;
  let caption: ShelfRow["caption"] = null;
  for (const [group, n] of [["first", need.first], ["own", need.own], ["keepsake", need.keepsakes]] as const) {
    if (n === 0) continue;
    if (laid.length > 0) x += WARE_GROUP_GAP;
    const ww = group === "keepsake" ? keepsakeW(w) : w;
    const from = x;
    for (let i = 0; i < n; i++) {
      laid.push({ group, x, w: ww });
      x += ww + (i < n - 1 ? gap : 0);
    }
    if (group === "own") caption = { x: from, w: x - from };
  }
  return { w, laid, caption, span: x };
}

/** Whether the row says at the room's edge that it goes on, or all of it stands in the room. */
const saysItGoesOn = (row: ShelfRow, room: number): boolean => {
  const cut = row.laid.find((l) => l.x + l.w > room + 0.5);
  return cut === undefined || (room - cut.x >= SHELF_CUT.shown && cut.x + cut.w - room >= SHELF_CUT.hidden);
};

/** The row for a room this wide: the widest cards, `most` at most, that leave a ware cut at its edge; where no width does, their gaps wider. */
function shelfFor(need: TraderNeeds, most: number, room: number): ShelfRow {
  for (let gap = GAP; gap <= 4 * GAP; gap++)
    for (let w = most; w >= READ_FACE_LEAST; w--) {
      const row = shelfRow(need, w, gap);
      if (saysItGoesOn(row, room)) return row;
    }
  return shelfRow(need, most, GAP);
}

/**
 * The trader on a phone: the cart's shelf across the room, one row, the cards that are traded for, the two for gold under
 * their caption and the keepsakes, each with its price on the shelf's board (ADDENDUM-12; LN538, LN541). In the column
 * Wren's pack, a tab a card, scrolling up and down, where a finger drags a card across onto a ware (2026-12-22), and Leave
 * under it. The crusher stands at the far left, always in sight: under the pack a finger's way to it was the pack's scroll.
 * Cards stand at the read face (12 px rules); a keepsake a fifth wider, its words in it. A shelf
 * wider than the room scrolls across (`shelfScrolls`), what is traded for first, a ware cut through at its edge (`SHELF_CUT`). `wares` holds every ware's place, the parts
 * only those the room shows unscrolled.
 */
export function phoneTraderLayout(size: Size, need: TraderNeeds): Page & { readonly face: Size; readonly keepsake: Size; readonly wares: readonly WareAt[]; readonly caption: Rect | null; readonly span: number; readonly shelfScrolls: boolean; readonly packScrolls: boolean; /** The cart as skin/stall.ts paints it on the page under its bar. */ readonly cart: CartAt } {
  const col = column(size);
  const ways = wayParts(col, [...Array.from({ length: need.leftover }, (_, i) => `leftover ${i + 1}`), "leave"]);
  const parts: Part[] = [...ways.parts];
  const pack = over(col, ways);
  parts.push(part("pack", "area", pack));
  const fit = Math.max(0, Math.floor((pack.h + PACK_TAB_GAP) / (PACK_TAB_H + PACK_TAB_GAP)));
  for (let i = 0; i < Math.min(fit, need.pack); i++) parts.push(part(`pack ${i + 1}`, "control", { x: pack.x, y: pack.y + i * (PACK_TAB_H + PACK_TAB_GAP), w: pack.w, h: PACK_TAB_H }, { in: "pack", px: 13 }));
  const all = content(size, true);
  const c = { ...all, x: all.x + TAKE_OUT_W + GAP, w: all.w - TAKE_OUT_W - GAP };
  const most = Math.max(READ_FACE_LEAST, Math.min(READ_FACE_MOST.w, Math.floor((c.h - WARE_CAP - WARE_PRICE) / 1.4)));
  const { w, laid, caption, span } = shelfFor(need, most, c.w);
  const face = { w, h: Math.round(w * 1.4) };
  const keepsake = { w: keepsakeW(w), h: face.h };
  const band = WARE_CAP + face.h + WARE_PRICE;
  const cell = size.h / ROWS;
  // The wares stand no lower than leaves the honesty box its whole height under their shelf, its coin in it.
  const box = Math.ceil((HONESTY.h + 1) * cell);
  const top = Math.round(Math.max(c.y, Math.min(c.y + (c.h - band) / 2, size.h - box - band)));
  const shelfScrolls = span > c.w + 0.5;
  const x0 = shelfScrolls ? c.x : Math.round(c.x + (c.w - span) / 2);
  const wares: WareAt[] = laid.map((l) => ({ group: l.group, r: { x: x0 + l.x, y: top + WARE_CAP, w: l.w, h: face.h }, price: { x: x0 + l.x, y: top + WARE_CAP + face.h, w: l.w, h: WARE_PRICE } }));
  const tall = Math.round((TAKE_OUT_W * CRUSHER.h) / CRUSHER.w);
  // The crusher stands a little behind the cart, its price on its slab.
  const board = top + WARE_CAP + face.h;
  const ground = Math.min(size.h - FOOT - 12, board + WARE_PRICE + 22);
  parts.push(part("take out", "control", { x: all.x, y: ground - tall, w: TAKE_OUT_W, h: tall }, { px: 16 }), part("shop", "area", c));
  const shown = (r: Rect) => r.x + r.w <= c.x + c.w + 0.5;
  const count = { first: 0, own: 0, keepsake: 0 };
  for (const ware of wares) {
    const name = `${ware.group} ${++count[ware.group]}`;
    if (!shown(ware.r)) continue;
    parts.push(part(name, "control", ware.r, { in: "shop" }));
    parts.push(part(`${name} price`, "words", ware.price, { in: "shop", px: 16 }));
  }
  const cap = caption === null ? null : { x: x0 + caption.x, y: top, w: caption.w, h: WARE_CAP };
  if (cap !== null && shown(cap)) parts.push(part("own caption", "words", cap, { in: "shop", px: 12 }));
  // Why nothing trades stands over what is traded for, as the caption of the two for gold does over them.
  // On a narrow phone it begins over the crusher.
  const traded = Math.min(c.w, laid.reduce((end, l) => (l.group === "first" ? l.x + l.w : end), 0));
  if (need.line !== "") parts.push(part("line", "words", { ...(traded < WHY_W ? { x: all.x, w: c.x + c.w - all.x } : { x: x0, w: traded }), y: top, h: WARE_CAP }, { layer: 1, px: 12 }));
  const up = (y: number): number => Math.round((size.h - y) / cell);
  const cart: CartAt = { from: Math.round((c.x + 2) / cell), to: Math.round((c.x + c.w - 6) / cell), shelves: [up(board)], board: Math.round(WARE_PRICE / cell), roof: up(3), hem: up(top + WARE_CAP - 2), ground: 2 };
  return { size, parts, face, keepsake, wares, caption: cap, span, shelfScrolls, packScrolls: need.pack > fit, cart };
}

/** The gap between a phone's strips (listed.tsx `Strip`), in px. */
export const STRIP_GAP = 8;

/**
 * A night's list on a phone (2026-12-22; views.tsx `PhoneRest`): what to do and Back across the top, and under them the
 * cards to raise, each a strip with all it says (2026-12-23, as asked: every card read without pointing at it), in as many
 * columns as leave a strip room for its words, scrolling where they are longer. A card picked stands over them as it is,
 * and beside it its raise with `picked`'s room round it as a button: as tall as the page lets them be, and wider where it
 * is low.
 */
export function phoneNightLayout(size: Size, need: { readonly cards: number; readonly picked?: { readonly pad: number; readonly label: number } }): Page & { readonly face: Size; readonly cols: number; readonly strip: Size } {
  const room: Rect = { x: 0, y: 0, ...size };
  const head = TAP + 8;
  const under: Rect = { x: SIDE, y: room.y + head + 4, w: room.w - 2 * SIDE, h: room.y + room.h - FOOT - (room.y + head + 4) };
  const cols = under.w >= 780 ? 3 : 2;
  const strip: Size = { w: Math.floor((under.w - (cols - 1) * STRIP_GAP) / cols), h: STRIP.least };
  const { pad, label } = need.picked ?? { pad: 0, label: 0 };
  const h = Math.min(READ_FACE_MOST.h, under.h - 2 * pad - label);
  const face: Size = { w: h < 180 ? 220 : 200, h };
  const parts: Part[] = [
    part("night list", "area", room),
    part("heading", "words", { x: SIDE, y: room.y + 4, w: room.w - 2 * SIDE - NIGHT_BACK_W - GAP, h: TAP }, { in: "night list", px: 14 }),
    part("back", "control", { x: room.w - SIDE - NIGHT_BACK_W, y: room.y + 4, w: NIGHT_BACK_W, h: TAP }, { in: "night list", px: 14 }),
    part("cards", "area", under, { in: "night list" }),
  ];
  if (need.picked !== undefined) {
    const raise: Size = { w: face.w + 2 * pad, h: h + 2 * pad + label };
    const x = Math.round(under.x + (under.w - face.w - PICKED_ARROW - raise.w) / 2);
    parts.push(part("now", "explain", { x, y: under.y + pad, ...face }, { in: "cards", px: STRIP.words }), part("raise", "control", { x: x + face.w + PICKED_ARROW, y: under.y, ...raise }, { in: "cards", px: STRIP.words }));
  } else {
    const rows = Math.floor((under.h + STRIP_GAP) / (strip.h + STRIP_GAP));
    for (let i = 0; i < Math.min(need.cards, rows * cols); i++) parts.push(part(`card ${i + 1}`, "control", { x: under.x + (i % cols) * (strip.w + STRIP_GAP), y: under.y + Math.floor(i / cols) * (strip.h + STRIP_GAP), ...strip }, { in: "cards", px: STRIP.words }));
  }
  return { size, parts, face, cols, strip };
}

/** Its Back's width. */
const NIGHT_BACK_W = 96;

// ---- the title --------------------------------------------------------------------------------------------------------

/**
 * The title's h1 on a phone (theatre.tsx's `.mine-title h1` is 70 px on the desk): "The King Below" in Georgia's black
 * stands in one line of the narrowest phone's column at 32 (the wireframes measured 40 in two), and its story's width.
 */
export const TITLE_PX = 32;
export const TITLE_STORY_W = 300;

/**
 * The title (the shell's page, app/Title.tsx, on delve's Descent and its `mineStyle`): the words in a column at the
 * left, over the veil's dark side, Wren on the right where the Descent stands her (`titleX` 0.45 of the camera's half).
 */
export function phoneTitleLayout(size: Size, need: { readonly buttons: number; readonly storyChars: number }): Page {
  const colW = Math.max(TITLE_STORY_W + 24, Math.round(size.w * 0.46));
  const storyH = Math.ceil(textW(need.storyChars, 13) / TITLE_STORY_W + 1) * lineH(13);
  // The gaps close up on a short phone (a phone's Chrome, 300 tall) so three buttons stand under the story.
  const gap = size.h < 340 ? 6 : 12;
  const bgap = size.h < 340 ? 4 : 8;
  const h = lineH(TITLE_PX) + gap + storyH + gap + need.buttons * TAP + (need.buttons - 1) * bgap;
  let y = Math.max(FOOT, Math.round((size.h - h) / 2));
  const parts: Part[] = [part("column", "area", { x: 0, y: 0, w: colW, h: size.h }), part("wren", "picture", { x: colW, y: 0, w: size.w - colW, h: size.h }, { layer: -1 })];
  parts.push(part("title", "words", { x: 24, y, w: colW - 48, h: lineH(TITLE_PX) }, { in: "column", px: TITLE_PX }));
  y += lineH(TITLE_PX) + gap;
  parts.push(part("story", "words", { x: 24, y, w: TITLE_STORY_W, h: storyH }, { in: "column", px: 13 }));
  y += storyH + gap;
  for (let i = 0; i < need.buttons; i++) parts.push(part(`button ${i + 1}`, "control", { x: 24, y: y + i * (TAP + bgap), w: 240, h: TAP }, { in: "column", px: 14 }));
  return { size, parts };
}

// ---- the drawers ----------------------------------------------------------------------------------------------------

/** A card in a drawer: its name in two lines at 12 px and its width's and tier's marks, a tab as the hand's. */
export const DRAWER_TAB = { least: 128, h: 56 } as const;

/**
 * A drawer (the deck, the draw pile, the discard, this run's counts): the whole page's height at the right, a strip
 * at the left still showing the page under it (a tap there shuts it, rule 1), its title and the close mark at the top,
 * the cards as tabs in columns under it, the rows scrolling. A tab raises the card's sheet over the whole box.
 */
export function phoneDrawerLayout(size: Size, need: { readonly cards: number; readonly stats: boolean }): Page & { readonly cols: number; readonly scrolls: boolean } {
  const panel: Rect = { x: Math.max(88, size.w - 640), y: 0, w: size.w - Math.max(88, size.w - 640), h: size.h };
  const parts: Part[] = [part("page under", "control", { x: 0, y: 0, w: panel.x, h: size.h }, { layer: 1 }), part("panel", "area", panel, { layer: 1 })];
  parts.push(part("title", "words", { x: panel.x + SIDE, y: 0, w: panel.w - 2 * SIDE - TAP - GAP, h: TAP }, { in: "panel", layer: 1, px: 16 }));
  parts.push(part("close", "control", { x: panel.x + panel.w - SIDE - TAP, y: 0, w: TAP, h: TAP }, { in: "panel", layer: 1 }));
  const body: Rect = { x: panel.x + SIDE, y: TAP + GAP, w: panel.w - 2 * SIDE, h: size.h - FOOT - TAP - GAP };
  if (need.stats) {
    parts.push(part("lines", "words", body, { in: "panel", layer: 1, px: 13 }));
    return { size, parts, cols: 1, scrolls: false };
  }
  const cols = Math.max(1, Math.floor((body.w + GAP) / (DRAWER_TAB.least + GAP)));
  const w = Math.floor((body.w - (cols - 1) * GAP) / cols);
  const fit = Math.floor((body.h + GAP) / (DRAWER_TAB.h + GAP));
  for (let i = 0; i < Math.min(need.cards, cols * fit); i++) parts.push(part(`card ${i + 1}`, "control", { x: body.x + (i % cols) * (w + GAP), y: body.y + Math.floor(i / cols) * (DRAWER_TAB.h + GAP), w, h: DRAWER_TAB.h }, { in: "panel", layer: 1, px: 12 }));
  return { size, parts, cols, scrolls: need.cards > cols * fit };
}
