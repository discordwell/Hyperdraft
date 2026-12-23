// Where everything stands on the pages whose things lie on a flatcar drawn close by along the page's foot: the Cash
// Cow's shop, her deck laid out there to have a card taken or sold, and the engine shed. Pure: rectangles in the page's own
// px for a desk and for a phone held sideways, for the page, the stage (scene.tsx `nearScene`) and the tests alike.
//
// A page is a place on the line seen from beside the train: the land and her own train on the far rail over it, and what
// can be taken on the deck's planks, its price on the deck's edge. The measures are those of the page as it was drawn,
// 1728 by 934 and 844 by 390; a page goes with its height, and a row with its width.

import type { DesignBox, Rect } from "../../../packages/shell/src/game.ts";
import { BAR_H as PHONE_BAR, FOOT, TAP, clamp01, lerp } from "./phone/rect.tsx";

/** The run bar's height on a desk (chart.tsx draws it so). */
export const DESK_BAR = 36;

const DRAWN = { desk: { w: 1728, h: 934 }, phone: { w: 844, h: 390 } } as const;

/** The flatcar's picture: its width over its height, and how far down it the planks end toward whoever looks, as a share of its width. */
const FLATCAR = { aspect: 1852 / 415, planks: 85 / 1852 } as const;

export type Near = {
  readonly phone: boolean;
  /** How large the page is drawn beside its drawing, by its height and by its width. */
  readonly s: number;
  readonly u: number;
  /** The page's first px under the bar. */
  readonly top: number;
  /** The far rail's row, and the front of her engine on it with the most its length may be. */
  readonly rail: number;
  readonly train: { readonly x: number; readonly engine: number };
};

export function nearOf(box: DesignBox): Near {
  const { w, h } = box.size;
  const phone = box.form === "phone";
  const of = DRAWN[phone ? "phone" : "desk"];
  const [s, u] = [h / of.h, w / of.w];
  return phone ? { phone, s, u, top: PHONE_BAR, rail: Math.round(PHONE_BAR + 70 * s), train: { x: 14, engine: 233 * s } } : { phone, s, u, top: DESK_BAR, rail: Math.round(292 * s), train: { x: 36 * u, engine: 452 * s } };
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
  /** A fitting: all of it, its picture and the plate with its words. */
  readonly fittings: readonly { readonly r: Rect; readonly picture: Rect; readonly plate: Rect; readonly price: { readonly x: number; readonly y: number } }[];
  readonly remove: Rect;
  readonly sell: Rect;
  readonly leave: Rect;
};

/** A phone's fitting is a row of a column: its plate as wide as this, whatever the phone. */
const PHONE_FITTING = 200;
/** The least a card's words are read at on a phone's shelf: narrower, the row scrolls. */
const PHONE_CARD = 112;

