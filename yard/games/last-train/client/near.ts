// Where everything stands on the pages whose things lie on a flatcar drawn close by along the page's foot: the Cash
// Cow's shop, her deck laid out there to have a card taken or sold, and the engine shed; and the station, whose platform
// runs there in the car's place. Pure: rectangles in the page's own px for a desk and for a phone held sideways, for the
// page, the stage (scene.tsx `nearScene`) and the tests alike.
//
// A page is a place on the line seen from beside the train: the land and her own train on the far rail over it, and what
// can be taken on the deck's planks, its price on the deck's edge. The measures are those of the page as it was drawn,
// 1728 by 934 and 844 by 390; a page goes with its height, and a row with its width.

import type { DesignBox, Rect } from "../../../packages/shell/src/game.ts";
import { CARD_ASPECT } from "./clopper.tsx";
import type { LeverPlace } from "./layout.tsx";
import { LEVER, leverPlace } from "./layout.tsx";
import { phoneLeverPlace } from "./phone/fight.tsx";
import { BAR_H as PHONE_BAR, FOOT, GAP, TAP, clamp01, lerp, textW, wrap } from "./phone/rect.tsx";
import type { TextPx } from "./text.ts";
import { DRAWN_PX, grownPx, triedFrom } from "./text.ts";

/** The run bar's height on a desk (chart.tsx draws it so). */
export const DESK_BAR = 36;

const DRAWN = { desk: { w: 1728, h: 934 }, phone: { w: 844, h: 390 } } as const;

/** The flatcar's picture: its width over its height, and how far down it the planks end toward whoever looks, as a share of its width. */
export const FLATCAR = { aspect: 1852 / 415, planks: 85 / 1852 } as const;

export type Near = {
  readonly phone: boolean;
  /** How large the page is drawn beside its drawing, by its height and by its width. */
  readonly s: number;
  readonly u: number;
  /** The page's first px under the bar. */
  readonly top: number;
  /** The least a finger's press is on a phone, and the least its words are read at: 44 and 11 px as they meet it, more of the page's own where the window draws that smaller. */
  readonly tap: number;
  readonly least: number;
  /** The far rail's row, and the front of her engine on it with the most its length may be. */
  readonly rail: number;
  readonly train: { readonly x: number; readonly engine: number };
};

export function nearOf(box: DesignBox): Near {
  const { w, h } = box.size;
  const phone = box.form === "phone";
  const of = DRAWN[phone ? "phone" : "desk"];
  const [s, u] = [h / of.h, w / of.w];
  const drawn = Math.min(1, box.scale);
  const floors = { tap: TAP / drawn, least: 11 / drawn };
  return phone ? { phone, s, u, ...floors, top: PHONE_BAR, rail: Math.round(PHONE_BAR + 70 * s), train: { x: 14, engine: 233 * s } } : { phone, s, u, ...floors, top: DESK_BAR, rail: Math.round(292 * s), train: { x: 36 * u, engine: 452 * s } };
}

/** The flatcar's picture with its planks' edge at `deck`, across the whole window. */
export function carAt(box: DesignBox, deck: number): Rect {
  const { left, right } = box.bleed ?? { left: 0, right: 0 };
  const w = (box.size.w + left + right) * 1.066;
  return { x: (box.size.w + right - left - w) / 2, y: deck - w * FLATCAR.planks, w, h: w / FLATCAR.aspect };
}

/**
 * The lever as the way on: where a fight's stands, on every page. `r`: its casting, which nothing that is read or pressed
 * goes under.
 */
export function leverAt(box: DesignBox): LeverPlace & { readonly r: Rect } {
  const place = box.form === "phone" ? phoneLeverPlace(box.size) : leverPlace(box.size);
  const { k, hub } = place;
  return { ...place, r: { x: hub.x - LEVER.left * k, y: hub.y - LEVER.top * k, w: (LEVER.left + LEVER.right) * k, h: (LEVER.top + LEVER.foot) * k } };
}

// ---- the shop ----------------------------------------------------------------------------------------------------------

