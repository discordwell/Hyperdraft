// The town the pages stand in: each city's street, its offices, its apartments and its beds, drawn on the figure's grid.
// Everything is grey. Only he has colour, whoever has signed, and what they have done: a lawn that was mown is green from
// then on (the owner's story, letter 700, 2026-12-27). A painting can take the place of any of them behind the same name
// (index.tsx `PAINTED`).

import { ALL, FAR, G, MOWN, THING } from "./cities.ts";
import { BESIDE, BY_LOT, HE_THERE, PLACES_OF, SEAT_THERE } from "./local.ts";
import { ROOM } from "./rooms.ts";
import { person } from "./drawn/index.js";
import { type Pen, lot, sheet, wide } from "./pen.ts";
import { repainted } from "./tone.ts";

export const PLACE = { w: 375, h: 203 } as const;
export type PlaceName = "street" | "shop" | "office" | "apartment" | "terrace" | "roof" | "closet";
/** `mown`: how many have signed here, for the lawns. `tight`: the page has nothing free at its two sides. */
export type Scenery = { readonly city: string; readonly act: number; readonly mown: number; readonly tight?: boolean; /** What a clock says here. */ readonly hour?: string; /** Which building it is, by its name in fight/people.ts. */ readonly building?: string; /** Nothing of the city's stands about on its street. */ readonly clear?: true };
/** From this day on his sign says MAKE THEM WORK (drawn/hero.js). */
const SIGN_TURNS = 0.24;
/** Where a building's own thing stands (rooms.ts): its middle, and what is left out for it from where on. */
const OWN = { x: 350, y: 158, from: 262 } as const;
/** He, for a picture he is in. */
export type Today = { readonly far: number; readonly gear: Readonly<Partial<Record<string, string>>>; readonly slippers: boolean; /** Whose staff cards he has. */ readonly lanyards: readonly string[] };

const W = ALL.x1 - ALL.x0;
/** Grass, long and grey, or short and in stripes. */
function lawn(p: Pen, x: number, y: number, w: number, h: number, mown: boolean, seed: number): void {
  p.rect(x, y, w, h, mown ? MOWN[0] : G.grass);
  if (mown) for (let i = 0; i < w; i += 12) p.rect(x + i, y, Math.min(6, w - i), h, MOWN[1]);
  else for (let i = 0; i < w; i += 2) ((high) => p.rect(x + i, y - high, 1, high + 2 + lot(i, seed) * (h - 4), i % 4 ? G.long : G.grass2))(2 + lot(seed, i) * 5);
}
/** A window with its frame; what is behind it is drawn by `inside`, cut off at the frame. */
function pane(p: Pen, x: number, y: number, w: number, h: number, inside?: (p: Pen) => void): void {
  p.box(x - 2, y - 2, w + 4, h + 4, G.white, G.line);
  p.rect(x, y, w, h, G.glass);
  if (inside === undefined) return p.poly([[x + w * 0.2, y + h], [x + w * 0.6, y], [x + w * 0.8, y], [x + w * 0.4, y + h]], G.glass2);
  p.to.save();
  p.to.beginPath();
  p.to.rect(x + p.x, y + p.y, w, h);
  p.to.clip();
  inside(p);
  p.to.restore();
}
/** The town out of a window: `foot` is where its horizon is, lower the higher up one stands. */
const view = (at: Scenery, foot: number) => (p: Pen): void => {
  p.rect(ALL.x0, -300, W, 700, G.sky);
  FAR[at.city]?.(p, foot);
  p.rect(ALL.x0, foot, W, 300, G.near);
};
function sky(p: Pen): void {
  p.rect(ALL.x0, -300, W, 500, G.sky);
  for (let i = 0; i < 9; i++) ((x, y) => (p.rect(x, y, 34, 5, G.cloud), p.rect(x + 8, y - 4, 16, 4, G.cloud)))(ALL.x0 + i * 118 + lot(i, 2) * 50, 14 + lot(i, 3) * 34);
}

/** A house of the first act's town: boards, a roof, a door and two windows. */
function house(p: Pen, x: number, foot: number, n: number): void {
  const ink = [G.wall, G.stone, G.wall2][n % 3]!, w = 74, h = 42;
  p.box(x, foot - h, w, h, ink, G.line);
  for (let y = foot - h + 4; y < foot; y += 5) p.rect(x, y, w, 1, G.wall2 === ink ? G.near : G.wall2);
  p.poly([[x - 7, foot - h], [x + 15, foot - h - 25], [x + w - 15, foot - h - 25], [x + w + 7, foot - h]], G.line);
  p.poly([[x - 4, foot - h - 1], [x + 16, foot - h - 24], [x + w - 16, foot - h - 24], [x + w + 4, foot - h - 1]], G.roof);
  p.box(x + w - 27, foot - h - 36, 7, 14, G.brick, G.line);
  p.box(x + 31, foot - 26, 13, 26, G.wood, G.line);
  p.rect(x + 41, foot - 13, 1, 2, G.white);
  for (const a of [9, 53]) pane(p, x + a, foot - 30, 12, 14);
  p.rect(x + 27, foot - 3, 21, 3, G.walk);
}
/** Three floors of brick, as wide as two of those houses. */
function brick(p: Pen, x: number, foot: number, n: number, floors: number): void {
  const w = 76, h = floors * 27 + 8, ink = n % 2 ? G.brick : G.stone2;
  p.box(x, foot - h, w, h, ink, G.line);
  if (n % 2) for (let y = foot - h + 3; y < foot; y += 4) for (let i = (y / 4) % 2 ? 0 : 5; i < w - 5; i += 10) p.rect(x + i, y, 6, 1, G.brick2);
  p.box(x - 3, foot - h - 4, w + 6, 5, G.white2, G.line);
  for (let f = 0; f < floors; f++) for (const a of [8, 32, 56]) if (f > 0 || a !== 32) pane(p, x + a, foot - 24 - f * 27, 12, 15);
  p.box(x + 30, foot - 23, 16, 23, G.dark, G.line);
  p.rect(x + 37, foot - 22, 1, 22, G.steel);
  p.box(x + 26, foot - 28, 24, 4, G.white, G.line);
}
/** Glass from the ground to where nobody sees any more. */
function tower(p: Pen, x: number, foot: number, n: number, high: number): void {
  const w = 76, top = foot - high;
  p.box(x, top, w, high, n % 2 ? G.glass : G.stone2, G.line);
  for (let y = top + 6; y < foot - 26; y += 11) for (let a = 4; a < w - 6; a += 10) p.rect(x + a, y, 7, 7, lot(n, a * 3 + y) > 0.8 ? G.lit : n % 2 ? G.glass2 : G.glass);
  p.rect(x, foot - 22, w, 22, G.dark);
  for (let a = 4; a < w; a += 14) p.rect(x + a, foot - 18, 10, 18, G.glass2);
  p.box(x + 26, foot - 20, 24, 20, G.white2, G.line);
  p.rect(x + 38, foot - 20, 1, 20, G.line);
}
/** Which plot is mown first: the one in the middle, then to both sides. */
const PLOTS = [2, 1, 3, 0, 4, -1, 5, -2, 6, -3, 7, -4, 8] as const;
const PLOT = 92, FOOT = 134;
/** On this one nobody has built: there one sees as far as the horizon, and the city's one true thing stands on it. */
const FREE = 3, THERE = 278;
function street(p: Pen, at: Scenery): void {
  sky(p);
  FAR[at.city]?.(p.from(22, 0), FOOT - 18);
  p.rect(ALL.x0, FOOT - 18, W, 300, G.near);
  for (const [i, n] of PLOTS.entries()) {
    const x = -44 + n * PLOT, k = n + 20;
    if (n === FREE) p.rect(x, FOOT - 6, PLOT, 8, G.grass2);
    else if (at.act === 1) house(p, x + 9, FOOT, k);
    else if (at.act === 4) tower(p, x + 8, FOOT, k, 118 + lot(k, 4) * 90);
    else brick(p, x + 8, FOOT, k, at.act === 2 ? 2 + (k % 2) : 3 + (k % 2));
    lawn(p, x, FOOT, PLOT, 24, i < at.mown, k);
    if (n !== FREE) p.rect(x + 40, FOOT, 14, 24, G.walk);
    p.box(x - 1, FOOT + 4, 2, 20, G.wood2, G.line);
  }
  // The sidewalk, and between it and the road another strip that is somebody's to mow.
  p.rect(ALL.x0, FOOT + 24, W, 12, G.walk);
  for (let x: number = ALL.x0; x < ALL.x1; x += 22) p.rect(x, FOOT + 24, 1, 12, G.walk2);
  lawn(p, ALL.x0, FOOT + 36, W, 7, at.act === 1 && at.city === "akron" && at.mown > 0, 77);
  p.rect(ALL.x0, FOOT + 43, W, 3, G.white2);
  p.rect(ALL.x0, FOOT + 46, W, 300, G.road);
  for (let x: number = ALL.x0; x < ALL.x1; x += 40) p.rect(x, FOOT + 60, 22, 2, G.road2);
  if (at.clear !== true) THING[at.city]?.(p, THERE, FOOT + 30);
}

