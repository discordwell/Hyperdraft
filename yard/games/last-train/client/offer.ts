// Where everything stands on the page of what a fight or a stop gives (offer.tsx): the land she came to a stand on stays,
// a flatcar has drawn up alongside with the tickets or the fittings on it, what the fight paid is lettered on the car's
// side, who fell last lies at the right (scene.tsx `fallenOn`), and in the corner the lever is the way on. Pure:
// rectangles in the page's own px, for a desk and for a phone held sideways, for the page, the stage and the tests alike.
//
// The measures are those of the page as it was drawn, 1728 by 934 and 844 by 390. It goes with its height, and a row with
// the width the lever leaves it.

import type { Observation } from "../../../packages/core/src/index.ts";
import { relicsOffered } from "../../../packages/core/src/index.ts";
import type { DesignBox, Rect } from "../../../packages/shell/src/game.ts";
import { FLATCAR, leverAt } from "./near.ts";
import { wrap } from "./phone/rect.tsx";
import type { TextPx } from "./text.ts";
import { DRAWN_PX, grownPx, triedFrom } from "./text.ts";

/** What lies on the car: so many tickets, or fittings with what each says. */
type Lies = { readonly tickets: number } | { readonly fittings: readonly { readonly name: string; readonly text: string }[] };

type Drawn = {
  readonly w: number;
  readonly h: number;
  /** The page under the rail. */
  readonly under: number;
  /** The car's length; a longer load has a longer car. */
  readonly car: number;
  readonly deck: { readonly tickets: number; readonly fittings: number };
  /** A row of three tickets and of four: a ticket's width, the gap, the first one's place. */
  readonly tickets: { readonly h: number; readonly on: number; readonly three: readonly [w: number, gap: number, x: number]; readonly four: readonly [w: number, gap: number, x: number] };
  /** Fittings: the column each has, of two and of three, and the first one's place; how tall it stands; its plate's place under the deck's edge and its words' sizes. */
  readonly fittings: { readonly two: readonly [w: number, x: number]; readonly three: readonly [w: number, x: number]; readonly tall: number; readonly sunk: number; readonly side: number; readonly plate: number; readonly name: number; readonly words: readonly number[]; readonly pad: readonly [x: number, y: number] };
  /** What is lettered on the car's side: how tall, how far under the deck's edge, and where it begins beside two fittings. */
  readonly money: { readonly px: number; readonly tickets: number; readonly fittings: number; readonly x: number };
  /** What the fight healed, on a board that hangs from the rail under her engine. */
  readonly healed: { readonly x: number; readonly y: number; readonly h: number; readonly px: number };
  /** The least between the row and the lever, and between the row and the page's side. */
  readonly clear: number;
  readonly edge: number;
};

const DRAWN: { readonly desk: Drawn; readonly phone: Drawn } = {
  desk: {
    w: 1728,
    h: 934,
    under: 562,
    car: 1415,
    deck: { tickets: 780, fittings: 640 },
    tickets: { h: 332, on: 4, three: [250, 24, 290], four: [250, 14, 170] },
    fittings: { two: [440, 40], three: [440, 60], tall: 200, sunk: 10, side: 18, plate: 20, name: 28, words: [19, 18, 17, 16], pad: [16, 12] },
    money: { px: 66, tickets: 10, fittings: 30, x: 1100 },
    healed: { x: 136, y: 22, h: 48, px: 30 },
    clear: 24,
    edge: 12,
  },
  phone: {
    w: 844,
    h: 390,
    under: 259,
    car: 590,
    deck: { tickets: 352, fittings: 262 },
    tickets: { h: 178, on: 2, three: [204, 6, 12], four: [160, 6, 12] },
    fittings: { two: [236, 10], three: [224, 6], tall: 90, sunk: 5, side: 3, plate: 7, name: 17, words: [13.5, 13, 12.5, 12, 11.5, 11], pad: [8, 5] },
    money: { px: 27, tickets: 5, fittings: 16, x: 484 },
    healed: { x: 50, y: 9, h: 27, px: 17 },
    clear: 3,
    edge: 6,
  },
};

/** The room the page keeps under the rail: her train goes up for it as far as it can (land.tsx `landLay`). */
export function offerUnder(box: DesignBox): number {
  const d = DRAWN[box.form === "phone" ? "phone" : "desk"];
  return Math.round((d.under * box.size.h) / d.h);
}