export type ShopLay = Near & {
  readonly deck: number;
  readonly car: Rect;
  /** Null where a phone has no room for her. */
  readonly trader: Rect | null;
  readonly cards: readonly Rect[];
  /** What a row of cards wider than its room scrolls in, or null: all of them stand. */
  readonly rolls: Rect | null;
  /** The middle of each card's price's top edge. */
  readonly prices: readonly { readonly x: number; readonly y: number }[];
  /** A fitting's plate on the car's side; in it its picture with the middle of its price's top edge under that, and beside them how far in its name and its words begin and how large both are. */
  readonly fittings: readonly { readonly r: Rect; readonly picture: Rect; readonly price: { readonly x: number; readonly y: number }; readonly words: number; readonly px: { readonly name: number; readonly words: number } }[];
  readonly remove: Rect;
  readonly sell: Rect;
  /** How far the car drops back while the way on is pointed at. */
  readonly back: number;
  /** Her card with what she has to spend on it, the whole of it: on the car beside the goods, and on a phone before the Cash Cow; null where she has no room either. */
  readonly purse: Rect | null;
};

/** What a fitting says on its plate. */
type Plate = { readonly name: string; readonly text: string };
/** A plate's own measures: its line of words over their size, what stands round them, its picture's column and the price under that, how tall and how wide. */
export const PLATE = {
  line: 1.18,
  desk: { top: 8, foot: 8, right: 10, border: 3, column: 118, price: 36, tag: 88, name: [24, 21, 18], words: [18, 17, 16, 15, 14, 13, 12] },
  phone: { top: 3, foot: 4, right: 5, border: 2, column: 65, price: 22, tag: 52, name: [14], words: [12, 11.5, 11] },
} as const;
type Measures = (typeof PLATE)["desk" | "phone"];
/** A letter of a plate's words over their size: `wrap` counts a wide one, and a plate is as large as its words need. */
const LETTER = 0.95;
/** How tall a plate `w` wide is with `f` on it, its words at `px` and its picture's column `column` wide. */
function plateNeeds(f: Plate, w: number, px: number, m: Measures, column: number = m.column, name: number = m.name[0]): number {
  const inner = w - column - m.right - 2 * m.border;
  return m.top + 1.05 * name * wrap(f.name, name, inner, "caps").lines + 3 + wrap(f.text, px * LETTER, inner).lines * px * PLATE.line + m.foot + 2 * m.border;
}
/** Its picture and its price in a plate `h` tall. */
const onPlate = (h: number, m: Measures, column: number, name: number, words: number, price: number = m.price) => ({
  picture: { x: m.border + 4, y: m.border + 2, w: column - 10, h: h - price - 2 * m.border - 6 },
  // A price of two figures (`tag` wide) hangs over the plate's edge in a narrow window before it touches a word.
  price: { x: m.border + Math.min(column / 2, column - m.tag / 2), y: h - price - m.border - 2 },
  words: column,
  px: { name, words },
});

/** The name on a phone's plate over words of `px`, which are drawn at `drawn`: it grows with them. */
const phoneName = (px: number, drawn: number): number => PLATE.phone.name[0] + Math.max(0, px - drawn);

/** The gap between two plates, and the least a phone's stands tall: a finger presses it, and it has a picture over a price. */
const [PLATES, PLATE_LEAST] = [5, 68];
/**
 * A phone's fittings one under another in `room`: the column no wider than their words need at 12 px, each row as tall as
 * its own words; where they fit at no width, they are set at the least a phone's words are read at.
 * Regression (every fitting looked at in the shop, 2026-12-23): the last lines of 28 of the 46 were cut on the lowest phone.
 */
function phonePlates(fittings: readonly Plate[], room: number, sizes: readonly number[], drawn: number): { readonly w: number; readonly px: number; readonly h: readonly number[] } {
  const least = Math.min(PLATE_LEAST, room / Math.max(1, fittings.length) - 3);
  const at = (w: number, px: number) => {
    const need = fittings.map((f) => Math.max(least, plateNeeds(f, w, px, PLATE.phone, PLATE.phone.column, phoneName(px, drawn))));
    const free = room - need.reduce((a, b) => a + b + 3, 0);
    return { w, px, free, h: need.map((h) => h + Math.max(0, Math.min(8, free / need.length))) };
  };
  for (const px of sizes) for (let w = 204; w <= 330; w += 6) if (at(w, px).free >= 0) return at(w, px);
  return at(330, sizes.at(-1)!);
}
/** The least a card's words are read at on a phone's shelf: narrower, the row scrolls; and the least it stands over the fittings, which else stand beside it. `larger`: under it no fitting's words grow, for the cards' own would fall (ticket.tsx `PICTURE_LARGER`). */
const PHONE_CARD = { w: 112, h: 148, larger: 170 } as const;

