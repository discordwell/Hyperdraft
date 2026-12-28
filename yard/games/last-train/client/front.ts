// Where everything of the title stands: a pure function of the box, on the desk and on a phone, and of whether he has a
// run to go on with. It is a night seen from beside the line: her engine on a low rail, and coupled behind it a goods car
// for each thing there is to start, lettered on its side: REGULAR, HARD in soot and red, and a small one for the
// tutorial. With a run saved the train has pulled on, and CONTINUE's stands first and largest behind the tender. The moon
// is over them, and the Devil before it as its shadow; while HARD is pointed at he gallops beside its car himself, on the
// far side of the train, so that no letter is covered. The page paints it (night.tsx `Painted`) until the stage draws the
// same things in the same places (scene.tsx, rail/heaven.ts).
//
// The page before the script is written by the build at a grid of sizes and read between them (the shell's app/early.ts).
// So every number here is a sum of the box's width, its height and `d`, and `d` is read off that same grid: what stands
// before the script stands where the script puts it.

import { goingOn } from "../../../packages/shell/src/app/going-on.ts";
import type { Rect, ShellState, Size } from "../../../packages/shell/src/game.ts";
import type { Form } from "../../../packages/shell/src/layout/screens.ts";

/** The boxes the build draws the page before the script at (the shell's node/early.ts `gridOf`). */
const GRID: Readonly<Record<Form, { readonly w: readonly number[]; readonly h: readonly number[] }>> = {
  desk: { w: [1024, 1152, 1280, 1366, 1439, 1440, 1512, 1665, 1800], h: [768, 800, 860, 900] },
  phone: { w: [712, 734, 750, 780, 814, 844, 932], h: [300, 331, 340, 360, 390, 430] },
};
/** The boxes the title was drawn in, whose px every number below is in. */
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

/** What there is to start from the title, each lettered on a car of its own. */
export type BoardId = "continue" | "regular" | "hard" | "tutorial";
/** The goods car those are lettered on (final/night-line/page/menu_car.webp, and the two in other paint): its panel in the picture, its body from the roof to the sill, the panel in the middle of it, and its wheels' foot. */
export const MENU_CAR = { w: 1300, h: 694, panel: [110, 137, 1190, 452], body: [30, 64, 1270, 525], foot: 693, wheels: [[205, 619, 72], [412, 619, 72], [888, 619, 72], [1095, 619, 72]] } as const;
/**
 * Each picture of the title: its size, and its painted part as the shell's stage finds it (stage/drawing.ts `measure`),
 * which stands a figure by its feet and its height. With these the stage draws a picture exactly where the page painted it.
 */
export const INK_OF = {
  engine: { w: 1547, h: 505, top: 6, bottom: 501.6, feetX: 708.8 },
  player: { w: 958, h: 485, top: 29.9, bottom: 482.7, feetX: 429 },
  car_menu: { w: 1300, h: 694, top: 0, bottom: 695.7, feetX: 650 },
  car_menu_hard: { w: 1300, h: 694, top: 0, bottom: 695.7, feetX: 650 },
  car_menu_small: { w: 1300, h: 694, top: 0, bottom: 695.7, feetX: 650 },
  car_caboose: { w: 776, h: 415, top: 3, bottom: 412.3, feetX: 387.8 },
  "enemy/devil": { w: 1469, h: 1030, top: 166.4, bottom: 1021.4, feetX: 747.1 },
} as const;

/** The picture each is lettered on, as the stage names it (shape.tsx `ART`). */
export const BOARD_ART = { continue: "car_menu", regular: "car_menu", hard: "car_menu_hard", tutorial: "car_menu_small" } as const satisfies Readonly<Record<BoardId, keyof typeof INK_OF>>;
/** How wide each word is, in ems of its letters (`lettered`). */
const EMS: Readonly<Record<BoardId, number>> = { continue: 4.3, regular: 3.67, hard: 2.2, tutorial: 3.86 };

