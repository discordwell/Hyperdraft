// Where everything of a run's last page stands (ended.tsx): a pure function of the box, on the desk and on a phone.
//
// Won: the title's shot again, by day. The same engine stands on the rails of the last field, its cab empty, and the herd
// is in the grass. Lost: her train stands on the far rail where she fell, the run's own ticket lies across the ground, torn
// at the stop she fell at, and the Devil stands in the tear; the next run is a fresh ticket.

import type { Rect, Size } from "../../../packages/shell/src/game.ts";
import type { Form } from "../../../packages/shell/src/layout/screens.ts";
import type { RiderKey } from "../content/riders.ts";
import { drawnAt } from "./front.ts";
import type { Past } from "./covers.ts";
import { covers } from "./covers.ts";
import { deckUp } from "./reach.ts";
import { RIDER_TALL } from "./road.tsx";
import type { TextPx } from "./text.ts";
import { DRAWN_PX, fitPx } from "./text.ts";

/** The box each form's pages were drawn in. */
const DRAWN: Readonly<Record<Form, Size>> = { desk: { w: 1728, h: 934 }, phone: { w: 844, h: 390 } };
/** The run bar's height. */
const BAR: Readonly<Record<Form, number>> = { desk: 37, phone: 46 };

// ---- won -----------------------------------------------------------------------------------------------------------

/** What one stands on as she rides in: the cab's floor, the tender's coal, or a carriage's boards, by its number from 1. */
export type RidesOn = "cab" | "coal" | number;
/** Someone in the grass: the middle of her feet, and how tall. Figures lie over each other in this order. `from`: the same where she rode the train in, seen as far off as that, and what she stood on. */
export type InGrass = { readonly art: string; readonly x: number; readonly feet: number; readonly h: number; readonly from: { readonly x: number; readonly feet: number; readonly h: number; readonly on: RidesOn } };

/** The painting's rails, down its height, and which part of it a page of another shape keeps. */
const FIELD = { desk: { rail: 0.5565, keeps: [0.5, 0.4] }, phone: { rail: 0.5796, keeps: [0.5, 0.88] } } as const;
/** Who stands where, in the drawing's px: whoever rode with her behind and before Buck, then he, Daisy and Clinker. `h`: for riders, of one as tall as Mabel. */
const GRASS = {
  desk: { rail: 548, back: [{ x: 1395, feet: 755, h: 264 }, { x: 1640, feet: 716, h: 200 }, { x: 640, feet: 706, h: 190 }], ox: { x: 1095, feet: 866, h: 343 }, bright: { x: 962, feet: 812, h: 318 }, fore: { x: 845, feet: 888, h: 246 }, daisy: { x: 446, feet: 893, h: 369 }, stoker: { x: 1330, feet: 880, h: 330 } },
  phone: { rail: 206, back: [{ x: 806, feet: 268, h: 74 }, { x: 318, feet: 266, h: 72 }, { x: 450, feet: 256, h: 66 }], ox: { x: 575, feet: 350, h: 153 }, bright: { x: 652, feet: 326, h: 140 }, fore: { x: 400, feet: 356, h: 119 }, daisy: { x: 211, feet: 380, h: 156 }, stoker: { x: 745, feet: 340, h: 140 } },
} as const;

type Seat = { readonly on: RidesOn; /** How far back from its front end, and how tall she is there. */ readonly at: number; readonly h: number };
const COW = 128;
const DAISY: Seat = { on: "cab", at: 713, h: 118 };
/** Where each rode in, in the px of a train as large as the desk's: about half as tall as in the grass, and over the grass she comes down on, so that nobody leaps across the page. */
const SEATS = {
  desk: { back: [{ on: 2, at: 118, h: COW }, { on: 2, at: 331, h: COW }, { on: "coal", at: 1036, h: COW }], ox: { on: 1, at: 338, h: 172 }, bright: { on: 3, at: 236, h: 165 }, fore: { on: 1, at: 112, h: COW }, daisy: DAISY, stoker: { on: "coal", at: 916, h: 165 } },
  phone: { back: [{ on: 2, at: 331, h: COW }, { on: "coal", at: 916, h: COW }, { on: 1, at: 112, h: COW }], ox: { on: 1, at: 290, h: 172 }, bright: { on: 3, at: 236, h: 165 }, fore: { on: "coal", at: 1036, h: COW }, daisy: DAISY, stoker: { on: 2, at: 100, h: 165 } },
} as const satisfies Readonly<Record<Form, { readonly back: readonly Seat[] } & Readonly<Record<"ox" | "bright" | "fore" | "daisy" | "stoker", Seat>>>>;
/** How high over the rail she stands in the cab, and in the coal: her hooves are in it. */
const UP = { cab: 139, coal: 188 } as const;
/**
 * The six men from Losertown, all over the engine as in the picture before (`panel/a3_end_5`): each with his place on it, in the
 * px of a train as large as the desk's, from its front and up from the rail, and how tall he is there. `from`: where he rode in,
 * who comes down to the ground; the others sit where they rode.
 */
