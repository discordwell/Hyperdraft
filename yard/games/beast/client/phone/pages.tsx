// Every page on a phone held sideways (the YARD kit, beast stage 1, 2026-12-19; DESIGN 1.1 to 1.4), and the fight's page
// drawn whole from its layout (`phoneFightPage`). One function a page, each returning the page's parts as labelled
// rectangles (rect.tsx `Part`), what the tests hold to the phone's rules and the wireframes draw; a page's own numbers
// (where the plan's rooms stand, whether a row scrolls) stand beside its parts.
//
// The pages between fights share one plan: the run bar 48 tall at the top; what the page is about at the left and in
// the middle; a column at the right (`COL_W`) holding what the right thumb presses, the way on at its foot (SKIP,
// LEAVE, BACK). The plan of the floor is drawn across, his first row at the left, so a room is a finger's size on a
// phone's short page. Pure: no React, no DOM.

import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import type { BarNeeds } from "./bar.tsx";
import { phoneBar } from "./bar.tsx";
import type { CardSheet, PhoneFightLayout, ReadBand } from "./fight.tsx";
import { GAP, READ_FACE_LEAST, READ_FACE_MOST, phoneCardSheet, phoneHandSlots, phoneReadBand } from "./fight.tsx";
import type { Page, Part } from "./rect.tsx";
import { BAR_H, FOOT, SIDE, TAP, lineH, part, textW, wrap } from "./rect.tsx";

// ---- a popout ------------------------------------------------------------------------------------------------------

/** A popout's width on a phone (DESIGN 1.1 rule 1: a tap on a thing that only says what it is pins its words). */
export const POPOUT_W = 300;

/**
 * Where a pinned popout stands for a thing at `anchor`: over it where the room over it holds `h`, else under it, else
 * at the box's top; its middle over the anchor's, inside the box; its close mark at its top right. A popout taller than
 * the box scrolls inside it.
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
export type FightNeeds = {
  readonly bar: BarNeeds;
  readonly hand: readonly string[];
  /** HOLD DOOR offered; a choice pending (its prompt where the captions stand, DONE where END TURN stands); dares or notes by his side. */
  readonly hold: boolean;
  readonly choice: boolean;
  readonly dares: boolean;
  /** A card picked (its read band), or held (its whole face). */
  readonly picked: boolean;
  readonly raised: boolean;
  /** The card picked aims at no thing: PLAY in its band, and his column and the cage's play it too (the desk's free play). */
  readonly free: boolean;
};

/** The fight's page as parts, from its phone layout: what the tests hold and the wireframes draw. */
export function phoneFightPage(l: PhoneFightLayout, need: FightNeeds): Page & { readonly handScrolls: boolean } {
  const { size } = l;
  const parts: Part[] = [...phoneBar(size, need.bar).parts];
  // The stage's picture, his camera and the video's timeline: under every part of the page.
  parts.push(part("stage", "picture", l.stage, { layer: -1 }));
  if (l.camera.w > 24) parts.push(part("camera", "picture", l.camera, { layer: -1 }));
  parts.push(part("timeline", "picture", l.phone.timeline, { layer: -1 }));
  // A choice's prompt stands where the captions stand: the hand is its choices, and the lines wait.
  parts.push(need.choice ? part("prompt", "words", l.choice, { px: 13 }) : part("captions", "words", l.phone.caption, { px: 13 }));
  parts.push(part("hero", need.free ? "control" : "explain", l.phone.heroColumn));
  parts.push(part("counts", "words", l.counts, { in: "hero", px: 12 }));
  parts.push(part("hero plate", "words", l.heroPlate, { in: "hero", px: 13 }));
  parts.push(part("cage", need.free ? "control" : "explain", l.phone.cageColumn));
  parts.push(part("cage plate", "words", l.plate, { in: "cage", px: 12 }));
  const caged = new Set(l.things.filter((t) => t.stand === "cage").map((t) => t.uid));
  for (const c of l.phone.columns) {
    const uid = Number(c.id.slice(1));
    const inCage = caged.has(uid) && !l.phone.crowded;
    parts.push(part(c.id, "explain", c.r));
    // A line's words: its Fright against its nerve, and from `LINE.full` its class and push (a caged thing's under its
    // empty home, as the desk keeps it).
    if (!l.phone.crowded) parts.push(part(`${c.id} line`, "words", l.lines.get(uid)!, { in: c.id, px: 12 }));
    parts.push(part(`${c.id} intent`, "words", l.phone.intents.get(uid)!, { in: inCage ? "cage" : c.id, px: 12 }));
  }
  parts.push(part("mark", "picture", l.phone.mark));
  if (need.dares) parts.push(part("dares", "explain", l.dares, { px: 12 }));
  if (need.choice) parts.push(part("done", "control", l.done, { px: 16 }));
  else if (need.hold) parts.push(part("hold door", "control", l.phone.split.top, { px: 13 }), part("end turn", "control", l.phone.split.bottom, { px: 13 }));
  else parts.push(part("end turn", "control", l.ends, { px: 13 }));
  parts.push(part("hand", "area", l.hand));
  const tabs = phoneHandSlots(l, need.hand);
  tabs.slots.forEach((r, i) => {
    const at = { x: l.hand.x + r.x, y: l.hand.y + r.y, w: r.w, h: r.h };
    // A tab scrolled past the hand's window stands outside it: the wireframes draw it, the tests read the window.
    if (at.x + at.w <= l.hand.x + l.hand.w + 0.5) parts.push(part(`tab ${i + 1}`, "control", at, { in: "hand", px: tabs.px }));
  });
  if (need.picked) parts.push(...bandParts(phoneReadBand(l.phone.band, need.free), 2));
  if (need.raised) parts.push(...sheetParts(phoneCardSheet({ x: 0, y: 0, w: size.w, h: size.h }), 3));
  return { size, parts, handScrolls: tabs.scrolls };
}

/** A picked card's read band as parts, on `layer`. */
export function bandParts(b: ReadBand, layer: number): Part[] {
  return [
    part("band", "area", b.box, { layer }),
    part("band face", "control", b.face, { in: "band", layer }),
    part("band words", "words", b.words, { in: "band", layer, px: 12, rules: true }),
    part("band close", "control", b.close, { in: "band", layer }),
    ...(b.play === null ? [] : [part("band play", "control", b.play, { in: "band", layer, px: 14 })]),
  ];
}

