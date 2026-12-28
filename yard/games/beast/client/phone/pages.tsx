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
import type { CardSheet, PhoneFightLayout } from "./fight.tsx";
import { GAP, HELD_PX, READ_FACE_LEAST, READ_FACE_MOST, cornerOf, heldFace, phoneCardSheet, phoneHandSlots, tabName } from "./fight.tsx";
import type { Page, Part } from "./rect.tsx";
import type { PlanGeometry } from "../plan-lies.ts";
import { PLAN_COLS, columnsOf } from "../plan-lies.ts";
import { ON_HARD } from "../hard.ts";
import { SPARE } from "../letters.ts";
import { himOn } from "../title-lies.ts";
import { PHONE as WAYS } from "../title-ways-css.ts";
import { BAR_H, FOOT, SAID_TAB, SIDE, TAP, lineH, part, textW, wrap } from "./rect.tsx";
import { takeInLocker } from "../in-locker.ts";
import { lockersInside } from "../low-security.tsx";
import { restBays } from "../rest-room.tsx";
import { machineInside } from "../machine.tsx";

// ---- the fight's page, whole -------------------------------------------------------------------------------------

/** What the fight's page holds at the moment, besides its layout. */
export type FightNeeds = {
  readonly bar: BarNeeds;
  readonly hand: readonly string[];
  /** HOLD DOOR offered; a choice pending (its prompt where the captions stand, DONE where END TURN stands); dares or notes by his side. */
  readonly hold: boolean;
  readonly choice: boolean;
  readonly dares: boolean;
  /** A card picked, or a finger held on one: its whole face over his side. */
  readonly picked: boolean;
  readonly raised: boolean;
  /** The card picked aims at no thing: his column and the cage's play it (the desk's free play). */
  readonly free: boolean;
};

/** The fight's page as parts, from its phone layout: what the tests hold and the wireframes draw. */
export function phoneFightPage(l: PhoneFightLayout, need: FightNeeds): Page & { readonly handScrolls: boolean } {
  const { size } = l;
  const parts: Part[] = [...phoneBar(size, need.bar).parts];
  // The stage's picture, his camera and the hand's rail: under every part of the page.
  parts.push(part("stage", "picture", l.stage, { layer: -1 }));
  if (l.camera.w > 24) parts.push(part("camera", "picture", l.camera, { layer: -1 }));
  parts.push(part("rail", "picture", l.phone.rail, { layer: -1 }));
  // A choice's prompt stands where the captions stand: the hand is its choices, and the lines wait.
  parts.push(need.choice ? part("prompt", "words", l.choice, { px: 13 }) : part("captions", "words", l.phone.caption, { px: 13 }));
  parts.push(part("hero", need.free ? "control" : "explain", l.phone.heroColumn));
  parts.push(part("counts", "words", l.counts, { in: "hero", px: 12 }));
  parts.push(part("draw", "control", l.piles.draw, { px: 13 }), part("discard", "control", l.piles.discard, { px: 13 }));
  parts.push(part("cage", need.free ? "control" : "explain", l.phone.cageColumn));
  parts.push(part("cage plate", "words", l.plate, { in: "cage", px: 12 }));
  const caged = new Set(l.things.filter((t) => t.stand === "cage").map((t) => t.uid));
  for (const c of l.phone.columns) {
    const uid = Number(c.id.slice(1));
    const sign = l.phone.intents.get(uid)!;
    const overCage = caged.has(uid) && !l.phone.crowded && sign.y < c.r.y;
    parts.push(part(c.id, "explain", c.r));
    // A line's words: its Fright against its nerve, and from `LINE.full` its class and push (a caged thing's under its
    // empty home, as the desk keeps it).
    if (!l.phone.crowded) parts.push(part(`${c.id} line`, "words", l.lines.get(uid)!, { in: c.id, px: 12 }));
    parts.push(part(`${c.id} intent`, "words", sign, { in: overCage ? "cage" : c.id, px: 12 }));
  }
  const corner = need.dares ? cornerOf(l, need.choice) : null;
  if (corner !== null) parts.push(part("dares", "explain", corner, { px: 12 }));
  if (need.choice) parts.push(part("done", "control", l.done, { px: 16 }));
  else if (need.hold) parts.push(part("hold door", "control", l.phone.split.top, { px: 13 }), part("end turn", "control", l.phone.split.bottom, { px: 13 }));
  else parts.push(part("end turn", "control", l.ends, { px: 13 }));
  parts.push(part("hand", "area", l.hand));
  const tabs = phoneHandSlots(l, need.hand);
  tabs.slots.forEach((r, i) => {
    const at = { x: l.hand.x + r.x, y: l.hand.y + r.y, w: r.w, h: r.h };
    // A tab scrolled past the hand's window stands outside it: the wireframes draw it, the tests read the window.
    if (at.x + at.w <= l.hand.x + l.hand.w + 0.5) parts.push(part(`tab ${i + 1}`, "control", at, { in: "hand", px: tabName(need.hand[i]!, r.w).px }));
  });
  if (need.picked) parts.push(part("card picked", "control", heldFace(l), { layer: 2, px: HELD_PX, rules: true }));
  if (need.raised) parts.push(...sheetParts(phoneCardSheet({ x: 0, y: 0, w: size.w, h: size.h }), 3));
  return { size, parts, handScrolls: tabs.scrolls };
}

