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
import { RIDER_TALL } from "./road.tsx";

/** The box each form's pages were drawn in. */
const DRAWN: Readonly<Record<Form, Size>> = { desk: { w: 1728, h: 934 }, phone: { w: 844, h: 390 } };
/** The run bar's height. */
const BAR: Readonly<Record<Form, number>> = { desk: 37, phone: 46 };

// ---- won -----------------------------------------------------------------------------------------------------------

/** Someone in the grass: the middle of her feet, and how tall. Figures lie over each other in this order. */
export type InGrass = { readonly art: string; readonly x: number; readonly feet: number; readonly h: number };

/** The painting's rails, down its height, and which part of it a page of another shape keeps. */
const FIELD = { desk: { rail: 0.5565, keeps: [0.5, 0.4] }, phone: { rail: 0.5796, keeps: [0.5, 0.88] } } as const;
/** Who stands where, in the drawing's px: whoever rode with her behind and before Buck, then he, Daisy and Clinker. `h`: for riders, of one as tall as Mabel. */
const GRASS = {
  desk: { rail: 548, back: [{ x: 1395, feet: 755, h: 264 }, { x: 1640, feet: 716, h: 200 }, { x: 640, feet: 706, h: 190 }], ox: { x: 1095, feet: 866, h: 343 }, fore: { x: 845, feet: 888, h: 246 }, daisy: { x: 446, feet: 893, h: 369 }, stoker: { x: 1271, feet: 874, h: 172 } },
  phone: { rail: 206, back: [{ x: 760, feet: 266, h: 74 }], ox: { x: 575, feet: 350, h: 153 }, fore: { x: 400, feet: 356, h: 119 }, daisy: { x: 211, feet: 380, h: 156 }, stoker: { x: 743, feet: 333, h: 82 } },
} as const;