function phoneShop(box: DesignBox, cards: number, fittings: readonly Plate[], tx: TextPx): ShopLay {
  const near = nearOf(box);
  const { w, h } = box.size;
  const { r: lever } = leverAt(box);
  // Everything of hers ends before the lever; over it stand the two ways to thin the deck.
  const [x0, to, top, foot] = [8, lever.x - 8, near.top + 6, h - FOOT - 2];
  const side = { x: lever.x, w: w - GAP - lever.x };
  const remove = { ...side, y: top, h: Math.max(46, near.tap) };
  const sell = { ...side, y: remove.y + remove.h + 4, h: near.tap };
  const drawn = PLATE.phone.words.map((px) => Math.max(px, near.least));
  const sizes = triedFrom(drawn, tx);
  const nameOver = (px: number): number => phoneName(px, drawn[0]!);
  // The price at each card's foot, and the one on each plate.
  const [tag, price] = [grownPx(24, 15.5, tx), grownPx(PLATE.phone.price, 14, tx)];
  const over = lever.y - (sell.y + sell.h);
  const row = (width: number, tall: number) => Array.from({ length: cards }, (_, i): Rect => ({ x: x0 + i * (width + 4), y: top, w: width, h: tall }));
  const laid = (all: readonly Rect[], tall: number) => ({ ...near, deck: top + tall + 2, car: carAt(box, top + tall + 2), cards: all, prices: all.map((r) => ({ x: r.x + r.w / 2, y: top + tall - 3 })), remove, sell, purse: over < 60 ? null : { x: remove.x + 5, y: sell.y + sell.h + 5, w: Math.min(84, over + 12) * CARD_ASPECT, h: Math.min(84, over + 12) }, trader: over < 60 ? null : { x: w - 196, y: lever.y - over + 4, w: 190, h: 88 }, back: 34 * near.s });
  const fits = (to - x0 - 4 * (cards - 1)) / Math.max(1, cards);
  // The fittings under the cards on the car's side, as tall as the words of the longest need.
  const across = (to - x0 - PLATES * (fittings.length - 1)) / Math.max(1, fittings.length);
  const needs = (px: number): number => Math.max(PLATE_LEAST, ...fittings.map((f) => plateNeeds(f, across, px, PLATE.phone, PLATE.phone.column, nameOver(px))));
  for (const px of sizes) {
    const tall = fittings.length === 0 ? 0 : needs(px);
    // A larger price first takes the 3 px that part it from the plates.
    const ch = Math.min(236, foot - tall - Math.max(24, tag - 3) - top);
    if (ch < (px > drawn[0]! ? PHONE_CARD.larger : PHONE_CARD.h) || fits < PHONE_CARD.w - 4) continue;
    const y = foot - tall;
    return { ...laid(row(Math.min(150, fits), ch), ch), rolls: null, fittings: fittings.map((_, i) => ({ r: { x: x0 + i * (across + PLATES), y, w: across, h: tall }, ...onPlate(tall, PLATE.phone, PLATE.phone.column, nameOver(px), px, price) })) };
  }
  // Too low for both: one under another beside the cards, whose row scrolls where it is wider than what is left; the next one then stands half in sight.
  const plates = phonePlates(fittings, foot - top, sizes, drawn[0]!);
  const fx = to - plates.w;
  const room = (fittings.length === 0 ? to : fx - 6) - x0;
  const beside = (room - 4 * (cards - 1)) / Math.max(1, cards);
  const rolls = beside < PHONE_CARD.w;
  const ch = Math.min(236, foot - tag - top);
  const all = row(rolls ? room / Math.max(1.5, Math.floor(room / (PHONE_CARD.w + 4) - 0.5) + 0.5) - 4 : Math.min(150, beside), ch);
  return {
    ...laid(all, ch),
    rolls: rolls ? { x: 0, y: top - 2, w: fx - 4, h: foot - top + 2 } : null,
    fittings: plates.h.map((tall, i) => ({ r: { x: fx, y: top + plates.h.slice(0, i).reduce((a, b) => a + b + 3, 0), w: plates.w, h: tall }, ...onPlate(tall, PLATE.phone, PLATE.phone.column, nameOver(plates.px), plates.px, price) })),
  };
}