/** A card's sheet as parts, on `layer`. */
export function sheetParts(s: CardSheet, layer: number): Part[] {
  return [
    part("sheet", "area", s.box, { layer }),
    part("face", "picture", s.face, { in: "sheet", layer }),
    part("words", "words", s.words, { in: "sheet", layer, px: s.rulesPx, rules: true }),
    part("peek", "control", s.peek, { in: "sheet", layer }),
    part("close", "control", s.close, { in: "sheet", layer }),
    part("page", "control", s.page, { in: "sheet", layer, px: 14 }),
    ...(s.act === null ? [] : [part("act", "control", s.act, { in: "sheet", layer, px: 14 })]),
  ];
}

// ---- the right column and the way on ---------------------------------------------------------------------------

/** The right column's width on the pages between fights: a trophy's row (its picture, its name, its price), a way on. */
export const COL_W = 156;

/** The column's room: right of the page, under the bar, to its foot. */
const column = (size: Size): Rect => ({ x: size.w - SIDE - COL_W, y: BAR_H + GAP, w: COL_W, h: size.h - FOOT - BAR_H - GAP });

/** The page's room left of the column. */
const content = (size: Size, col: boolean): Rect => ({ x: SIDE, y: BAR_H + GAP, w: (col ? size.w - SIDE - COL_W - GAP : size.w - SIDE) - SIDE, h: size.h - FOOT - BAR_H - GAP });

/** The ways on at the column's foot (SKIP, LEAVE, BACK), from the foot up; returns their top. */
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

/** Lines of `chars` letters at `px` in `w`, with a tenth more for what breaks at spaces waste. */
const linesOf = (chars: number, px: number, w: number): number => Math.max(1, Math.ceil((textW(chars, px) * 1.1) / Math.max(1, w)));

// ---- the plan of the floor, across --------------------------------------------------------------------------------

/** A room of the plan on a phone: what a tap takes, a finger's size at least, 56 at most; the plan's columns (A to G). */
export const ROOM = { least: TAP, most: 56 } as const;
export const PLAN_COLS = 7;
/** The room drawn inside what a tap takes: a share of its row's pitch, so a corridor between two rows has room to show. */
export const ROOM_DRAWN = { share: 0.62, least: 26 } as const;
/** Between two rooms of a row, two columns apart. */
const LINE_GAP_PLAN = 4;

/** The plan across in a box: what a tap on a room takes, the room drawn in it, and where a row's column stands. */
export type PlanGeometry = { readonly room: { readonly w: number; readonly h: number }; readonly drawn: { readonly w: number; readonly h: number }; readonly pitch: { readonly x: number; readonly y: number }; at(row: number, col: number): Rect; drawnAt(row: number, col: number): Rect };

/**
 * The plan drawn across (the desk draws it up the sheet, grid.tsx `sheetOf`): the act's first row at the left, its last
 * at the right, each row's rooms down its column at the desk's columns (`columnsOf`: one at D, two at C and E, three at
 * B, D and F, four at A, C, E and G, so two rooms of a row stand two columns apart at least). Twelve rows of 44 px rooms
 * do not stand up a phone's 190 px of plan, and stand across its 636. What a tap on a room takes is a finger's size; the
 * room drawn in it is narrower, so the corridors between rows show; the two share a middle.
 */
export function phonePlanGeometry(rows: number, box: Rect): PlanGeometry {
  const px = box.w / Math.max(1, rows);
  const w = Math.max(ROOM.least, Math.min(ROOM.most, Math.floor(px - GAP)));
  // A row's rooms stand two columns apart at the least, so a room may be as tall as two columns' pitch less a gap: the
  // columns' middles run from a room's half height under the top to a half height over the foot.
  const h = Math.max(ROOM.least, Math.min(ROOM.most, Math.floor((box.h - 3 * LINE_GAP_PLAN) / 4)));
  const py = (box.h - h) / (PLAN_COLS - 1);
  const dw = Math.max(ROOM_DRAWN.least, Math.round(px * ROOM_DRAWN.share));
  const dh = Math.max(ROOM_DRAWN.least, Math.round(Math.min(h, 2 * py * ROOM_DRAWN.share)));
  const at = (row: number, col: number): Rect => ({ x: Math.round(box.x + (row + 0.5) * px - w / 2), y: Math.round(box.y + col * py), w, h });
  return {
    room: { w, h },
    drawn: { w: dw, h: dh },
    pitch: { x: px, y: py },
    at,
    drawnAt: (row, col) => {
      const r = at(row, col);
      return { x: Math.round(r.x + (r.w - dw) / 2), y: Math.round(r.y + (r.h - dh) / 2), w: dw, h: dh };
    },
  };
}

/** The desk's columns of a row's rooms (grid.tsx `columnsOf`), by how many rooms the row has. */
export const columnsOf = (n: number): readonly number[] => (n <= 1 ? [3] : n === 2 ? [2, 4] : n === 3 ? [1, 3, 5] : [0, 2, 4, 6]);

/** The run page's needs: the bar, the plan's rows and each row's rooms, what the Rest room offers, a heal just taken. */
export type RunNeeds = { readonly bar: BarNeeds; readonly rows: number; readonly perRow: readonly number[]; readonly offers: readonly ("rest" | "study" | "fence")[]; readonly rested: boolean; readonly plain: number; /** What waits with the Doorman has words to say (behind.ts `doorsNote`). */ readonly note?: boolean };

/** What an offer's control says (views.tsx `offerWords`), for its width: "Sleep +99", "Make three cards better", "Shop". */
export const OFFER_WORDS = { rest: "Sleep +99", study: "Make three cards better", fence: "Shop" } as const;
/** An offer's control: its padding (10 a side), its glyph (22), a gap, its words at 13 px in the display face. */
const offerW = (what: keyof typeof OFFER_WORDS): number => Math.ceil(10 + 22 + 6 + textW(OFFER_WORDS[what].length, 13, "display") + 10);
/** The "or" between two offers (12 px), a plain action's control, the rest just taken's chip ("+99" at 20 px). */
const OR_W = 22;
const PLAIN_W = 112;
const RESTED_W = 96;
/** The least room the note on the Doorman's doors is written in (behind.ts `doorsNote`): two lines of 13 px take nine names. */
const NOTE_LEAST = 560;