function shop(p: Pen, at: Scenery): void {
  const wall = at.act === 1 ? G.stone : at.act === 4 ? G.stone2 : G.brick;
  p.rect(ALL.x0, -300, W, 500, wall);
  for (let y = -300; y < 170; y += 7) p.rect(ALL.x0, y, W, 1, at.act === 1 ? G.stone2 : G.brick2);
  p.box(-60, -40, 495, 212, G.dark, G.line);
  p.rect(-56, 24, 487, 144, G.glass);
  // What is left on the shelves.
  for (const y of [70, 104, 138]) {
    p.rect(-56, y, 487, 3, G.wood);
    for (let x = -50; x < 425; x += 9) if (lot(x, y) > 0.72) p.box(x, y - 6 - lot(y, x) * 8, 6, 6 + lot(y, x) * 8, lot(x, 9) > 0.5 ? G.steel : G.wood, G.line);
  }
  p.poly([[-10, 168], [90, 24], [130, 24], [30, 168]], "#5a6270");
  // Its awning, in stripes.
  for (let i = 0; i < 27; i++) p.poly([[-68 + i * 19, 26], [-62 + i * 18.600, 2], [-43.400 + i * 18.600, 2], [-49 + i * 19, 26]], i % 2 ? G.white2 : G.roof);
  p.rect(-68, 26, 513, 2, G.line);
  p.rect(ALL.x0, 172, W, 300, G.walk);
  for (let x: number = ALL.x0; x < ALL.x1; x += 30) p.rect(x, 172, 1, 60, G.walk2);
  lastDay(p, at);
}
/** Beside the wares, at both edges of the page: its last day, and whoever has his old job now. */
function lastDay(p: Pen, at: Scenery): void {
  if (at.tight === true) return;
  const left = -p.x + 25, right = PLACE.w + p.x - 24;
  p.box(right - 18, 44, 36, 26, G.white, G.line);
  p.text("LAST", right - wide("LAST", 2) / 2, 47, G.dark, 2);
  p.text("DAY", right - wide("DAY") / 2, 61, G.dark);
  p.rect(left + 14, 80, 3, 100, G.wood2);
  p.put(person("stand-1", { grey: 1, pose: "stand", t: 1, zoom: 0.92 }), left, 206);
  p.box(left - 21, 42, 42, 41, G.white2, G.line);
  for (const [i, line] of ["ALL", "MUST", "GO"].entries()) p.text(line, left - wide(line, 2) / 2, 45 + i * 12, G.dark, 2);
}