export function shopLay(box: DesignBox, cards: number, fittings: readonly Plate[], tx: TextPx = DRAWN_PX): ShopLay {
  const near = nearOf(box);
  if (near.phone) return phoneShop(box, cards, fittings, tx);
  const { w, h } = box.size;
  const { s, u } = near;
  const m = PLATE.desk;
  // A window as narrow as it is tall has narrower plates on the car's side, and the deck stands higher for more lines of them.
  const deck = Math.round((646 - 42 * clamp01((s - u) / 0.2)) * s);
  const x0 = 40 * u;
  // Cards 200 wide and 12 between them; never wider than drawn beside the page's height, and her face is clear beside them.
  const share = Math.min(1.12 * s, (w - 230 * s - x0) / (cards * 212 - 12));
  const row = Array.from({ length: cards }, (_, i): Rect => ({ x: x0 + i * 212 * share, y: deck - 306 * s, w: 200 * share, h: 306 * s }));
  const ends = x0 + (cards * 212 - 12) * share;
  const press = Math.max(TAP, 54 * s);
  const button = { y: h - 16 * s - press, h: press };
  // The fittings hang on the car's side between the cards' prices and the row under them, and end before the lever.
  const [from, foot, apart] = [deck + 12 * s + 46, button.y - 12 * s, 14 * u];
  const to = leverAt(box).r.x - 14 * s;
  const pw = Math.min(500 * s, (to - x0 - apart * (fittings.length - 1)) / Math.max(1, fittings.length));
  const column = Math.min(m.column * s, pw * 0.36);
  // As large as they have room for, the words before the names over them.
  const names = triedFrom(m.name.map((n) => Math.max(16, Math.round(n * s))), tx);
  const sizes = triedFrom(m.words, tx).flatMap((words) => names.map((name) => ({ words, name })));
  const px = sizes.find((p) => fittings.every((f) => plateNeeds(f, pw, p.words, m, column, p.name) <= foot - from)) ?? { words: 11, name: 16 };
  const sell = { x: x0 + 344 * s, ...button, w: 204 * s };
  // Her card stands on the deck beside what it pays for, its foot where theirs are.
  const purse = { x: ends + 24 * s, y: row[0]!.y + row[0]!.h - (118 * s) / CARD_ASPECT, w: 118 * s, h: (118 * s) / CARD_ASPECT };
  return {
    ...near,
    deck,
    car: carAt(box, deck),
    trader: { x: Math.max(w - 1038 * s, ends - 440 * s), y: deck - 432 * s, w: 990 * s, h: 459 * s },
    cards: row,
    rolls: null,
    prices: row.map((r) => ({ x: r.x + r.w / 2, y: deck + 12 * s })),
    fittings: fittings.map((_, i) => ({ r: { x: x0 + i * (pw + apart), y: from, w: pw, h: foot - from }, ...onPlate(foot - from, m, column, px.name, px.words, grownPx(m.price, 24, tx)) })),
    remove: { x: x0, ...button, w: 326 * s },
    sell,
    purse,
    back: 90 * s,
  };
}

// ---- her deck laid out on the car --------------------------------------------------------------------------------------

/** What the deck is laid out for: the shop's car cleared for it, or the engine shed's bench. */
export type BenchFor = "shop" | "shed";