/**
 * The run page: the row over the plan (the heal just taken, or what the Rest room offers, one or the other; any plain
 * action; the plan's key, a tap away), and the plan across under it, the whole width. His block between fights is the
 * bar's cells item, a tap away (its popout is the desk's block card). A row wider than the page scrolls across
 * (`rowScrolls`); none the run makes is.
 */
export function phoneRunLayout(size: Size, need: RunNeeds): Page & { readonly plan: Rect; readonly geometry: PlanGeometry; readonly rowScrolls: boolean } {
  const parts: Part[] = [...phoneBar(size, need.bar).parts];
  const c = content(size, false);
  const key: Rect = { x: c.x + c.w - TAP, y: c.y, w: TAP, h: TAP };
  parts.push(part("key", "explain", key));
  const row: { readonly name: string; readonly kind: "control" | "explain" | "words"; readonly w: number; readonly px: number }[] = [];
  if (need.rested) row.push({ name: "rested", kind: "explain", w: RESTED_W, px: 20 });
  need.offers.forEach((o, k) => {
    if (k > 0) row.push({ name: `or ${k}`, kind: "words", w: OR_W, px: 12 });
    row.push({ name: `offer ${o}`, kind: "control", w: offerW(o), px: 13 });
  });
  for (let k = 0; k < need.plain; k++) row.push({ name: `plain ${k + 1}`, kind: "control", w: PLAIN_W, px: 14 });
  const width = row.reduce((a, x) => a + x.w, 0) + Math.max(0, row.length - 1) * GAP;
  const room = key.x - GAP - c.x;
  const rowScrolls = width > room + 0.5;
  // What waits with the Doorman stands between the row and the key, where its words have the room (`NOTE_LEAST`).
  const noteX = c.x + (row.length === 0 ? 0 : width + GAP);
  const noted = need.note === true && key.x - GAP - noteX >= NOTE_LEAST;
  if (noted) parts.push(part("note", "words", { x: noteX, y: c.y, w: key.x - GAP - noteX, h: TAP }, { px: 13 }));
  // The row stands in the middle of the room left of the key, as the desk's choice stands in the middle of the page.
  let x = rowScrolls || noted ? c.x : Math.round(c.x + (room - width) / 2);
  for (const it of row) {
    const r = it.kind === "words" ? { x, y: c.y + 12, w: it.w, h: 20 } : { x, y: c.y, w: it.w, h: TAP };
    if (r.x + r.w <= key.x - GAP + 0.5) parts.push(part(it.name, it.kind, r, { px: it.px }));
    x += it.w + GAP;
  }
  const top = c.y + TAP + GAP;
  const plan: Rect = { x: c.x, y: top, w: c.w, h: c.y + c.h - top };
  parts.push(part("plan", "area", plan));
  const g = phonePlanGeometry(need.rows, plan);
  for (let r = 0; r < need.rows; r++) {
    const cols = columnsOf(need.perRow[r] ?? 1);
    cols.forEach((col, k) => {
      parts.push(part(`room ${r + 1}.${k + 1}`, "control", g.at(r, col), { in: "plan" }));
      parts.push(part(`room ${r + 1}.${k + 1} drawn`, "picture", g.drawnAt(r, col), { in: `room ${r + 1}.${k + 1}` }));
    });
  }
  return { size, parts, plan, geometry: g, rowScrolls };
}

// ---- the reward -----------------------------------------------------------------------------------------------------

/** The room of "Pick a card" and its glyph, and of the deck's glyph before the bag's line (bag.tsx `BagLine`). */
const HEADING_W = 156;
const BAG_GLYPH = 24;
/** The bag's line stands beside a heading `w` wide, to the end of its row. */
const bagBeside = (row: Rect, w: number): Rect => ({ x: row.x + w + GAP, y: row.y, w: row.w - w - GAP, h: row.h });

export type RewardNeeds = {
  readonly bar: BarNeeds;
  readonly cards: number;
  /** Each trophy offered, its name and words as its row says them ("Clearance Sale — A card that counts ..."). */
  readonly trophies: readonly string[];
  /** What the fight's cells paid (`CellsPaid`): a row of its chips. */
  readonly paid: boolean;
  /** The room's way out said over the page (`StoryLine`), with its speaker; null for none. */
  readonly story: string | null;
  /** The run's opening reward: Nan's picture over her three things. */
  readonly opening: boolean;
  readonly ways: number;
  /** The fullest cell over the cards it gave (offer.tsx `CardsCell`). */
  readonly cell?: boolean;
  /** What a card taken does to the bag (bag.tsx `bagWords`), beside the heading; absent for none. */
  readonly bag?: string | null;
};

/** The fullest cell's height over its cards, and the narrowest a card is where there are more than three to choose from. */
export const REWARD_CELL_H = 46;
const MANY_FACE_LEAST = 88;

/** A trophy offered: its picture, and the control that takes it ("Take" at 14 px). */
export const TROPHY_PIC = TAP;
export const TAKE_W = 72;

/**
 * The reward: the heading over the cards offered (each a face of at least 136, or narrower so that four or five all stand
 * in sight, a tap raising its whole face and TAKE), their cell between where the fight's fullest gave them,
 * or the trophies a row each (its picture, its name and words at 12 px, TAKE); in the column, what the cells paid, the
 * room's way out, Nan's picture on the opening reward, and the way on (SKIP, LEAVE IT) at its foot.
 */