/** A desk with a screen, and a chair somebody has just got up from. */
function desk(p: Pen, x: number, foot: number, n: number): void {
  p.box(x + 14, foot - 24, 12, 13, G.dark, G.line);
  p.rect(x + 19, foot - 11, 2, 9, G.line);
  p.rect(x + 14, foot - 2, 12, 2, G.line);
  p.box(x, foot - 20, 52, 4, G.white2, G.line);
  p.rect(x + 2, foot - 16, 2, 16, G.steel);
  p.rect(x + 48, foot - 16, 2, 16, G.steel);
  p.box(x + 26, foot - 38, 20, 14, G.glass, G.line);
  for (let i = 0; i < 4; i++) p.rect(x + 28, foot - 36 + i * 3, 5 + lot(n, i) * 10, 1, G.lit);
  p.rect(x + 35, foot - 23, 3, 3, G.line);
  p.rect(x + 6, foot - 24, 4, 4, G.white);
}
/** How far below the sill the town lies, act by act: the higher the city, the higher the floor. */
const DOWN = [98, 96, 104, 122] as const;
function office(p: Pen, at: Scenery): void {
  p.rect(ALL.x0, -300, W, 480, G.wall);
  // The ceiling, with its lamps.
  p.rect(ALL.x0, -300, W, 312, G.white2);
  for (let x = ALL.x0 + 20; x < ALL.x1; x += 84) p.box(x, 5, 48, 4, G.white, G.wall2);
  p.rect(ALL.x0, 12, W, 2, G.line);
  const all = at.act >= 3, foot = DOWN[at.act - 1]!;
  for (let x = ALL.x0; x < ALL.x1; x += all ? 74 : 98) pane(p, x + 6, 26, all ? 66 : 62, all ? 90 : 58, view(at, foot));
  p.rect(ALL.x0, 126, W, 28, G.wall2);
  p.rect(ALL.x0, 154, W, 300, G.floor);
  for (let y = 160; y < 400; y += 12) p.rect(ALL.x0, y, W, 1, G.floor2);
  const own = ROOM[at.building ?? ""];
  for (let x = ALL.x0, i = 0; x < (own === undefined ? ALL.x1 : OWN.from - 50); x += 68, i++) desk(p, x, 156, i);
  // A line that goes up, and a plant nobody waters.
  p.box(-92, 34, 60, 40, G.white, G.line);
  p.line(-86, 66, -62, 58, G.dark);
  p.line(-62, 58, -40, 38, G.dark);
  if (own !== undefined) return own(p, OWN.x, OWN.y);
  p.box(384, 132, 14, 22, G.stone, G.line);
  for (const [a, b] of [[-10, -24], [-4, -34], [4, -36], [10, -22]] as const) p.line(391, 131, 391 + a, 131 + b, G.long);
}
function apartment(p: Pen, at: Scenery): void {
  p.rect(ALL.x0, -300, W, 460, G.stone);
  for (let x: number = ALL.x0; x < ALL.x1; x += 124) pane(p, x + 8, -30, 112, 146, view(at, DOWN[at.act - 1]! + 8));
  p.rect(ALL.x0, 120, W, 36, G.stone2);
  p.rect(ALL.x0, 156, W, 300, G.white2);
  for (let x: number = ALL.x0; x < ALL.x1; x += 44) p.line(x, 156, x - 30, 230, G.walk2);
  p.rect(ALL.x0, 155, W, 1, G.line);
  // A sofa nobody has ever sat on, and one that is only for looking at.
  const own = ROOM[at.building ?? ""];
  for (const x of own === undefined ? [-120, 60, 250] : [-120, 60]) {
    p.box(x, 118, 104, 22, G.white, G.line);
    p.box(x - 6, 128, 116, 20, G.white, G.line);
    p.line(x + 52, 129, x + 52, 147, G.white2);
    p.rect(x, 149, 4, 6, G.line);
    p.rect(x + 100, 149, 4, 6, G.line);
  }
  p.rect(200, 60, 2, 95, G.line);
  p.poly([[188, 62], [194, 44], [208, 44], [214, 62]], G.lit);
  p.box(194, 154, 14, 2, G.dark, G.line);
  own?.(p, OWN.x, OWN.y);
}
/** The club's terrace at noon: a table for two, and one chair empty. `roof`: a lawn on top of a tower. */
function terrace(p: Pen, at: Scenery, roof: boolean): void {
  sky(p);
  FAR[at.city]?.(p, roof ? 122 : 104);
  p.rect(ALL.x0, roof ? 122 : 104, W, 100, G.near);
  if (!roof) for (let x: number = ALL.x0; x < ALL.x1; x += 7) p.disc(x, 112 + (x % 3), 6, G.grass2);
  lawn(p, ALL.x0, 126, W, roof ? 80 : 24, false, 5);
  if (roof) {
    p.rect(ALL.x0, 104, W, 3, G.white2);
    for (let x: number = ALL.x0; x < ALL.x1; x += 16) p.rect(x, 104, 2, 22, G.white2);
    p.rect(ALL.x0, 176, W, 300, G.grass2);
    return ROOM[at.building ?? ""]?.(p, OWN.x, OWN.y);
  }
  p.rect(ALL.x0, 150, W, 300, G.stone);
  for (let y = 150; y < 330; y += 14) p.rect(ALL.x0, y, W, 1, G.stone2);
  // They stand on the grass, behind whoever sits in the row.
  const y = 100;
  for (const x of [118, 206]) (p.box(x, y, 16, 30, G.wood, G.line), p.box(x, y + 26, 16, 5, G.wood, G.line), p.rect(x + 1, y + 32, 2, 13, G.wood), p.rect(x + 13, y + 32, 2, 13, G.wood));
  // Lunch with Dad: his chair is kept for him, and he has not come.
  if (at.building === "lunch") (p.box(207, y + 6, 14, 9, G.snow, G.line), p.text("DAD", 209, y + 8, G.dark));
  p.box(140, y + 14, 60, 4, G.white, G.line);
  p.poly([[140, y + 19], [200, y + 19], [196, y + 35], [144, y + 35]], G.white);
  p.rect(168, y + 35, 3, 11, G.wood);
  for (const x of [148, 184]) (p.disc(x + 3, y + 13, 4, G.white2, 0.4), p.box(x + 9, y + 6, 3, 7, G.glass2, G.line));
  ROOM[at.building ?? ""]?.(p, OWN.x, OWN.y);
}

