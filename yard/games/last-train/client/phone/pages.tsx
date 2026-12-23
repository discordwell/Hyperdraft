// Every page but the fight on a phone held sideways (the YARD kit, last-train-phone, 2026-12-19; DESIGN 1.1 to 1.4): one
// function a page, each returning its parts as labelled rectangles (rect.tsx `Part`), what the tests hold to the phone's
// rules and the wireframes draw, with the page's own numbers (a face's size, whether a row scrolls) beside them.
//
// The pages between fights share one plan, the fight's: the run bar 48 tall at the top; what the page is about at the
// left and in the middle, a column that scrolls up and down by finger where it holds more than the phone shows; and a
// column at the right (`COL_W`) whose foot holds the page's way on (LEAVE, DONE, TITLE), where the right thumb rests, and
// whose head holds a line said there; what leaves a prize behind stands at its head (`phonePrizeWay`). A card is drawn no
// narrower than `PHONE_FACE`, whose words stand whole at 12 px; a row of cards wider than its room scrolls sideways by
// finger. Pure: no React, no DOM.

import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import type { Said } from "../../../../packages/shell/src/ui/Caption.tsx";
import { castName } from "../said.ts";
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
 * What leaves a prize behind (SKIP, LEAVE), at the head of the column, and the room for its words under it. Regression (a
 * player's run on a phone, 2026-12-23): it stood at the column's foot, where END TURN stands in the fight before it, and
 * one more tap there gave the prize away.
 */
export function phonePrizeWay(col: Rect, has: boolean): { readonly way: Rect | null; readonly words: Rect } {
  if (!has) return { way: null, words: col };
  return { way: { ...col, h: TAP }, words: { ...col, y: col.y + TAP + GAP, h: col.h - TAP - GAP } };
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
export const wordsW = (text: string, px: number, pad: number = BUTTON_PAD): number => Math.max(TAP, Math.ceil(textW(text.length, px, "caps") + 2 * pad));
/** What a button leaves beside its words, and the least where a row of them has no room for that. */
export const BUTTON_PAD = 14;
const PAD_LEAST = 6;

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
/** His wins in a row on the title's board, beside the marks of his last runs: the size it is set at, and its longest line's width there. */
export const PAST_LINE_PX = 13;
const PAST_LINE_W = Math.ceil(textW("12 in a row on Regular. Best 12.".length, PAST_LINE_PX));

/** The top right corner is the shell's, for PLAN A RUN and RULES (ui/RunBar.tsx `PageRules`): 254 px wide as measured. */
const CORNER_W = 260;
/** The least a mark is wide: its letters still read. */
const MARK_LEAST = 88;

/**
 * The poster on a phone: the place covering the box from its top, its rail on row 0.39; the logo at the top left, beside
 * the shell's corner; the engine on the rail; the two marks along the foot, as on the desk, a tap tall (a tap reads whose
 * they are). Regression (2026-12-22): the marks stood in the top corners, and the shell's buttons covered CowTrans. Then
 * the board between the marks, under the rail, as wide as its buttons in one row and its line, the line at 14 px, the buttons in one row, and under them his
 * wins in a row beside the marks of his last runs (`marks` of them; none for a browser that finished no run).
 */
export function phoneTitleLayout(size: Size, need: { readonly line: string; readonly rows: readonly (readonly string[])[]; readonly notes?: readonly string[]; readonly marks?: number; readonly link?: string }): Page & { readonly past: Rect | null; readonly link: Rect | null; readonly rail: number; readonly logo: Rect; readonly board: Rect; readonly pad: number; readonly buttons: readonly (readonly Rect[])[]; readonly lineBox: Rect; readonly noteBoxes: readonly Rect[] } {
  const { w: W, h: H } = size;
  const rail = Math.round(PLACE_PX.rail * PLACE_PX.h * Math.max(W / PLACE_PX.w, H / PLACE_PX.h));
  const markW = { railway: Math.round(TAP * LOGO_ASPECT.railway), authority: Math.round(TAP * LOGO_ASPECT.authority) };
  const corner: Rect = { x: W - SIDE - CORNER_W, y: SIDE, w: CORNER_W, h: TAP };
  const logoH = Math.min(H * 0.15, (corner.x - GAP - SIDE) / LOGO_ASPECT.title);
  const logo: Rect = { x: SIDE, y: Math.max(FOOT, corner.y + (TAP - logoH) / 2), w: logoH * LOGO_ASPECT.title, h: logoH };
  const engineH = Math.min(H * 0.17, rail - (logo.y + logo.h) - GAP);
  const engine: Rect = { x: (W - engineH * ENGINE_ASPECT) / 2, y: rail - engineH, w: engineH * ENGINE_ASPECT, h: engineH };
  // The board: its rows of buttons, each in one row, the widest row its width; the line and the notes wrapped across it.
  const gap = 8;
  const most = W - 2 * (SIDE + MARK_LEAST + GAP);
  // A row too wide for that leaves less beside each of its words, so that none breaks over two lines (SEE THE ENDING at 712 by 300).
  const rowOf = (r: readonly string[], pad: number): number => r.reduce((a, t) => a + wordsW(t, WAY_PX, pad), 0) + Math.max(0, r.length - 1) * gap;
  const pad = Math.max(PAD_LEAST, Math.min(...need.rows.map((r) => BUTTON_PAD - Math.ceil(Math.max(0, rowOf(r, BUTTON_PAD) + 2 * BOARD_PAD - most) / (2 * r.length)))));
  const rowsW = need.rows.map((r) => rowOf(r, pad));
  const marks = need.marks ?? 0;
  const pastW = marks === 0 ? 0 : PAST_LINE_W + gap + marks * TAP;
  const under = rail + 2 * GAP;
  // As wide as its widest row; where that stands too tall for the ground under the rail, all the marks leave it, if its words take fewer lines there.
  const least = Math.min(most, Math.max(320, pastW + 2 * BOARD_PAD, ...rowsW.map((x) => x + 2 * BOARD_PAD)));
  const laid = (bw: number) => {
    const inner = bw - 2 * BOARD_PAD;
    const lineLines = need.line === "" ? 0 : wrap(need.line, TITLE_LINE_PX, inner).lines;
    const noteLines = (need.notes ?? []).map((n) => wrap(n, 12, inner).lines);
    const lineHgt = lineLines * lineH(TITLE_LINE_PX);
    const bh = 2 * BOARD_PAD + lineHgt + (lineLines > 0 ? GAP : 0) + noteLines.reduce((a, n) => a + n * lineH(12) + GAP, 0) + need.rows.length * TAP + Math.max(0, need.rows.length - 1) * GAP + (marks === 0 ? 0 : GAP + TAP);
    return { bw, inner, lineLines, noteLines, lineHgt, bh };
  };
  const narrow = laid(least);
  const wide = laid(most);
  // A quiet line under the board stands in the marks' row, and the board keeps clear of it.
  const foot = need.link === undefined ? H - FOOT : H - FOOT - TAP - GAP;
  const { bw, inner, lineLines, noteLines, lineHgt, bh } = under + narrow.bh <= foot || wide.bh >= narrow.bh ? narrow : wide;
  // Under the rail where the box has room; else as low as the box lets it stand.
  const by = Math.min(under, foot - bh);
  const board: Rect = { x: Math.round((W - bw) / 2), y: by, w: bw, h: bh };
  const mark = (w: number): { readonly w: number; readonly h: number; readonly y: number } => ({ w: Math.min(w, board.x - GAP - SIDE), h: TAP, y: H - FOOT - TAP });
  const railway: Rect = { x: SIDE, ...mark(markW.railway) };
  const authority: Rect = { x: W - SIDE - mark(markW.authority).w, ...mark(markW.authority) };
  const linkW = need.link === undefined ? 0 : Math.ceil(textW(need.link.length, TITLE_LINE_PX)) + 2 * GAP;
  const link: Rect | null = need.link === undefined ? null : { x: Math.round((W - linkW) / 2), y: H - FOOT - TAP, w: linkW, h: TAP };
  let y = by + BOARD_PAD;
  const parts: Part[] = [part("place", "picture", { x: 0, y: 0, w: W, h: H }, { layer: -1 }), part("engine", "picture", engine, { layer: -1 }), part("logo", "picture", logo), part("the shell's corner", "control", corner), part("cowtrain", "explain", railway), part("cowtrans", "explain", authority), part("board", "area", board)];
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
      const r: Rect = { x, y, w: wordsW(t, WAY_PX, pad), h: TAP };
      parts.push(part(`${t}`, "control", r, { in: "board", px: WAY_PX }));
      x += r.w + gap;
      return r;
    });
    y += TAP + GAP;
    return rects;
  });
  const past: Rect | null = marks === 0 ? null : { x: board.x + (bw - pastW) / 2, y, w: pastW, h: TAP };
  if (past !== null) parts.push(part("his wins in a row", "words", { ...past, w: PAST_LINE_W }, { in: "board", px: PAST_LINE_PX }), ...Array.from({ length: marks }, (_, i) => part(`last run ${i + 1}`, "explain", { x: past.x + PAST_LINE_W + gap + i * TAP, y, w: TAP, h: TAP }, { in: "board" })));
  if (link !== null) parts.push(part("link", "control", link, { px: TITLE_LINE_PX }));
  return { size, parts, rail, logo, board, pad, buttons, lineBox, noteBoxes, past, link };
}