export function phoneRewardLayout(size: Size, need: RewardNeeds & { readonly bonus?: number }): Page & { readonly face: { readonly w: number; readonly h: number }; readonly cardsScroll: boolean; readonly trophiesScroll: boolean; readonly storyScrolls: boolean } {
  const col = column(size);
  // A room's bonus (A4: its prize money for the crowd's thumbs-up) a finger's row each, above the ways out.
  const ways = wayParts(col, [...Array.from({ length: need.bonus ?? 0 }, (_, k) => `bonus ${k + 1}`), ...Array.from({ length: need.ways }, (_, k) => `way ${k + 1}`)]);
  const parts: Part[] = [...phoneBar(size, need.bar).parts, ...ways.parts];
  let y = col.y;
  if (need.paid) {
    parts.push(part("paid", "explain", { x: col.x, y, w: col.w, h: TAP }, { px: 13 }));
    y += TAP + GAP;
  }
  // The way out at 13 px where the column has room for it, else at 12; past that it scrolls in its room.
  let storyScrolls = false;
  if (need.story !== null) {
    const room = ways.top - GAP - y;
    const at = (px: number): number => wrap(need.story!, px, col.w - 8).lines * lineH(px) + 8;
    const px = at(13) <= room ? 13 : 12;
    const h = Math.min(room, at(px));
    storyScrolls = at(px) > room;
    parts.push(part("story", "words", { x: col.x, y, w: col.w, h }, { px }));
    y += h + GAP;
  }
  if (need.opening) {
    const h = Math.min(160, ways.top - GAP - y);
    if (h >= TAP) parts.push(part("nan", "explain", { x: col.x, y, w: col.w, h }));
  }
  const c = content(size, true);
  const bag = need.bag ?? null;
  const beside = bagBeside(c, HEADING_W);
  // His sentence on the first card takes three lines on a narrow phone, and the faces under it give up the height.
  const head = bag === null ? 32 : Math.max(32, wrap(bag, 12, beside.w - BAG_GLYPH).lines * lineH(12));
  parts.push(part("heading", "words", { x: c.x, y: c.y, w: bag === null ? c.w : HEADING_W, h: 32 }, { px: 18 }));
  if (bag !== null) parts.push(part("bag", "words", { ...beside, h: head }, { px: 12 }));
  const cellH = need.cell === true && need.cards > 0 ? REWARD_CELL_H : 0;
  const under = c.y + head + (cellH === 0 ? GAP : cellH + 2);
  const room: Rect = { x: c.x, y: under, w: c.w, h: c.y + c.h - under };
  let face = { w: 0, h: 0 };
  let cardsScroll = false;
  let trophiesScroll = false;
  if (need.cards > 0) {
    const many = need.cards > 3;
    const across = Math.floor((room.w - (need.cards - 1) * GAP) / need.cards);
    const w = Math.max(many ? MANY_FACE_LEAST : READ_FACE_LEAST, Math.min(READ_FACE_MOST.w, across, ...(many ? [] : [Math.floor(room.h / 1.4)])));
    face = { w, h: Math.min(Math.round(w * (many ? 2 : 1.4)), cellH === 0 && !many ? Number.POSITIVE_INFINITY : Math.floor(room.h)) };
    const span = need.cards * w + (need.cards - 1) * GAP;
    cardsScroll = span > room.w + 0.5 || face.h > room.h + 0.5;
    const x0 = cardsScroll ? room.x : Math.round(room.x + (room.w - span) / 2);
    if (cellH > 0) parts.push(part("cell", "explain", { x: cardsScroll ? room.x : x0 - 3, y: under - cellH, w: Math.min(room.w, span + 6), h: cellH }));
    parts.push(part("offer", "area", room));
    for (let k = 0; k < need.cards; k++) {
      const r = { x: x0 + k * (w + GAP), y: room.y, w, h: face.h };
      if (r.x + r.w <= room.x + room.w + 0.5 && r.y + r.h <= room.y + room.h + 0.5) parts.push(part(`card ${k + 1}`, "control", r, { in: "offer" }));
    }
  } else if (need.trophies.length > 0) {
    // A trophy a row: its picture, its name and words at 12 px, as tall as they take and a tap at least, TAKE. Rows the
    // room cannot hold scroll in it.
    const tw = room.w - TROPHY_PIC - TAKE_W - 2 * 8;
    const rows = need.trophies.map((t) => Math.max(TAP + 8, wrap(t, 12, tw).lines * lineH(12) + 6));
    trophiesScroll = rows.reduce((a, b) => a + b, 0) + (rows.length - 1) * GAP > room.h + 0.5;
    parts.push(part("offer", "area", room));
    let ry = room.y;
    for (let k = 0; k < rows.length; k++) {
      const rowH = rows[k]!;
      if (ry + rowH > room.y + room.h + 0.5) break;
      parts.push(part(`trophy ${k + 1}`, "explain", { x: room.x, y: ry + (rowH - TROPHY_PIC) / 2, w: TROPHY_PIC, h: TROPHY_PIC }, { in: "offer" }));
      parts.push(part(`trophy ${k + 1} words`, "words", { x: room.x + TROPHY_PIC + 8, y: ry, w: tw, h: rowH }, { in: "offer", px: 12 }));
      parts.push(part(`take ${k + 1}`, "control", { x: room.x + room.w - TAKE_W, y: ry + (rowH - TAP) / 2, w: TAKE_W, h: TAP }, { in: "offer", px: 14 }));
      ry += rowH + GAP;
    }
  }
  return { size, parts, face, cardsScroll, trophiesScroll, storyScrolls };
}

// ---- the shop ---------------------------------------------------------------------------------------------------------

/** The take-out's row in the column. */
export const TAKE_OUT_H = 56;
/** A tray on a phone: its steel round its two things, the gap between them, and its rim, where the tag stands. */
export const TRAY = { pad: 4, gap: 3, rim: lineH(12) + 9, row: 3 } as const;

export type ShopNeeds = { readonly bar: BarNeeds; readonly trays: number; readonly removal: boolean; readonly story: string | null };

/**
 * Nan's hatch: her face, "The Shop" and her line over the trays of her lift (each a tap raising its two things whole and
 * BUY), three to a deck; in the column TAKE A CARD OUT (which opens the deck to pick from, `phoneTakeOutLayout`) and LEAVE.
 */