/** She is nine and runs the elevator: turned to him, her pen ready. */
function girl(p: Pen, x: number, y: number, t: number): void {
  const skin = "#c6b9ae", hair = "#4c4446", dress = "#7b8696", writes = t % 5 < 1.4 ? Math.floor(t * 6) % 2 : 0;
  for (const a of [-7, 3]) (p.box(x + a, y - 17, 4, 12, skin, G.line), p.box(x + a, y - 7, 4, 4, G.white, G.line), p.box(x + a - 2, y - 3, 7, 3, G.dark, G.line));
  p.disc(x + 12, y - 52, 5, G.line), p.disc(x + 12, y - 52, 4, hair), p.poly([[x + 9, y - 50], [x + 17, y - 50], [x + 18, y - 38], [x + 13, y - 36]], hair);
  p.poly([[x - 8, y - 38], [x + 9, y - 38], [x + 15, y - 14], [x - 14, y - 14]], G.line), p.poly([[x - 7, y - 37], [x + 8, y - 37], [x + 13, y - 15], [x - 12, y - 15]], dress);
  p.poly([[x - 5, y - 37], [x, y - 32], [x + 5, y - 37]], G.white);
  p.disc(x, y - 50, 12, G.line), p.disc(x, y - 50, 11, skin);
  p.poly([[x - 11, y - 52], [x - 9, y - 58], [x - 3, y - 62], [x + 5, y - 62], [x + 11, y - 56], [x + 11, y - 42], [x + 6, y - 42], [x + 5, y - 54], [x - 4, y - 56]], hair);
  for (const a of [-7, 0]) t % 4.3 < 0.15 ? p.rect(x + a, y - 48, 3, 1, G.line) : (p.rect(x + a, y - 50, 3, 4, G.white), p.rect(x + a, y - 50, 2, 4, G.line)), p.rect(x + a, y - 53, 4, 1, hair);
  p.rect(x - 5, y - 42, 5, 1, G.line);
  // The clipboard on her arm, and what she writes on it.
  p.line(x - 8, y - 34, x - 17, y - 25, G.line), p.box(x - 26, y - 40, 14, 19, G.wood, G.line), p.rect(x - 24, y - 37, 10, 14, G.white), p.rect(x - 22, y - 41, 6, 2, G.steel);
  for (let i = 0; i < 4; i++) p.rect(x - 22, y - 35 + i * 3, 6 - (i % 2) * 2, 1, G.wall2);
  p.poly([[x + 7, y - 36], [x + 11, y - 32], [x - 9, y - 24], [x - 11, y - 28]], G.line), p.poly([[x + 7, y - 35], [x + 9, y - 32], [x - 9, y - 25], [x - 10, y - 27]], dress), p.box(x - 13, y - 29, 4, 4, skin, G.line), p.line(x - 13, y - 29, x - 17 + writes, y - 34, G.lit);
}
/** One of them at what they are at, as in a fight; those with things of their own bring them along. */
const busy = (p: Pen, who: string, t: number, x: number, yaw = 0, zoom = 1): void => p.put(person(who, { grey: 1, pose: "work", t, yaw, zoom }), x, 197);
const many = (p: Pen, n = 6): void => { for (let i = 0; i < n; i++) p.box(236 + (i % 2) * 31 + (i > 3 ? 6 : 0), 170 - Math.floor(i / 2) * 27, 28, 25, i % 2 ? G.stone : G.stone2, G.line); };
function clock(p: Pen, x: number, y: number, rings: boolean): void {
  for (const s of [-1, 1]) (p.disc(x + s * 4, y - 12, 2, G.line), p.rect(x + s * 4 - (s < 0 ? 1 : 0), y - 1, 2, 2, G.line));
  p.disc(x, y - 6, 6, G.line), p.disc(x, y - 6, 5, rings ? G.lit : G.white), p.line(x, y - 6, x, y - 9, G.line), p.line(x, y - 6, x + 2, y - 6, G.line);
}
/** Whoever is in the elevator, by the event's name in content/events.ts, beside him and turned to him, with their things. */
const INSIDE: Readonly<Record<string, (p: Pen, t: number) => void>> = {
  accounts: (p, t) => (other(p, "stand-2", t), p.box(196, 128, 22, 28, G.white, G.line), Array.from({ length: 12 }, (_, i) => p.rect(198 + (i % 3) * 7, 131 + Math.floor(i / 3) * 6, 5, 2, (i * 5) % 7 < 3 ? G.dark : G.near))),
  mirror: (p) => (p.line(236, 134, 236, 142, G.line), p.poly([[222, 144], [250, 144], [254, 196], [218, 196]], G.line), p.poly([[223, 145], [249, 145], [253, 195], [219, 195]], G.dark), p.rect(236, 146, 1, 48, G.steel)),
  movers(p, t) {
    many(p);
    other(p, "stand-1", t);
    p.box(192, 126, 32, 26, G.stone, G.line);
    p.rect(192, 137, 32, 3, G.stone2);
  },
  clipboard: (p, t) => girl(p, 222, 197, t),
  voice(p, t) {
    p.box(222, 62, 28, 38, G.white2, G.line);
    for (const y of [68, 73, 78, 83]) p.rect(227, y, 18, 1, G.dark);
    p.disc(236, 92, 2, t % 4 < 2.500 ? G.lit : G.dark);
    // The courier lies there, on the bag the lunches were in.
    p.box(174, 184, 20, 14, G.near, G.line);
    p.put(person("stand-2", { grey: 1, pose: "lie", t: 1.4, zoom: 0.95 }), 226, 206);
  },
  pitch: (p, t) => busy(p, "growth", t, 172),
  leaving(p) {
    // The card stands behind the cake, open, with everybody's name in it.
    p.poly([[232, 158], [246, 154], [246, 190], [232, 192]], G.line), p.poly([[233, 159], [245, 155], [245, 189], [233, 191]], G.white);
    p.poly([[246, 154], [260, 158], [260, 192], [246, 190]], G.line), p.poly([[247, 155], [259, 159], [259, 191], [247, 189]], G.snow);
    for (let i = 0; i < 9; i++) p.rect(235 + (i % 2) * 14, 163 + i * 3, 5 + ((i * 5) % 5), 1, i % 3 ? G.near : G.dark);
    // No candles: it is nobody's birthday.
    p.box(188, 191, 52, 4, G.steel, G.line), p.box(192, 170, 44, 22, G.white, G.line), p.rect(193, 171, 42, 3, G.wall2);
    for (let i = 0; i < 7; i++) p.rect(194 + i * 6, 174, 3, 1 + (i % 2) * 2, G.wall2);
    p.text("BYE", 214 - Math.ceil(wide("BYE") / 2), 180, G.dark);
  },
  alarms(p, t) {
    p.put(person("doctor", { grey: 1, pose: "sit", t: 3 }), 208, 197);
    // Six of them round the chair, and in turn one goes off.
    [[176, 203], [190, 208], [206, 206], [222, 209], [238, 205], [252, 201]].forEach(([x = 0, y = 0], i) => {
      const rings = Math.floor(t / 1.5) % 6 === i;
      clock(p, x + (rings ? (Math.floor(t * 4) % 2) * 2 - 1 : 0), y, rings);
    });
  },
  retired: (p, t) => busy(p, "retired", t, 216),
  sleep: (p, t) => busy(p, "rest", t, 216, -40),
  bet(p, t) {
    busy(p, "fund", t, 206);
    // His screens again, over the drawn ones: without their colours nobody takes those for screens.
    for (let i = 0; i < 4; i++) {
      const y = 77 + i * 13, at = (n: number): number => y + 5 + Math.round(3 * Math.sin(n * 1.7 + i * 2 + Math.floor(t * 2) * 0.6));
      p.box(227, y, 36, 12, G.dark, G.line);
      for (let n = 0; n < 7; n++) p.line(230 + n * 4, at(n), 234 + n * 4, at(n + 1), G.lit);
    }
  },
  club: (p, t) => busy(p, "club", t, 214),
};
/**
 * The same elevator once he has chosen, by the event and the choice, where what is then said can be seen (a player by hand,
 * 2026-12-27: "The one joke of the page is told and not shown"). Where nothing stands here all stays as it was.
 */