/**
 * Her train by its sizes against its pictures, in the drawing's px: the engine's, and each car's. A new player's stands
 * whole in the window, its engine at the left; one with a run saved ends at the window's right side, and Daisy in her cab is
 * the first of it. Regression (a stranger's look, 2026-12-24): only her rump was left on the desk, and on a phone nothing.
 */
const TRAIN: Readonly<Record<Form, { readonly fresh: Coupled; readonly saved: Coupled }>> = {
  desk: { fresh: { k: 0.545, cars: [["regular", 0.318], ["hard", 0.318], ["tutorial", 0.193]] }, saved: { k: 0.5, cars: [["continue", 0.39], ["regular", 0.262], ["hard", 0.262], ["tutorial", 0.162]] } },
  phone: { fresh: { k: 0.238, cars: [["regular", 0.164], ["hard", 0.164], ["tutorial", 0.1]] }, saved: { k: 0.2, cars: [["continue", 0.171], ["regular", 0.159], ["hard", 0.15], ["tutorial", 0.08]] } },
};
type Coupled = { readonly k: number; readonly cars: readonly (readonly [BoardId, number])[] };
/** The engine and tender's painted length, and how far behind its nose the first car's buffer is. */
const ENGINE = { painted: 1155, car: 1176 } as const;
/** How much of the sky a tall window has to spare goes over the moon. */
const HIGHER = 0.35;

/** A car something is lettered on: its picture, the room a press on it has and how far in from its sides the letters keep; the px of the word and of the line under it, and of both while it asks whether his run is to go. */
export type Board = { readonly id: BoardId; readonly car: Rect; readonly room: Rect; readonly side: number; readonly px: number; readonly line: number; readonly asks: { readonly word: number; readonly line: number } };

/** Whether he has a run to go on with: one that is over has only its ending left. */
export const goesOnWith = (save: ShellState["save"]): boolean => goingOn(save)?.first === true;