// ---- the reward ------------------------------------------------------------------------------------------------------

/** The reward's heading ("Rustlers: beaten") at 18 px, and what the fight paid in a row under it, a tap tall each. */
export const REWARD_HEAD_PX = 18;
export const PAID = { w: 72, h: TAP } as const;

/**
 * The reward on a phone: the heading and what the fight paid over the cards offered, in the content's column (fittings
 * have a page of their own, find.tsx); SKIP at the head of the right column, over the fight's closing line. A Berth's row, where
 * one waits, stands under the offer in the same column, which scrolls down to it.
 */
export function phoneRewardLayout(size: Size, need: { readonly cards: number; readonly paid: number; readonly skip: boolean; readonly berth: number; readonly close: string; readonly set?: string }): Page & { readonly frame: PhoneFrame; readonly face: { readonly w: number; readonly h: number }; readonly scrolls: boolean; readonly berthFace: { readonly w: number; readonly h: number }; readonly berthScrolls: boolean; readonly skip: Rect | null; readonly closeBox: Rect; readonly setBox: Rect } {
  const f = phoneFrame(size);
  const { way: skip, words } = phonePrizeWay(f.column, need.skip);
  const foot = words.y + words.h;
  const closeH = Math.min(words.h, wrap(need.close, 12, words.w).lines * lineH(12));
  const closeBox: Rect = { ...words, h: closeH };
  // What rides on a berth just filled, under the line in the column: under the cards it was cut by the window's foot at
  // 750 by 340 (2026-12-22).
  const set = need.set ?? "";
  const setY = closeBox.y + (need.close === "" ? 0 : closeH + 6);
  const setBox: Rect = { x: f.column.x, y: setY, w: f.column.w, h: Math.max(0, Math.min(foot - setY, wrap(set, 13, f.column.w).lines * lineH(13))) };
  const parts: Part[] = [part("bar", "area", f.bar), part("content", "area", f.content), ...(skip === null ? [] : [part("skip", "control", skip, { px: WAY_PX })]), ...(need.close === "" ? [] : [part("close line", "words", closeBox, { px: 12 })]), ...(set === "" ? [] : [part("what rides", "words", setBox, { px: 13 })])];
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
  const berth = phoneFaces(Math.max(1, need.berth), { w: f.content.w, h: PHONE_FACE.h });
  return { size, parts, frame: f, face: row.face, scrolls: row.scrolls, berthFace: berth.face, berthScrolls: berth.scrolls, skip, closeBox, setBox };
}