const AFTER: Readonly<Record<string, (p: Pen, t: number) => void>> = {
  "accounts yours": (p, t) => (other(p, "stand-2", t), p.box(228, 150, 22, 4, G.dark, G.line)),
  "mirror bag": (p) => (p.line(236, 134, 236, 140, G.line), p.line(236, 140, 226, 147, G.line), p.line(236, 140, 246, 147, G.line), p.line(226, 147, 246, 147, G.line)),
  "movers carry": (p, t) => (many(p, 3), other(p, "stand-1", t)),
  "movers sort": (p, t) => (many(p), other(p, "stand-1", t), p.box(192, 126, 32, 26, G.stone, G.line), p.rect(195, 133, 26, 11, G.white), p.text("MISC", 208 - Math.ceil(wide("MISC") / 2), 136, G.dark)),
  "voice climb": (p) => (p.box(202, -8, 44, 12, G.line, G.near), p.poly([[202, 4], [206, 4], [202, 26], [198, 25]], G.line), p.put(person("stand-2", { grey: 1, pose: "lie", t: 1.4, zoom: 0.95 }), 226, 206), p.box(174, 184, 20, 14, G.near, G.line)),
  "pitch what": (p, t) => p.put(person("growth", { grey: 1, pose: "stand", t: 1 + (t % 6), yaw: -60 }), 190, 197),
  "leaving slice": (p) => (INSIDE["leaving"]!(p, 0), p.poly([[206, 168], [222, 168], [216, 192], [210, 192]], G.steel), p.line(206, 170, 211, 191, G.line), p.line(222, 170, 216, 191, G.line)),
  "alarms off": (p) => (p.put(person("doctor", { grey: 1, pose: "sit", t: 3 }), 208, 197), [[176, 203], [190, 208], [206, 206], [222, 209], [238, 205], [252, 201]].forEach(([x = 0, y = 0]) => clock(p, x, y, false))),
  "alarms take": (p) => (p.put(person("doctor", { grey: 1, pose: "sit", t: 3 }), 208, 197), [[176, 203], [190, 208], [222, 209], [238, 205], [252, 201]].forEach(([x = 0, y = 0]) => clock(p, x, y, false))),
  "retired after": (p) => p.put(person("retired", { grey: 1, pose: "lie", t: 1.4 }), 226, 206),
  "sleep buy": (p, t) => other(p, "rest", t), "sleep show": (p, t) => other(p, "rest", t),
  "bet stay": (p, t) => other(p, "fund", t), "bet plug": (p, t) => other(p, "fund", t),
  "club past": (p, t) => p.put(person("club", { grey: 1, pose: "stand", t: 1 + (t % 6), yaw: 150 }), 214, 197), "club know": (p, t) => other(p, "club", t),
};
/** What he does himself then: he sleeps, his legs still hang out of the ceiling, or he holds out both arms for a box. */
const HE_THEN: Readonly<Record<string, "lies" | "climbs" | "carries">> = { "movers carry": "carries", "voice climb": "climbs", "sleep buy": "lies", "sleep show": "lies" };
const other = (p: Pen, who: string, t: number, zoom = 1): void => p.put(person(who, { grey: 1, pose: "stand", t: 1 + (t % 6), yaw: -60, zoom }), 220, 197);
/** Between which floors it hangs: the houses grow from city to city (a player by hand, 2026-12-27: it said 7-8 in every one). */
const floors = (far: number): string => ((n) => `${n}-${n + 1}`)(2 + Math.round(far * far * 70));
function elevator(p: Pen, t: number, holds: string, chosen: string | null, him: Today, who?: string): void {
  const own = PLACES_OF[holds];
  if (own !== undefined) return (own(p, t, { chosen, with: who }), BESIDE[holds]?.(p, t, { chosen, with: who }), inElevator(p, t, holds, chosen, him));
  p.rect(ALL.x0, -300, W, 900, G.dark);
  p.box(-30, -8, 435, 190, G.steel, G.line);
  for (let x = -30; x < 405; x += 62) p.box(x + 4, 14, 54, 118, holds === "mirror" ? G.sky : G.wall2, G.near);
  if (holds === "mirror") (inMirrors(p, t, him), p.rect(-29, 132, 433, 50, G.steel));
  if (holds === "mirror") for (let x = -30; x < 405; x += 62) p.poly([[x + 10, 132], [x + 34, 14], [x + 44, 14], [x + 20, 132]], G.snow);
  p.box(-30, 134, 435, 5, G.white, G.line);
  p.rect(-30, 182, 435, 2, G.line);
  p.poly([[-30, 182], [405, 182], [440, 260], [-65, 260]], G.floor2);
  for (const x of [60, 246]) p.box(x, -3, 44, 4, G.lit, G.line);
  between(p, him);
  (AFTER[`${holds} ${chosen}`] ?? INSIDE[holds])?.(p, t);
  BESIDE[holds]?.(p, t, { chosen, with: who });
  inElevator(p, t, holds, chosen, him);
  if (HE_THEN[`${holds} ${chosen}`] === "climbs") p.rect(ALL.x0, -300, W, 292, G.dark), p.rect(ALL.x0, -9, W, 1, G.line);
}
/** Between which two floors it hangs. */
const between = (p: Pen, him: Today): void => ((says) => (p.box(173 - Math.ceil(wide(says, 2) / 2), 0, wide(says, 2) + 10, 15, G.dark, G.line), p.text(says, 178 - Math.ceil(wide(says, 2) / 2), 3, G.lit, 2)))(floors(him.far));
/** In the painted mirrors he stands behind himself, smaller and smaller, once from the front and once from behind. After the speech one of them means it; the bag had a vest in it. */
function inDepth(p: Pen, t: number, him: Today, chosen: string | null): void {
  const gear = chosen === "bag" ? { ...him.gear, torso: "fleece" } : him.gear;
  for (const [x, foot, zoom, yaw] of [[168, 93, 0.31, 40], [175, 106, 0.47, 150], [190, 126, 0.72, 40], [213, 158, 1.1, 150]] as const)
    p.put(person("doug", { day: him.far, gear, lanyards: him.lanyards, slippers: him.slippers, grey: 1, pose: chosen === "speech" && zoom === 0.72 ? "thumb" : "stand", t: 1 + (t % 6), sign: false, zoom, yaw: chosen === "speech" && zoom === 0.72 ? -40 : yaw }), x, foot);
}
/** In every wall he sees himself, from the side he does not know. */
function inMirrors(p: Pen, t: number, him: Today): void {
  for (const [x, yaw] of [[84, 150], [196, 210], [258, 165], [22, 195]] as const) p.put(person("doug", { day: him.far, gear: him.gear, lanyards: him.lanyards, slippers: him.slippers, grey: 1, pose: "stand", t: 1 + (t % 6), sign: false, zoom: 0.92, yaw }), x, 180);
}
/** He himself in it. */
/** `large`: how much larger he is than in the drawing: a painted elevator is narrow, and whoever is in it fills it. */
function inElevator(p: Pen, t: number, holds: string, chosen: string | null, him: Today, large = 1): void {
  const he = HE_THEN[`${holds} ${chosen}`], sits = HE_THERE[`${holds} ${chosen}`] ?? HE_THERE[holds];
  if (sits !== undefined) return p.put(person("doug", { day: him.far, gear: him.gear, lanyards: him.lanyards, slippers: him.slippers, grey: 1, pose: sits, t: sits === "lie" ? 1.4 : 1 + (t % 6), sign: false, zoom: large, ...(large > 1 && SEAT_THERE.has(holds) ? { chair: false } : {}) }), sits === "lie" && large > 1 ? 170 : 142, sits === "lie" ? 206 : 194);
  p.put(person("doug", { day: him.far, gear: him.gear, lanyards: him.lanyards, slippers: him.slippers, grey: 1, pose: he === "lies" ? "lie" : he === "carries" ? "give" : "stand", t: he === "lies" ? 1.4 : he === "carries" ? 2 : 1 + (t % 6), sign: false, zoom: large }), he === "climbs" ? (large > 1 ? 125 : 224) : he === "lies" ? (large > 1 ? 154 : 146) : large > 1 ? (holds === "pitch" ? 112 : 126) : holds === "pitch" ? 122 : 138, he === "climbs" ? (large > 1 ? 58 : 34) + (Math.floor(t * 2) % 2) : he === "lies" ? 206 : 197);
  // Some of the forty stand by the door now, and he has one of them in his arms.
  if (he === "carries" && large > 1) (p.box(148, 78, 46, 37, "#8c8e80", G.line), p.rect(167, 79, 8, 9, "#b0b1a2"), p.box(72, 168, 42, 36, "#7b7d72", G.line), p.rect(89, 169, 8, 9, "#a3a496"));
  else if (he === "carries") (p.box(152, 121, 28, 23, G.stone, G.line), p.rect(152, 131, 28, 2, G.stone2), p.box(108, 178, 28, 25, G.stone2, G.line));
}
/** Where he dresses: a wall, and a rail of hangers where nothing stands before it. */
function closet(p: Pen, at: Scenery): void {
  p.rect(ALL.x0, -300, W, 480, G.wall);
  for (let x: number = ALL.x0; x < ALL.x1; x += 14) p.rect(x, -300, 6, 480, "#94979b");
  p.rect(ALL.x0, 172, W, 4, G.wall2);
  p.rect(ALL.x0, 176, W, 300, G.floor);
  for (let y = 183; y < 400; y += 9) p.rect(ALL.x0, y, W, 1, G.floor2);
  if (at.clear === true) return;
  p.rect(-120, 30, 620, 3, G.steel);
  for (let x = -104; x < 490; x += 26) (p.line(x, 33, x - 8, 42, G.line), p.line(x, 33, x + 8, 42, G.line), p.line(x - 8, 42, x + 8, 42, G.line));
}
/** A tree's head: round lumps of leaves in one line, the light on its upper left. */
function crown(p: Pen, x: number, y: number): void {
  const lumps = [[0, -8, 20], [-19, 3, 15], [19, 2, 15], [-8, 12, 14], [9, 13, 13]] as const;
  for (const [a, b, r] of lumps) p.disc(x + a, y + b, r + 1, G.line);
  for (const [a, b, r] of lumps) p.disc(x + a, y + b, r, G.long);
  for (const [a, b, r] of lumps) p.disc(x + a - 2, y + b - 2, r - 3, G.grass2);
  for (let i = 0; i < 46; i++) ((a, b) => a * a + b * b < 1 && p.rect(x + a * 30, y + 2 + b * 22, 3, 1, i % 3 ? G.long : G.grass))(lot(i, x) * 2 - 1, lot(i, x + 1) * 2 - 1);
}
/** Her cap and a note: she had the bed before him, and it is still warm. A white note alone was a square that nobody saw (letter 714, 2026-12-27). */
function hers(p: Pen, x: number, y: number): void {
  p.box(x + 16, y - 6, 10, 7, G.white, G.line);
  p.rect(x + 18, y - 4, 6, 1, G.dark);
  p.rect(x + 18, y - 2, 4, 1, G.dark);
  p.poly([[x - 1, y + 1], [x - 1, y - 5], [x + 2, y - 9], [x + 12, y - 9], [x + 15, y - 5], [x + 15, y + 1]], G.line);
  p.poly([[x, y], [x, y - 5], [x + 3, y - 8], [x + 11, y - 8], [x + 14, y - 5], [x + 14, y]], HERS.cloth);
  p.rect(x, y - 3, 14, 2, HERS.band);
  p.rect(x + 5, y - 7, 4, 4, HERS.badge);
  p.box(x - 5, y, 13, 2, HERS.peak, G.line);
}
const HERS = { cloth: "#35527c", band: "#22344f", badge: "#e3bd55", peak: "#1f2430" } as const;
/** Today's sign, put down: its front until he has turned it round (drawn/hero.js turns it over at the same day). */
function signDown(p: Pen, x: number, y: number, far: number): void {
  const turned = far >= SIGN_TURNS, [board, light, ink] = turned ? ["#e9dfc6", "#f7f0dc", "#2f2a38"] : ["#c2412f", "#d75c46", "#f6ecd6"], rows = turned ? ["MAKE THEM", "WORK"] : ["EVERYTHING", "MUST GO"];
  p.box(x + 23, y - 62, 3, 62, G.wood2, G.line);
  p.box(x, y - 84, 49, 25, board, G.line);
  p.rect(x, y - 84, 49, 1, light);
  rows.forEach((s, i) => p.text(s, x + (50 - wide(s)) / 2, y - 79 + i * 9, ink));
}
/** Five in the morning: he is up, in the bed of whichever city it was, with a smoothie, and downloads the app; and whoever beat him is glad for him, outside the window. */
/** The window of the room he sleeps in: where its pane begins, how wide it is and how high. */
const PANE = { plain: [150, 20, 140, 76], good: [20, 4, 335, 112] } as const;
/**
 * A painted room with a window of its own: its pane, and where the feet of whoever has beaten him are in it. `hangs`: he stands
 * where the windows are cleaned from; `round`: a porthole; else he stands outside on the ground, or bends down to a cellar.
 */
