// Every page but the fight on a phone held sideways (the YARD kit, delve stage 1, 2026-12-19; DESIGN 1.1 to 1.4), and
// the fight's page drawn whole from its layout (`phoneFightPage`). One function a page, each returning the page's parts
// as labelled rectangles (rect.tsx `Part`), what the tests hold to the phone's rules and the wireframes draw; a page's
// own numbers (where the map's stops stand, whether a row scrolls) stand beside its parts.
//
// The pages share one plan, the fight's: the run bar 44 tall at the top; what the page is about at the left and in the
// middle; a column at the right (`COL_W`) holding what the right thumb presses, its way on at the foot (Skip, Leave) and
// the forge over it where the desk draws one. Pure: no React, no DOM.

import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import { BAR_H, FOOT, SIDE, TAP, lineH, part, textW, wrap } from "./rect.tsx";
import type { Page, Part } from "./rect.tsx";
import { GAP, phoneCardSheet, phoneHandSlots, READ_FACE_LEAST, READ_FACE_MOST } from "./fight.tsx";
import type { PhoneFightLayout } from "./fight.tsx";

// ---- the run bar -------------------------------------------------------------------------------------------------

/** What the bar holds at the moment: a rest just taken, the keepsakes held, the keepers' count, the ore's metals. */
export type BarNeeds = { readonly rested: boolean; readonly keepsakes: number; readonly keepers: boolean; readonly ore: number };

/**
 * Each bar item's width on a phone: its glyph (18) and its number at 13 px, a finger wide at least. Health holds
 * "999/999". The keepsakes fold to one chip (the first one's picture and "+N"); a tap lists them all. The ore folds to
 * one chip too (`oreFolded`) when the bar has no room for a chip a metal.
 */
export const BAR_ITEM = { health: 88, rested: 52, gold: 56, keepsakes: 56, keepers: 56, depth: 56, ore: 48, oreFolded: 64, deck: 56, stats: TAP, settings: TAP } as const;
const BAR_GAP = 4;

/** The run bar on a phone: its items, left and right, as the desk's bar orders them (bar.tsx `TopBar`). */
export function phoneBar(size: Size, need: BarNeeds): Page & { readonly oreFolded: boolean } {
  const left: [string, number, Part["kind"]][] = [["health", BAR_ITEM.health, "explain"]];
  if (need.rested) left.push(["rested", BAR_ITEM.rested, "explain"]);
  left.push(["gold", BAR_ITEM.gold, "explain"]);
  if (need.keepsakes > 0) left.push(["keepsakes", BAR_ITEM.keepsakes, "explain"]);
  if (need.keepers) left.push(["keepers", BAR_ITEM.keepers, "explain"]);
  const right = (fold: boolean): [string, number, Part["kind"]][] => [
    ["depth", BAR_ITEM.depth, "explain"],
    ...(fold ? ([["ore", BAR_ITEM.oreFolded, "explain"]] as [string, number, Part["kind"]][]) : Array.from({ length: need.ore }, (_, i): [string, number, Part["kind"]] => [`ore ${i}`, BAR_ITEM.ore, "explain"])),
    ["deck", BAR_ITEM.deck, "control"],
    ["stats", BAR_ITEM.stats, "control"],
    ["settings", BAR_ITEM.settings, "control"],
  ];
  const width = (xs: readonly [string, number, Part["kind"]][]): number => xs.reduce((a, [, w]) => a + w, 0) + Math.max(0, xs.length - 1) * BAR_GAP;
  const room = size.w - 2 * SIDE - 2 * BAR_GAP;
  const oreFolded = need.ore > 1 && width(left) + width(right(false)) > room;
  const r = right(oreFolded);
  const parts: Part[] = [part("bar", "area", { x: 0, y: 0, w: size.w, h: BAR_H })];
  let x = SIDE;
  for (const [name, w, kind] of left) {
    parts.push(part(name, kind, { x, y: 0, w, h: BAR_H }, { in: "bar", px: 13 }));
    x += w + BAR_GAP;
  }
  x = size.w - SIDE - width(r);
  for (const [name, w, kind] of r) {
    parts.push(part(name, kind, { x, y: 0, w, h: BAR_H }, { in: "bar", px: 13 }));
    x += w + BAR_GAP;
  }
  return { size, parts, oreFolded };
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
export type FightNeeds = { readonly bar: BarNeeds; readonly hand: readonly string[]; readonly raised: boolean };

/** The fight's page as parts, from its phone layout: what the tests hold and the wireframes draw. */
export function phoneFightPage(l: PhoneFightLayout, need: FightNeeds): Page & { readonly handScrolls: boolean } {
  const { size } = l;
  const parts: Part[] = [...phoneBar(size, need.bar).parts];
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
  parts.push(part("piles", "control", l.phone.piles, { px: 12 }));
  parts.push(part("hand", "area", l.hand));
  const tabs = phoneHandSlots(l, need.hand);
  tabs.slots.forEach((r, i) => {
    const at = { x: l.hand.x + r.x, y: l.hand.y + r.y, w: r.w, h: r.h };
    // A tab scrolled past the hand's window stands outside it: the wireframes draw it, the tests read the window.
    if (at.x + at.w <= l.hand.x + l.hand.w + 0.5) parts.push(part(`tab ${i + 1}`, "control", at, { in: "hand", px: tabs.px }));
  });
  if (l.phone.hint !== null) parts.push(part("hint", "words", l.phone.hint, { in: "course", px: 13 }));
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
    ...(s.note === null ? [] : [part("note", "words", s.note, { in: "sheet", layer, px: s.rulesPx, rules: true })]),
  ];
}

