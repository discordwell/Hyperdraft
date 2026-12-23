// Where everything stands on the pages whose things lie on a flatcar drawn close by along the page's foot: the Cash
// Cow's shop, her deck laid out there to have a card taken or sold, and the engine shed; and the station, whose platform
// runs there in the car's place. Pure: rectangles in the page's own px for a desk and for a phone held sideways, for the
// page, the stage (scene.tsx `nearScene`) and the tests alike.
//
// A page is a place on the line seen from beside the train: the land and her own train on the far rail over it, and what
// can be taken on the deck's planks, its price on the deck's edge. The measures are those of the page as it was drawn,
// 1728 by 934 and 844 by 390; a page goes with its height, and a row with its width.

import type { DesignBox, Rect } from "../../../packages/shell/src/game.ts";
import { BAR_H as PHONE_BAR, FOOT, TAP, clamp01, lerp, textW, wrap } from "./phone/rect.tsx";

/** Her card's width over its height (clopper.tsx). */
export const CARD_ASPECT = 428 / 270;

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

// ---- the shop ----------------------------------------------------------------------------------------------------------

export type ShopLay = Near & {
  readonly deck: number;
  readonly car: Rect;
  readonly trader: Rect;
  readonly cards: readonly Rect[];
  /** What a row of cards wider than its room scrolls in, or null: all of them stand. */
  readonly rolls: Rect | null;
  /** The middle of a price's top edge, for each card and each fitting. */
  readonly prices: readonly { readonly x: number; readonly y: number }[];
  /** A fitting: all of it, its picture, the plate with its name and its words, and how large both are set on it. */
  readonly fittings: readonly { readonly r: Rect; readonly picture: Rect; readonly plate: Rect; readonly price: { readonly x: number; readonly y: number }; readonly px: { readonly name: number; readonly words: number } }[];
  readonly remove: Rect;
  readonly sell: Rect;
  readonly leave: Rect;
  /** Her card with what she has to spend on it, on the car's side; null where there is no room for it (a phone's bar says it close by). */
  readonly purse: Rect | null;
};

/** What a fitting says on its plate. */
type Plate = { readonly name: string; readonly text: string };
/** A plate's own measures: its line of words over their size, what stands round them on a desk (over them the price hangs in) and on a phone (at their left stand the picture and the price). */
export const PLATE = { line: 1.18, desk: { top: 24, foot: 6, border: 3 }, phone: { top: 3, foot: 4, left: 62, right: 5, border: 2, name: 15 } } as const;
/** A letter of a plate's words over their size: `wrap` counts a wide one, and a plate is as large as its words need. */
const LETTER = 0.95;
export const linesIn = (text: string, px: number, w: number): number => wrap(text, px * LETTER, w).lines;

/**
 * A phone's fittings one under another in `room`: the column no wider than their words need at 12 px, each row as tall as
 * its own words; where they fit at no width, they are set at 11 (`read`).
 * Regression (every fitting looked at in the shop, 2026-12-23): the last lines of 28 of the 46 were cut on the lowest phone.
 */
function phonePlates(fittings: readonly Plate[], room: number, read: number): { readonly w: number; readonly px: number; readonly h: readonly number[] } {
  const p = PLATE.phone;
  const least = Math.min(68, room / Math.max(1, fittings.length) - 3);
  const at = (w: number, px: number) => {
    const need = fittings.map((f) => Math.max(least, p.top + p.name + linesIn(f.text, px, w - p.left - p.right - 2 * p.border) * px * PLATE.line + p.foot + 2 * p.border));
    const free = room - need.reduce((a, b) => a + b + 3, 0);
    return { w, px, free, h: need.map((h) => h + Math.max(0, Math.min(8, free / need.length))) };
  };
  for (const px of [12, read]) for (let w = 204; w <= 330; w += 6) if (at(w, px).free >= 0) return at(w, px);
  return at(330, 11);
}
/** The least a card's words are read at on a phone's shelf: narrower, the row scrolls. */
const PHONE_CARD = 112;