export function shopLay(box: DesignBox, cards: number, fittings: number): ShopLay {
  const near = nearOf(box);
  const { w, h } = box.size;
  const { s, u } = near;
  if (near.phone) {
    const y = h - TAP - FOOT - 4;
    const top = near.top + 6;
    const ch = Math.min(206 + Math.max(0, h - 390) * 0.5, y - 22 - top);
    const deck = top + ch + 2;
    const fx = w - 6 - PHONE_FITTING;
    const room = (fittings === 0 ? w - 8 : fx - 6) - 8;
    const fits = (room - 4 * (cards - 1)) / Math.max(1, cards);
    // Where the row scrolls, the next card stands half in sight.
    const rolls = fits < PHONE_CARD;
    const cw = rolls ? room / (Math.floor(room / (PHONE_CARD + 4)) - 0.5) - 4 : Math.min(150, fits);
    const row = Array.from({ length: cards }, (_, i): Rect => ({ x: 8 + i * (cw + 4), y: top, w: cw, h: ch }));
    const each = Math.min(76, (y - 6 - top) / Math.max(1, fittings));
    return {
      ...near,
      deck,
      car: carAt(box, deck),
      trader: { x: 0.47 * w, y: h - 106, w: 230, h: 107 },
      cards: row,
      rolls: rolls ? { x: 0, y: top - 2, w: fx - 4, h: deck + 18 - top + 2 } : null,
      prices: row.map((r) => ({ x: r.x + r.w / 2, y: deck - 8 })),
      fittings: Array.from({ length: fittings }, (_, i) => {
        const r = { x: fx, y: top + i * each, w: PHONE_FITTING, h: each - 3 };
        return { r, picture: { x: 6, y: 2, w: 46, h: Math.min(46, r.h - 22) }, plate: { x: 0, y: 0, w: r.w, h: r.h }, price: { x: fx + 30, y: r.y + r.h - 22 } };
      }),
      remove: { x: 12, y, w: 184, h: TAP },
      sell: { x: 206, y, w: 124, h: TAP },
      leave: { x: w - 96, y, w: 84, h: TAP },
    };
  }
  const deck = Math.round(664 * s);
  // The row's shares: cards 200 and fittings 190 wide, 12 and 10 between them and 24 between the two; never wider than drawn beside the page's height.
  const [x0, right] = [40 * u, 26 * u];
  const share = Math.min(1.12 * s, (w - x0 - right) / (cards * 212 - 12 + 24 + Math.max(0, fittings * 200 - 10)));
  const cw = 200 * share;
  const row = Array.from({ length: cards }, (_, i): Rect => ({ x: x0 + i * 212 * share, y: deck - 306 * s, w: cw, h: 306 * s }));
  const [fw, fx] = [190 * share, w - right - (fittings * 200 - 10) * share];
  const [tall, plate] = [150 * s, { from: 34 * s, h: Math.max(150 * s, 134) }];
  return {
    ...near,
    deck,
    car: carAt(box, deck),
    trader: { x: w - 1038 * s, y: deck - 432 * s, w: 990 * s, h: 459 * s },
    cards: row,
    rolls: null,
    prices: row.map((r) => ({ x: r.x + r.w / 2, y: deck + 12 * s })),
    fittings: Array.from({ length: fittings }, (_, i) => {
      const r = { x: fx + i * 200 * share, y: deck - tall, w: fw, h: tall + plate.from + plate.h };
      const pw = Math.min(fw * 0.88, tall);
      return { r, picture: { x: (fw - pw) / 2, y: 0, w: pw, h: tall }, plate: { x: 0, y: tall + plate.from, w: fw, h: plate.h }, price: { x: r.x + fw / 2, y: deck + 12 * s } };
    }),
    remove: { x: 48 * u, y: 812 * s, w: 326 * s, h: 58 * s },
    sell: { x: 48 * u + 350 * s, y: 812 * s, w: 204 * s, h: 58 * s },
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
  readonly title: { readonly x: number; readonly y: number; readonly px: number };
  readonly back: Rect;
  /** Where a way on stands, for a page that has one beside or in place of BACK. */
  readonly on: Rect;
};

/** The most kinds one row holds, and as many again two rows at the same width. */
const ONE_ROW = 7;
/** The least a card is read at where more than two such rows are asked for, in px of the page as drawn; and the least on any page. */
const LEAST = { drawn: 150, any: 120 } as const;

export function benchLay(box: DesignBox, n: number, what: BenchFor): BenchLay {
  const near = nearOf(box);
  const { w, h } = box.size;
  const { s, u } = near;
  if (near.phone) {
    const f = clamp01((h - 300) / 90);
    const y = h - TAP - FOOT - 2;
    const deck = Math.round(y - lerp(4, 18, f)) + (what === "shed" ? 4 : 0);
    const top = Math.round(lerp(84, what === "shed" ? 114 : 118, f));
    const [x0, gap] = [8, 5];
    const fits = (w - 2 * x0 - (n - 1) * gap) / Math.max(1, n);
    const stand = fits >= 108;
    // A row that rolls shows the next card half: as many as stand at 110 px or more, and a half.
    const some = Math.floor((w - x0) / (110 + gap) - 0.5) + 0.5;
    const cw = stand ? Math.min(150, fits) : (w - x0) / some - gap;
    const from = stand ? (w - n * cw - (n - 1) * gap) / 2 : x0;
    const face = { w: cw, h: deck - top };
    return {
      ...near,
      deck,
      car: carAt(box, deck),
      face,
      per: Math.max(1, n),
      rows: 1,
      cards: Array.from({ length: n }, (_, i): Rect => ({ x: from + i * (cw + gap), y: stand ? top : 24, ...face })),
      rolls: stand ? null : { r: { x: 0, y: top - 24, w, h: deck - top + 24 + 34 }, along: true, length: 2 * x0 + n * cw + (n - 1) * gap },
      title: { x: 12, y: near.top + lerp(4, 10, f), px: Math.round(lerp(22, 30, f)) },
      back: { x: 14, y, w: 84, h: TAP },
      on: { x: w - 98, y, w: 84, h: TAP },
    };
  }
  const deck = Math.round((what === "shed" ? 838 : 790) * s);
  const [x0, gap] = [34 * u, 12 * u];
  const room = w - 2 * x0;
  const seven = (room - 6 * gap) / ONE_ROW;
  const least = Math.max(LEAST.any, LEAST.drawn * s);
  const per = n <= ONE_ROW ? Math.max(1, n) : n <= 2 * ONE_ROW ? ONE_ROW : Math.max(ONE_ROW, Math.floor((room + gap) / (least + gap)));
  const cw = n <= ONE_ROW ? Math.min(236 * s, (room - (per - 1) * gap) / per) : n <= 2 * ONE_ROW ? seven : (room - (per - 1) * gap) / per;
  const rows = Math.ceil(n / per);
  const one = (what === "shed" ? 356 : 330) * s;
  // Two rows stand lower, the second on the deck and the first over it, and the page goes on over them.
  const apart = 22 * s;
  const ch = rows === 1 ? one : 288 * s;
  const face = { w: cw, h: ch };
  const top = rows === 1 ? deck - ch : deck - 2 * ch - apart;
  const roll = rows > 2;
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
    rolls: roll ? { r: { x: 0, y: top - head, w, h: h - top + head }, along: false, length: head + rows * (ch + apart) + 90 * s } : null,
    title: rows === 1 && what === "shop" ? { x: 40 * u, y: 348 * s, px: Math.round(68 * s) } : { x: 30 * u, y: 58 * s, px: Math.round(62 * s) },
    back: { x: 44 * u, y: h - 70 * s, w: 132 * s, h: 52 * s },
    on: { x: w - 36 * u - 140 * s, y: h - 70 * s, w: 140 * s, h: 54 * s },
  };
}

/** The rail's row inside the engine shed, and her engine on it: its front and its length. */
export function shedLay(box: DesignBox): { readonly rail: number; readonly x: number; readonly w: number } {
  const { s, u, phone } = nearOf(box);
  return phone ? { rail: PHONE_BAR + 178 * s, x: 150 * u, w: 1164 * 0.4 * s } : { rail: 470 * s, x: 250 * u, w: 1164 * 0.94 * s };
}
