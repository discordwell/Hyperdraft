// Where everything of the title and of the new-run page stands: a pure function of the box, on the desk and on a phone.
// The two pages are one night seen from beside the line: her train on a low rail, the moon, and the Devil. On the title
// the whole engine stands there, the menu lettered on the car behind it; on the new-run page the train has pulled on, and
// its caboose stands there with what is after it. The page paints it (night.tsx `Painted`) until the stage draws the
// same things in the same places (scene.tsx, rail/heaven.ts).
//
// The page before the script is written by the build at a grid of sizes and read between them (the shell's app/early.ts).
// So every number here is a sum of the box's width, its height and `d`, and `d` is read off that same grid: what stands
// before the script stands where the script puts it.

import type { Rect, Size } from "../../../packages/shell/src/game.ts";
import type { Form } from "../../../packages/shell/src/layout/screens.ts";

/** The boxes the build draws the page before the script at (the shell's node/early.ts `gridOf`; test/front.test.tsx holds the two together). */
export const GRID: Readonly<Record<Form, { readonly w: readonly number[]; readonly h: readonly number[] }>> = {
  desk: { w: [1024, 1152, 1280, 1366, 1439, 1440, 1512, 1665, 1800], h: [768, 800, 860, 900] },
  phone: { w: [712, 734, 750, 780, 814, 844, 932], h: [300, 331, 340, 360, 390, 430] },
};
/** The boxes the two pages were drawn in, whose px every number below is in. */
const DRAWN: Readonly<Record<Form, Size>> = { desk: { w: 1728, h: 934 }, phone: { w: 844, h: 390 } };

/** Where a value stands between a grid's lines, held to its ends. */
function between(lines: readonly number[], v: number): readonly [lo: number, hi: number, share: number] {
  const next = lines.findIndex((x) => x >= v);
  if (next === 0) return [lines[0]!, lines[0]!, 0];
  if (next < 0) return [lines.at(-1)!, lines.at(-1)!, 0];
  return [lines[next - 1]!, lines[next]!, (v - lines[next - 1]!) / (lines[next]! - lines[next - 1]!)];
}

/** Px of the box for one px of the drawing: what lets all of it in, bent only at the grid's lines. */
export function drawnAt(form: Form, { w, h }: Size): number {
  const { w: DW, h: DH } = DRAWN[form];
  const [w0, w1, u] = between(GRID[form].w, w);
  const [h0, h1, v] = between(GRID[form].h, h);
  const at = (x: number, y: number) => Math.min(x / DW, y / DH);
  return (at(w0, h0) * (1 - u) + at(w1, h0) * u) * (1 - v) + (at(w0, h1) * (1 - u) + at(w1, h1) * u) * v;
}

/** The moon's picture is a disc to its edges. The Devil rides before it: `rider` is his whole picture's box. */
export type Night = { readonly moon: { readonly x: number; readonly y: number; readonly r: number }; readonly rider: Rect | null };

/** The menu car's picture (final/night-line/page/menu_car.webp), its panel and its sill in it, and its wheels' foot. */
export const MENU_CAR = { w: 1300, h: 694, panel: [110, 137, 1190, 452], sill: [67, 477, 1233, 549], foot: 693, wheels: [[205, 619, 72], [412, 619, 72], [888, 619, 72], [1095, 619, 72]] } as const;
/** The Devil riding: his whole picture for one px of the drawing's, whose own was cut closer. */
const RIDER = { w: 1714, h: 887, was: 1503 } as const;
const rider = (x: number, y: number, w: number): Rect => ({ x, y, w: (w * RIDER.w) / RIDER.was, h: (w * RIDER.h) / RIDER.was });

/**
 * Each picture of the two pages: its size, and its painted part as the shell's stage finds it (stage/drawing.ts `measure`),
 * which stands a figure by its feet and its height. With these the stage draws a picture exactly where the page painted it.
 */
export const INK_OF = {
  engine: { w: 1547, h: 505, top: 6, bottom: 501.6, feetX: 708.8 },
  player: { w: 958, h: 485, top: 29.9, bottom: 482.7, feetX: 429 },
  car_menu: { w: 1300, h: 694, top: 0, bottom: 695.7, feetX: 650 },
  car_caboose: { w: 776, h: 415, top: 3, bottom: 412.3, feetX: 387.8 },
  "enemy/devil": { w: 1714, h: 887, top: 6.7, bottom: 863.7, feetX: 778 },
} as const;