export const MEN = [
  { art: "man_roof", x: 826, up: 316, h: 78, on: "cab" },
  { art: "man_bell", x: 655, up: 142, h: 128, on: "cab" },
  { art: "man_notes", x: 1010, up: 205, h: 122, on: "coal" },
  { art: "man_model", x: 118, up: 52, h: 158, on: "coal", from: { x: 940, up: 188 } },
  { art: "man_rag", x: 505, up: -10, h: 134, on: "cab", from: { x: 780, up: 139 } },
  { art: "man_watch", x: 1088, up: -24, h: 132, on: "coal", from: { x: 1085, up: 188 } },
] as const satisfies readonly { readonly art: string; readonly x: number; readonly up: number; readonly h: number; readonly on: RidesOn; readonly from?: { readonly x: number; readonly up: number } }[];
/** How far down from the boards' far edge she stands, before what the carriage carries. */
const NEAR_EDGE = 6;
/** The first carriage's front from the engine's, how long each is, and the gap between two; the same px. */
const TRAIN = { first: 1176, each: 473, gap: 30 } as const;

/** `built`: the art of each of her carriages, front to back; a bare one where none is told. */
export function wonLayout(box: Size, past: Past, form: Form, riders: readonly RiderKey[], built: readonly string[] = [], tx: TextPx = DRAWN_PX) {
  const { w: W, h: H } = box;
  const desk = form === "desk";
  const d = drawnAt(form, box);
  const at = (px: number): number => px * d;
  const D = DRAWN[form];
  const bar = BAR[form];
  const on = covers({ w: W, h: H - bar }, FIELD[form].keeps, past);
  const field: Rect = { ...on, y: on.y + bar };
  const rail = field.y + FIELD[form].rail * field.h;
  const k = (desk ? 1 : 0.37) * d;
  const g = GRASS[form];
  const seats = SEATS[form];
  const front = at(6);
  const rode = ({ on, at: x, h }: Seat, tall: number): InGrass["from"] => {
    const car = typeof on === "number" ? TRAIN.first + (on - 1) * (TRAIN.each + TRAIN.gap) : 0;
    const up = typeof on === "number" ? deckUp(built[on - 1] ?? "") * TRAIN.each - NEAR_EDGE : UP[on];
    return { x: front + (car + x) * k, feet: rail + (typeof on === "number" ? 2 * k : 0) - up * k, h: h * k * tall, on };
  };
  // Down from the rail as far as the page has ground, across as wide as it is.
  const stand = (art: string, p: { readonly x: number; readonly feet: number; readonly h: number }, seat: Seat, tall = 1): InGrass => ({
    art,
    x: (p.x / D.w) * W,
    feet: rail + ((p.feet - g.rail) * (H - rail)) / (D.h - g.rail),
    h: at(p.h) * tall,
    from: rode(seat, tall),
  });
  // Those who rode with her stand nearest; a cow of the herd stands wherever nobody did.
  const came = [...riders];
  const herd = (p: { readonly x: number; readonly feet: number; readonly h: number }, seat: Seat): InGrass => {
    const key = came.shift();
    return key === undefined ? stand("herd", p, seat, 0.86) : stand(key, p, seat, RIDER_TALL[key] / RIDER_TALL.mabel);
  };
  const men = MEN.map((m): InGrass => {
    const at = (p: { readonly x: number; readonly up: number }) => ({ x: front + p.x * k, feet: rail - p.up * k, h: m.h * k });
    return { art: m.art, ...at(m), from: { ...at("from" in m ? m.from : m), on: m.on } };
  });
  const fore = herd(g.fore, seats.fore);
  const back = g.back.map((p, i) => herd(p, seats.back[i]!));
  const title = desk ? { x: at(48), y: at(70), px: at(96) } : { x: W - at(360), y: bar + at(9), px: at(44) };
  // Where a smaller phone has its words at the least size, their plate grows to the left with them: the words keep to one line.
  const word = tx(Math.max(11, at(12.6)));
  const plate = Math.max(at(350), word * 27.8);
  return {
    d,
    field,
    rail,
    k,
    engine: { x: front, y: rail - 377.7 * k, w: 1164 * k, h: 380 * k } satisfies Rect,
    /** The first carriage's left, how long each is, the gap between two, and the caboose's length. */
    cars: { x: front + TRAIN.first * k, each: TRAIN.each * k, gap: TRAIN.gap * k, caboose: 494 * k },
    herd: [...men, ...back, stand("bright", g.bright, seats.bright), stand("ox", g.ox, seats.ox), fore, stand("daisy", g.daisy, seats.daisy), stand("stoker", g.stoker, seats.stoker)] as readonly InGrass[],
    title,
    /** What the run was, in words: in the clear sky; on a phone, where the trees stand as high as that, on a plate under the title. */
    said: desk ? { x: W - at(850), y: at(76), w: at(802), px: tx(Math.max(16, at(27))) } : { x: W - at(12) - plate, y: title.y + title.px * 1.02, w: plate, px: word },
    /** His last runs on a phone: a plate on the grass between Daisy's hooves and the way on, under everybody else's. */
    past: desk ? null : { x: (284 / D.w) * W, y: H - 45, w: W - 204 - 12 - (284 / D.w) * W, h: 44 },
    back: desk ? { x: at(44), y: H - at(76), w: at(132), h: at(52) } : { x: 14, y: H - 52, w: 76, h: 44 },
    choose: desk ? { x: at(44), y: H - at(144), w: at(262), h: at(52) } : { x: 14, y: H - 104, w: 148, h: 44 },
    keep: desk ? { x: at(44), y: H - at(212), w: at(262), h: at(52) } : { x: 98, y: H - 52, w: 64, h: 44 },
    again: desk ? { x: W - at(386), y: H - at(128), w: at(346), h: at(92) } : { x: W - 204, y: H - 62, w: 190, h: 52 },
    px: desk ? { back: at(27), keep: at(27), again: at(48), on: tx(at(22)) } : { back: fitPx("TITLE".length, 17, 72, tx, "display"), keep: fitPx("KEEP".length, 13, 60, tx, "display"), again: 25, on: tx(13) },
  };
}