/** A card's sheet as parts, on `layer`. */
function sheetParts(s: CardSheet, layer: number): Part[] {
  return [
    part("sheet", "area", s.box, { layer }),
    part("face", "picture", s.face, { in: "sheet", layer }),
    ...(s.peek === null ? [] : [part("peek", "picture", s.peek, { in: "sheet", layer })]),
    part("close", "control", s.close, { in: "sheet", layer }),
    part("page", "control", s.page, { in: "sheet", layer, px: 14 }),
    ...(s.act === null ? [] : [part("act", "control", s.act, { in: "sheet", layer, px: 14 })]),
  ];
}

// ---- the right column and the way on ---------------------------------------------------------------------------

/** The right column's width on the pages between fights: a trophy's row (its picture, its name, its price), a way on. */
const COL_W = 156;

/** The column's room: right of the page, under the bar, to its foot. */
const column = (size: Size): Rect => ({ x: size.w - SIDE - COL_W, y: BAR_H + GAP, w: COL_W, h: size.h - FOOT - BAR_H - GAP });

/** The page's room left of the column. */
const content = (size: Size, col: boolean): Rect => ({ x: SIDE, y: BAR_H + GAP, w: (col ? size.w - SIDE - COL_W - GAP : size.w - SIDE) - SIDE, h: size.h - FOOT - BAR_H - GAP });

/** The ways on at the column's foot (SKIP, LEAVE, BACK), from the foot up; returns their top. */
function wayParts(col: Rect, names: readonly string[], tall: (name: string) => number = () => TAP): { readonly parts: Part[]; readonly top: number } {
  const parts: Part[] = [];
  let y = col.y + col.h;
  for (const name of [...names].reverse()) {
    y -= tall(name);
    parts.push(part(name, "control", { x: col.x, y, w: col.w, h: tall(name) }, { px: 14 }));
    y -= GAP;
  }
  return { parts, top: names.length === 0 ? col.y + col.h : y + GAP };
}

// ---- the plan of the floor, across --------------------------------------------------------------------------------

/** A room of the plan on a phone: what a tap takes, a finger's size at least, 56 at most; the plan's columns (A to G). */
export const ROOM = { least: TAP, most: 56 } as const;
/** The room drawn inside what a tap takes: a share of its row's pitch, so a corridor between two rows has room to show. */
export const ROOM_DRAWN = { share: 0.62, least: 26 } as const;
/** Between two rooms of a row, two columns apart. */
const LINE_GAP_PLAN = 4;

/**
 * The plan on a phone (plan-lies.ts): what a tap on a room takes is a finger's size; the room drawn in it is narrower, so
 * the ways between two rows show; the two share a middle. Twelve rows of 44 px rooms do not stand up a phone's 190 px of
 * plan, and stand across its 636. `least`: where nothing is taken from it (`phonePlanOver`), a room is as narrow as its row.
 */
