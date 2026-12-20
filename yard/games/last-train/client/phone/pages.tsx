// Every page but the fight on a phone held sideways (the YARD kit, last-train-phone, 2026-12-19; DESIGN 1.1 to 1.4): one
// function a page, each returning its parts as labelled rectangles (rect.tsx `Part`), what the tests hold to the phone's
// rules and the wireframes draw, with the page's own numbers (a face's size, whether a row scrolls) beside them.
//
// The pages between fights share one plan, the fight's: the run bar 48 tall at the top; what the page is about at the
// left and in the middle, a column that scrolls up and down by finger where it holds more than the phone shows; and a
// column at the right (`COL_W`) whose foot holds the page's way on (SKIP, LEAVE, DONE, TITLE), where the right thumb
// rests, and whose head holds a line said there. A card is drawn no narrower than `PHONE_FACE`, whose words stand whole
// at 12 px; a row of cards wider than its room scrolls sideways by finger. Pure: no React, no DOM.

import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import type { Said } from "../../../../packages/shell/src/ui/Caption.tsx";
import { captionNeed } from "./fight.tsx";
import { BAR_H, FOOT, GAP, SIDE, TAP, lineH, part, textW, wrap } from "./rect.tsx";
import type { Page, Part } from "./rect.tsx";

// ---- the plan every page between fights shares ------------------------------------------------------------------------

/** The right column's width: a way on's words at 15 px in the display face's capitals, and a line said at 12 px. */
export const COL_W = 156;

/** A card's least face on a phone: 150 wide, whose every card's words stand whole at 12 px; the hand's ratio. */
export const PHONE_FACE = { w: 150, h: 219 } as const;
/** A card's most face on a phone: the desk reward's. */
export const PHONE_FACE_MOST = { w: 188, h: 275 } as const;
const RATIO = PHONE_FACE.h / PHONE_FACE.w;

/** The page's three parts: the bar, the content at the left, the column at the right. */
export type PhoneFrame = { readonly bar: Rect; readonly content: Rect; readonly column: Rect };

/** The bar, the content and the column of a page `size` (the content takes the whole width with no column). */
export function phoneFrame(size: Size, column = true): PhoneFrame {
  const y = BAR_H + GAP;
  const h = size.h - FOOT - y;
  const col: Rect = { x: size.w - SIDE - COL_W, y, w: COL_W, h };
  return { bar: { x: 0, y: 0, w: size.w, h: BAR_H }, column: col, content: { x: SIDE, y, w: (column ? col.x - GAP : size.w - SIDE) - SIDE, h } };
}

/** The ways on at the column's foot, from the foot up, a tap tall each and the column wide; and the top they leave. */
export function phoneWays(col: Rect, n: number): { readonly ways: readonly Rect[]; readonly top: number } {
  const ways = Array.from({ length: n }, (_, i) => ({ x: col.x, y: col.y + col.h - (n - i) * TAP - (n - 1 - i) * GAP, w: col.w, h: TAP }));
  return { ways, top: n === 0 ? col.y + col.h : ways[0]!.y - GAP };
}

/**
 * A row of `n` faces in a room `w` wide and `h` tall: as large as the room's height lets a face stand, the desk
 * reward's at most and `PHONE_FACE` at least, and no wider than the row shares out; a row wider than its room at the
 * least face scrolls (`scrolls`).
 */
export function phoneFaces(n: number, room: Pick<Rect, "w" | "h">, gap = GAP): { readonly face: { readonly w: number; readonly h: number }; readonly scrolls: boolean; readonly span: number } {
  const byH = Math.floor(room.h / RATIO);
  const byW = Math.floor((room.w - (Math.max(1, n) - 1) * gap) / Math.max(1, n));
  const w = Math.max(PHONE_FACE.w, Math.min(PHONE_FACE_MOST.w, byH, byW));
  const span = n * w + Math.max(0, n - 1) * gap;
  return { face: { w, h: Math.round(w * RATIO) }, scrolls: span > room.w + 0.5, span };
}

/** A control's width for words at `px` in the display face's capitals, with its padding; a tap at least. */
export const wordsW = (text: string, px: number): number => Math.max(TAP, Math.ceil(textW(text.length, px, "caps") + 28));

/** A way on's words' size on a phone. */
export const WAY_PX = 15;

// ---- the title and the new-run page --------------------------------------------------------------------------------