// ---- the right column: the forge and the way on --------------------------------------------------------------------

/** The right column's width: a forge tile and the slab's room round it. */
export const COL_W = 156;
/** A forge tile on a phone (views.tsx `TILE` is 150 by 60): the card's name, the tier it rises to, the ore it costs. */
export const TILE = { w: 140, h: 52 } as const;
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

/** The column's room: right of the page, under the bar, to its foot. */
const column = (size: Size): Rect => ({ x: size.w - SIDE - COL_W, y: BAR_H + GAP, w: COL_W, h: size.h - FOOT - BAR_H - GAP });

/** The page's room left of the column. */
const content = (size: Size, col: boolean): Rect => ({ x: SIDE, y: BAR_H + GAP, w: (col ? size.w - SIDE - COL_W - GAP : size.w - SIDE) - SIDE, h: size.h - FOOT - BAR_H - GAP });

// ---- the act's map, across ------------------------------------------------------------------------------------------

/** The map's stops on a phone: a finger's size at least, the desk's 60 at most; a stop's own marks under it. */
export const MAP_STOP = { least: TAP, most: 56 } as const;
export const UNDER_H = 16;

/**
 * The act's map drawn across (the shell's RunMap draws it up or down: ask the shell for "across", or the game draws its
 * own): the house at the left, each row a column, the boss's at the right, the stops of a row spread down its column.
 * Seven rows of 44 px stops do not stand down a phone's 230 px map, but stand across its 470 to 760.
 */
export function phoneMapGeometry(rows: number, widest: number, box: Rect): { readonly stop: number; readonly under: boolean; at(row: number, i: number, n: number): { readonly x: number; readonly y: number } } {
  const cw = box.w / Math.max(1, rows);
  const ch = box.h / Math.max(1, widest);
  // A map too short for a stop and its marks under it (a phone's Chrome, 300 tall) drops the marks: a harder stop wears
  // its mark on its corner and says what it pays in its words, a tap away.
  const under = ch >= MAP_STOP.least + UNDER_H + 4;
  const stop = Math.max(MAP_STOP.least, Math.min(MAP_STOP.most, cw * 0.6, under ? ch - UNDER_H - 4 : ch - 2));
  const lift = under ? UNDER_H / 2 : 0;
  return { stop, under, at: (row, i, n) => ({ x: box.x + (row + 0.5) * cw, y: box.y + ((i + 0.5) * box.h) / Math.max(1, n) - lift }) };
}