/** Her train's pictures on a rail, `k` of the box's px for one of the drawing's, its engine at `x` and its menu car `c` times its picture. */
function train(x: number, rail: number, k: number, c: number) {
  const car: Rect = { x: x + 1176 * k, y: rail - MENU_CAR.foot * c, w: MENU_CAR.w * c, h: MENU_CAR.h * c };
  return {
    engine: { x, y: rail - 377.7 * k, w: 1164 * k, h: 380 * k },
    daisy: { x: x + 597 * k, y: rail - 265 * k, w: 251 * k, h: 127 * k },
    car,
    caboose: { x: car.x + car.w + 4 * k, y: rail - 263 * k, w: 494 * k, h: 264.2 * k },
  } satisfies Readonly<Record<string, Rect>>;
}
/** The engine and tender's painted length, in the drawing's px. */
const ENGINE = 1155;
/** How much of the sky a tall window has to spare goes over the moon. */
const HIGHER = 0.35;

export function titleLayout(box: Size, form: Form) {
  const { w: W, h: H } = box;
  const desk = form === "desk";
  const d = drawnAt(form, box);
  const D = DRAWN[form];
  const rail = H * ((desk ? 806 : 336) / D.h);
  const spare = rail - (desk ? 806 : 336) * d;
  const k = (desk ? 1 : 0.46) * d;
  const x = 6 * d;
  // On a phone the car is the larger the shorter the page, so that a finger has its three rows on it.
  const carH = desk ? 450 * d : 115 + 130 * d;
  const c = carH / MENU_CAR.h;
  const pictures = train(x, rail, k, c);
  const { car } = pictures;
  const on = (cut: readonly [number, number, number, number]): Rect => ({ x: car.x + cut[0] * c, y: car.y + cut[1] * c, w: (cut[2] - cut[0]) * c, h: (cut[3] - cut[1]) * c });
  const panel = on(MENU_CAR.panel);
  const sill = on(MENU_CAR.sill);
  const middle = sill.y + sill.h / 2;
  const low = desk ? 46 * d : 44;
  const second = desk ? 64 * d : 44;
  const left = panel.x + (desk ? 24 : 12) * d;
  const smallY = middle - low / 2;
  const secondY = desk ? panel.y + panel.h - second - 2 * d : smallY - second;
  const first: Rect = { x: left, y: panel.y + (desk ? 2 * d : 0), w: W - left, h: secondY - panel.y - (desk ? 2 * d : 0) };
  const at = (px: number) => px * d;
  const moon = desk ? { x: W - at(416), y: at(326) + HIGHER * spare, r: at(318) } : { x: W - at(196), y: at(122) + HIGHER * spare, r: at(112) };
  const logoW = at(desk ? 860 : 350);
  return {
    d,
    rail,
    /** How large the land is drawn against its pictures (rail/land.ts). */
    land: (desk ? 1.3 : 0.62) * d,
    engine: ENGINE * k,
    pictures,
    night: { moon, rider: desk ? rider(moon.x - at(422), moon.y - at(298), at(880)) : rider(moon.x - at(148), moon.y - at(114), at(290)) } satisfies Night,
    logo: { x: at(desk ? 44 : 12), y: at(desk ? 36 : 8), w: logoW, h: logoW / LOGO_ASPECT.title },
    line: { x: at(desk ? 206 : 78), y: at(desk ? 212 : 82), px: at(desk ? 27 : 14.5) },
    /** What it remembers of his runs, under the line. */
    past: { x: at(desk ? 206 : 78), y: at(desk ? 256 : 104), px: at(desk ? 21 : 14.5) },
    /** The menu on the car: the first thing to press, the second, and the row along its sill. */
    first,
    second: { x: left, y: secondY, w: W - left, h: second },
    small: { x: sill.x + (desk ? 14 : 4) * d, y: smallY, w: W - sill.x - (desk ? 14 : 4) * d, h: low },
    px: desk ? { first: at(96), alone: at(112), second: at(54), where: at(21), small: at(25) } : { first: at(42), alone: at(56), second: at(28), where: 6 + at(6.5), small: at(14.5) },
    railway: mark(x + 905 * k, rail - 146 * k, 214 * k, LOGO_ASPECT.railway, desk),
    authority: mark(W - at(desk ? 196 : 104), H - at(desk ? 50 : 27), at(desk ? 172 : 94), LOGO_ASPECT.authority, desk, H),
    start: { x: at(desk ? 44 : 12), y: H - 44 - (desk ? 14 * d : 0), px: desk ? 7.1 + 11.6 * d : 12 },
  };
}