type Window = { readonly pane: readonly [x: number, y: number, w: number, h: number]; readonly feet: readonly [x: number, y: number]; readonly hangs?: true; readonly round?: true };
const WINDOWS: Readonly<Record<string, Window>> = {
  newyork: { pane: [186, -78, 176, 180], feet: [302, 86], hangs: true },
  saltlake: { pane: [139, 16, 98, 40], feet: [208, 97] },
  pittsburgh: { pane: [-97, -13, 569, 39], feet: [336, 66] },
  austin: { pane: [9, -4, 175, 108], feet: [131, 101] },
  boston: { pane: [141, 4, 93, 93], feet: [188, 113], round: true },
  washington: { pane: [330, -49, 68, 174], feet: [347, 96], hangs: true },
  sanfrancisco: { pane: [293, -29, 61, 143], feet: [323, 86], hangs: true },
  openrange: { pane: [300, -30, 165, 160], feet: [390, 124] },
  grandtotal: { pane: [-148, -40, 122, 174], feet: [-56, 116] },
  careful: { pane: [152, -55, 80, 83], feet: [184, 34], hangs: true },
};
type GivesIn = { readonly beaten: string };
/** Something to lie on, in each city's own way, with the town outside. */
function bed(p: Pen, at: Scenery, t: number, him: Today, lying: boolean, gives?: GivesIn): void {
  if (at.act === 1) {
    street(p, { ...at, clear: true });
    // A hammock in a yard where nobody minds. What the town has on its lawn stands beside the trees, not behind one.
    THING[at.city]?.(p, 352, FOOT + 24);
    p.rect(ALL.x0, 158, W, 300, G.grass);
    for (let x: number = ALL.x0; x < ALL.x1; x += 2) p.rect(x, 158 - lot(x, 1) * 6, 1, 8, G.long);
    for (const x of [92, 292]) (p.box(x, 74, 9, 100, G.wood2, G.line), p.rect(x + 1, 75, 3, 98, G.wood), crown(p, x + 4, 72));
    return inBed(p, at, t, him, lying);
  }
  const good = at.act === 4;
  p.rect(ALL.x0, -300, W, 480, at.act === 2 ? G.wall : G.stone);
  if (at.act === 2) for (let x: number = ALL.x0; x < ALL.x1; x += 14) p.rect(x, -300, 6, 480, G.wall2);
  p.rect(ALL.x0, 172, W, 4, G.wall2);
  p.rect(ALL.x0, 176, W, 300, good ? G.white2 : G.floor);
  for (let y = 185; y < 400; y += 9) p.rect(ALL.x0, y, W, 1, good ? G.walk2 : G.floor2);
  const [left, top, across, down] = PANE[good ? "good" : "plain"];
  pane(p, left, top, across, down, (p) => {
    view(at, good ? 104 : 88)(p);
    if (gives !== undefined) outside(p, t, good, gives.beaten);
  });
  const [a, b] = good ? [20, 355] : [150, 290];
  for (const [x, s] of [[a - 16, 1], [b - 2, -1]] as const) for (let i = 0; i < 18; i++) p.rect(x + i, good ? 0 : 14, 1, good ? 128 : 96, [G.white2, G.white2, G.white, G.stone2][(i * s + 40) % 4]!);
  // The bed: narrow in a motel, and in the last city so wide that two would never meet in it.
  const [x, w] = bedOf(at.act), high = HIGH;
  p.box(x - 7, high - (good ? 52 : 34), 9, 88 - (good ? 0 : 8), G.wood, G.line);
  p.box(x, high + 10, w, 26, G.white, G.line);
  p.box(x, high, w, 14, G.snow, G.line);
  p.rect(x + w * 0.34, high, w * 0.66, 26, G.far);
  for (let i = 0; i < w * 0.66; i += 16) p.rect(x + w * 0.34 + i, high, Math.min(6, w * 0.66 - i), 26, G.far2);
  p.rect(x + w * 0.34, high, 2, 26, G.line);
  p.rect(x + 4, high + 37, 5, 10, G.line);
  p.rect(x + w - 9, high + 37, 5, 10, G.line);
  p.poly([[x + 6, high], [x + 9, high - 11], [x + 50, high - 11], [x + 54, high]], G.line);
  p.poly([[x + 8, high], [x + 11, high - 9], [x + 48, high - 9], [x + 51, high]], G.white);
  p.box(x + w + 8, high + 4, 26, 40, G.wood, G.line);
  p.box(x + w + 11, high - 8, 20, 11, G.dark, G.line);
  if (gives !== undefined) return isUp(p, t, at, him);
  // In a motel the city's true thing has come in with him; where the beds are good, nobody would let it.
  if (at.act === 2) THING[at.city]?.(p, x + w + 56, 190);
  inBed(p, at, t, him, lying);
}
/** How far from the left a bed begins, how wide it is, and how high one lies in it. */
const bedOf = (act: number): readonly [x: number, w: number] => (act === 4 ? [58, 270] : act === 3 ? [84, 220] : [96, 190]), HIGH = 132;
/** He in it or before it, her cap on the pillow, and the hour on the clock. The hammock goes up at both sides of whoever lies in it. */
/** Whoever has beaten him stands where the windows are cleaned from: it is five, and there is always something one can do. */
function outside(p: Pen, t: number, good: boolean, beaten: string): void {
  const x = good ? 296 : 188, y = good ? 98 : 78;
  for (const side of [-34, 34]) p.rect(x + side, -300, 1, 300 + y, G.line);
  p.put(person(beaten, { grey: 1, pose: "signed", t, zoom: 0.8 }), x, y + 26);
  p.box(x - 40, y - 6, 80, 3, G.steel, G.line);
  p.box(x - 40, y + 6, 80, 40, G.near, G.line);
}
/** He gave in: he is up at five beside his bed, with a green smoothie and the app, and his sign leans on the wall. */
function isUp(p: Pen, t: number, at: Scenery, him: Today, painted = false): void {
  const x = at.act === 4 ? 222 : 240;
  bedside(p, at, "5:00", painted);
  signDown(p, 100, 212, him.far);
  p.put(person("doug", { day: him.far, gear: him.gear, lanyards: him.lanyards, zoom: 1.35, pose: "phone", t: 1 + (t % 3), sign: false, slippers: him.slippers }), x, 222);
  p.box(x + 11, 163, 9, 13, "#8fb552", G.line);
  p.rect(x + 12, 164, 2, 11, "#a9cb70");
  p.box(x + 10, 160, 11, 3, "#cfe0d8", G.line);
  p.line(x + 16, 159, x + 19, 152, G.line);
}
/** The clock beside the bed: in a painting it stands where the painter has put the table, its middle and its foot. */
const CLOCKS: Readonly<Record<string, readonly [x: number, foot: number]>> = { raleigh: [325, 134], newyork: [385, 148], sanfrancisco: [363, 133], washington: [325, 138], austin: [326, 138], saltlake: [307, 141], pittsburgh: [312, 128], boston: [324, 132], openrange: [371, 164], grandtotal: [25, 139], careful: [19, 146] };
function bedside(p: Pen, at: Scenery, says: string, painted: boolean): void {
  const [bx, w] = bedOf(at.act), [x, foot] = (painted ? CLOCKS[at.city] : undefined) ?? [bx + w + 21, HIGH + 3];
  if (painted) p.box(x - 10, foot - 11, 20, 11, G.dark, G.line);
  p.text(says, x - Math.ceil(wide(says) / 2), foot - 8, G.lit);
  // Grand Total has the same hour on its wall, as large as a cart wheel.
  if (painted && at.city === "grandtotal") {
    const [hour = 0, minute = 0] = says.split(":").map(Number);
    for (const [turn, long] of [[minute / 60, 40], [(hour % 12) / 12 + minute / 720, 26]] as const) for (let i = 0; i < long; i++) p.rect(256 + Math.round(Math.sin(turn * 2 * Math.PI) * i), -2 - Math.round(Math.cos(turn * 2 * Math.PI) * i), 3, 3, G.dark);
  }
}
function inBed(p: Pen, at: Scenery, t: number, him: Today, lying: boolean, painted = false): void {
  const he = { day: him.far, gear: him.gear, lanyards: him.lanyards, grey: 1, sign: false, slippers: him.slippers } as const, [x, w] = bedOf(at.act), hour = at.hour ?? "";
  if (lying) p.put(person("doug", { ...he, zoom: 1.15, pose: "lie", t: 1.4 + (t % 5) }), at.act === 1 ? 194 : x + 92, at.act === 1 ? 160 : HIGH + 7);
  // The front columns of that bed stand before him.
  if (painted && lying && at.city === "washington") for (const [from, to] of [[153, 160], [227, 235]] as const) p.to.clearRect(from + p.x, 60 + p.y, to - from, 120);
  if (at.act === 1) {
    const from = 101, to = 292;
    for (let x = from; x < to; x++) ((sag) => (p.rect(x, 118 + sag, 1, 2, G.line), Math.abs(x - 196) < 66 && p.rect(x, 119 + sag, 1, 13 - Math.abs(x - 196) * 0.1, x % 8 < 4 ? G.white : G.white2)))(36 * (1 - ((2 * (x - from)) / (to - from) - 1) ** 2));
    hers(p, 128, 137);
  } else (hers(p, x + 16, HIGH - 10), bedside(p, at, hour, painted));
  if (!lying) p.put(person("doug", { ...he, pose: "stand", t: 1 + (t % 6) }), 222, 205);
}