// ---- the shop ---------------------------------------------------------------------------------------------------------

/** A price under a card on the crate, its glyph and number at 14 px: the least height it is drawn whole in. */
const PRICE_LEAST = 22;

/**
 * The Cash Cow's shop on a phone: her picture and line at the column's head, LEAVE at its foot and over it the one
 * control that opens Daisy's deck to take a card off her hands, with its price (LN539), and the one to sell her a card; the crate in the content: each
 * card at the least face with its price under it, then her fittings, in one row that scrolls sideways. A price is a
 * finger's size where the page has the height for it (`priceH`); on a page too short for that it is words alone, since a
 * card held says its price too. Regression (2026-12-22): at 712 by 300 every price was cut in half by the window's foot.
 */
export function phoneShopLayout(size: Size, need: { readonly cards: number; readonly relics: number; readonly removal: boolean; readonly sells: boolean; readonly line: string }): Page & { readonly frame: PhoneFrame; readonly face: { readonly w: number; readonly h: number }; readonly scrolls: boolean; readonly priceH: number; readonly remove: Rect | null; readonly lineBox: Rect; /** Whether her picture stands over her line: a short window keeps the room for the line. */ readonly trader: boolean } {
  const f = phoneFrame(size);
  // Over LEAVE, the removal's one control and what she buys back.
  const names = [...(need.removal ? ["remove a card"] : []), ...(need.sells ? ["sell a card"] : []), "leave"];
  const ways = phoneWays(f.column, names.length);
  const remove = need.removal ? ways.ways[0]! : null;
  const line = (1 + wrap(`${castName("trader")}: ${need.line}`, 12, f.column.w).lines) * lineH(12);
  const over = ways.top - GAP - f.column.y;
  const trader = TRADER.h + GAP + line <= over;
  const lineBox: Rect = { x: f.column.x, y: f.column.y, w: f.column.w, h: Math.max(0, Math.min(over, (trader ? TRADER.h + GAP : 0) + line)) };
  const parts: Part[] = [part("bar", "area", f.bar), part("content", "area", f.content), part("trader", "words", lineBox, { px: 12 }), ...ways.ways.map((r, i) => part(names[i]!, "control", r, { px: WAY_PX }))];
  const priceH = Math.max(PRICE_LEAST, Math.min(TAP, f.content.h - PHONE_FACE.h));
  const room = { w: f.content.w, h: f.content.h - priceH };
  const n = need.cards + need.relics;
  const row = phoneFaces(n, room);
  for (let i = 0; i < n; i++) {
    const r: Rect = { x: f.content.x + i * (row.face.w + GAP), y: f.content.y, w: row.face.w, h: row.face.h };
    if (r.x + r.w > f.content.x + f.content.w + 0.5) break;
    parts.push(part(`${i < need.cards ? "card" : "fitting"} ${i + 1}`, "control", r, { in: "content" }));
    parts.push(part(`price ${i + 1}`, priceH < TAP ? "words" : "explain", { x: r.x + (r.w - 72) / 2, y: r.y + r.h, w: 72, h: priceH }, { in: "content", px: 14 }));
  }
  return { size, parts, frame: f, face: row.face, scrolls: row.scrolls, priceH, remove, lineBox, trader };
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

/** The size of an ending's lines on a phone, and of who says them. */
export const ENDING_LINE_PX = 14;
export const ENDING_NAME_PX = 12;

/**
 * The run's end on a phone: at the left its picture (a won run's 2 by 1, a lost run's the Devil on foot), the story's two
 * lines said under it; in the column at the right what the run was (its heading, or what beat her, and what it did to
 * his wins in a row), over the control that starts the next one, the ways to the other difficulty and to the title at
 * its foot (2026-12-22).
 */
export function phoneEndingLayout(size: Size, need: { readonly won: boolean; readonly lines: readonly Said[] }): Page & { readonly frame: PhoneFrame; readonly picture: Rect; readonly lines: Rect; readonly run: Rect; readonly again: Rect; readonly choose: Rect; readonly title: Rect } {
  const frame = phoneFrame(size);
  const COLUMN = Math.min(Math.round(size.w * 0.42), 380);
  const column: Rect = { x: size.w - SIDE - COLUMN, y: frame.content.y, w: COLUMN, h: frame.content.h };
  const { ways, top } = phoneWays(column, 2);
  const [again, foot] = [ways[0]!, ways[1]!];
  const title: Rect = { ...foot, w: wordsW("TITLE", WAY_PX), x: foot.x + foot.w - wordsW("TITLE", WAY_PX) };
  const choose: Rect = { ...foot, w: title.x - GAP - foot.x };
  const run: Rect = { x: column.x, y: column.y, w: column.w, h: top - column.y };
  const room: Rect = { x: SIDE, y: frame.content.y, w: column.x - GAP - SIDE, h: frame.content.h };
  const lh = captionNeed(need.lines, room.w, ENDING_LINE_PX, ENDING_NAME_PX);
  const lines: Rect = { x: room.x, y: room.y + room.h - lh, w: room.w, h: lh };
  const over = room.h - lh - GAP;
  const ph = Math.min(over, need.won ? room.w / 2 : over);
  const pw = need.won ? ph * 2 : Math.round(ph * 0.7);
  const picture: Rect = { x: room.x + (room.w - pw) / 2, y: room.y + (over - ph) / 2, w: pw, h: ph };
  const parts: Part[] = [
    part("bar", "area", frame.bar),
    part("picture", "picture", picture),
    part("lines", "words", lines, { px: ENDING_LINE_PX }),
    part("run", "words", run, { px: 14 }),
    part("again", "control", again, { px: WAY_PX }),
    part("choose", "control", choose, { px: WAY_PX }),
    part("title", "control", title, { px: WAY_PX }),
  ];
  return { size, parts, frame: { ...frame, column }, picture, lines, run, again, choose, title };
}

// ---- notes over a page ---------------------------------------------------------------------------------------------------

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

/** Cards held out on a phone: the least the picture's column is wide, its share of the panel where the cards leave it, the least the picture is tall. */
const GIFT = { least: 200, share: 0.34, picture: 72 } as const;

/**
 * Cards held out in a scene on a phone (gift.tsx), relative to the panel: its picture at the left over what is said and
 * the row that leaves them, and `n` cards at the right, as large as the panel is tall.
 */
export function phoneGiftLayout(size: Size, lines: readonly Said[], n = 3): Page & { readonly panel: Rect; readonly picture: Rect; readonly words: Rect; readonly go: Rect; readonly cards: Rect; readonly face: { readonly w: number; readonly h: number }; readonly px: number; readonly namePx: number } {
  const s = PHONE_SCENE;
  const panel = phoneSeamPanel(size);
  const w = Math.max(GIFT.least, Math.min(Math.round(panel.w * GIFT.share), panel.w - 2 * s.pad - n * PHONE_FACE.w - (n - 1) * GAP));
  const cards: Rect = { x: w + s.pad, y: s.pad, w: panel.w - w - 2 * s.pad, h: panel.h - 2 * s.pad };
  const { face } = phoneFaces(n, cards);
  const go: Rect = { x: s.pad, y: panel.h - s.pad - TAP, w: w - s.pad, h: TAP };
  const most = go.y - s.gap - GIFT.picture - s.gap;
  const { px, name } = s.px.find((p) => captionNeed(lines, go.w, p.px, p.name) <= most) ?? s.px[s.px.length - 1]!;
  const h = Math.min(most, captionNeed(lines, go.w, px, name));
  const words: Rect = { x: go.x, y: go.y - s.gap - h, w: go.w, h };
  const picture: Rect = { x: 0, y: 0, w, h: words.y - s.gap };
  const on = (r: Rect): Rect => ({ ...r, x: panel.x + r.x, y: panel.y + r.y });
  const x0 = cards.x + (cards.w - n * face.w - (n - 1) * GAP) / 2;
  const parts: Part[] = [
    part("picture", "picture", on(picture)),
    part("words", "words", on(words), { px }),
    part("leave", "control", on(go), { px: WAY_PX }),
    ...Array.from({ length: n }, (_, i) => part(`card-${i + 1}`, "control", on({ x: x0 + i * (face.w + GAP), y: cards.y + (cards.h - face.h) / 2, ...face }), { px: 12 })),
  ];
  return { size, parts, panel, picture, words, go, cards, face, px, namePx: name };
}

// ---- the run's introduction ------------------------------------------------------------------------------------------

/**
 * The shell's introduction on a phone (packages/shell/src/app/Intro.tsx `PhoneScreen`) as it draws it: the picture's
 * shape, the room round its parts, the row of SKIP and CONTINUE under them with its gap, the gap between the picture and
 * its lines, a line's leading and its speaker's, the gap between lines and under a speaker's name. Here the game stands
 * it under its run bar; the picture's shares and the words' sizes are the act seam's (`PHONE_SCENE`).
 */
export const PHONE_INTRO = { aspect: 1672 / 941, pad: SIDE, controls: TAP + 8, gap: 16, lineGap: 8, byGap: 2, lead: 1.4, byLead: 1.35, shares: PHONE_SCENE.shares, px: [{ px: 16, name: 14 }, { px: 14, name: 12 }] } as const;

/** A line of the introduction: its words, and who says them (null: the telling's own). */
export type IntroSaid = { readonly by: string | null; readonly text: string };

/** The height the shell gives `lines` in a column `w` wide, their words at `px` and a speaker's name at `namePx` over the first of the lines they say one after another. */
export function introNeed(lines: readonly IntroSaid[], w: number, px: number, namePx: number): number {
  const s = PHONE_INTRO;
  return lines.reduce((t, l, i) => {
    const rows = wrap(l.text, px, w);
    return t + (i > 0 ? s.lineGap : 0) + (l.by === null || l.by === lines[i - 1]?.by ? 0 : Math.ceil(namePx * s.byLead) + s.byGap) + (rows.fits ? rows.lines * Math.ceil(px * s.lead) : Infinity);
  }, 0);
}

/** The introduction's parts on a phone, on the page: the room under the bar, the picture, its lines, SKIP and CONTINUE's row. */
export type PhoneIntroLayout = { readonly room: Rect; readonly picture: Rect; readonly lines: Rect; readonly controls: Rect; readonly px: number; readonly namePx: number; readonly fits: boolean };

/**
 * The run's introduction on a phone of `size`, under the run bar that stands over it (chart.tsx `BAR_LAYER`, LN294: the
 * money on screen at every point of a run): the picture at the left, as large a share as leaves every screen's lines
 * (`screens`, so the picture stands still from screen to screen) whole beside it at 16 px, else 14, as the act seam's;
 * the lines in their column, centred, from their first where they still do not fit (`fits` false: the column scrolls);
 * SKIP and CONTINUE's row along the foot, as the shell draws it.
 * Regression (last-train-phone verify r2, intro.mjs and textcover.mjs in Chromium and WebKit): the shell drew the
 * introduction over the whole box and the run bar over it, so the first line of its second screen stood under the bar
 * at 750 by 340 (two lines at 712 by 300), out of sight and out of reach, and the picture's top with it.
 */
export function phoneIntroLayout(size: Size, screens: readonly (readonly IntroSaid[])[]): PhoneIntroLayout {
  const s = PHONE_INTRO;
  const room: Rect = { x: 0, y: BAR_H, w: size.w, h: size.h - BAR_H };
  const inner: Rect = { x: room.x + s.pad, y: room.y + s.pad, w: room.w - 2 * s.pad, h: room.h - 2 * s.pad };
  const rowH = inner.h - s.controls;
  const controls: Rect = { x: inner.x, y: inner.y + rowH + (s.controls - TAP), w: inner.w, h: TAP };
  const at = (share: number, px: number, namePx: number, fits: boolean): PhoneIntroLayout => {
    const pw = Math.floor(Math.min(inner.w * share, rowH * s.aspect));
    const ph = Math.floor(pw / s.aspect);
    const lines: Rect = { x: inner.x + pw + s.gap, y: inner.y, w: inner.w - pw - s.gap, h: rowH };
    return { room, picture: { x: inner.x, y: inner.y + Math.round((rowH - ph) / 2), w: pw, h: ph }, lines, controls, px, namePx, fits };
  };
  for (const share of s.shares)
    for (const { px, name } of s.px) {
      const l = at(share, px, name, true);
      if (screens.every((x) => introNeed(x, l.lines.w, px, name) <= l.lines.h)) return l;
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