/** The logos' own sizes (their finals' width over height), so each is drawn whole at its height. */
export const LOGO_ASPECT = { title: 2193 / 426, railway: 2055 / 426, authority: 2166 / 426 } as const;
/** A mark: the room a pointer or a finger has on it, how tall its picture is in that and how far over its foot. */
export type MarkAt = Rect & { readonly picture: number; readonly foot: number };
/** `least`: how low a finger's room may reach. */
const mark = (x: number, y: number, w: number, aspect: number, desk: boolean, least = Infinity): MarkAt => {
  const picture = w / aspect;
  const top = Math.min(y + picture / 2 - 22, least - 44);
  return desk ? { x, y, w, h: picture, picture, foot: 0 } : { x, y: top, w, h: 44, picture, foot: top + 44 - y - picture };
};

/** The new-run page: `hard` as it is picked. A phone's row of buttons keeps a finger's height and is as wide as the page. */
export function newRunLayout(box: Size, form: Form, hard: boolean) {
  const { w: W, h: H } = box;
  const desk = form === "desk";
  const d = drawnAt(form, box);
  const at = (px: number) => px * d;
  const rail = H * ((desk ? 700 : 268) / DRAWN[form].h);
  const spare = rail - (desk ? 700 : 268) * d;
  const k = (desk ? 1.35 : 0.52) * d;
  // The menu car keeps its size against the engine's on its way out.
  const c = desk ? (1.35 * 450 * d) / MENU_CAR.h : ((0.52 / 0.46) * (115 + 130 * d)) / MENU_CAR.h;
  const at0 = train(0, rail, k, c);
  const pictures = train(at(desk ? 28 : 18) - at0.caboose.x, rail, k, c);
  const moon = desk ? { x: W - at(308), y: at(420) + HIGHER * spare, r: at(360) } : { x: W - at(154), y: at(170) + HIGHER * spare, r: at(140) };
  // On the phone his hat clears the foot of the corner's buttons.
  // At a gallop his hat goes up and his hooves come down 0.06 of his height past the picture's: they stay on the page, and over HARD and START.
  const devil = hard ? (desk ? rider(W - at(1120), rail - at(644), at(1090)) : rider(W - at(492), rail - at(203), at(376))) : desk ? rider(W - at(432), rail - at(146), at(256)) : rider(W - at(210), rail - at(64.4), at(112));
  const across = W / DRAWN.phone.w;
  // The one picked stands a little larger, and the other as much smaller.
  const pick = (r: Rect, is: boolean): Rect => {
    const [out, back] = desk ? [at(10), at(6)] : [4, 2];
    return is ? { ...r, y: r.y - out, h: r.h + out + at(2) } : { ...r, y: r.y + back, h: r.h - back - at(2) };
  };
  const rects = desk
    ? { back: { x: at(44), y: H - at(76), w: at(132), h: at(52) }, regular: { x: at(244), y: H - at(146), w: at(380), h: at(108) }, hard: { x: at(652), y: H - at(146), w: at(460), h: at(108) }, start: { x: W - at(432), y: H - at(182), w: at(384), h: at(144) } }
    : { back: { x: 14 * across, y: H - 58, w: 72 * across, h: 44 }, regular: { x: 116 * across, y: H - 68, w: 136, h: 54 }, hard: { x: 268 + (W - DRAWN.phone.w) / 6, y: H - 68, w: 278 + 0.06 * (W - DRAWN.phone.w), h: 54 }, start: { x: W - 204 * across, y: H - 86, w: 184 * across, h: 72 } };
  return {
    d,
    rail,
    land: (desk ? 1.75 : 0.74) * d,
    engine: ENGINE * k,
    pictures,
    night: { moon, rider: null } satisfies Night,
    devil,
    back: rects.back,
    regular: pick(rects.regular, !hard),
    hard: pick(rects.hard, hard),
    start: rects.start,
    /** What is said over the train: the run a new one gives up, his wins in a row, a notice. */
    says: { x: at(desk ? 44 : 14), y: at(desk ? 40 : 12), w: at(desk ? 700 : 366) },
    px: desk ? { back: at(27), pick: at(50), line: 4 + 15.6 * d, start: at(104), says: 4 + 18.6 * d } : { back: 17, pick: 24, line: 12, start: 48, says: 13 },
  };
}