const PLACES: Readonly<Record<PlaceName, (p: Pen, at: Scenery) => void>> = {
  street, shop, office, apartment, terrace: (p, at) => terrace(p, at, false), roof: (p, at) => terrace(p, at, true), closet,
};
/** A board as the town puts up everywhere, with its words in the town's own letters, `k` dots to a dot of theirs, and room under them. It stands on two posts, or hangs from two strings that come from above: `over` dots of either. */
export function paintBoard(canvas: HTMLCanvasElement, w: number, h: number, words: string, k: number, posts: boolean, over: number): void {
  if (stale(canvas, w, h, words, k, posts, over)) return;
  const p = sheet(canvas, w, h + over, { w, h: h + over }), y = posts ? 0 : over, foot = posts ? h : 0;
  for (const x of [Math.round(w * 0.12), Math.round(w * 0.88)]) (p.rect(x - 2, foot, posts ? 5 : 2, over, G.line), posts && p.rect(x - 1, foot, 3, over, G.wood2));
  p.box(1, y + 1, w - 2, h - 2, G.white, G.line);
  p.rect(2, y + h - 3, w - 4, 1, G.white2);
  for (const x of [Math.round(w * 0.12), Math.round(w * 0.88)]) p.rect(x - 1, y + 3, 2, 2, G.wood2);
  p.text(words, (w - wide(words, k)) / 2, y + 4 + k, G.dark, k);
}