/** The least between the row of what is offered and what stands beside it. */
export function offerClear(box: DesignBox): number {
  const d = DRAWN[box.form === "phone" ? "phone" : "desk"];
  return (d.clear * box.size.h) / d.h;
}

/** Whether his car has a side what the fight paid is lettered on: three fittings' plates cover it. */
export const saysPay = (o: Observation): boolean => o.screen.view === "reward" && (o.screen.choice.choice === "card" || relicsOffered(o.screen.choice).length < 3);

export type FittingLay = { readonly r: Rect; /** Its picture and its plate, in `r`. */ readonly picture: Rect; readonly plate: Rect; readonly px: { readonly name: number; readonly words: number }; readonly pad: readonly [x: number, y: number] };

export type OfferLay = {
  readonly phone: boolean;
  /** How large the page is drawn beside its drawing. */
  readonly s: number;
  /** The planks' edge toward whoever looks, and the car's picture. */
  readonly deck: number;
  readonly car: Rect;
  readonly tickets: readonly Rect[];
  readonly fittings: readonly FittingLay[];
  /** Where what is lettered on the car's side stands: its middle, or its left end, and the room it has there, up to the lever and down its boards; null where the plates leave it no room. */
  readonly side: { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly px: number; readonly from: "middle" | "left" } | null;
  /**
   * Where the place's own name stands, on a page no fight paid for: the same, but for a phone's fittings. Regression (a player by
   * finger, 2026-12-27): his car ends short of the lever there, and "Left on a Siding" lay half on it and half on the grass.
   */
  readonly named: OfferLay["side"];
  readonly healed: { readonly x: number; readonly y: number; readonly h: number; readonly px: number };
  /** How far his car drops back while the way on is pointed at. */
  readonly back: number;
};