export type BenchLay = Near & {
  readonly deck: number;
  readonly car: Rect;
  readonly face: { readonly w: number; readonly h: number };
  /** How many stand in a row, and the rows all of them take. */
  readonly per: number;
  readonly rows: number;
  /** Each card's place; in a row or rows that roll, in the room they roll in. */
  readonly cards: readonly Rect[];
  /** The room they roll in, and which way; null: every one of them stands on the page. */
  readonly rolls: { readonly r: Rect; readonly along: boolean; readonly length: number } | null;
  readonly title: { readonly x: number; readonly y: number; readonly px: number; readonly beside: boolean };
  readonly back: Rect;
  /** How far the cards may go to the right: the page's own edge, or before the lever. */
  readonly to: number;
};

/** The most kinds one row holds, and as many again two rows at the same width; and beside the lever. */
const ONE_ROW = { alone: 7, lever: 6 } as const;
/** The least a card is read at where more than two such rows are asked for, in px of the page as drawn; and the least on any page. */
const LEAST = { drawn: 150, any: 120 } as const;

/** What the cards make room for. `feet`: something stands under each of them. `lever`: the page's way on is the lever, whose place is kept while it is not there yet as well. */
export type Beside = { readonly feet?: boolean; readonly lever?: boolean };

export function benchLay(box: DesignBox, n: number, what: BenchFor, by: Beside = {}): BenchLay {
  const near = nearOf(box);
  const { w, h } = box.size;
  const { s, u } = near;
  const { feet = false, lever = false } = by;
  if (near.phone) {
    const f = clamp01((h - 300) / 90);
    const { tap } = near;
    const y = h - tap - FOOT - 2;
    const deck = Math.round(y - lerp(4, 18, f)) + (what === "shed" ? 4 : 0);
    const top = Math.round(lerp(84, what === "shed" ? 114 : 118, f));
    const [x0, gap] = [8, 5];
    const to = (lever ? leverAt(box).r.x : w) - x0;
    const fits = (to - x0 - (n - 1) * gap) / Math.max(1, n);
    const stand = fits >= 108;
    // A row that rolls shows the next card half: as many as stand at 110 px or more, and a half.
    const some = Math.floor(to / (110 + gap) - 0.5) + 0.5;
    const cw = stand ? Math.min(150, fits) : to / some - gap;
    const from = stand ? (x0 + to - n * cw - (n - 1) * gap) / 2 : x0;
    // `feet`: what each card pays hangs under it, over BACK's row.
    const face = { w: cw, h: (feet ? Math.min(deck, y - 24) : deck) - top };
    return {
      ...near,
      deck,
      car: carAt(box, deck),
      face,
      per: Math.max(1, n),
      rows: 1,
      cards: Array.from({ length: n }, (_, i): Rect => ({ x: from + i * (cw + gap), y: stand ? top : 24, ...face })),
      rolls: stand ? null : { r: { x: 0, y: top - 24, w: lever ? to + 4 : w, h: deck - top + 24 + 34 }, along: true, length: 2 * x0 + n * cw + (n - 1) * gap },
      title: { x: 12, y: near.top + lerp(4, 10, f), px: Math.round(lerp(22, 30, f)), beside: true },
      back: { x: 14, y, w: 84, h: tap },
      to,
    };
  }
  const deck = Math.round((what === "shed" ? 838 : 790) * s);
  const most = lever ? ONE_ROW.lever : ONE_ROW.alone;
  const [x0, gap] = [34 * u, (n > most || lever ? 12 : 16) * u];
  const to = lever ? leverAt(box).r.x - 14 * s : w - x0;
  const room = to - x0;
  const full = (room - (most - 1) * gap) / most;
  const least = Math.max(LEAST.any, LEAST.drawn * s);
  const per = n <= most ? Math.max(1, n) : n <= 2 * most ? most : Math.max(most, Math.floor((room + gap) / (least + gap)));
  const cw = n <= most ? Math.min(236 * s, (room - (per - 1) * gap) / per) : n <= 2 * most ? Math.min(236 * s, full) : (room - (per - 1) * gap) / per;
  const rows = Math.ceil(n / per);
  const one = (what === "shed" ? 356 : 330) * s;
  // Two rows stand lower, the second on the deck and the first over it, and the page goes on over them. `feet`: what each
  // card pays stands under it, and a row keeps clear of those over it.
  const apart = feet ? Math.max(43, 46 * s) : 22 * s;
  const ch = rows === 1 ? one : (598 * s - apart) / 2;
  const face = { w: cw, h: ch };
  const roll = rows > 2;
  // Rows that roll stand as high in the shed as in the shop: the heads of the third are in sight there too.
  const top = rows === 1 ? deck - ch : (roll ? 790 * s : deck) - 2 * ch - apart;
  const rowW = (r: number) => Math.min(per, n - r * per) * (cw + gap) - gap;
  const head = 26 * s;
  const cards = Array.from({ length: n }, (_, i): Rect => {
    const r = Math.floor(i / per);
    // A last row of a few stands from the left, under those before it, but one row alone stands in the middle.
    const from = rows === 1 ? (x0 + to - rowW(0)) / 2 : x0;
    return { x: from + (i % per) * (cw + gap), y: (roll ? head : top) + r * (ch + apart), ...face };
  });
  return {
    ...near,
    deck,
    car: carAt(box, deck),
    face,
    per,
    rows,
    cards,
    // It ends over the row BACK stands in, the heads of the third row in sight; under the last row there is room for the button that takes a card.
    rolls: roll ? { r: { x: 0, y: top - head, w: lever ? to + 6 * s : w, h: h - 82 * s - top + head }, along: false, length: head + rows * (ch + apart) + 40 * s } : null,
    title: rows === 1 && what === "shop" ? { x: 40 * u, y: 348 * s, px: Math.round(68 * s), beside: true } : { x: 30 * u, y: 58 * s, px: Math.round(62 * s), beside: false },
    back: { x: 44 * u, y: h - 70 * s, w: 132 * s, h: 52 * s },
    to,
  };
}