/** The map's key under it: the kinds in one line where the map is wide enough for six, else two. */
export const keyH = (w: number): number => (w >= 540 ? lineH(12) + 12 : 2 * lineH(12) + 14);

/** The run page's needs: the forge's tiles, the leftover actions, and the map's rows and widest row. */
export type RunNeeds = { readonly tiles: number; readonly leftover: number; readonly rows: number; readonly widest: number };

/** The run page: the place's name, the act's map across under it, its key, the forge in the column. */
export function phoneRunLayout(size: Size, need: RunNeeds): Page & { readonly map: Rect; readonly stop: number; readonly under: boolean; readonly at: (row: number, i: number, n: number) => { readonly x: number; readonly y: number }; readonly forgeScrolls: boolean } {
  const col = column(size);
  const ways = wayParts(col, Array.from({ length: need.leftover }, (_, i) => `leftover ${i + 1}`));
  const forge = forgeParts(over(col, ways), need.tiles);
  const c = content(size, true);
  // The place's name on its slab, a tap's height: its words (what the digging is for) are a tap away (rule 1).
  const head: Rect = { x: c.x, y: c.y, w: Math.min(320, c.w), h: TAP };
  const kh = keyH(c.w);
  const map: Rect = { x: c.x, y: head.y + head.h + 4, w: c.w, h: c.y + c.h - kh - 4 - (head.y + head.h + 4) };
  const key: Rect = { x: c.x, y: map.y + map.h + 4, w: c.w, h: kh };
  const g = phoneMapGeometry(need.rows, need.widest, map);
  const parts: Part[] = [...forge.parts, ...ways.parts, part("place", "explain", head, { px: 16 }), part("map", "area", map), part("key", "words", key, { px: 12 })];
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

/** The rest's page: the house behind, what the bunk gave back, the ways on from it, the forge in the column. */
export function phoneRestLayout(size: Size, need: { readonly ways: number; readonly tiles: number; readonly leftover: number }): Page & { readonly forgeScrolls: boolean } {
  const col = column(size);
  const ways = wayParts(col, Array.from({ length: need.leftover }, (_, i) => `leftover ${i + 1}`));
  const forge = forgeParts(over(col, ways), need.tiles);
  const c = content(size, true);
  const slab = { w: need.ways * WAY.w + (need.ways - 1) * 12 + 20, h: WAY.h + 16 };
  const on: Rect = { x: Math.round(c.x + (c.w - slab.w) / 2), y: c.y + c.h - slab.h, w: slab.w, h: slab.h };
  const parts: Part[] = [part("house", "picture", { x: 0, y: BAR_H, w: size.w, h: size.h - BAR_H }, { layer: -1 }), ...forge.parts, ...ways.parts, part("slept", "explain", { x: c.x, y: c.y, w: 112, h: TAP }, { px: 20 }), part("ways on", "area", on)];
  for (let i = 0; i < need.ways; i++) parts.push(part(`way ${i + 1}`, "control", { x: on.x + 10 + i * (WAY.w + 12), y: on.y + 8, w: WAY.w, h: WAY.h }, { in: "ways on", px: 12 }));
  return { size, parts, forgeScrolls: forge.scrolls };
}

// ---- the reward -----------------------------------------------------------------------------------------------------

export type RewardNeeds = {
  readonly kind: "fight" | "prize" | "opening";
  readonly cards: number;
  readonly relics: number;
  /** The marks of what the fight gave (health, gold, each metal dug, a harder fight's pay). */
  readonly gains: number;
  readonly next: boolean;
  readonly skip: boolean;
  readonly tiles: number;
  readonly leftover: number;
  /** The longest keepsake's name and words together, in letters (`KEEPSAKE_WORDS` and its name). */
  readonly relicChars: number;
  /** The opening's two lines, in letters. */
  readonly openingChars: number;
};

/** A keepsake offered: its picture, and the control that takes it ("Take" at 14 px). */
export const RELIC_PIC = 44;
export const TAKE_W = 72;

/** The reward's heading's width beside the next fight's line ("Take a card." at 18 px, and room). */
export const REWARD_HEAD_W = 170;

/** A gain's mark: its glyph and "+21" at 16 px, three to the column's row. */
export const GAIN = { w: 50, h: TAP } as const;

/**
 * The reward: the heading (and "Take a card." after it) over the next fight's line, the cards offered (or the keepsakes,
 * a row each), and in the column what the fight gave, the forge and Skip. On the run's opening reward, where the forge
 * holds nothing, the column holds the opening's two lines instead. The cards keep the read face's least width (136); a
 * row of four too wide for the room scrolls (`cardsScroll`).
 */
export function phoneRewardLayout(size: Size, need: RewardNeeds): Page & { readonly face: { readonly w: number; readonly h: number }; readonly cardsScroll: boolean; readonly relicsScroll: boolean; readonly forgeScrolls: boolean } {
  const col = column(size);
  const ways = wayParts(col, [...Array.from({ length: need.leftover }, (_, i) => `leftover ${i + 1}`), ...(need.skip ? ["skip"] : [])]);
  const parts: Part[] = [...ways.parts];
  let top = col.y;
  if (need.kind === "opening") {
    // The opening's two lines (views.tsx `OPENING_STORY`, `OPENING_RULE`) at 13 px in the column, over the forge if any.
    // The opening's lines take the column down to the ways on, less the forge's head where it holds raises; on a short
    // phone they scroll inside it. Regression (delve-merge, 2026-12-20; the second touch player at 800 and 750): they
    // took the whole column, the forge drew nothing, and its line of what a raise takes was missing.
    const forge = need.tiles > 0 ? FORGE_LEAST + GAP : 0;
    const h = Math.min((Math.ceil(textW(need.openingChars, 13) / (col.w - 16)) + 2) * lineH(13) + 8, ways.top - (ways.parts.length > 0 ? GAP : 0) - top - forge);
    parts.push(part("opening lines", "words", { x: col.x, y: top, w: col.w, h }, { px: 13 }));
    top += h + GAP;
  } else {
    const rows = Math.ceil(need.gains / 3);
    for (let i = 0; i < need.gains; i++) parts.push(part(`gain ${i + 1}`, "explain", { x: col.x + (i % 3) * (GAIN.w + 3), y: top + Math.floor(i / 3) * (GAIN.h + 2), w: GAIN.w, h: GAIN.h }, { px: 16 }));
    top += rows * (GAIN.h + 2) + (rows > 0 ? GAP : 0);
  }
  let forgeScrolls = false;
  if (need.kind !== "opening" || need.tiles > 0) {
    const f = forgeParts(over(col, ways, top), need.tiles);
    parts.push(...f.parts);
    forgeScrolls = f.scrolls;
  }
  const c = content(size, true);
  // The heading and the next fight's line share a row: a phone's Chrome (300 tall) has room for one row over the cards.
  const headW = need.next ? Math.min(REWARD_HEAD_W, Math.floor(c.w / 2)) : c.w;
  parts.push(part("heading", "words", { x: c.x, y: c.y, w: headW, h: TAP }, { px: 18 }));
  if (need.next) parts.push(part("next", "explain", { x: c.x + headW + GAP, y: c.y, w: c.w - headW - GAP, h: TAP }, { px: 13 }));
  const y = c.y + TAP + 4;
  const room: Rect = { x: c.x, y, w: c.w, h: c.y + c.h - y };
  let face = { w: 0, h: 0 };
  let cardsScroll = false;
  let relicsScroll = false;
  if (need.cards > 0) {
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
    // A keepsake a row: its picture, its name and words at 12 px, and the control that takes it.
    // Its name leads its words on their first line, and a twelfth more for what breaks at spaces waste. Rows the room
    // cannot hold scroll in it (`relicsScroll`).
    const textW_ = room.w - RELIC_PIC - TAKE_W - 3 * 8;
    const lines = Math.ceil((textW(need.relicChars, 12) * 13) / 12 / Math.max(1, textW_));
    const rowH = Math.max(56, lines * lineH(12) + 10);
    relicsScroll = need.relics * rowH + (need.relics - 1) * GAP > room.h + 0.5;
    parts.push(part("offer", "area", room));
    for (let i = 0; i < need.relics; i++) {
      const ry = room.y + i * (rowH + GAP);
      if (ry + rowH > room.y + room.h + 0.5) break;
      parts.push(part(`relic ${i + 1}`, "picture", { x: room.x, y: ry + (rowH - RELIC_PIC) / 2, w: RELIC_PIC, h: RELIC_PIC }, { in: "offer" }));
      parts.push(part(`relic ${i + 1} words`, "words", { x: room.x + RELIC_PIC + 8, y: ry, w: textW_, h: rowH }, { in: "offer", px: 12 }));
      parts.push(part(`take ${i + 1}`, "control", { x: room.x + room.w - TAKE_W, y: ry + (rowH - TAP) / 2, w: TAKE_W, h: TAP }, { in: "offer", px: 14 }));
    }
  }
  return { size, parts, face, cardsScroll, relicsScroll, forgeScrolls };
}

// ---- an event ---------------------------------------------------------------------------------------------------------

/** What an event's page holds: its keeper, its choices' words (a label, and what it costs and gives), or what came of one. */
export type EventNeeds = {
  readonly host: boolean;
  /** Each choice drawn: its label, and its line of what it costs and gives (null for Walk on). */
  readonly choices: readonly { readonly label: string; readonly line: string | null }[];
  /** A choice taken: the page says what came of it, and Go on. */
  readonly chose: boolean;
  /** The words under the picture: its way in, or what came of the choice. */
  readonly text: string;
  readonly leftover: number;
};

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
 * right its choices, each a button holding its label and what it costs and gives, or Go on once one is taken; the
 * leftover actions at the right's foot. Choices the room cannot hold scroll in it (`choicesScroll`).
 */
export function phoneEventLayout(size: Size, need: EventNeeds): Page & { readonly choicesScroll: boolean; readonly textScrolls: boolean } {
  const c = content(size, false);
  const leftW = Math.min(EVENT_ART_MOST.w, Math.floor((c.w - GAP) * 0.42));
  const right: Rect = { x: c.x + leftW + GAP, y: c.y, w: c.w - leftW - GAP, h: c.h };
  const ways = wayParts(right, Array.from({ length: need.leftover }, (_, i) => `leftover ${i + 1}`));
  const parts: Part[] = [...ways.parts];
  const hostW = need.host ? TAP + GAP : 0;
  if (need.host) parts.push(part("host", "explain", { x: c.x, y: c.y, w: TAP, h: TAP }));
  parts.push(part("heading", "words", { x: c.x + hostW, y: c.y, w: leftW - hostW, h: TAP }, { px: 18 }));
  const pic: Rect = { x: c.x, y: c.y + TAP + GAP, w: leftW, h: Math.round(leftW / 2) };
  parts.push(part("picture", "picture", pic));
  const textTop = pic.y + pic.h + GAP;
  const text: Rect = { x: c.x, y: textTop, w: leftW, h: c.y + c.h - textTop };
  parts.push(part("text", "words", text, { px: 13 }));
  const textScrolls = wrap(need.text, 13, text.w).lines * lineH(13) > text.h + 0.5;
  const room = over(right, ways);
  let choicesScroll = false;
  if (need.chose) parts.push(part("go on", "control", { x: right.x, y: right.y, w: Math.min(GO_ON_W, right.w), h: TAP }, { px: 14 }));
  else {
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

/** The trader: the three cards with their prices, and in the column Tansy's line, the removal and Leave. */
export function phoneTraderLayout(size: Size, need: { readonly cards: number; readonly removal: boolean; readonly gone: boolean; readonly leftover: number }): Page & { readonly face: { readonly w: number; readonly h: number } } {
  const col = column(size);
  const ways = wayParts(col, [...Array.from({ length: need.leftover }, (_, i) => `leftover ${i + 1}`), "leave"]);
  const parts: Part[] = [...ways.parts];
  // Tansy's line heads the column (stage 2: over the cards it left a phone's Chrome, 300 tall, too short for a card at
  // the read face's least and its price).
  const y = col.y + TRADER_LINE_H + GAP;
  parts.push(part("line", "words", { x: col.x, y: col.y, w: col.w, h: TRADER_LINE_H }, { px: 12 }));
  // The card she took out stands where the removal was (views.tsx: `gone` only once nothing is left to take out).
  if (need.gone) parts.push(part("gone", "explain", { x: col.x, y, w: col.w, h: TAP }, { px: 12 }));
  else if (need.removal) parts.push(part("take out", "control", { x: col.x, y, w: col.w, h: TAP + 8 }, { px: 13 }));
  const c = content(size, true);
  const priceH = lineH(12) + 4;
  const room: Rect = c;
  const n = Math.max(1, need.cards);
  const w = Math.max(READ_FACE_LEAST, Math.min(READ_FACE_MOST.w, Math.floor((room.h - priceH - 2) / 1.4), Math.floor((room.w - (n - 1) * GAP) / n)));
  const face = { w, h: Math.round(w * 1.4) };
  const span = n * w + (n - 1) * GAP;
  const x0 = Math.round(room.x + (room.w - span) / 2);
  const y0 = Math.round(room.y + Math.max(0, (room.h - face.h - 2 - priceH) / 2));
  parts.push(part("shop", "area", room));
  for (let i = 0; i < need.cards; i++) {
    parts.push(part(`card ${i + 1}`, "control", { x: x0 + i * (w + GAP), y: y0, w, h: face.h }, { in: "shop" }));
    parts.push(part(`price ${i + 1}`, "words", { x: x0 + i * (w + GAP), y: y0 + face.h + 2, w, h: priceH }, { in: "shop", px: 12 }));
  }
  return { size, parts, face };
}

/** Tansy's line at the column's head (traderLine, 70 letters at most): four lines at 12 px across the column. */
export const TRADER_LINE_H = 4 * lineH(12);

// ---- the ending, the title ------------------------------------------------------------------------------------------

/** The ending's slab: the heading at 24 px in two lines at most, the counts (or what took Wren and the depth), the buttons. */
export function phoneEndingLayout(size: Size, need: { readonly counts: number; readonly lost: boolean }): Page {
  const w = Math.min(size.w - 4 * SIDE, 640);
  const headH = 2 * lineH(24);
  const h = 12 + headH + 10 + TAP + 10 + TAP + 12;
  const slab: Rect = { x: Math.round((size.w - w) / 2), y: Math.round(BAR_H + (size.h - BAR_H - h) / 2), w, h };
  const parts: Part[] = [part("slab", "area", slab), part("heading", "words", { x: slab.x + 16, y: slab.y + 12, w: w - 32, h: headH }, { in: "slab", px: 24 })];
  const rowY = slab.y + 12 + headH + 10;
  const items = need.lost ? [["took", 200], ["depth", 64]] as const : Array.from({ length: need.counts }, (_, i) => [`count ${i + 1}`, 64] as const);
  const span = items.reduce((a, [, iw]) => a + iw, 0) + (items.length - 1) * 8;
  let x = Math.round(slab.x + (w - span) / 2);
  for (const [name, iw] of items) {
    parts.push(part(name, "explain", { x, y: rowY, w: iw, h: TAP }, { in: "slab", px: 18 }));
    x += iw + 8;
  }
  const buttons = need.lost ? [["to title", 220]] as const : [["credits", 140], ["to title", 220]] as const;
  const bspan = buttons.reduce((a, [, bw]) => a + bw, 0) + (buttons.length - 1) * 12;
  x = Math.round(slab.x + (w - bspan) / 2);
  for (const [name, bw] of buttons) {
    parts.push(part(name, "control", { x, y: rowY + TAP + 10, w: bw, h: TAP }, { in: "slab", px: 14 }));
    x += bw + 12;
  }
  return { size, parts };
}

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