/** The logos' own sizes (their finals' width over height), as title.tsx draws them. */
export const LOGO_ASPECT = { title: 2193 / 426, railway: 2055 / 426, authority: 2166 / 426 } as const;
/** The place's picture in its own pixels and its rail's row (title.tsx `PLACE_PX`). */
const PLACE_PX = { w: 1672, h: 941, rail: 0.39 } as const;
/** The engine's picture's width over its height (char.engine.idle). */
export const ENGINE_ASPECT = 3.09;
/** The line under the logo, and the board's buttons' words. */
export const TITLE_LINE_PX = 14;
const BOARD_PAD = 8;

/**
 * The poster on a phone: the place covering the box from its top, its rail on row 0.39; the two marks a tap tall in the
 * top corners (a tap reads whose they are); the logo between them; the engine on the rail. Then the board under the
 * rail, as wide as its buttons in one row and its line, the line at 14 px, the buttons in one row.
 */
export function phoneTitleLayout(size: Size, need: { readonly line: string; readonly rows: readonly (readonly string[])[]; readonly notes?: readonly string[] }): Page & { readonly rail: number; readonly logo: Rect; readonly board: Rect; readonly buttons: readonly (readonly Rect[])[]; readonly lineBox: Rect; readonly noteBoxes: readonly Rect[] } {
  const { w: W, h: H } = size;
  const rail = Math.round(PLACE_PX.rail * PLACE_PX.h * Math.max(W / PLACE_PX.w, H / PLACE_PX.h));
  const markW = { railway: Math.round(TAP * LOGO_ASPECT.railway), authority: Math.round(TAP * LOGO_ASPECT.authority) };
  const railway: Rect = { x: SIDE, y: FOOT, w: markW.railway, h: TAP };
  const authority: Rect = { x: W - SIDE - markW.authority, y: FOOT, w: markW.authority, h: TAP };
  // The logo between the marks, as tall as their gap lets it stand, a sixth of the box at most.
  const logoH = Math.min(H * 0.15, (authority.x - railway.x - railway.w - 2 * GAP) / LOGO_ASPECT.title);
  const logo: Rect = { x: (W - logoH * LOGO_ASPECT.title) / 2, y: FOOT, w: logoH * LOGO_ASPECT.title, h: logoH };
  const engineH = Math.min(H * 0.17, rail - (logo.y + logo.h) - GAP);
  const engine: Rect = { x: (W - engineH * ENGINE_ASPECT) / 2, y: rail - engineH, w: engineH * ENGINE_ASPECT, h: engineH };
  // The board: its rows of buttons, each in one row, the widest row its width; the line and the notes wrapped across it.
  const gap = 8;
  const rowsW = need.rows.map((r) => r.reduce((a, t) => a + wordsW(t, WAY_PX), 0) + Math.max(0, r.length - 1) * gap);
  const bw = Math.min(W - 2 * SIDE, Math.max(320, ...rowsW.map((x) => x + 2 * BOARD_PAD)));
  const inner = bw - 2 * BOARD_PAD;
  const lineLines = need.line === "" ? 0 : wrap(need.line, TITLE_LINE_PX, inner).lines;
  const noteLines = (need.notes ?? []).map((n) => wrap(n, 12, inner).lines);
  const lineHgt = lineLines * lineH(TITLE_LINE_PX);
  const bh = 2 * BOARD_PAD + lineHgt + (lineLines > 0 ? GAP : 0) + noteLines.reduce((a, n) => a + n * lineH(12) + GAP, 0) + need.rows.length * TAP + Math.max(0, need.rows.length - 1) * GAP;
  // Under the rail where the box has room; else as low as the box lets it stand.
  const by = Math.min(rail + 2 * GAP, H - FOOT - bh);
  const board: Rect = { x: Math.round((W - bw) / 2), y: by, w: bw, h: bh };
  let y = by + BOARD_PAD;
  const parts: Part[] = [part("place", "picture", { x: 0, y: 0, w: W, h: H }, { layer: -1 }), part("engine", "picture", engine, { layer: -1 }), part("logo", "picture", logo), part("cowtrain", "explain", railway), part("cowtrans", "explain", authority), part("board", "area", board)];
  const lineBox: Rect = { x: board.x + BOARD_PAD, y, w: inner, h: lineHgt };
  if (lineLines > 0) {
    parts.push(part("line", "words", lineBox, { in: "board", px: TITLE_LINE_PX }));
    y += lineHgt + GAP;
  }
  const noteBoxes = noteLines.map((n, i) => {
    const r: Rect = { x: board.x + BOARD_PAD, y, w: inner, h: n * lineH(12) };
    parts.push(part(`note ${i + 1}`, "words", r, { in: "board", px: 12 }));
    y += r.h + GAP;
    return r;
  });
  const buttons = need.rows.map((row, ri) => {
    let x = board.x + (bw - rowsW[ri]!) / 2;
    const rects = row.map((t) => {
      const r: Rect = { x, y, w: wordsW(t, WAY_PX), h: TAP };
      parts.push(part(`${t}`, "control", r, { in: "board", px: WAY_PX }));
      x += r.w + gap;
      return r;
    });
    y += TAP + GAP;
    return rects;
  });
  return { size, parts, rail, logo, board, buttons, lineBox, noteBoxes };
}