const drawn = new WeakMap<HTMLCanvasElement, string>();
/** Whether a canvas has to be drawn again for `ask`: nothing in the town moves but he. */
function stale(canvas: HTMLCanvasElement, ...ask: readonly unknown[]): boolean {
  const now = JSON.stringify(ask), was = drawn.get(canvas);
  drawn.set(canvas, now);
  if (was !== now) repainted.add(canvas);
  return was !== now;
}
export function paintPlace(canvas: HTMLCanvasElement, w: number, h: number, name: PlaceName, at: Scenery): void {
  if (stale(canvas, w, h, name, at)) PLACES[name](sheet(canvas, w, h, PLACE), at);
}
export function paintBed(canvas: HTMLCanvasElement, t: number, w: number, h: number, at: Scenery, him: Today, lies: boolean): void {
  if (stale(canvas, w, h, at, him, lies, Math.floor(t * 4))) bed(sheet(canvas, w, h, PLACE), at, t, him, lies);
}
/** `beaten`: who has beaten him. */
export function paintGivesIn(canvas: HTMLCanvasElement, t: number, w: number, h: number, at: Scenery, him: Today, beaten: string): void {
  if (stale(canvas, w, h, at, him, beaten, Math.floor(t * 6))) bed(sheet(canvas, w, h, PLACE), at, t, him, false, { beaten });
}
/** The same over a painting of the bed in that city: the pane of its window lies where the drawing has it. */
export function paintInGivesIn(canvas: HTMLCanvasElement, t: number, w: number, h: number, at: Scenery, him: Today, beaten: string): void {
  if (!stale(canvas, w, h, at, him, beaten, Math.floor(t * 6))) return;
  const p = sheet(canvas, w, h, PLACE), own = WINDOWS[at.city], [x, y, wide, high] = own?.pane ?? PANE[at.act === 4 ? "good" : "plain"];
  p.to.clearRect(0, 0, w, h);
  p.to.save();
  p.to.beginPath();
  // A round one row by row, so that no dot of its rim is half one thing and half another.
  if (own?.round === true) for (let i = 0; i < high; i++) ((half) => p.to.rect(x + p.x + Math.round(wide / 2) - half, y + p.y + i, half * 2, 1))(Math.round((wide / 2) * Math.sqrt(1 - ((2 * i + 1) / high - 1) ** 2)));
  else p.to.rect(x + p.x, y + p.y, wide, high);
  p.to.clip();
  if (own === undefined) outside(p, t, at.act === 4, beaten);
  else {
    if (own.hangs === true) for (const side of [-34, 34]) p.rect(own.feet[0] + side * 0.8, -300, 1, 300 + own.feet[1] - 26, G.line);
    p.put(person(beaten, { grey: 1, pose: "signed", t, zoom: 0.8 }), ...own.feet);
    if (own.hangs === true) (p.box(own.feet[0] - 40, own.feet[1] - 32, 80, 3, G.steel, G.line), p.box(own.feet[0] - 40, own.feet[1] - 20, 80, 40, G.near, G.line));
  }
  p.to.restore();
  isUp(p, t, at, him, true);
}
export function paintElevator(canvas: HTMLCanvasElement, t: number, w: number, h: number, holds: string, chosen: string | null, him: Today, who?: string): void {
  if (stale(canvas, w, h, holds, chosen, him, who, Math.floor(t * 4))) elevator(sheet(canvas, w, h, PLACE), t, holds, chosen, him, who);
}
/** Where the painted grass is one meadow, and no path goes through it to a door. */
const MEADOWS: ReadonlySet<string> = new Set(["sanfrancisco", "raleigh", "washington", "saltlake", "boston", "binghamton", "yakima", "lincoln", "mobile", "pueblo", "altoona", "openrange", "grandtotal", "careful"]);
/** Over a painted street, where every garden is still wild: the lawns that are mown by now, each as wide as its plot and with its path left free. Before the plot nobody has built on stands the town's one true thing, and it stays. */
function mown(p: Pen, at: Scenery): void {
  for (const n of PLOTS.filter((n) => n !== FREE).slice(0, at.mown)) {
    const x = -44 + n * PLOT;
    lawn(p, x + 2, FOOT, PLOT - 3, 24, true, n + 20);
    if (!MEADOWS.has(at.city)) p.to.clearRect(x + 40 + p.x, FOOT + p.y, 14, 24);
  }
  if (at.city === "akron" && at.mown > 0) lawn(p, ALL.x0, FOOT + 36, W, 7, true, 77);
}
/** Over a painting of the street or of a shop: what is of today. */
export function paintOver(canvas: HTMLCanvasElement, w: number, h: number, name: "street" | "shop", at: Scenery): void {
  if (!stale(canvas, w, h, name, at)) return;
  const p = sheet(canvas, w, h, PLACE);
  p.to.clearRect(0, 0, w, h);
  (name === "street" ? mown : lastDay)(p, at);
}
/** Over a painting of the same bed or elevator: only what is of today, and he. */
export function paintInBed(canvas: HTMLCanvasElement, t: number, w: number, h: number, at: Scenery, him: Today, lies: boolean): void {
  if (!stale(canvas, w, h, at, him, lies, Math.floor(t * 4))) return;
  const p = sheet(canvas, w, h, PLACE);
  p.to.clearRect(0, 0, w, h);
  inBed(p, at, t, him, lies, true);
}
export function paintInElevator(canvas: HTMLCanvasElement, t: number, w: number, h: number, holds: string, chosen: string | null, him: Today, who?: string): void {
  if (!stale(canvas, w, h, holds, chosen, him, who, Math.floor(t * 4))) return;
  const p = sheet(canvas, w, h, PLACE), climbs = HE_THEN[`${holds} ${chosen}`] === "climbs";
  p.to.clearRect(0, 0, w, h);
  if (holds === "mirror") inDepth(p, t, him, chosen);
  if (PLACES_OF[holds] === undefined) between(p, him);
  BY_LOT[holds]?.(p, t, { chosen, with: who });
  inElevator(p, t, holds, chosen, him, 1.6);
  // He has climbed out through the painted hatch: whatever of him is above its frame is not seen.
  if (climbs) p.to.clearRect(0, 0, 153 + p.x, p.y + 14);
}