export function phoneShopLayout(size: Size, need: ShopNeeds): Page & { readonly thing: { readonly w: number; readonly h: number } } {
  const col = column(size);
  const ways = wayParts(col, ["leave"]);
  const parts: Part[] = [...phoneBar(size, need.bar).parts, ...ways.parts];
  if (need.removal) parts.push(part("take out", "control", { x: col.x, y: col.y, w: col.w, h: Math.max(TAP, Math.min(TAKE_OUT_H, ways.top - GAP - col.y)) }, { px: 13 }));
  const c = content(size, true);
  parts.push(part("nan", "explain", { x: c.x, y: c.y, w: TAP, h: TAP }));
  // Her line stands beside her face, in the heading's place: the trays keep their height for their names.
  const said = { x: c.x + TAP + 8, y: c.y, w: need.story === null ? 160 : Math.floor((c.w - TAP - 8) * 0.55), h: TAP };
  parts.push(need.story === null ? part("heading", "words", said, { px: 18 }) : part("story", "words", said, { px: 13 }));
  parts.push(part("bag", "words", { x: said.x + said.w + GAP, y: c.y, w: c.x + c.w - said.x - said.w - GAP, h: TAP }, { px: 12 }));
  const top = c.y + TAP + GAP;
  const room: Rect = { x: c.x, y: top, w: c.w, h: c.y + c.h - top };
  const decks = Math.max(1, Math.ceil(need.trays / TRAY.row));
  const w = Math.floor((room.w - (TRAY.row - 1) * GAP) / TRAY.row);
  const h = Math.floor((room.h - (decks - 1) * GAP) / decks);
  const thing = { w: Math.floor((w - 2 * TRAY.pad - TRAY.gap) / 2), h: h - TRAY.pad - TRAY.rim };
  parts.push(part("lift", "area", room));
  for (let k = 0; k < need.trays; k++) {
    const d = Math.floor(k / TRAY.row);
    const on = Math.min(TRAY.row, need.trays - d * TRAY.row);
    const x0 = Math.round(room.x + (room.w - on * w - (on - 1) * GAP) / 2);
    const r = { x: x0 + (k % TRAY.row) * (w + GAP), y: room.y + d * (h + GAP), w, h };
    parts.push(part(`tray ${k + 1}`, "control", r, { in: "lift", px: 12 }));
  }
  return { size, parts, thing };
}

/**
 * A tray read whole over the hatch: its things side by side, as large as the room holds, and at the right the close mark
 * and, at the foot, BUY with its price.
 */
export function phoneTraySheet(room: Rect, things: number): { readonly faces: readonly Rect[]; readonly close: Rect; readonly act: Rect } {
  const act: Rect = { x: room.x + room.w - SIDE - COL_W, y: room.y + room.h - FOOT - TAP - 8, w: COL_W, h: TAP + 8 };
  const h = Math.min(250, room.h - FOOT - 10);
  const across = act.x - 2 * GAP - (room.x + SIDE) - (things - 1) * GAP;
  const w = Math.min(Math.floor(across / Math.max(1, things)), Math.round(h / 1.2));
  const x0 = room.x + SIDE + Math.max(0, Math.floor((across + (things - 1) * GAP - things * w - (things - 1) * GAP) / 2));
  return {
    faces: Array.from({ length: things }, (_, i) => ({ x: x0 + i * (w + GAP), y: room.y + 10, w, h })),
    close: { x: room.x + room.w - SIDE - TAP, y: room.y + 2, w: TAP, h: TAP },
    act,
  };
}

/** "Take a card out" at 16 px. */
const TAKE_OUT_TITLE_W = 190;

/** A card of the deck as a tab (the deck's drawer, the take-out, Ruth's page): its name in two lines at 12 px, its marks. */
export const DRAWER_TAB = { least: 128, h: 56 } as const;

/** Tabs of `n` cards in columns of `body`, as many rows as stand whole; the rest scroll in it. */
function tabGrid(body: Rect, n: number, layer: number, inside: string): { readonly parts: Part[]; readonly cols: number; readonly scrolls: boolean } {
  const cols = Math.max(1, Math.floor((body.w + GAP) / (DRAWER_TAB.least + GAP)));
  const w = Math.floor((body.w - (cols - 1) * GAP) / cols);
  const fit = Math.max(0, Math.floor((body.h + GAP) / (DRAWER_TAB.h + GAP)));
  const parts: Part[] = [];
  for (let k = 0; k < Math.min(n, cols * fit); k++) parts.push(part(`card ${k + 1}`, "control", { x: body.x + (k % cols) * (w + GAP), y: body.y + Math.floor(k / cols) * (DRAWER_TAB.h + GAP), w, h: DRAWER_TAB.h }, { in: inside, layer, px: 12 }));
  return { parts, cols, scrolls: n > cols * fit };
}

/**
 * Taking a card out at Nan's hatch, over the shop: why some cards stay in (`KEPT_LINE`), his deck as tabs (a tap picks
 * one, a tap again lets it go; a tab dragged onto TAKE OUT takes it out), and TAKE OUT with its price and, where it ends
 * the visit, "Ends your visit", in the right thumb's corner. The close mark puts the deck away.
 */
export function phoneTakeOutLayout(size: Size, need: { readonly cards: number; readonly ends: boolean }): Page & { readonly scrolls: boolean } {
  const sheet: Rect = { x: 0, y: BAR_H, w: size.w, h: size.h - BAR_H };
  const parts: Part[] = [part("sheet", "area", sheet, { layer: 1 })];
  const title: Rect = { x: SIDE, y: sheet.y + 4, w: size.w - 2 * SIDE - TAP - GAP, h: 22 };
  parts.push(part("title", "words", { ...title, w: TAKE_OUT_TITLE_W }, { in: "sheet", layer: 1, px: 16 }));
  parts.push(part("bag", "words", bagBeside(title, TAKE_OUT_TITLE_W), { in: "sheet", layer: 1, px: 13 }));
  parts.push(part("kept", "words", { x: SIDE, y: sheet.y + 26, w: size.w - 2 * SIDE - TAP - GAP, h: lineH(12) + 2 }, { in: "sheet", layer: 1, px: 12 }));
  parts.push(part("close", "control", { x: size.w - SIDE - TAP, y: sheet.y + 2, w: TAP, h: TAP }, { in: "sheet", layer: 1 }));
  const foot = { x: size.w - SIDE - COL_W, y: size.h - FOOT - TAP - (need.ends ? lineH(12) + 2 : 0), w: COL_W, h: TAP };
  parts.push(part("take out", "control", foot, { in: "sheet", layer: 1, px: 13 }));
  if (need.ends) parts.push(part("ends visit", "words", { x: foot.x, y: foot.y + TAP + 1, w: COL_W, h: lineH(12) }, { in: "sheet", layer: 1, px: 12 }));
  const body: Rect = { x: SIDE, y: sheet.y + TAP + GAP, w: foot.x - GAP - SIDE, h: size.h - FOOT - (sheet.y + TAP + GAP) };
  const g = tabGrid(body, need.cards, 1, "sheet");
  parts.push(...g.parts);
  return { size, parts, scrolls: g.scrolls };
}

// ---- Ruth's page ------------------------------------------------------------------------------------------------------