// ---- the reward ------------------------------------------------------------------------------------------------------

/** The reward's heading ("Rustlers: beaten") at 18 px, and what the fight paid in a row under it, a tap tall each. */
export const REWARD_HEAD_PX = 18;
export const PAID = { w: 72, h: TAP } as const;

/**
 * The reward on a phone: the heading and what the fight paid over the cards offered (or the fittings), in the content's
 * column; the fight's closing line at the head of the right column; SKIP (or LEAVE) at its foot. A Berth's row, where
 * one waits, stands under the offer in the same column, which scrolls down to it.
 */
export function phoneRewardLayout(size: Size, need: { readonly cards: number; readonly relics: number; readonly paid: number; readonly ways: number; readonly berth: number; readonly close: string }): Page & { readonly frame: PhoneFrame; readonly face: { readonly w: number; readonly h: number }; readonly scrolls: boolean; readonly berthFace: { readonly w: number; readonly h: number }; readonly berthScrolls: boolean; readonly closeBox: Rect } {
  const f = phoneFrame(size);
  const ways = phoneWays(f.column, need.ways);
  const closeH = Math.min(ways.top - f.column.y, wrap(need.close, 12, f.column.w).lines * lineH(12));
  const closeBox: Rect = { x: f.column.x, y: f.column.y, w: f.column.w, h: closeH };
  const parts: Part[] = [part("bar", "area", f.bar), part("content", "area", f.content), ...ways.ways.map((r, i) => part(`way ${i + 1}`, "control", r, { px: WAY_PX })), ...(need.close === "" ? [] : [part("close line", "words", closeBox, { px: 12 })])];
  const head: Rect = { x: f.content.x, y: f.content.y, w: f.content.w, h: lineH(REWARD_HEAD_PX) };
  parts.push(part("heading", "words", head, { in: "content", px: REWARD_HEAD_PX }));
  let y = head.y + head.h + 2;
  if (need.paid > 0) {
    for (let i = 0; i < need.paid; i++) parts.push(part(`paid ${i + 1}`, "explain", { x: f.content.x + i * (PAID.w + GAP), y, w: PAID.w, h: PAID.h }, { in: "content", px: 16 }));
    y += PAID.h + 2;
  }
  const room = { w: f.content.w, h: f.content.y + f.content.h - y };
  const row = phoneFaces(Math.max(1, need.cards), room);
  if (need.cards > 0) {
    const x0 = row.scrolls ? f.content.x : f.content.x + (f.content.w - row.span) / 2;
    for (let i = 0; i < need.cards; i++) {
      const r: Rect = { x: x0 + i * (row.face.w + GAP), y, w: row.face.w, h: row.face.h };
      if (r.x + r.w <= f.content.x + f.content.w + 0.5 && r.y + r.h <= f.content.y + f.content.h + 0.5) parts.push(part(`card ${i + 1}`, "control", r, { in: "content" }));
    }
  }
  // A fitting offered: the shell's ThingOffer, a row on a phone (`phoneOfferWidth`): a row each, a tap's height at least.
  for (let i = 0; i < need.relics; i++) {
    const r: Rect = { x: f.content.x, y: y + i * (RELIC_ROW + GAP), w: f.content.w, h: RELIC_ROW };
    if (r.y + r.h <= f.content.y + f.content.h + 0.5) parts.push(part(`fitting ${i + 1}`, "control", r, { in: "content" }));
  }
  const berth = phoneFaces(Math.max(1, need.berth), { w: f.content.w, h: PHONE_FACE.h });
  return { size, parts, frame: f, face: row.face, scrolls: row.scrolls, berthFace: berth.face, berthScrolls: berth.scrolls, closeBox };
}

/** A fitting's row on a phone: the shell's offer row, its picture, name and words, and the control that takes it. */
export const RELIC_ROW = 72;

// ---- the shop ---------------------------------------------------------------------------------------------------------