/** How wide the letters of the plates' face are, over their size, the first that fits: Archivo, as the page draws it. */
const LETTERS: readonly (readonly [RegExp, number])[] = [[/\s/, 0.18], [/[iljI.,:;!'\u2019]/, 0.25], [/[ftr()/-]/, 0.31], [/[mwMW%]/, 0.79], [/[A-Z]/, 0.62], [/./, 0.51]];
const wideOf = (text: string): number => [...text].reduce((a, c) => a + LETTERS.find(([like]) => like.test(c))![1], 0);
/** The lines `text` takes in `w` at `px`, broken at spaces. */
function linesOf(text: string, px: number, w: number): number {
  let [lines, used] = [1, 0];
  for (const word of text.split(/\s+/)) {
    const wide = wideOf(word) * px;
    const more = used === 0 ? wide : used + wideOf(" ") * px + wide;
    if (more <= w) used = more;
    else [lines, used] = [lines + 1, wide];
  }
  return lines;
}

/** The least a ticket stands under the rail where her train can't go up as far as the page asks. */
const UNDER_RAIL = 8;
/** How tall the boards of the car's side are, over its length. */
const BOARDS = 0.085;

export function offerLay(box: DesignBox, rail: number, lies: Lies, tx: TextPx = DRAWN_PX): OfferLay {
  const phone = box.form === "phone";
  const d = DRAWN[phone ? "phone" : "desk"];
  const { w: W, h: H } = box.size;
  const s = H / d.h;
  // The row ends before the lever, and stands where it was drawn as far as that lets it.
  const end = leverAt(box).r.x - d.clear * s;
  const row = (n: number, w: number, gap: number, x: number) => {
    const wide = Math.min(w * s, (end - d.edge - (n - 1) * gap * s) / n);
    const all = n * wide + (n - 1) * gap * s;
    const from = Math.max(d.edge, Math.min((x * W) / d.w, end - all));
    return { wide, all, from, at: (i: number): number => from + i * (wide + gap * s) };
  };
  const healed = d.healed.px * Math.max(s, phone ? 0.9 : 0.7);
  const base = { phone, s, back: (phone ? 34 : 90) * s, healed: { x: d.healed.x * s, y: rail + d.healed.y * s, h: grownPx(d.healed.h * Math.max(s, phone ? 0.9 : 0.7), healed, tx), px: tx(healed) } };
  const boards = BOARDS * d.car * s;
  const carAt = (middle: number, deck: number, long: number): Rect => ({ x: middle - long / 2, y: deck - long * FLATCAR.planks, w: long, h: long / FLATCAR.aspect });
  if ("tickets" in lies) {
    const n = Math.max(1, lies.tickets);
    const t = d.tickets;
    const deck = d.deck.tickets * s;
    const foot = deck + t.on * s;
    const top = Math.max(foot - t.h * s, rail + UNDER_RAIL);
    const [w, gap, x] = n > 3 ? t.four : t.three;
    const r = row(n, w, gap, x);
    const middle = r.from + r.all / 2;
    const side = { x: middle, y: deck + d.money.tickets * s, w: r.all, h: boards, px: d.money.px * s, from: "middle" } as const;
    return { ...base, deck, car: carAt(middle, deck, d.car * s), tickets: Array.from({ length: lies.tickets }, (_, i) => ({ x: r.at(i), y: top, w: r.wide, h: foot - top })), fittings: [], side, named: side };
  }
  const f = d.fittings;
  const n = Math.max(1, lies.fittings.length);
  const drawn = d.deck.fittings * s;
  const [w, x] = n > 2 ? f.three : f.two;
  const r = row(n, w, 0, x);
  const plateW = r.wide - 2 * f.side * s;
  const pad: readonly [number, number] = [f.pad[0] * s, f.pad[1] * s];
  const inner = plateW - 2 * pad[0] - 6;
  const room = H - drawn - f.plate * s - (phone ? 4 : 12);
  const drawnPx = f.words.map((px) => Math.max(phone ? 11 : 12, px * (phone ? Math.max(1, s) : s)));
  const sizes = triedFrom(drawnPx, tx);
  // The name grows with the words under it.
  const nameAt = (px: number): number => f.name * (phone ? Math.max(0.9, s) : s) + Math.max(0, px - drawnPx[0]!);
  const tallAt = (v: { readonly name: string; readonly text: string }, px: number): number => 2 * pad[1] + 6 + wrap(v.name, nameAt(px), inner, "caps").lines * nameAt(px) * 1.05 + 3 + linesOf(v.text, px, inner) * px * PLATE_LINE;
  // Where the player has the words larger the pictures lend them up to a quarter of their own height.
  const lent = 0.25 * f.tall * s * Math.min(1, (tx(10) - 10) / 3);
  // One size for all of them: the largest at which each stands whole.
  const words = sizes.find((px) => lies.fittings.every((v) => tallAt(v, px) <= room + lent)) ?? sizes.at(-1)!;
  // On a page too low for the longest at the smallest size, and for what is lent, the car stands higher and its pictures smaller.
  const up = Math.max(0, ...lies.fittings.map((v) => tallAt(v, words) - room));
  const deck = drawn - up;
  const size = Math.min(f.tall * s - up, r.wide - 12 * s);
  const long = Math.max(d.car * s, r.all + (phone ? 26 : 60) * s);
  const left = r.from - 20 * s;
  const from = Math.max(r.from + r.all + d.clear * s, d.money.x * s);
  const side = n > 2 ? null : ({ x: from, y: deck + d.money.fittings * s, w: end - from, h: boards, px: d.money.px * s, from: "left" } as const);
  return {
    ...base,
    deck,
    car: carAt(left + long / 2, deck, long),
    tickets: [],
    fittings: lies.fittings.map((v, i) => ({
      r: { x: r.at(i) + f.side * s, y: deck + f.sunk * s - size, w: plateW, h: size - f.sunk * s + f.plate * s + tallAt(v, words) },
      picture: { x: (plateW - size) / 2, y: 0, w: size, h: size },
      plate: { x: 0, y: size - f.sunk * s + f.plate * s, w: plateW, h: tallAt(v, words) },
      px: { name: nameAt(words), words },
      pad,
    })),
    side,
    // Beside the pictures, over his car: as high as theirs.
    named: side === null || !phone ? side : { ...side, y: deck + f.sunk * s - size, h: size },
  };
}

/** The size a place's name is lettered at on the car's side: the largest that stands on its boards, on as many lines as it takes. On a small desk "Right of Whey" ran on under the lever (2026-12-25). */
export function namePx(name: string, side: NonNullable<OfferLay["side"]>): number {
  const stands = (px: number): boolean => ((l) => l.fits && l.lines * px <= side.h)(wrap(name, px, side.w, "display"));
  let px = side.px;
  while (px > side.px / 3 && !stands(px)) px--;
  return px;
}

/** A line of a plate's words over their size. */
export const PLATE_LINE = 1.2;