export function phonePlanGeometry(rows: number, box: Rect, least: number = ROOM.least): PlanGeometry {
  const px = box.w / Math.max(1, rows);
  // A little of the sheet over the first rooms and under the last, where it has that to spare.
  const edge = Math.min(6, Math.floor(Math.max(0, box.h - 4 * ROOM.least - 3 * LINE_GAP_PLAN) / 8)), tall = box.h - 2 * edge;
  const w = Math.max(least, Math.min(ROOM.most, Math.floor(px - GAP)));
  // A row's rooms stand two columns apart at the least, so a room may be as tall as two columns' pitch less a gap: the
  // columns' middles run from a room's half height under the top to a half height over the foot.
  const h = Math.max(ROOM.least, Math.min(ROOM.most, Math.floor((tall - 3 * LINE_GAP_PLAN) / 4)));
  const py = (tall - h) / (PLAN_COLS - 1);
  const dw = Math.max(ROOM_DRAWN.least, Math.round(px * ROOM_DRAWN.share));
  const dh = Math.max(ROOM_DRAWN.least, Math.round(Math.min(h, 2 * py * ROOM_DRAWN.share)));
  const at = (row: number, col: number): Rect => ({ x: Math.round(box.x + (row + 0.5) * px - w / 2), y: Math.round(box.y + edge + col * py), w, h });
  return {
    paper: box,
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

/** The plan in the map's drawer of a phone `size` large: the whole act across it, his place, the ways on and its boss in one look. */
export const phonePlanOver = (rows: number, size: Size): PlanGeometry => phonePlanGeometry(rows, { x: 0, y: 0, w: drawerBodyW(size), h: Math.max(160, size.h - TAP - 14) }, 0);

/** The run page's needs: the bar, the plan's rows and each row's rooms, a heal just taken. */
export type RunNeeds = { readonly bar: BarNeeds; readonly rows: number; readonly perRow: readonly number[]; readonly rested: boolean };

/** The rest just taken's chip, its number under its mark: it stands in the plan's empty corner under the act's first room. */
const RESTED = { w: 48, h: 60, in: 4 } as const;

/**
 * The run page: the plan across, the whole page under the bar, and in its corner for a moment what a rest healed. His
 * block between fights is the bar's cells item, whose words list it.
 */
export function phoneRunLayout(size: Size, need: RunNeeds): Page & { readonly plan: Rect; readonly geometry: PlanGeometry } {
  const parts: Part[] = [...phoneBar(size, need.bar).parts];
  const plan = content(size, false);
  parts.push(part("plan", "area", plan));
  const g = phonePlanGeometry(need.rows, plan);
  for (let r = 0; r < need.rows; r++) {
    const cols = columnsOf(need.perRow[r] ?? 1);
    cols.forEach((col, k) => {
      parts.push(part(`room ${r + 1}.${k + 1}`, "control", g.at(r, col), { in: "plan" }));
      parts.push(part(`room ${r + 1}.${k + 1} drawn`, "picture", g.drawnAt(r, col), { in: `room ${r + 1}.${k + 1}` }));
    });
  }
  if (need.rested) parts.push(part("rested", "explain", { x: plan.x + RESTED.in, y: plan.y + plan.h - RESTED.in - RESTED.h, w: RESTED.w, h: RESTED.h }, { in: "plan", px: 20 }));
  return { size, parts, plan, geometry: g };
}

/** The Rest room: the whole page its bays (rest-room.tsx), each one control. */
export function phoneRestLayout(size: Size, need: { readonly bar: BarNeeds; readonly things: readonly string[] }): Page {
  const c = content(size, false);
  return { size, parts: [...phoneBar(size, need.bar).parts, part("offer", "area", c), ...restBays(c.w, c.h, need.things.length).map((r, i) => part(`offer ${need.things[i]}`, "control", { ...r, x: c.x + r.x, y: c.y + r.y }, { in: "offer", px: 13 }))] };
}

// ---- the reward -----------------------------------------------------------------------------------------------------

export type RewardNeeds = {
  readonly bar: BarNeeds;
  readonly cards: number;
  /** What the fight's cells paid (`CellsPaid`): a row of its chips. */
  readonly paid: boolean;
  /** The trophies offered, each in an open locker of its own (storeroom.tsx), whose sign stands in place of a heading. */
  readonly lockers?: readonly { readonly name: string; readonly text: string }[];
  readonly ways: number;
  /** The fight's cells over the cards they gave (offer.tsx `CardsCell`). */
  readonly cell?: boolean;
  /** More than one of the cards is his, and the heading says so. */
  readonly more?: boolean;
  /** The picture the fight was won in stands behind the page, he at its left. */
  readonly beside?: boolean;
};

/** Those cells' height over the cards, and the narrowest a card is where there are more than three to choose from. */
export const REWARD_CELL_H = 46;
const MANY_FACE_LEAST = 88;
/**
 * How wide a card offered is where the room is too low for a card's shape: what its words lose in height they have in
 * width. Regression (2026-12-22): at 136 by 146 twenty-two cards, Empty the Warehouse and Double Dare+ among them, lost
 * their last line.
 */
export const LOW_FACE_W = 168;

/** How high a bonus's row is: two lines of its name, one of its price, and room over and under them. */
const BONUS_H = 56;

/**
 * The reward: the heading over the cards offered (each a face of at least 136, or narrower so that four or five all stand
 * in sight, a tap raising its whole face and TAKE), the fight's cells between them where those gave them,
 * or the trophies, each in its locker; in the column, what the cells paid, and the way on (SKIP, LEAVE IT) at its foot.
 */
export function phoneRewardLayout(size: Size, need: RewardNeeds & { readonly bonus?: number }): Page & { readonly face: { readonly w: number; readonly h: number }; readonly cardsScroll: boolean } {
  const col = column(size);
  // A room's bonus (A4: its prize money for the crowd's thumbs-up) a row each, above the ways out, as high as its three lines need. Regression
  // (2026-12-28): in a finger's row the first line of "Leave them an enormous tip" lay on the upper edge and the last on the lower.
  const ways = wayParts(col, [...Array.from({ length: need.bonus ?? 0 }, (_, k) => `bonus ${k + 1}`), ...Array.from({ length: need.ways }, (_, k) => `way ${k + 1}`)], (name) => (name.startsWith("bonus") ? BONUS_H : TAP));
  const parts: Part[] = [...phoneBar(size, need.bar).parts, ...ways.parts];
  let y = col.y;
  if (need.paid) {
    parts.push(part("paid", "explain", { x: col.x, y, w: col.w, h: TAP }, { px: 13 }));
    y += TAP + GAP;
  }
  const c = content(size, true);
  if (need.lockers !== undefined && need.lockers.length > 0) {
    parts.push(part("offer", "area", c));
    const inside = lockersInside(c.w, c.h, need.lockers.length);
    for (const k of need.lockers.keys()) {
      const r = inside[k]!;
      const take = takeInLocker(r);
      parts.push(part(`locker ${k + 1}`, "area", { ...r, x: c.x + r.x, y: c.y + r.y }, { in: "offer" }));
      parts.push(part(`take ${k + 1}`, "control", { ...take, x: c.x + r.x + take.x, y: c.y + r.y + take.y }, { in: `locker ${k + 1}`, px: 15 }));
    }
    return { size, parts, face: { w: 0, h: 0 }, cardsScroll: false };
  }
  // No headline (end-screen.tsx), but where more than one of them is his: the page cannot be read without that.
  const more = need.more === true;
  const head = more ? 32 : 0;
  if (more) parts.push(part("heading", "words", { x: c.x, y: c.y, w: c.w, h: head }, { px: 24 }));
  const cellH = need.cell === true && need.cards > 0 ? REWARD_CELL_H : 0;
  const under = c.y + head + (cellH === 0 ? GAP : cellH + 2);
  const room: Rect = { x: c.x, y: under, w: c.w, h: c.y + c.h - under };
  let face = { w: 0, h: 0 };
  let cardsScroll = false;
  if (need.cards > 0) {
    const many = need.cards > 3;
    const across = Math.floor((room.w - (need.cards - 1) * GAP) / need.cards);
    const upright = Math.floor(room.h / 1.4);
    const most = many ? READ_FACE_MOST.w : cellH > 0 && upright < LOW_FACE_W ? LOW_FACE_W : Math.min(READ_FACE_MOST.w, upright);
    const w = Math.max(many ? MANY_FACE_LEAST : READ_FACE_LEAST, Math.min(most, across));
    face = { w, h: Math.min(Math.round(w * (many ? 2 : 1.4)), cellH === 0 && !many ? Number.POSITIVE_INFINITY : Math.floor(room.h)) };
    const span = need.cards * w + (need.cards - 1) * GAP;
    cardsScroll = span > room.w + 0.5 || face.h > room.h + 0.5;
    // Beside his picture, so they stand to the right of it (end-screen.tsx); in the middle with none.
    const x0 = cardsScroll ? room.x : Math.round(need.beside === true ? room.x + room.w - span - 4 : room.x + (room.w - span) / 2);
    if (cellH > 0) parts.push(part("cell", "explain", { x: cardsScroll ? room.x : x0 - 3, y: under - cellH, w: Math.min(room.w, span + 6), h: cellH }));
    parts.push(part("offer", "area", room));
    for (let k = 0; k < need.cards; k++) {
      const r = { x: x0 + k * (w + GAP), y: room.y, w, h: face.h };
      if (r.x + r.w <= room.x + room.w + 0.5 && r.y + r.h <= room.y + room.h + 0.5) parts.push(part(`card ${k + 1}`, "control", r, { in: "offer" }));
    }
  }
  return { size, parts, face, cardsScroll };
}

// ---- the shop ---------------------------------------------------------------------------------------------------------

/** A tray on a phone in its hatch: the room round its two things, the gap between them, and the row its tag stands in. */
export const TRAY = { pad: 4, gap: 3, tag: lineH(12) + 6 } as const;
const HEADING_SHOP_W = 130;

export type ShopNeeds = { readonly bar: BarNeeds; readonly trays: number };

/**
 * The Shop: the machine across the page (machine.tsx), a tray in each of its hatches (a tap raises its two things whole,
 * with BUY) and the way a card goes out in its chute (which opens the deck to pick from, the shell's `TakeOut`); under it
 * the page's name and LEAVE.
 */
export function phoneShopLayout(size: Size, need: ShopNeeds): Page & { readonly thing: { readonly w: number; readonly h: number } } {
  const col = column(size);
  const ways = wayParts(col, ["leave"]);
  const c = content(size, true);
  const m: Rect = { x: c.x, y: c.y, w: col.x + col.w - c.x, h: ways.top - GAP - c.y };
  const at = machineInside(m.w, m.h, need.trays);
  const on = (r: Rect): Rect => ({ ...r, x: m.x + r.x, y: m.y + r.y });
  const hatch = at.hatches[0] ?? { x: 0, y: 0, w: 0, h: 0 };
  const parts: Part[] = [...phoneBar(size, need.bar).parts, ...ways.parts, part("machine", "area", m)];
  for (const [k, r] of at.hatches.entries()) parts.push(part(`tray ${k + 1}`, "control", on(r), { in: "machine", px: 12 }));
  parts.push(part("take out", "control", on(at.chute), { in: "machine", px: 12 }));
  parts.push(part("heading", "words", { x: c.x, y: ways.top, w: HEADING_SHOP_W, h: TAP }, { px: 24 }));
  return { size, parts, thing: { w: Math.floor((hatch.w - 2 * TRAY.pad - TRAY.gap) / 2), h: hatch.h - 2 * TRAY.pad - TRAY.tag } };
}

/**
 * A tray read whole over the hatch: its things side by side, as large as the room holds, and at the right the close mark
 * and, at the foot, BUY with its price.
 */
export function phoneTraySheet(room: Rect, things: number): { readonly faces: readonly Rect[]; readonly close: Rect; readonly act: Rect } {
  const act: Rect = { x: room.x + room.w - SIDE - COL_W, y: room.y + room.h - FOOT - TAP - 8, w: COL_W, h: TAP + 8 };
  // As tall as the page. Regression (2026-12-28): at 250 of the 328 there are, Triple Dog Dare's words took its picture's place.
  const h = room.h - FOOT - 10;
  const across = act.x - 2 * GAP - (room.x + SIDE) - (things - 1) * GAP;
  const w = Math.min(Math.floor(across / Math.max(1, things)), Math.round(h / 1.2));
  const x0 = room.x + SIDE + Math.max(0, Math.floor((across + (things - 1) * GAP - things * w - (things - 1) * GAP) / 2));
  return {
    faces: Array.from({ length: things }, (_, i) => ({ x: x0 + i * (w + GAP), y: room.y + 10, w, h })),
    close: { x: room.x + room.w - SIDE - TAP, y: room.y + 2, w: TAP, h: TAP },
    act,
  };
}

/** What a list says of a card. */
export type Said = { readonly title: string; readonly text: string };

/** Cards with their words whole, in columns of a list `w` wide, each as tall as the tallest of its row, however far that scrolls (as asked, 2026-12-23: every card of a list is read without a press). */
export function saidTabs(cards: readonly Said[], w: number): { readonly tabs: readonly Rect[]; readonly h: number } {
  const cols = Math.max(1, Math.floor((w + GAP) / (SAID_TAB.least + GAP))), tabW = Math.floor((w - (cols - 1) * GAP) / cols);
  const room = tabW - 2 * SAID_TAB.side - 4;
  const tall = cards.map((c) => Math.max(TAP, 12 + wrap(c.title, SAID_TAB.name, room - SAID_TAB.count, "display").lines * lineH(SAID_TAB.name) + wrap(c.text, SAID_TAB.words, room).lines * lineH(SAID_TAB.words)));
  const tabs: Rect[] = [];
  let y = 0;
  for (let at = 0; at < cards.length; at += cols) {
    const h = Math.max(...tall.slice(at, at + cols));
    for (let k = 0; k < Math.min(cols, cards.length - at); k++) tabs.push({ x: k * (tabW + GAP), y, w: tabW, h });
    y += h + GAP;
  }
  return { tabs, h: Math.max(0, y - GAP) };
}

// ---- Ruth's page ------------------------------------------------------------------------------------------------------

/**
 * Ruth's page (a card made better): the heading, the cards of the deck she can make better with their words (a tap raises
 * the card as it is, the card it becomes beside it, and MAKE BETTER), and in the column his own reading while she is
 * held, and the ways on (SKIP, SKIP THE REST, BACK). `tabs`: every card's place in the list, from the list's own top.
 */
export function phoneStudyLayout(size: Size, need: { readonly bar: BarNeeds; readonly cards: readonly Said[]; readonly reading: boolean; readonly ways: number }): Page & { readonly scrolls: boolean; readonly tabs: readonly Rect[]; readonly tall: number } {
  const col = column(size);
  const ways = wayParts(col, Array.from({ length: need.ways }, (_, k) => `way ${k + 1}`));
  const parts: Part[] = [...phoneBar(size, need.bar).parts, ...ways.parts];
  if (need.reading) {
    const h = Math.min(120, ways.top - GAP - col.y);
    if (h >= TAP) parts.push(part("reading", "explain", { x: col.x, y: col.y, w: col.w, h }));
  }
  const c = content(size, true);
  parts.push(part("heading", "words", { x: c.x, y: c.y, w: c.w, h: 32 }, { px: 24 }));
  const body: Rect = { x: c.x, y: c.y + 32 + GAP, w: c.w, h: c.h - 32 - GAP };
  parts.push(part("cards", "area", body));
  const { tabs, h: tall } = saidTabs(need.cards, body.w);
  // Those in sight before it is scrolled.
  parts.push(...tabs.flatMap((r, k) => (r.y + r.h <= body.h ? [part(`card ${k + 1}`, "control", { ...r, x: body.x + r.x, y: body.y + r.y }, { in: "cards", px: SAID_TAB.name })] : [])));
  return { size, parts, scrolls: tall > body.h, tabs, tall };
}

// ---- the title ------------------------------------------------------------------------------------------------------

/** The title's name on a phone (cover.tsx's h1): as large as fits across and as the room over the ways lets it be, `usual` before anything else gives its room to it, and no less for the quiet keys beside it; and how far under the box's top it stands. */
const TITLE_PX = { least: 24, usual: 30, most: 46 } as const;
export const TITLE_TOP = 8;
/** His line's size at the least, his hook's, and that of what is refused or recorded. */
export const TITLE_LINES = { line: 16, hook: 13, small: 12 } as const;
/** A quiet key of the title: its word's size, a smaller one where they take fewer lines by it, and the room at its sides. */
const TITLE_KEY = { px: 16, small: 14, gap: 6 } as const;
/** Under the shell's own two at the top right (ui/RunBar.tsx `PageRules`). */
const KEYS_Y = 12 + TAP + TITLE_KEY.gap;
/** How wide those two are, PLAN A RUN and WIKI, at their usual size. */
const SHELLS = 228;
/** The ways to begin (title-ways-css.ts): the widest row of three, and with CONTINUE before them; a still's word with its frame; the room over them for his arrow and its words. */
const TITLE_WAYS = { row: 610, saved: 690, word: WAYS.word + 4, joke: 22 } as const;
/** The least a way is wide: under it the room for its line would take more than its picture has. */
const WAY_LEAST = 90;
/** How far left of his middle (title-lies.ts `himOn`) the ways to begin end, so that of the young man too something is seen down to his shoe, and how far right of it the quiet keys begin, past his horn; in heights of the box. (As asked, 2026-12-24: nothing lies over his mouth or his eyes.) */
const CLEAR = { ways: 0.1, keys: 0.14 } as const;

type TitleKey = { readonly word: string; readonly w: number };
/** A quiet key's width by its word. */
export const titleKeyW = (word: string, px: number = TITLE_KEY.px): number => Math.ceil(textW(word, px, "display")) + px + 2;

/**
 * The title (cover.tsx `Cover`): over the picture of him, his name, his line, the hook and his wins in a row with the marks
 * of his last runs (`ran`) at the top left; what is no way to play in quiet keys at the right, under the shell's own two;
 * and along the foot the ways to begin, as large as he lets them be, with what is said of each under its own. The name is
 * as large as they leave room for. Where that is too little his runs give theirs, then the words by his arrow (`joke`; title-ways.tsx), then
 * over a save that is refused the hook (`hooked`), then the ways. `rowW`: the ways' width, and `most` where it stops.
 * Larger words take a little of the ways' room, and are less large where that is not enough (`more`, their `--text-more`):
 * at 712 by 300 what Hard does ran off the page's foot (2026-12-24).
 */
export function phoneTitleLayout(
  size: Size,
  need: { readonly keys: readonly string[]; readonly ran: boolean; readonly title: string; readonly hook: string; readonly saved: boolean; readonly refused?: string | null; readonly notice?: string | null },
  /** A size as the player has the words. */ textPx: (px: number) => number = (px) => px,
): Page & { readonly titlePx: number; readonly linePx: number; readonly wordsW: number; readonly keysW: number; readonly keyPx: number; /** How many of the quiet keys, the speaker the first of them, stand on the shell's own line, and how far from the right edge they end. */ readonly up: number; readonly upRight: number; readonly rowW: number; readonly most: number; readonly foot: number; readonly ran: boolean; readonly hooked: boolean; readonly joke: "whole" | "arrow"; readonly more: number } {
  const { line } = TITLE_LINES, W = TITLE_WAYS;
  const { middle } = himOn(size, true);
  let more = textPx(16) / 16 - 1;
  const small = () => TITLE_LINES.small * (1 + more), hook = () => TITLE_LINES.hook * (1 + more), ways = () => WAYS.says * (1 + more);
  const x = SIDE, wordsW = Math.round(size.w * 0.44);
  const notice = (): number => (need.notice == null ? 0 : wrap(need.notice, small(), size.w - 2 * SIDE).lines * Math.ceil(small() * 1.25) + 4);
  // The ways: one of three, or one beside CONTINUE, which is `wider`. A still is twice as wide as it is high.
  const gaps = (need.saved ? 3 : 2) * WAYS.gap, shares = need.saved ? WAYS.wider + 3 : 3;
  const most = need.saved ? W.saved : W.row;
  const across = need.saved ? size.w - 2 * SIDE : middle - CLEAR.ways * size.h - SIDE;
  /** The room under them, for the longest of their lines, and with it the row their feet stand on. */
  const under = (one: number): number => 7 + ways() * 1.25 * wrap(ON_HARD, ways(), one * SPARE).lines;
  const row = (one: number): number => size.h - FOOT - notice() - under(one);
  const tall = (one: number): number => one / 2 + W.word;
  const top = (one: number): number => row(one) - tall(one * (need.saved ? WAYS.wider : 1));
  const titleMost = Math.min(TITLE_PX.most, Math.floor(wordsW / Math.max(1, textW(need.title, 1, "display"))));
  const least = Math.min(TITLE_PX.least, titleMost), usual = Math.min(TITLE_PX.usual, titleMost);
  // Beside CONTINUE his arrow and its words stand over the way next to it, and need no room of their own.
  let one = (Math.min(across, most) - gaps) / shares, ran = need.ran, hooked = true, joke: number = need.saved ? 0 : W.joke;
  // On a small phone they go on under his face, as far as what Hard does needs to be three lines.
  while ((one + 1) * shares + gaps <= size.w - 2 * SIDE && wrap(ON_HARD, WAYS.says, one * SPARE).lines > 3) one++;
  const lines = (px: number) => {
    const linePx = Math.max(line, Math.round(px / 2));
    return [
      { name: "title", px, h: Math.ceil(px * 0.94) + 6 },
      { name: "line", px: linePx, h: Math.ceil(linePx * 1.1) + 4 },
      ...(hooked ? [{ name: "hook", px: hook(), h: wrap(need.hook, hook(), wordsW).lines * Math.ceil(hook() * 1.3) + 2 }] : []),
      ...(need.refused == null ? [] : [{ name: "refused", px: small(), h: wrap(need.refused, small(), wordsW).lines * lineH(small()) + 2 }]),
    ];
  };
  const fits = (px: number): boolean => TITLE_TOP + lines(px).reduce((sum, l) => sum + l.h, 0) + (ran ? TAP : 0) + joke <= top(one);
  if (!fits(usual)) ran = false;
  if (!fits(usual)) joke = 0;
  if (!fits(least) && need.refused != null) hooked = false;
  const whole = one;
  while (!fits(least) && more > 0) if (--one < whole * 0.85) [one, more] = [whole, Math.max(0, more - 0.03)];
  while (!fits(least) && one > WAY_LEAST) one--;
  let titlePx = least;
  while (titlePx < titleMost && fits(titlePx + 1)) titlePx++;
  // The quiet keys, the speaker the first of them, against the right edge, over as many lines as they take.
  // Where they would take more than one, the first of them stand on the shell's own line, between his name and its two: over
  // one line they lay on his fist, his arm and the cage (a new player's phone after a run, 2026-12-28: PAST VIDEOS, THE BOOK, SETTINGS and THE STORY).
  const keysW = size.w - SIDE - Math.max(x + wordsW + 12, middle + CLEAR.keys * size.h);
  const wide = (on: readonly { readonly w: number }[]): number => on.reduce((sum, k) => sum + k.w + TITLE_KEY.gap, 0);
  const upW = (name: number): number => size.w - SIDE - SHELLS * (1 + more) - TITLE_KEY.gap - (x + Math.ceil(textW(need.title, name, "display")) + 12);
  const sorted = (px: number, name = titlePx): { readonly up: readonly TitleKey[]; readonly rows: readonly (readonly TitleKey[])[] } => {
    const all: readonly TitleKey[] = [{ word: "sound", w: TAP }, ...need.keys.map((word) => ({ word, w: titleKeyW(word, px) }))];
    const inRows = (keys: readonly TitleKey[]): TitleKey[][] => keys.reduce<TitleKey[][]>((rows, k) => (rows.length > 0 && wide(rows.at(-1)!) + k.w <= keysW ? [...rows.slice(0, -1), [...rows.at(-1)!, k]] : [...rows, [k]]), []);
    let n = 0;
    if (inRows(all).length > 1) while (n < all.length && wide(all.slice(0, n)) + all[n]!.w <= upW(name)) n++;
    return { up: all.slice(0, n), rows: inRows(all.slice(n)) };
  };
  // His name gives some of its size where that saves the last line of them.
  const less = Array.from({ length: Math.max(0, titlePx - usual) }, (_, k) => titlePx - k - 1).find((name) => sorted(TITLE_KEY.small, name).rows.length === 1);
  if (less !== undefined && sorted(TITLE_KEY.small).rows.length > 1) titlePx = less;
  const keyPx = sorted(TITLE_KEY.small).rows.length < sorted(TITLE_KEY.px).rows.length ? TITLE_KEY.small : TITLE_KEY.px;
  const linePx = lines(titlePx)[1]!.px;
  const rowW = one * shares + gaps;
  const parts: Part[] = [part("him", "picture", { x: 0, y: 0, w: size.w, h: size.h }, { layer: -1 })];
  let y = TITLE_TOP;
  for (const l of lines(titlePx)) {
    parts.push(part(l.name, "words", { x, y, w: wordsW, h: l.h }, { px: l.px }));
    y += l.h;
  }
  if (ran) {
    const marks = 4 * TAP;
    parts.push(part("wins in a row", "words", { x, y, w: wordsW - marks - 8, h: TAP }, { px: hook() }));
    for (let k = 0; k < 4; k++) parts.push(part(`run ${k + 1}`, "explain", { x: x + wordsW - marks + k * TAP, y, w: TAP, h: TAP }));
  }
  const { up, rows } = sorted(keyPx), upRight = SIDE + Math.ceil(SHELLS * (1 + more)) + TITLE_KEY.gap;
  [up, ...rows].forEach((on, i) => {
    let right = size.w - (i === 0 ? upRight : SIDE);
    for (const { word, w } of [...on].reverse()) {
      right -= w;
      parts.push(part(word, "control", { x: right, y: KEYS_Y + (i - 1) * (TAP + TITLE_KEY.gap), w, h: TAP }, { px: keyPx }));
      right -= TITLE_KEY.gap;
    }
  });
  const feet = row(one), says = feet + 5, sayH = under(one) - 6;
  let at = x;
  for (const way of need.saved ? ["CONTINUE", "REGULAR", "HARD", "TUTORIAL"] : ["REGULAR", "HARD", "TUTORIAL"]) {
    const ww = way === "CONTINUE" ? one * WAYS.wider : one;
    parts.push(part(way, "control", { x: at, y: feet - tall(ww), w: ww, h: tall(ww) }, { px: WAYS.px }));
    const of = { CONTINUE: "where his run stands", HARD: "what Hard does" }[way];
    if (of !== undefined) parts.push(part(of, "words", { x: at, y: says, w: ww, h: sayH }, { px: ways() }));
    at += ww + WAYS.gap;
  }
  if (notice() > 0) parts.push(part("runs are recorded", "words", { x, y: size.h - FOOT - notice() + 4, w: size.w - 2 * SIDE, h: notice() - 4 }, { px: small() }));
  return { size, parts, titlePx, linePx, wordsW, keysW, keyPx, up: up.length, upRight, rowW, most, foot: size.h - feet, ran, hooked, joke: need.saved || joke > 0 ? "whole" : "arrow", more };
}

// ---- the drawers ----------------------------------------------------------------------------------------------------

/** The shell's phone drawer: a sheet at the right, `max(360px, 64%)` of the box wide (ui/Drawer.tsx on the shell-box branch). */
const drawerPanel = (size: Size): Rect => {
  const w = Math.min(size.w, Math.max(360, Math.round(size.w * 0.64)));
  return { x: size.w - w, y: 0, w, h: size.h };
};

/** How wide a drawer's body is: less its sides and the edge at its left. */
export const drawerBodyW = (size: Size): number => drawerPanel(size).w - 2 * 12 - 2;

/** A drawer's past video: its plan drawn small (the past sheet), and what it caught as pictures a tap's size. */
export const PAST_PLAN_H = 200;