/** A price under a card on the crate: its glyph and number at 14 px. */
export const PRICE_H = TAP;

/**
 * The Cash Cow's shop on a phone: her picture and line at the column's head, LEAVE at its foot and over it the one
 * control that opens Daisy's deck to take a card off her hands, with its price (LN539); the crate in the content: each
 * card at the least face with its price under it, then her fittings, in one row that scrolls sideways. With the deck
 * open, its piles stand in the content (scrolling down) and BACK takes the removal's place.
 */
export function phoneShopLayout(size: Size, need: { readonly cards: number; readonly relics: number; readonly removal: boolean; readonly open: boolean; readonly line: string }): Page & { readonly frame: PhoneFrame; readonly face: { readonly w: number; readonly h: number }; readonly scrolls: boolean; readonly remove: Rect | null; readonly lineBox: Rect } {
  const f = phoneFrame(size);
  // Over LEAVE, the removal's one control; with the deck open, BACK in its place.
  const ways = phoneWays(f.column, need.removal ? 2 : 1);
  const remove = need.removal ? ways.ways[0]! : null;
  const lineBox: Rect = { x: f.column.x, y: f.column.y, w: f.column.w, h: Math.max(0, Math.min(ways.top - f.column.y, TRADER.h + GAP + wrap(need.line, 12, f.column.w).lines * lineH(12))) };
  const parts: Part[] = [part("bar", "area", f.bar), part("content", "area", f.content), part("trader", "words", lineBox, { px: 12 }), ...ways.ways.map((r) => part(r !== remove ? "leave" : need.open ? "back" : "remove a card", "control", r, { px: WAY_PX }))];
  const room = { w: f.content.w, h: f.content.h - PRICE_H };
  const n = need.cards + need.relics;
  const row = phoneFaces(n, room);
  if (!need.open) {
    for (let i = 0; i < n; i++) {
      const r: Rect = { x: f.content.x + i * (row.face.w + GAP), y: f.content.y, w: row.face.w, h: row.face.h };
      if (r.x + r.w > f.content.x + f.content.w + 0.5) break;
      parts.push(part(`${i < need.cards ? "card" : "fitting"} ${i + 1}`, "control", r, { in: "content" }));
      parts.push(part(`price ${i + 1}`, "explain", { x: r.x + (r.w - 72) / 2, y: r.y + r.h, w: 72, h: PRICE_H }, { in: "content", px: 14 }));
    }
  }
  return { size, parts, frame: f, face: row.face, scrolls: !need.open && row.scrolls, remove, lineBox };
}

/** The Cash Cow's picture at the column's head, beside her line's first words. */
export const TRADER = { w: 56, h: 44 } as const;

// ---- the engine shed, the ending ----------------------------------------------------------------------------------------

/** The shed on a phone: its name over its pairs (a card as it is, the arrow, its copies worked on) down the content, which scrolls; DONE at the column's foot. */
export function phoneShedLayout(size: Size): Page & { readonly frame: PhoneFrame; readonly face: { readonly w: number; readonly h: number } } {
  const f = phoneFrame(size);
  const ways = phoneWays(f.column, 1);
  const parts: Part[] = [part("bar", "area", f.bar), part("content", "area", f.content), part("done", "control", ways.ways[0]!, { px: WAY_PX }), part("heading", "words", { x: f.column.x, y: f.column.y, w: f.column.w, h: lineH(REWARD_HEAD_PX) * 2 }, { px: REWARD_HEAD_PX })];
  return { size, parts, frame: f, face: PHONE_FACE };
}

/** The ending on a phone: its picture at the left as tall as the content, its lines and TITLE in the column at the right. */
export function phoneEndingLayout(size: Size, need: { readonly won: boolean }): Page & { readonly frame: PhoneFrame; readonly picture: Rect; readonly lines: Rect } {
  const frame = phoneFrame(size);
  const COLUMN = Math.min(Math.round(size.w * 0.42), 380);
  const column: Rect = { x: size.w - SIDE - COLUMN, y: frame.content.y, w: COLUMN, h: frame.content.h };
  const ways = phoneWays(column, 1);
  const room: Rect = { x: SIDE, y: frame.content.y, w: column.x - GAP - SIDE, h: frame.content.h };
  const ph = Math.min(room.h, need.won ? room.w / 2 : room.h);
  const pw = need.won ? Math.min(room.w, ph * 2) : Math.round(ph * 0.7);
  const picture: Rect = { x: room.x + (room.w - pw) / 2, y: room.y + (room.h - ph) / 2, w: pw, h: ph };
  const lines: Rect = { x: column.x, y: column.y, w: column.w, h: ways.top - column.y };
  const parts: Part[] = [part("bar", "area", frame.bar), part("picture", "picture", picture), part("lines", "words", lines, { px: 13 }), part("title", "control", ways.ways[0]!, { px: WAY_PX })];
  return { size, parts, frame: { ...frame, column }, picture, lines };
}