export function shopLay(box: DesignBox, cards: number, fittings: readonly Plate[]): ShopLay {
  const near = nearOf(box);
  const { w, h } = box.size;
  const { s, u } = near;
  if (near.phone) {
    const { tap } = near;
    const y = h - tap - FOOT - 4;
    const top = near.top + 6;
    const ch = Math.min(218 + Math.max(0, h - 390) * 0.5, y - 18 - top);
    const deck = top + ch + 2;
    const plates = phonePlates(fittings, y - 6 - top, near.least);
    const fx = w - 6 - plates.w;
    const room = (fittings.length === 0 ? w - 8 : fx - 6) - 8;
    const fits = (room - 4 * (cards - 1)) / Math.max(1, cards);
    // Where the row scrolls, the next card stands half in sight.
    const rolls = fits < PHONE_CARD;
    const cw = rolls ? room / (Math.floor(room / (PHONE_CARD + 4)) - 0.5) - 4 : Math.min(150, fits);
    const row = Array.from({ length: cards }, (_, i): Rect => ({ x: 8 + i * (cw + 4), y: top, w: cw, h: ch }));
    return {
      ...near,
      deck,
      car: carAt(box, deck),
      trader: { x: 0.47 * w, y: h - 100, w: 215, h: 100 },
      cards: row,
      rolls: rolls ? { x: 0, y: top - 2, w: fx - 4, h: deck + 18 - top + 2 } : null,
      prices: row.map((r) => ({ x: r.x + r.w / 2, y: deck - 5 })),
      fittings: fittings.map((_, i) => {
        const r = { x: fx, y: top + plates.h.slice(0, i).reduce((a, b) => a + b + 3, 0), w: plates.w, h: plates.h[i]! };
        return { px: { name: 14, words: plates.px }, r, picture: { x: 6, y: 2, w: 46, h: Math.min(46, r.h - 22) }, plate: { x: 0, y: 0, w: r.w, h: r.h }, price: { x: fx + 30, y: r.y + r.h - 22 } };
      }),
      remove: { x: 12, y, w: 184, h: tap },
      sell: { x: 206, y, w: 124, h: tap },
      leave: { x: w - 96, y, w: 84, h: tap },
      purse: null,
    };
  }
  // The row's shares: cards 200 and fittings 190 wide, 12 and 10 between them and 24 between the two; never wider than drawn beside the page's height.
  const [x0, right] = [40 * u, 26 * u];
  const share = Math.min(1.12 * s, (w - x0 - right) / (cards * 212 - 12 + 24 + Math.max(0, fittings.length * 200 - 10)));
  const cw = 200 * share;
  const [fw, fx] = [190 * share, w - right - (fittings.length * 200 - 10) * share];
  const [tall, from] = [150 * s, 34 * s];
  const side = Math.max(3, Math.round(16 * s - 6));
  const inner = fw - 2 * (side + PLATE.desk.border);
  const name = Math.max(15, Math.round(21 * s));
  const need = (f: Plate, px: number): number => PLATE.desk.top * s + 1.05 * name * wrap(f.name, name, inner, "caps").lines + 4 + linesIn(f.text, px, inner) * px * PLATE.line + PLATE.desk.foot + 2 * PLATE.desk.border;
  // All their words are one size, and a plate is as tall as its own need. The last place has LEAVE under it, so what has the
  // least to say hangs there; the others go down to the page's foot, and the deck stands higher where that is not enough.
  // Regression (the look at the stops, 2026-12-23): cut to one height over LEAVE, the longest was set at 12.6 px of the
  // 16 every page has, and half of most plates was empty.
  const px = Math.max(12.5 / box.scale, 16 * s);
  const least = fittings.reduce((at, f, i) => (need(f, px) < need(fittings[at]!, px) ? i : at), fittings.length - 1);
  const slot = (i: number): number => (i === least ? fittings.length - 1 : i === fittings.length - 1 ? least : i);
  const foot = (i: number): number => h - (i === least ? 74 : 12) * s;
  const low = 646 * s;
  const deck = Math.round(Math.max(low - 44 * s, Math.min(low, ...fittings.map((f, i) => foot(i) - from - need(f, px)))));
  const plates = fittings.map((f, i) => {
    const most = foot(i) - deck - from;
    const words = [px, 0.93 * px, 0.86 * px, 0.8 * px].find((x) => need(f, x) <= most) ?? 11 / box.scale;
    return { words, h: Math.min(most, need(f, words)) };
  });
  const row = Array.from({ length: cards }, (_, i): Rect => ({ x: x0 + i * 212 * share, y: deck - 306 * s, w: cw, h: 306 * s }));
  const sell = { x: 48 * u + 350 * s, y: 812 * s, w: 204 * s, h: 58 * s };
  const until = (fittings.length === 0 ? w - 36 * u - 140 * s : fx) - 28 * s;
  const purse = Math.min(196 * s, until - (sell.x + sell.w + 28 * s));
  return {
    ...near,
    deck,
    car: carAt(box, deck),
    // In a narrow window she stands further along, her face clear of the cards.
    trader: { x: Math.max(w - 1038 * s, Math.min(w - 930 * s, x0 + cards * 212 * share - 440 * s)), y: deck - 432 * s, w: 990 * s, h: 459 * s },
    cards: row,
    rolls: null,
    prices: row.map((r) => ({ x: r.x + r.w / 2, y: deck + 12 * s })),
    fittings: plates.map((plate, i) => {
      const r = { x: fx + slot(i) * 200 * share, y: deck - tall, w: fw, h: tall + from + plate.h };
      const pw = Math.min(fw * 0.88, tall);
      return { r, picture: { x: (fw - pw) / 2, y: 0, w: pw, h: tall }, px: { name, words: plate.words }, plate: { x: 0, y: tall + from, w: fw, h: plate.h }, price: { x: r.x + fw / 2, y: deck + 12 * s } };
    }),
    remove: { x: 48 * u, y: 812 * s, w: 326 * s, h: 58 * s },
    sell,
    purse: purse < 120 * s ? null : { x: until - purse, y: sell.y + sell.h - purse / CARD_ASPECT, w: purse, h: purse / CARD_ASPECT },
    leave: { x: w - 36 * u - 140 * s, y: h - 70 * s, w: 140 * s, h: 54 * s },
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
  /** Where a way on stands, for a page that has one beside or in place of BACK. */
  readonly on: Rect;
};

/** The most kinds one row holds, and as many again two rows at the same width. */
const ONE_ROW = 7;
/** The least a card is read at where more than two such rows are asked for, in px of the page as drawn; and the least on any page. */
const LEAST = { drawn: 150, any: 120 } as const;

export function benchLay(box: DesignBox, n: number, what: BenchFor, feet = false): BenchLay {
  const near = nearOf(box);
  const { w, h } = box.size;
  const { s, u } = near;
  if (near.phone) {
    const f = clamp01((h - 300) / 90);
    const { tap } = near;
    const y = h - tap - FOOT - 2;
    const deck = Math.round(y - lerp(4, 18, f)) + (what === "shed" ? 4 : 0);
    const top = Math.round(lerp(84, what === "shed" ? 114 : 118, f));
    const [x0, gap] = [8, 5];
    const fits = (w - 2 * x0 - (n - 1) * gap) / Math.max(1, n);
    const stand = fits >= 108;
    // A row that rolls shows the next card half: as many as stand at 110 px or more, and a half.
    const some = Math.floor((w - x0) / (110 + gap) - 0.5) + 0.5;
    const cw = stand ? Math.min(150, fits) : (w - x0) / some - gap;
    const from = stand ? (w - n * cw - (n - 1) * gap) / 2 : x0;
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
      rolls: stand ? null : { r: { x: 0, y: top - 24, w, h: deck - top + 24 + 34 }, along: true, length: 2 * x0 + n * cw + (n - 1) * gap },
      title: { x: 12, y: near.top + lerp(4, 10, f), px: Math.round(lerp(22, 30, f)), beside: true },
      back: { x: 14, y, w: 84, h: tap },
      on: { x: w - 98, y, w: 84, h: tap },
    };
  }
  const deck = Math.round((what === "shed" ? 838 : 790) * s);
  const [x0, gap] = [34 * u, (n > ONE_ROW ? 12 : 16) * u];
  const room = w - 2 * x0;
  const seven = (room - 6 * gap) / ONE_ROW;
  const least = Math.max(LEAST.any, LEAST.drawn * s);
  const per = n <= ONE_ROW ? Math.max(1, n) : n <= 2 * ONE_ROW ? ONE_ROW : Math.max(ONE_ROW, Math.floor((room + gap) / (least + gap)));
  const cw = n <= ONE_ROW ? Math.min(236 * s, (room - (per - 1) * gap) / per) : n <= 2 * ONE_ROW ? seven : (room - (per - 1) * gap) / per;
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
    const from = rows === 1 ? (w - rowW(0)) / 2 : x0;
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
    rolls: roll ? { r: { x: 0, y: top - head, w, h: h - 82 * s - top + head }, along: false, length: head + rows * (ch + apart) + 40 * s } : null,
    title: rows === 1 && what === "shop" ? { x: 40 * u, y: 348 * s, px: Math.round(68 * s), beside: true } : { x: 30 * u, y: 58 * s, px: Math.round(62 * s), beside: false },
    back: { x: 44 * u, y: h - 70 * s, w: 132 * s, h: 52 * s },
    on: { x: w - 36 * u - 140 * s, y: h - 70 * s, w: 140 * s, h: 54 * s },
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
 * whole of it, its wheels just behind them. `long`: her engine's length over its height. Null: one row on a desk, over
 * which she stands as ever.
 * Regression (the look at the stops, 2026-12-23): the funnel and the roof stood on the cards as if they were theirs, and on
 * a phone REMOVE A CARD lay across her engine and Daisy.
 */
export function overCards(box: DesignBox, n: number, what: BenchFor, head: Head, long: number): OnRail | null {
  const l = benchLay(box, n, what);
  if (n === 0 || (!l.phone && l.rows === 1)) return null;
  const cards = l.rolls === null ? l.cards[0]!.y : l.rolls.r.y + l.cards[0]!.y;
  const tall = (cards - l.top - (l.phone ? 4 : 10 * l.s)) / 0.9;
  return { rail: cards + 0.1 * tall, x: headEnd(l, head) + (l.phone ? 12 : 30 * l.s), w: tall * long };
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