export function wonLayout(box: Size, past: Past, form: Form, riders: readonly RiderKey[]) {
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
  // Down from the rail as far as the page has ground, across as wide as it is.
  const stand = (art: string, p: { readonly x: number; readonly feet: number; readonly h: number }, tall = 1): InGrass => ({ art, x: (p.x / D.w) * W, feet: rail + ((p.feet - g.rail) * (H - rail)) / (D.h - g.rail), h: at(p.h) * tall });
  // Those who rode with her stand nearest; a cow of the herd stands wherever nobody did.
  const came = [...riders];
  const herd = (p: { readonly x: number; readonly feet: number; readonly h: number }): InGrass => {
    const key = came.shift();
    return key === undefined ? stand("herd", p, 0.86) : stand(key, p, RIDER_TALL[key] / RIDER_TALL.mabel);
  };
  const fore = herd(g.fore);
  const back = g.back.map(herd);
  const title = desk ? { x: at(48), y: at(70), px: at(96) } : { x: W - at(360), y: bar + at(16), px: at(44) };
  return {
    d,
    field,
    rail,
    k,
    engine: { x: at(6), y: rail - 377.7 * k, w: 1164 * k, h: 380 * k } satisfies Rect,
    /** The first carriage's left, how long each is, the gap between two, and the caboose's length. */
    cars: { x: at(6) + 1176 * k, each: 473 * k, gap: 30 * k, caboose: 494 * k },
    herd: [...back, stand("ox", g.ox), fore, stand("player", g.daisy), stand("stoker", g.stoker)] as readonly InGrass[],
    title,
    /** What the run was, in words. */
    said: desk ? { x: W - at(850), y: at(76), w: at(802), px: Math.max(16, at(27)) } : { x: W - at(360), y: title.y + title.px * 1.2, w: at(346), px: Math.max(11, at(12.6)) },
    past: desk ? null : { x: at(200), y: H - 48 },
    back: desk ? { x: at(44), y: H - at(76), w: at(132), h: at(52) } : { x: 14, y: H - 52, w: 76, h: 44 },
    choose: desk ? { x: at(44), y: H - at(144), w: at(262), h: at(52) } : { x: 14, y: H - 104, w: 148, h: 44 },
    again: desk ? { x: W - at(386), y: H - at(128), w: at(346), h: at(92) } : { x: W - 204, y: H - 62, w: 190, h: 52 },
    px: desk ? { back: at(27), again: at(48), on: at(22) } : { back: 17, again: 25, on: 13 },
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

/** `rail`: the rail's row the stage has. `act`, `stop`: where she fell, each from 1. */
export function lostLayout(box: Size, form: Form, rail: number, act: number, stop: number) {
  const { w: W, h: H } = box;
  const desk = form === "desk";
  const D = DRAWN[form];
  const d = drawnAt(form, box);
  // What lies on the ground is as large as the ground lets it.
  const s = (H - rail) / (D.h - RAIL[form]);
  const t = Math.min(d, s);
  const down = (y: number): number => rail + (y - RAIL[form]) * s;
  const at = (px: number): number => px * t;
  const [col, painted, stub] = (desk ? [44, 84, 98] : [22, 40, 48]).map(at) as [number, number, number];
  const ticket: Rect = { x: (W - STOPS * ACTS * col) / 2, y: down(desk ? 486 : 196), w: STOPS * ACTS * col, h: painted + stub };
  const punched = (act - 1) * STOPS + stop;
  /** How far along the ticket it is torn: just past the stop she fell at. */
  const torn = ticket.w - punched * col + col * 0.06;
  const devil = at(desk ? 440 : 196);
  const fresh: Rect = desk ? { x: W - d * 444, y: H - d * 192, w: d * 396, h: d * 160 } : { x: W - 204, y: Math.max(H - 84, ticket.y + ticket.h + 4), w: 188, h: Math.min(76, H - 12 - ticket.y - ticket.h) };
  // He keeps clear of the fresh ticket, whose press he would stand behind.
  const x = Math.max(at(desk ? 150 : 74), Math.min(fresh.x - devil * 0.2, ticket.x + torn - at(desk ? 66 : 27)));
  const feet = ticket.y + at(desk ? 284 : 134);
  const plate = desk ? { px: Math.max(16, d * 26), w: 404, h: 57, tail: 24, along: 28 } : { px: 13.5, w: 212, h: 30, tail: 13, along: 14 };
  const pw = (plate.w * plate.px) / (desk ? 26 : 13.5);
  const head = feet - devil;
  const right = x + devil * 0.2 + plate.tail + pw < W - 12;
  const says = { x: right ? x + devil * 0.2 : x - devil * 0.2 - pw, y: head + devil * 0.09, w: pw, px: plate.px, along: plate.along, mouth: right ? ("left" as const) : ("right" as const) };
  const chosen: Rect = desk ? { x: d * 48, y: H - d * 88, w: d * 262, h: d * 54 } : { x: 14, y: H - 54, w: 148, h: 44 };
  const title: Rect = desk ? { x: d * 330, y: H - d * 88, w: d * 118, h: d * 54 } : { x: 172, y: H - 54, w: 66, h: 44 };
  // What beat her stands between her train and the ticket, on whichever side of him and his words has the more room.
  const gap = at(desk ? 96 : 42);
  const edge = d * (desk ? 48 : 22);
  const sides = [
    { x: edge, to: right ? x - gap : says.x - 16 },
    { x: right ? says.x + pw + 16 : x + gap, to: W - edge },
  ].map((r) => ({ x: r.x, w: Math.max(0, r.to - r.x) }));
  const side = sides[0]!.w > sides[1]!.w ? sides[0]! : sides[1]!;
  const sleepers = rail + s * (desk ? 30 : 22);
  const foe = Math.min(d * (desk ? 64 : 44), ticket.y - sleepers - 2);
  const from = title.x + title.w + d * (desk ? 30 : 12);
  return {
    d,
    t,
    col,
    painted,
    stub,
    ticket,
    torn,
    devil: { x, feet, h: devil },
    says,
    beat: { ...side, y: (sleepers + ticket.y - foe) / 2, foe, px: desk ? d * 34 : Math.min(17, 16 * d) },
    /** What the run was to him, under all of it. */
    ran: { x: from, y: title.y, w: fresh.x - d * (desk ? 24 : 8) - from, px: desk ? Math.max(16, d * 21) : 12 },
    choose: chosen,
    back: title,
    fresh,
    px: desk ? { choose: d * 29, again: d * 62, on: d * 37, act: at(30) } : { choose: 17, again: 29, on: 18, act: Math.max(11, at(14.5)) },
  };
}