// ---- lost ----------------------------------------------------------------------------------------------------------

/** How many stops an act has, and how many acts the line. */
export const STOPS = 12;
const ACTS = 3;
/** Where the rail stood as the page was drawn. */
const RAIL = { desk: 366, phone: 128 } as const;

/** The rail's row she stands on, where her train and the bar leave the room (land.tsx `landLay`). */
export const lostRail = (box: Size, form: Form): number => Math.round((box.h * RAIL[form]) / DRAWN[form].h);

/** How wide an act's name stands for each px of its letters: the longest has fifteen. */
const NAME = 15 * 0.55;

/**
 * `rail`: the rail's row the stage has. `act`, `stop`: where she fell, each from 1.
 *
 * Her own piece of the ticket is the large thing on the ground, a place for each stop she made; the road she never rode is
 * folded up behind the tear, an act to a fold. The Devil stands at the tear, clear of the names, and says his words to his
 * left where the ground there has room for them; behind a longer run they stand on his right, over whoever beat her.
 */
export function lostLayout(box: Size, form: Form, rail: number, act: number, stop: number, tx: TextPx = DRAWN_PX) {
  const { w: W, h: H } = box;
  const desk = form === "desk";
  const D = DRAWN[form];
  const d = drawnAt(form, box);
  // What lies on the ground is as large as the ground lets it.
  const s = (H - rail) / (D.h - RAIL[form]);
  const t = Math.min(d, s);
  const at = (px: number): number => px * t;
  const least = desk ? 16 : 11;
  const choose: Rect = desk ? { x: d * 48, y: H - d * 88, w: d * 262, h: d * 54 } : { x: 14, y: H - 54, w: 92, h: 44 };
  const back: Rect = desk ? { x: d * 330, y: H - d * 88, w: d * 118, h: d * 54 } : { x: 116, y: H - 54, w: 66, h: 44 };
  const tall = Math.min(76, H * 0.2);
  const fresh: Rect = desk ? { x: W - d * 444, y: H - d * 192, w: d * 396, h: d * 160 } : { x: W - 204, y: H - 8 - tall, w: 188, h: tall };
  const edge = d * (desk ? 44 : 22);
  /** Where the ticket ends, over the next run's. */
  const foot = fresh.y - (desk ? d * 20 : 5);
  const feet = Math.min(foot + at(desk ? 90 : 50), choose.y - 2);
  const devil = Math.min(at(desk ? 420 : 188), feet - rail - 4);
  const plate = desk ? { px: tx(Math.max(16, d * 26)), w: 404, h: 57, tail: 24 } : { px: tx(13.5), w: 212, h: 30, tail: 13 };
  const words = { w: (plate.w * plate.px) / (desk ? 26 : 13.5), h: (plate.h * plate.px) / (desk ? 26 : 13.5) };

  // ---- how the ground is shared, across: the folds, him, and her piece
  const hers = (act - 1) * STOPS + stop;
  const foldPx = tx(Math.max(least, at(desk ? 18 : 11)));
  const fold = NAME * foldPx + at(desk ? 22 : 10);
  const his = devil * 0.38;
  /** The tear, no nearer the left edge than this where his words stand to his left. */
  const told = edge + words.w + plate.tail + devil * 0.37;
  const wish = at(desk ? 138 : 62);
  /** How tall the ticket is, drawn as large as the desk's was. */
  const whole = desk ? 182 : 176;
  /** An act's name as large as a ticket `k` large has it, and the room round it. */
  const nameW = (k: number): number => NAME * Math.max(least, k * 30) + 32 * k;
  // A short run's stops stand farther apart, up to this much.
  const places = hers + 0.28;
  const apart = at(desk ? 1 : 0.46) * Math.max(66, Math.min(110, 620 / places));
  const share = (named: boolean, left: boolean) => {
    const folds = [...(named ? [] : [act]), ...Array.from({ length: ACTS - act }, (_, i) => act + 1 + i)];
    const rest = his + folds.length * fold;
    const top = left ? rail + s * (desk ? 30 : 22) + 2 : rail + s * (desk ? 34 : 14) + words.h + 4;
    const px = desk ? d * 34 : Math.min(17, 16 * d);
    // Whoever beat her stands on its upper edge where the ground has the height for it, else on the land painted on it.
    const over = left ? Math.max(wish * 0.75, px * 1.1) : px * 1.1 + 2;
    const tallest = Math.min(t * (desk ? 1.5 : 0.75), (foot - top - over) / whole);
    const most = W - edge - Math.max(edge + rest, left ? told : 0);
    const w = Math.min(most, Math.max(apart * places, act === 1 ? Math.max(nameW(tallest), rest * 0.85) : 0));
    // A stop's place; past the last of them is the room its round needs, before the first whatever its act's name wants more.
    const col = Math.min(apart, w / places);
    const k = Math.min(col / 44, tallest);
    const painted = k * (desk ? 84 : 80);
    const h = k * whole;
    const room = foot - h - top;
    const on = room >= wish * 0.74;
    const foe = Math.min(wish, on ? room : room + painted * 0.92);
    /** Whether its act's name has the room on her piece, beside whoever stands on it. */
    const fits = w - (act - 1) * STOPS * col >= nameW(k) + (on ? 0 : foe * 1.5);
    return { folds, rest, col, lead: w - col * places, k, painted, ticket: { w, h }, px, foe, on, fits };
  };
  const shared = (left: boolean) => {
    const named = share(true, left);
    return named.fits ? named : share(false, left);
  };
  const beside = shared(true);
  const left = beside.col >= d * (desk ? 40 : 19);
  const { folds, rest, col, lead, k, painted, ticket: paper, px, foe, on } = left ? beside : shared(false);
  /** The tear: all of it in the middle of the page, as far as his words and the edge let it. */
  const torn = Math.min(W - edge - paper.w, Math.max((W - paper.w - rest) / 2 + rest, edge + rest, left ? told : 0));
  const ticket: Rect = { x: torn, y: foot - paper.h, w: paper.w, h: paper.h };
  const x = torn - devil * 0.2;
  const mouth = feet - devil * 0.86;
  const lean = folds.length === 0 ? 0 : rest * Math.sin(Math.PI / 60) + fold * Math.tan(Math.PI / 36);
  const drop = Math.max(0, Math.min(k * (desk ? 34 : 48), choose.y - 3 - foot - lean));
  const y = left ? Math.max(rail + 8, Math.min(mouth - words.h / 2, ticket.y + drop - words.h - 6)) : rail + s * (desk ? 34 : 14);
  const from = back.x + back.w + d * (desk ? 30 : 12);
  // On a phone it says so in two lines: beside it is still room for his last runs.
  const whyW = desk ? Math.max(150, d * 250) : 76;
  const why: Rect = { x: fresh.x - (desk ? d * 24 : 8) - whyW, y: back.y, w: whyW, h: back.h };
  // She keeps the run over that, and on a phone beside it.
  const keep: Rect = desk ? { ...why, y: why.y - d * 62 } : { ...why, x: why.x - 8 - 48, w: 48 };
  return {
    d,
    t,
    /** How large what is drawn on it is: 1 as the desk's was drawn. */
    k,
    col,
    /** The bare paper before her first stop. */
    lead,
    painted,
    /** Her piece, the tear at its left. */
    ticket,
    /** What she never rode, back from the tear: a flat end he stands on, then an act to a fold, each `fold` wide. */
    rest: { flat: his, fold, folds, drop, px: foldPx },
    fell: { act, stop },
    /** Whether the act she fell in is named on her piece. */
    named: folds[0] !== act,
    devil: { x, feet, h: devil },
    says: { x: left ? x - devil * 0.17 - plate.tail - words.w : x + devil * 0.17 + plate.tail, y, w: words.w, h: words.h, px: plate.px, along: Math.max(plate.tail * 0.6, Math.min(words.h - plate.tail * 0.6, mouth - y)), mouth: left ? ("right" as const) : ("left" as const) },
    /** Whoever beat her, at the tear over the stop it happened at, and its name after it. `on`: on the ticket's edge, else on the land painted on it. */
    beat: { x: torn - k * 8, y: (on ? ticket.y : ticket.y + painted * 0.92) - foe, w: W - edge - torn, foe, px, on },
    /** What the run was to him, under all of it. */
    ran: { x: from, y: back.y, w: keep.x - d * (desk ? 24 : 8) - from, px: tx(desk ? Math.max(16, d * 21) : 12) },
    choose,
    back,
    keep,
    /** Where she asks why she lost; what the game says to it stands over it, under the bar. */
    why,
    told: { right: why.x + why.w, foot: keep.y - 6, w: desk ? 580 : why.x + why.w - 14, h: keep.y - BAR[form] - 12, px: tx(desk ? 18 : 13) },
    fresh,
    px: desk ? { choose: d * 29, keep: Math.max(14, d * 25), why: Math.max(14, d * 25), again: d * 62, on: d * 37, act: Math.max(least, k * 30) } : { choose: Math.min(fitPx("TITLE".length, 17, back.w - 4, tx, "display"), fitPx("REGULAR".length, 17, choose.w - 12, tx, "display")), keep: fitPx("KEEP".length, 13, keep.w - 4, tx, "display"), why: fitPx("WHY DID".length, 13, whyW - 4, tx, "display"), again: (29 * tall) / 76, on: (18 * tall) / 76, act: Math.max(least, k * 29) },
  };
}