/**
 * How far a button hung by its left edge at `x` goes back to stand in the middle under it, all of it on a page `w` wide
 * whatever its words: a `translate`, whose own 100% is the button's width.
 * Regression (the look at the stops, 2026-12-23): SELL CALVING SEASON under the first card ran 57 px off the page's left.
 */
export const middleIn = (x: number, w: number): string => `clamp(${8 - x}px, -50%, calc(${w - 8 - x}px - 100%)) 0`;

/** Her train on a page's far rail: the rail's row, the front of her engine, and the most its length may be. */
type OnRail = { readonly rail: number; readonly x: number; readonly w: number };

/** Her deck laid out, for what stands behind it: how many kinds, what they make room for, and their head. */
export type Laying = { readonly n: number; readonly by: Beside; readonly head: Head };

/** What stands at the head of her deck laid out: its title, what it costs beside that, and the line under it, which a phone has beside it. */
export type Head = { readonly title: string; readonly price: boolean; readonly under?: string | undefined };

/** Where the head of a bench ends, along the page. */
function headEnd(l: BenchLay, head: Head): number {
  const title = l.title.x + textW(head.title.length, l.title.px, "caps") + (head.price ? 2.4 * l.title.px : 0);
  return title + (l.phone && head.under !== undefined ? textW(head.under.length, 12.5) + 24 : 0);
}

/**
 * Where her engine stands behind `n` kinds of her deck laid out so high that they would leave its funnel and its cab's roof
 * alone in sight, as they are on a phone and in two rows: past their head, as large as the room over the cards has the
 * whole of it, wheels and rail. `long`: her engine's length over its height. Null: one row on a desk, over which she
 * stands as ever.
 * Regressions (two looks, 2026-12-23): the funnel and the roof stood on the cards as if they were theirs, and on a phone
 * REMOVE A CARD lay across her engine and Daisy; then the cards cut her whole train off at the wheels.
 */
export function overCards(box: DesignBox, n: number, what: BenchFor, by: Beside, head: Head, long: number): OnRail | null {
  const l = benchLay(box, n, what, by);
  if (n === 0 || (!l.phone && l.rows === 1)) return null;
  const cards = l.rolls === null ? l.cards[0]!.y : l.rolls.r.y + l.cards[0]!.y;
  const rail = cards - (l.phone ? 3 : 10 * l.s);
  const tall = rail - l.top - (l.phone ? 2 : 6 * l.s);
  return { rail, x: headEnd(l, head) + (l.phone ? 12 : 30 * l.s), w: tall * long };
}