/**
 * Ruth's page (a card made better): the heading, the cards of the deck she can make better as tabs (a tap raises the
 * card as it will be, the card as it was beside it, and MAKE BETTER), and in the column his own reading while she is
 * held, and the ways on (SKIP, SKIP THE REST, BACK).
 */
export function phoneStudyLayout(size: Size, need: { readonly bar: BarNeeds; readonly cards: number; readonly reading: boolean; readonly ways: number }): Page & { readonly scrolls: boolean } {
  const col = column(size);
  const ways = wayParts(col, Array.from({ length: need.ways }, (_, k) => `way ${k + 1}`));
  const parts: Part[] = [...phoneBar(size, need.bar).parts, ...ways.parts];
  if (need.reading) {
    const h = Math.min(120, ways.top - GAP - col.y);
    if (h >= TAP) parts.push(part("reading", "explain", { x: col.x, y: col.y, w: col.w, h }));
  }
  const c = content(size, true);
  parts.push(part("heading", "words", { x: c.x, y: c.y, w: c.w, h: 32 }, { px: 18 }));
  parts.push(part("cards", "area", { x: c.x, y: c.y + 32 + GAP, w: c.w, h: c.h - 32 - GAP }));
  const g = tabGrid({ x: c.x, y: c.y + 32 + GAP, w: c.w, h: c.h - 32 - GAP }, need.cards, 0, "cards");
  parts.push(...g.parts);
  return { size, parts, scrolls: g.scrolls };
}

// ---- the scene, the rest just taken, the ending, the title -------------------------------------------------------

/** A scene's picture's share of the page on a phone, at its left (the shell's phone `SceneWindow`: 0.58). */
export const SCENE_PICTURE = 0.58;

/**
 * A scene over a page (an act's way in, a story's panel): the shell's phone `SceneWindow`, the picture at the left its
 * whole height, its lines and GO ON in a column at the right, under the bar.
 */
export function phoneSceneLayout(size: Size, need: { readonly bar: BarNeeds; readonly lineChars: number }): Page {
  const win: Rect = { x: 0, y: BAR_H, w: size.w, h: size.h - BAR_H };
  const pw = Math.round(win.w * SCENE_PICTURE);
  const right: Rect = { x: pw + SIDE, y: win.y + SIDE, w: win.w - pw - 2 * SIDE, h: win.h - 2 * SIDE };
  const lh = Math.min(right.h - TAP - GAP, linesOf(need.lineChars, 14, right.w) * lineH(14) + 8);
  return {
    size,
    parts: [
      ...phoneBar(size, need.bar).parts,
      part("window", "area", win, { layer: 1 }),
      part("picture", "picture", { x: 0, y: win.y, w: pw, h: win.h }, { in: "window", layer: 1 }),
      part("lines", "words", { x: right.x, y: right.y, w: right.w, h: lh }, { in: "window", layer: 1, px: 14 }),
      part("go on", "control", { x: right.x + right.w - 140, y: right.y + right.h - TAP, w: 140, h: TAP }, { in: "window", layer: 1, px: 14 }),
    ],
  };
}

/** The rest just taken, over the run page (views.tsx `RestedOver`): the whole window is GO ON, its words in the middle. */
export function phoneRestedLayout(size: Size, need: { readonly bar: BarNeeds }): Page {
  const win: Rect = { x: 0, y: BAR_H, w: size.w, h: size.h - BAR_H };
  const w = Math.min(360, win.w - 4 * SIDE);
  const h = 44 + 8 + lineH(18) + 8 + lineH(14) + 12 + TAP;
  const slab: Rect = { x: Math.round((size.w - w) / 2), y: Math.round(win.y + (win.h - h) / 2), w, h };
  return {
    size,
    parts: [
      ...phoneBar(size, need.bar).parts,
      part("go on", "control", win, { layer: 1 }),
      part("heal", "words", { x: slab.x, y: slab.y, w, h: 44 }, { in: "go on", layer: 1, px: 28 }),
      part("slept", "words", { x: slab.x, y: slab.y + 52, w, h: lineH(18) }, { in: "go on", layer: 1, px: 18 }),
      part("his health", "words", { x: slab.x, y: slab.y + 52 + lineH(18) + 8, w, h: lineH(14) }, { in: "go on", layer: 1, px: 14 }),
      part("go on words", "words", { x: slab.x + (w - 140) / 2, y: slab.y + h - TAP, w: 140, h: TAP }, { in: "go on", layer: 1, px: 16 }),
    ],
  };
}

/** A button of the ending's at its least: "TITLE SCREEN" at 13 px in the display face and its padding. */
export const ENDING_BUTTON_W = Math.ceil(textW(12, 13, "display") + 16);

/**
 * The ending (views.tsx `Ending`): the run bar; its picture at the left as a scene's stands, its page of lines at the
 * right; on its last page, the won words, then one row of what he caught at the gate (a tap names each; the row scrolls
 * across past the column) led by his block (a tap opens it: the desk's pinned block); the buttons at the right foot
 * (CONTINUE with the page's dots, or NEXT VIDEO and TITLE SCREEN, side by side where both stand, else stacked), where
 * the right thumb is.
 */