// ---- notes over a page ---------------------------------------------------------------------------------------------------

/** The rest's note over the fight on a phone: under the bar, centred, as wide as the box lets it be, 560 at most. */
export function phoneRestNote(size: Size): Rect {
  const w = Math.min(560, size.w - 2 * SIDE);
  return { x: Math.round((size.w - w) / 2), y: BAR_H + GAP, w, h: size.h - FOOT - BAR_H - GAP };
}

/** The act seam's picture panel on a phone: the box under the bar, inside the sides. */
export function phoneSeamPanel(size: Size): Rect {
  return { x: SIDE, y: BAR_H + GAP, w: size.w - 2 * SIDE, h: size.h - FOOT - BAR_H - GAP };
}

/**
 * A scene in its panel on a phone: the picture's shares of the panel's width, largest first; the words' sizes, the
 * speaker's beside each (the phone's least or more); the room round the words and CONTINUE's row under them.
 */
export const PHONE_SCENE = { shares: [0.58, 0.5, 0.42, 0.34, 0.26], px: [{ px: 16, name: 13 }, { px: 14, name: 12 }], pad: SIDE, gap: 8 } as const;

/** The parts of a scene's panel on a phone, relative to the panel: the picture, the words, CONTINUE's row. */
export type PhoneSceneLayout = { readonly picture: Rect; readonly words: Rect; readonly go: Rect; readonly px: number; readonly namePx: number; readonly fits: boolean };

/**
 * A scene's panel on a phone (`panel`, from `phoneSeamPanel`): the picture at the left, as large a share as leaves every
 * picture's words (`lines`, one list a picture, so the picture stands still from page to page) whole beside it at 16
 * px, else 14; its words in a column at the right that a finger scrolls where they still do not fit (`fits` false), and
 * CONTINUE in a row under them, never over them.
 * Regression (last-train-phone verify r1, seam.mjs): the shell's scene window gave the picture 58% and centred the words
 * in a column that hid what spilled; a long line ran off its top and bottom out of reach, under CONTINUE.
 */
export function phoneSceneLayout(panel: Pick<Rect, "w" | "h">, lines: readonly (readonly Said[])[]): PhoneSceneLayout {
  const s = PHONE_SCENE;
  const at = (share: number, px: number, name: number, fits: boolean): PhoneSceneLayout => {
    const pw = Math.round(panel.w * share);
    const x = pw + s.pad;
    const w = panel.w - x - s.pad;
    const go: Rect = { x, y: panel.h - s.pad - TAP, w, h: TAP };
    return { picture: { x: 0, y: 0, w: pw, h: panel.h }, words: { x, y: s.pad, w, h: go.y - s.gap - s.pad }, go, px, namePx: name, fits };
  };
  for (const share of s.shares)
    for (const { px, name } of s.px) {
      const l = at(share, px, name, true);
      if (lines.every((x) => captionNeed(x, l.words.w, px, name) <= l.words.h)) return l;
    }
  const last = s.px[s.px.length - 1]!;
  return at(s.shares[s.shares.length - 1]!, last.px, last.name, false);
}

// ---- the deck's drawer --------------------------------------------------------------------------------------------------

/** The shell's drawer on a phone (ui/Drawer.tsx `drawerWidth`): 64% of the box, 360 at least; its padding and border. */
const DRAWER = { least: 360, share: 0.64, pad: 12, border: 3, scrollbar: 16, gap: 6 } as const;

/** The deck drawer's face on a phone: as many a row as stand at the least face across the drawer's body, which scrolls. */
export function phoneDrawerFace(size: Size): { readonly w: number; readonly h: number; readonly cols: number } {
  const width = Math.max(DRAWER.least, DRAWER.share * size.w);
  const inner = width - 2 * DRAWER.pad - DRAWER.border - DRAWER.scrollbar;
  const cols = Math.max(1, Math.floor((inner + DRAWER.gap) / (PHONE_FACE.w + DRAWER.gap)));
  const w = Math.min(PHONE_FACE_MOST.w, Math.floor((inner - (cols - 1) * DRAWER.gap) / cols));
  return { w, h: Math.round(w * RATIO), cols };
}