/** `saved`: he has a run to go on with. */
export function titleLayout(box: Size, form: Form, saved: boolean) {
  const { w: W, h: H } = box;
  const desk = form === "desk";
  const d = drawnAt(form, box);
  const D = DRAWN[form];
  const at = (px: number) => px * d;
  const low = desk ? 790 : 318;
  const rail = H * (low / D.h);
  const spare = rail - at(low);
  const { k: size, cars } = TRAIN[form][saved ? "saved" : "fresh"];
  const k = at(size);
  const x = saved ? W - at(cars.reduce((sum, [, c]) => sum + c * MENU_CAR.w, 0) + ENGINE.car * size) : at(desk ? 4 : 2);
  let next = x + ENGINE.car * k;
  const boards = cars.map(([id, of]): Board => {
    const c = at(of);
    const car: Rect = { x: next, y: rail - MENU_CAR.foot * c, w: MENU_CAR.w * c, h: MENU_CAR.h * c };
    next += car.w;
    const [l, t, r, b] = MENU_CAR.body;
    const [pl, pt, pr, pb] = MENU_CAR.panel;
    const line = desk ? (id === "continue" ? at(24) : 6.5 + at(10.5)) : 11;
    // The word fills its panel: the small one's from side to side, another's over the line it has, its capitals (.68 em), the gap (.12) and the line clear of the frame.
    const px = id === "tutorial" ? ((pr - pl - 116) * c) / EMS.tutorial : (0.74 * (pb - pt) * c - 0.75 * line) / 0.8;
    // A finger's height for the small one, however small the phone.
    const tall = id === "tutorial" && !desk ? 44 : (b - t) * c;
    return { id, car, room: { x: car.x + l * c, y: car.y + ((t + b) * c - tall) / 2, w: (r - l) * c, h: tall }, side: (pl - l) * c, px, line, asks: { word: desk ? at(26) : 5 + at(8), line } };
  });
  const moon = desk ? { x: W - at(438), y: at(300) + HIGHER * spare, r: at(290) } : { x: W - at(204), y: at(118) + HIGHER * spare, r: at(108) };
  const logoW = at(desk ? 860 : 350);
  /** The Devil's whole picture, that wide. */
  const devil = (left: number, top: number, w: number): Rect => ({ x: left, y: top, w, h: (w * INK_OF["enemy/devil"].h) / INK_OF["enemy/devil"].w });
  const foot = H - 44 - (desk ? at(14) : 0);
  return {
    d,
    rail,
    /** How large the land is drawn against its pictures (rail/land.ts). */
    land: at(desk ? 1.1 : 0.55),
    engine: ENGINE.painted * k,
    pictures: {
      engine: { x, y: rail - 377.7 * k, w: 1164 * k, h: 380 * k },
      daisy: { x: x + 597 * k, y: rail - 265 * k, w: 251 * k, h: 127 * k },
      // Whole or as good as, or not at all: on a phone its coupling alone stood at the edge, as if a car were cut off (a player, 2026-12-27).
      caboose: { x: next + 4 * k + (next + 0.5 * 494 * k > W ? W : 0), y: rail - 263 * k, w: 494 * k, h: 264.2 * k },
    } satisfies Readonly<Record<string, Rect>>,
    boards,
    night: { moon, rider: desk ? devil(moon.x - at(364), moon.y - at(346), at(745)) : devil(moon.x - at(132), moon.y - at(136), at(274)) } satisfies Night,
    /** Where he rides while HARD is pointed at: his hooves a little up the bank from the rail, so that the train is before him. */
    devil: desk ? devil(W - at(701), rail - at(674), at(936)) : devil(W - at(348), rail - at(251), at(347)),
    logo: { x: at(desk ? 44 : 12), y: at(desk ? 36 : 8), w: logoW, h: logoW / LOGO_ASPECT.title },
    line: { x: at(desk ? 206 : 78), y: at(desk ? 212 : 82), px: at(desk ? 27 : 14.5) },
    /** What it remembers of his runs, under the line. */
    past: { x: at(desk ? 206 : 78), y: at(desk ? 256 : 104), w: at(desk ? 700 : 440), px: at(desk ? 21 : 14.5) },
    /** The page the tutorial ends on says it in the logo's place. */
    says: { x: at(desk ? 48 : 14), y: at(desk ? 44 : 10), px: at(desk ? 132 : 58) },
    railway: mark(x + 905 * k, rail - 146 * k, 214 * k, LOGO_ASPECT.railway, desk),
    authority: mark(W - at(desk ? 196 : 104), H - at(desk ? 50 : 27), at(desk ? 172 : 94), LOGO_ASPECT.authority, desk, H),
    /** On the ground under the train: the quiet line, and the row of small controls. */
    start: { x: at(desk ? 44 : 12), y: foot, px: desk ? 7.1 + 11.6 * d : 12 },
    small: { x: at(desk ? 700 : 300), y: foot, h: 44, px: at(desk ? 25 : 15.5) },
  };
}

/** The logos' own sizes (their finals' width over height), so each is drawn whole at its height. */
export const LOGO_ASPECT = { title: 2193 / 426, railway: 2055 / 426, authority: 2166 / 426 } as const;
/** A mark: the room a pointer or a finger has on it, how large its picture is in that and how far over its foot. */
export type MarkAt = Rect & { readonly picture: { readonly w: number; readonly h: number }; readonly foot: number };
/** `least`: how low a finger's room may reach. */
const mark = (x: number, y: number, w: number, aspect: number, desk: boolean, least = Infinity): MarkAt => {
  const h = w / aspect;
  const top = Math.min(y + h / 2 - 22, least - 44);
  return desk ? { x, y, w, h, picture: { w, h }, foot: 0 } : { x: x - 5.6, y: top, w: w + 11.2, h: 44, picture: { w, h }, foot: top + 44 - y - h };
};