export function phoneEndingLayout(size: Size, need: { readonly bar: BarNeeds; readonly last: boolean; readonly won: boolean; readonly caught: number; readonly block: boolean; readonly buttons: number }): Page & { readonly caughtScrolls: boolean } {
  const win: Rect = { x: 0, y: BAR_H, w: size.w, h: size.h - BAR_H };
  const pw = Math.round(win.w * SCENE_PICTURE);
  const right: Rect = { x: pw + SIDE, y: win.y + SIDE, w: win.w - pw - 2 * SIDE, h: win.h - SIDE - FOOT };
  const parts: Part[] = [...phoneBar(size, need.bar).parts, part("picture", "picture", { x: 0, y: win.y, w: pw, h: win.h })];
  let y = right.y + right.h;
  const across = need.buttons * ENDING_BUTTON_W + (need.buttons - 1) * GAP <= right.w;
  if (across && need.buttons > 0) {
    y -= TAP;
    const bw = (right.w - (need.buttons - 1) * GAP) / need.buttons;
    for (let k = 0; k < need.buttons; k++) parts.push(part(`button ${k + 1}`, "control", { x: Math.round(right.x + k * (bw + GAP)), y, w: Math.floor(bw), h: TAP }, { px: 13 }));
    y -= GAP;
  } else
    for (let k = need.buttons - 1; k >= 0; k--) {
      y -= TAP;
      parts.push(part(`button ${k + 1}`, "control", { x: right.x, y, w: right.w, h: TAP }, { px: 13 }));
      y -= GAP;
    }
  if (!need.last) {
    y -= 12;
    parts.push(part("dots", "picture", { x: right.x, y, w: right.w, h: 12 }));
    y -= GAP;
  }
  const row = need.last ? (need.block ? 1 : 0) + (need.won ? need.caught : 0) : 0;
  const per = Math.max(1, Math.floor((right.w + 4) / (TAP + 4)));
  const caughtScrolls = row > per;
  if (row > 0) {
    y -= TAP;
    let k = 0;
    if (need.block) parts.push(part("block", "explain", { x: right.x, y, w: TAP, h: TAP }));
    for (let c = 0; c < (need.won ? need.caught : 0); c++) {
      const at = (need.block ? 1 : 0) + c;
      if (at >= per) break;
      parts.push(part(`caught ${++k}`, "explain", { x: right.x + at * (TAP + 4), y, w: TAP, h: TAP }));
    }
    y -= GAP;
  }
  if (need.last && need.won) {
    y -= lineH(16);
    parts.push(part("won", "words", { x: right.x, y, w: right.w, h: lineH(16) }, { px: 16 }));
    y -= GAP;
  }
  parts.push(part("lines", "words", { x: right.x, y: right.y, w: right.w, h: y - right.y }, { px: 14 }));
  return { size, parts, caughtScrolls };
}

/** The cover's title on a phone (cover.tsx's h1), its line and its hook; the play disc's size. */
export const TITLE_PX = 30;
export const COVER_DISC = 64;
export const COVER_BUTTON = { w: 136, h: TAP } as const;

/**
 * The title (cover.tsx `Cover`): his video's cover card at the left, over the picture of him: the title, the line, the
 * hook, the play disc (CONTINUE, or NEW RUN), and the other buttons (NEW RUN, SETTINGS, CREDITS, PAST VIDEOS, THE BOOK)
 * two to a row beside the disc, three to a row where the box is too short for the card at two.
 */
export function phoneTitleLayout(size: Size, need: { readonly buttons: number; readonly titleChars: number; readonly hookChars: number }): Page & { readonly titlePx: number; readonly cols: number } {
  const room = size.h - 2 * FOOT;
  const shape = (cols: number) => {
    const cardW = Math.min(size.w - 2 * SIDE, Math.max(COVER_DISC + cols * COVER_BUTTON.w + cols * GAP + 6 + 2 * 16, Math.round(size.w * 0.56)));
    const inner = cardW - 2 * 16;
    // The title on one line, as the desk's cover sets it: as large as TITLE_PX, smaller where its letters need it.
    const titlePx = Math.min(TITLE_PX, Math.floor(inner / Math.max(1, textW(need.titleChars, 1, "display"))));
    const hookH = need.hookChars === 0 ? 0 : linesOf(need.hookChars, 13, inner) * lineH(13);
    const rows = Math.ceil(need.buttons / cols);
    const playH = Math.max(COVER_DISC, rows * TAP + (rows - 1) * GAP);
    const h = 12 + lineH(titlePx) + 4 + lineH(14) + 6 + hookH + (hookH === 0 ? 0 : 10) + playH + 12;
    return { cols, cardW, inner, titlePx, hookH, h };
  };
  const two = shape(2);
  const t = two.h <= room ? two : shape(3);
  const card: Rect = { x: SIDE, y: Math.max(FOOT, size.h - FOOT - t.h), w: t.cardW, h: Math.min(t.h, room) };
  const parts: Part[] = [part("him", "picture", { x: 0, y: 0, w: size.w, h: size.h }, { layer: -1 }), part("card", "area", card)];
  let y = card.y + 12;
  parts.push(part("title", "words", { x: card.x + 16, y, w: t.inner, h: lineH(t.titlePx) }, { in: "card", px: t.titlePx }));
  y += lineH(t.titlePx) + 4;
  parts.push(part("line", "words", { x: card.x + 16, y, w: t.inner, h: lineH(14) }, { in: "card", px: 14 }));
  y += lineH(14) + 6;
  if (t.hookH > 0) {
    parts.push(part("hook", "words", { x: card.x + 16, y, w: t.inner, h: t.hookH }, { in: "card", px: 13 }));
    y += t.hookH + 10;
  }
  parts.push(part("disc", "control", { x: card.x + 16, y, w: COVER_DISC, h: COVER_DISC }, { in: "card" }));
  const bx = card.x + 16 + COVER_DISC + GAP + 6;
  const bw = Math.floor((card.x + card.w - 16 - bx - (t.cols - 1) * GAP) / t.cols);
  for (let k = 0; k < need.buttons; k++) parts.push(part(`button ${k + 1}`, "control", { x: bx + (k % t.cols) * (bw + GAP), y: y + Math.floor(k / t.cols) * (TAP + GAP), w: bw, h: TAP }, { in: "card", px: 13 }));
  return { size, parts, titlePx: t.titlePx, cols: t.cols };
}

// ---- the drawers ----------------------------------------------------------------------------------------------------

/** The shell's phone drawer: a sheet at the right, `max(360px, 64%)` of the box wide (ui/Drawer.tsx on the shell-box branch). */
export const drawerPanel = (size: Size): Rect => {
  const w = Math.min(size.w, Math.max(360, Math.round(size.w * 0.64)));
  return { x: size.w - w, y: 0, w, h: size.h };
};

/** A drawer's needs: which drawer, and how many of what it lists. */
export type DrawerNeeds =
  | { readonly kind: "deck" | "draw"; readonly cards: number }
  | { readonly kind: "discard"; readonly cards: number; readonly out: number; readonly used: number }
  | { readonly kind: "map"; readonly rows: number; readonly perRow: readonly number[] }
  | { readonly kind: "videos"; readonly videos: number }
  | { readonly kind: "video"; readonly acts: number; readonly caught: number }
  | { readonly kind: "book"; readonly pages: number };

/** A row of the videos' list and of the book on a phone: its picture (72 by 44, a thing's 44), its words at 13 px. */
export const LIST_ROW = 56;