/** The rail's row inside the engine shed, and her engine on it: its front and its length. */
export function shedLay(box: DesignBox): OnRail {
  const { s, u, phone } = nearOf(box);
  return phone ? { rail: PHONE_BAR + 178 * s, x: 150 * u, w: 1164 * 0.4 * s } : { rail: 470 * s, x: 250 * u, w: Math.min(1164 * 0.94 * s, box.size.w - 280 * u) };
}

// ---- the station -------------------------------------------------------------------------------------------------------

/** What stands on the platform, from the left: its width and height as drawn, and how large it stands on a desk's page and on a phone's. The first and the last are what she can take. */
export const ON_PLATFORM = {
  tower: { w: 344, h: 480, desk: 1, phone: 0.42 },
  shelter: { w: 680, h: 410, desk: 0.98, phone: 0.47 },
  reader: { w: 132, h: 440, desk: 0.95, phone: 0.44 },
  shed: { w: 472, h: 412, desk: 0.97, phone: 0.44 },
} as const;
export type Stands = keyof typeof ON_PLATFORM;

export type StationLay = Near & {
  /** The platform's edge toward whoever looks, and how far behind it its stones go. */
  readonly deck: number;
  readonly deep: number;
  readonly at: { readonly [K in Stands]: Rect };
  /** Each of the two she can take, from the top of what stands there to the foot of its words, and those words' place in it. */
  readonly ways: { readonly [K in "rest" | "study"]: { readonly r: Rect; readonly plate: Rect; readonly px: number } };
};

const DRAWN_AT = { desk: { deck: 800, deep: 46, stands: 15, edge: 30, plate: { w: 330, h: 84, y: 836, px: 29 } }, phone: { deck: 318, deep: 20, stands: 7, edge: 8, plate: { w: 192, h: 50, y: 334, px: 17 } } } as const;

export function stationLay(box: DesignBox): StationLay {
  const near = nearOf(box);
  const { w, h } = box.size;
  const form = near.phone ? "phone" : "desk";
  const of = DRAWN_AT[form];
  // As large as the page's height and its width both allow; what is left of the width lies between them.
  const k = Math.min(near.s, near.u);
  const tall = Math.max(near.phone ? TAP : 0, of.plate.h * near.s);
  const y = near.phone ? h - FOOT - tall : of.plate.y * near.s;
  const deck = Math.round(near.phone ? y - (of.plate.y - of.deck) * near.s : of.deck * near.s);
  const feet = deck - of.stands * k;
  const edge = of.edge * near.u;
  const size = (n: Stands) => ({ w: ON_PLATFORM[n].w * ON_PLATFORM[n][form] * k, h: ON_PLATFORM[n].h * ON_PLATFORM[n][form] * k });
  const plate = of.plate.w * k;
  // The two she can take stand at the page's two sides, each over its own words; the rest between them.
  const [tower, shed, shelter, reader] = [size("tower"), size("shed"), size("shelter"), size("reader")];
  const [rest, study] = [Math.max(plate, tower.w), Math.max(plate, shed.w)];
  const [from, to] = [edge + (rest + tower.w) / 2, w - edge - (study + shed.w) / 2];
  const gap = (to - from - shelter.w - reader.w) / 3;
  const stand = (r: { readonly w: number; readonly h: number }, x: number): Rect => ({ x, y: feet - r.h, ...r });
  const at = { tower: stand(tower, from - tower.w), shelter: stand(shelter, from + gap), reader: stand(reader, to - gap - reader.w), shed: stand(shed, to) };
  const way = (left: number, wide: number, top: number) => ({ r: { x: left, y: top, w: wide, h: y + tall - top }, plate: { x: (wide - plate) / 2, y: y - top, w: plate, h: tall }, px: Math.max(near.phone ? 14 : 20, of.plate.px * k) });
  return { ...near, deck, deep: of.deep * k, at, ways: { rest: way(edge, rest, at.tower.y), study: way(w - edge - study, study, at.shed.y) } };
}