/** A drawer's past video: its plan drawn small (the past sheet), and what it caught as pictures a tap's size. */
export const PAST_PLAN_H = 140;

/**
 * Rows laid down a drawer's body one under another, each whole or not at all: a row past the body's foot is not laid,
 * and the body scrolls to it (`cut`).
 */
function flowIn(body: Rect): { row(h: number): Rect | null; readonly cut: () => boolean } {
  let y = body.y;
  let cut = false;
  return {
    row(h) {
      if (cut || y + h > body.y + body.h + 0.5) {
        cut = true;
        return null;
      }
      const r = { x: body.x, y, w: body.w, h };
      y += h + GAP;
      return r;
    },
    cut: () => cut,
  };
}

/**
 * A drawer on a phone (the shell's sheet at the right, its title and close mark at the top; a strip of the page left in
 * sight, which a tap shuts it on): the deck, the draw and discard piles as tabs (the deck with the made-better toggle
 * over them; the discard pile with the cards out this turn and the cards used up over it, each under its words); the
 * plan across, its head the act's place and the Route; the past videos a row each; a past video's sheets, its plan and
 * what it caught; the Site's book a page a row. Rows past the drawer's foot scroll in it (`scrolls`).
 */
export function phoneDrawerLayout(size: Size, need: DrawerNeeds): Page & { readonly scrolls: boolean } {
  const panel = drawerPanel(size);
  const L = { in: "panel", layer: 1 } as const;
  const parts: Part[] = [part("page under", "control", { x: 0, y: 0, w: panel.x, h: size.h }, { layer: 1 }), part("panel", "area", panel, { layer: 1 })];
  parts.push(part("title", "words", { x: panel.x + SIDE, y: 0, w: panel.w - 2 * SIDE - TAP - GAP, h: TAP }, { ...L, px: 16 }));
  parts.push(part("close", "control", { x: panel.x + panel.w - SIDE - TAP, y: 0, w: TAP, h: TAP }, L));
  const body: Rect = { x: panel.x + SIDE, y: TAP + GAP, w: panel.w - 2 * SIDE, h: size.h - FOOT - TAP - GAP };
  const f = flowIn(body);
  const cols = Math.max(1, Math.floor((body.w + GAP) / (DRAWER_TAB.least + GAP)));
  const tabW = Math.floor((body.w - (cols - 1) * GAP) / cols);
  /** `n` cards as tabs, `cols` to a row, each row laid whole or not at all. */
  const tabs = (prefix: string, n: number): void => {
    for (let k = 0; k < n; k += cols) {
      const r = f.row(DRAWER_TAB.h);
      if (r === null) return;
      for (let c = 0; c < Math.min(cols, n - k); c++) parts.push(part(`${prefix}card ${k + c + 1}`, "control", { x: r.x + c * (tabW + GAP), y: r.y, w: tabW, h: DRAWER_TAB.h }, { ...L, px: 12 }));
    }
  };
  const words = (name: string, px: number): void => {
    const r = f.row(lineH(px) + 2);
    if (r !== null) parts.push(part(name, "words", r, { ...L, px }));
  };
  const list = (prefix: string, n: number, kind: "control" | "explain"): void => {
    for (let k = 0; k < n; k++) {
      const r = f.row(LIST_ROW);
      if (r === null) return;
      parts.push(part(`${prefix} ${k + 1}`, kind, r, { ...L, px: 13 }));
    }
  };
  switch (need.kind) {
    case "deck":
    case "draw": {
      if (need.kind === "deck") {
        const r = f.row(TAP);
        if (r !== null) parts.push(part("raised", "control", { ...r, w: 180 }, { ...L, px: 13 }));
      }
      tabs("", need.cards);
      break;
    }
    case "discard": {
      // The cards out this turn and the cards used up stand over the pile, each group under its words; with none, none.
      for (const [name, n] of [["out", need.out], ["used", need.used]] as const) {
        if (n === 0) continue;
        words(`${name} words`, 12);
        tabs(`${name} `, n);
      }
      if (need.out + need.used > 0) words("pile words", 12);
      tabs("pile ", need.cards);
      break;
    }
    case "map": {
      words("head", 13);
      const top = f.row(0);
      if (top === null) break;
      const plan: Rect = { ...body, y: top.y, h: body.y + body.h - top.y };
      parts.push(part("plan", "area", plan, L));
      // Twelve rows a finger wide need more than the drawer's width at every phone: the plan scrolls across in it, opened
      // at his row.
      const shown = Math.min(need.rows, Math.floor(plan.w / (ROOM.least + GAP)));
      const g = phonePlanGeometry(shown, plan);
      for (let r = 0; r < shown; r++) columnsOf(need.perRow[r] ?? 1).forEach((col, k) => parts.push(part(`room ${r + 1}.${k + 1}`, "explain", g.at(r, col), { in: "plan", layer: 1 })));
      return { size, parts, scrolls: shown < need.rows };
    }
    case "videos":
      list("video", need.videos, "control");
      break;
    case "video": {
      const head = f.row(TAP);
      if (head !== null) {
        parts.push(part("back", "control", { x: head.x, y: head.y, w: TAP, h: TAP }, L));
        parts.push(part("video words", "words", { x: head.x + TAP + GAP, y: head.y, w: head.w - TAP - GAP, h: TAP }, { ...L, px: 13 }));
      }
      if (need.acts > 1) {
        const r = f.row(TAP);
        if (r !== null) for (let k = 0; k < need.acts; k++) parts.push(part(`sheet ${k + 1}`, "control", { x: r.x + k * (72 + GAP), y: r.y, w: 72, h: TAP }, { ...L, px: 13 }));
      }
      const plan = f.row(PAST_PLAN_H);
      if (plan !== null) parts.push(part("past plan", "picture", plan, L));
      const per = Math.max(1, Math.floor((body.w + 4) / (TAP + 4)));
      for (let k = 0; k < need.caught; k += per) {
        const r = f.row(TAP);
        if (r === null) break;
        for (let c = 0; c < Math.min(per, need.caught - k); c++) parts.push(part(`caught ${k + c + 1}`, "explain", { x: r.x + c * (TAP + 4), y: r.y, w: TAP, h: TAP }, L));
      }
      break;
    }
    case "book":
      list("page", need.pages, "explain");
      break;
  }
  return { size, parts, scrolls: f.cut() };
}
