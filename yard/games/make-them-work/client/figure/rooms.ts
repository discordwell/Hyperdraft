// What a building has that no other has: the car wash its brushes, the Long Table its table. It stands at the right of the
// room, where his row reaches last, about 130 dots wide and 60 high, `x` its middle and `y` the floor; one is known by it
// before its name is read (three players by hand, 2026-12-27: "the same green office for the third time"). All of it is
// grey, as everything is that nobody has signed for. Named as in fight/people.ts `BUILDINGS`; one that is outdoors
// (figure/places.ts `terrace`) has its thing on the stones there.

import { person } from "./drawn/index.js";
import { G } from "./cities.ts";
import type { Pen } from "./pen.ts";
import { lot, wide } from "./pen.ts";

type Thing = (p: Pen, x: number, y: number) => void;
/** Words in the middle of `x`. */
const says = (p: Pen, s: string, x: number, y: number, ink: string, k = 1): void => p.text(s, x - wide(s, k) / 2, y, ink, k);
const table = (p: Pen, x: number, y: number, w: number, high: number, top: string = G.white2): void => (p.box(x - w / 2, y - high, w, 4, top, G.line), p.rect(x - w / 2 + 3, y - high + 5, 2, high - 5, G.steel), p.rect(x + w / 2 - 5, y - high + 5, 2, high - 5, G.steel));
/** A chair seen from its side; `k` makes it larger. */
const chair = (p: Pen, x: number, y: number, k = 1, ink: string = G.wood): void => (p.box(x, y - 24 * k, 3 * k, 14 * k, ink, G.line), p.box(x, y - 11 * k, 13 * k, 3 * k, ink, G.line), p.rect(x + 1, y - 8 * k, 2, 8 * k, G.line), p.rect(x + 11 * k, y - 8 * k, 2, 8 * k, G.line));
/** Shelves full of the same thing. */
function shelves(p: Pen, x: number, y: number, w: number, rows: number, thing: (at: number, foot: number, n: number) => number): void {
  p.box(x - w / 2, y - rows * 16 - 3, w, rows * 16 + 3, G.wood2, G.line);
  for (let r = 0; r < rows; r++) {
    const foot = y - r * 16 - 3;
    p.rect(x - w / 2 + 2, foot - 13, w - 4, 13, G.dark);
    for (let at = x - w / 2 + 3, n = 0; at < x + w / 2 - 6; n++) at += thing(at, foot, r * 40 + n);
  }
}
const screen = (p: Pen, x: number, y: number, w: number, h: number, seed: number): void => { p.box(x, y, w, h, G.glass, G.line); for (let i = 0; i * 4 < h - 5; i++) p.rect(x + 3, y + 3 + i * 4, 4 + lot(seed, i) * (w - 10), 1, G.lit); };
const cushion = (p: Pen, x: number, y: number): void => (p.disc(x, y - 4, 9, G.line, 0.45), p.disc(x, y - 4, 8, G.wood, 0.45));

export const ROOM: Readonly<Record<string, Thing>> = {
  // Act 1.
  recoveryroom: (p, x, y) => {
    // A table to lie on, and a tub of ice.
    p.box(x - 62, y - 24, 56, 6, G.white, G.line);
    p.box(x - 61, y - 28, 13, 4, G.white2, G.line);
    p.line(x - 56, y - 17, x - 48, y, G.line), p.line(x - 14, y - 17, x - 22, y, G.line);
    p.poly([[x + 6, y - 28], [x + 62, y - 28], [x + 56, y + 1], [x + 12, y + 1]], G.line);
    p.poly([[x + 8, y - 26], [x + 60, y - 26], [x + 55, y - 1], [x + 13, y - 1]], G.steel);
    for (let i = 0; i < 9; i++) p.box(x + 11 + i * 5.300, y - 31 + (i % 2) * 2, 5, 5, G.snow, G.white2);
  },
  smoothie: (p, x, y) => {
    // The blender, as large as it is loud.
    p.box(x - 60, y - 22, 120, 5, G.white, G.line);
    p.box(x - 58, y - 16, 116, 16, G.stone2, G.line);
    p.box(x - 12, y - 32, 24, 9, G.dark, G.line);
    p.disc(x, y - 27, 2, G.lit);
    p.poly([[x - 10, y - 33], [x + 10, y - 33], [x + 15, y - 62], [x - 15, y - 62]], G.line);
    p.poly([[x - 8, y - 34], [x + 8, y - 34], [x + 13, y - 61], [x - 13, y - 61]], G.glass2);
    p.poly([[x - 8, y - 34], [x + 8, y - 34], [x + 11, y - 52], [x - 11, y - 50]], G.long);
    p.box(x - 12, y - 67, 24, 4, G.dark, G.line);
    p.line(x + 15, y - 57, x + 21, y - 54, G.line), p.line(x + 21, y - 54, x + 13, y - 42, G.line);
    for (const [i, a] of [-50, -40, 36, 46].entries()) p.disc(x + a, y - 27, 4, i % 2 ? G.stone : G.wood);
  },
  slides: (p, x, y) => {
    // Page one, and how many there are.
    p.box(x - 58, y - 62, 116, 52, G.white, G.line);
    p.box(x - 60, y - 66, 120, 4, G.dark, G.line);
    for (let i = 0; i < 5; i++) p.rect(x - 48 + i * 11, y - 20 - i * 6, 8, 6 + i * 6, i === 4 ? G.dark : G.stone2);
    p.line(x - 48, y - 30, x + 2, y - 52, G.dark);
    for (let i = 0; i < 4; i++) p.rect(x + 16, y - 52 + i * 6, 34 - lot(i, 3) * 14, 2, G.wall2);
    says(p, "1 OF 94", x + 33, y - 20, G.dark);
  },
  kitchen: (p, x, y) => {
    p.box(x - 62, y - 60, 32, 61, G.white, G.line);
    p.rect(x - 62, y - 40, 32, 1, G.line), p.rect(x - 35, y - 54, 2, 10, G.dark), p.rect(x - 35, y - 34, 2, 14, G.dark);
    p.box(x - 57, y - 34, 14, 10, G.lit, G.line), p.rect(x - 55, y - 31, 10, 1, G.dark), p.rect(x - 55, y - 28, 8, 1, G.dark);
    p.box(x - 28, y - 24, 90, 4, G.white2, G.line), p.box(x - 27, y - 19, 88, 19, G.stone2, G.line);
    p.box(x - 16, y - 46, 26, 21, G.dark, G.line), p.rect(x - 10, y - 42, 14, 5, G.glass2), p.rect(x - 5, y - 34, 4, 3, G.steel), p.box(x - 6, y - 29, 6, 4, G.white, G.line);
    for (let i = 0; i < 6; i++) p.box(x + 20 + i * 6, y - 29 - (i % 3) * 3, 5, 4, G.white, G.line);
    p.box(x + 18, y - 60, 40, 15, G.white, G.line), says(p, "WASH", x + 38, y - 58, G.dark), says(p, "YOUR CUP", x + 38, y - 51, G.dark);
  },
  study: (p, x, y) => {
    shelves(p, x + 16, y, 88, 4, (at, foot, n) => ((w) => (p.rect(at, foot - 7 - lot(n, 2) * 5, w, 7 + lot(n, 2) * 5, [G.stone, G.wall2, G.steel, G.wood][n % 4]!), w + (lot(n, 7) > 0.85 ? 4 : 1)))(3 + Math.floor(lot(n, 1) * 3)));
    p.line(x - 46, y, x - 46, y - 40, G.line), p.poly([[x - 54, y - 38], [x - 50, y - 48], [x - 42, y - 48], [x - 38, y - 38]], G.lit), p.box(x - 52, y, 13, 2, G.dark, G.line);
  },
  errands: (p, x, y) => {
    // Shoes, each run in once.
    shelves(p, x - 18, y, 84, 3, (at, foot) => (p.poly([[at, foot], [at, foot - 6], [at + 4, foot - 6], [at + 11, foot - 2], [at + 11, foot]], G.white2), p.rect(at, foot - 1, 12, 1, G.white), 15));
    p.rect(x + 34, y - 58, 2, 58, G.wood2), p.box(x + 34, y - 60, 30, 18, G.white, G.line), says(p, "5K", x + 49, y - 56, G.dark, 2);
  },
  golfhouse: (p, x, y) => {
    p.box(x - 60, y - 2, 74, 4, G.long, G.line), p.disc(x - 48, y - 1, 3, G.dark, 0.4);
    p.rect(x - 48, y - 46, 1, 45, G.white), p.poly([[x - 47, y - 46], [x - 32, y - 40], [x - 47, y - 34]], G.white);
    p.disc(x - 12, y - 4, 1.500, G.snow);
    p.poly([[x + 30, y], [x + 26, y - 36], [x + 48, y - 36], [x + 46, y]], G.line), p.poly([[x + 32, y - 1], [x + 28, y - 35], [x + 46, y - 35], [x + 44, y - 1]], G.wood);
    p.rect(x + 30, y - 24, 14, 10, G.wood2);
    for (const [i, a] of [28, 34, 40, 45].entries()) (p.line(x + a, y - 37, x + a - 3 + i, y - 54 - (i % 2) * 5, G.steel), p.box(x + a - 6 + i, y - 57 - (i % 2) * 5, 5, 3, G.dark, G.line));
  },
  homeoffice: (p, x, y) => {
    table(p, x, y, 104, 22);
    for (const [i, a] of [-46, -14, 18].entries()) (screen(p, x + a, y - 46, 28, 18, i + 40), p.rect(x + a + 13, y - 27, 3, 5, G.line));
    p.rect(x + 57, y - 40, 2, 40, G.line), p.disc(x + 58, y - 48, 9, G.line), p.disc(x + 58, y - 48, 8, G.snow), p.disc(x + 58, y - 48, 5, G.glass);
    chair(p, x - 22, y + 4);
  },
  sauna: (p, x, y) => {
    p.box(x - 56, y - 60, 96, 61, G.wood, G.line);
    for (let i = 1; i < 10; i++) p.rect(x - 56, y - 60 + i * 6, 96, 1, G.wood2);
    p.box(x - 40, y - 50, 28, 51, G.wood2, G.line), p.box(x - 35, y - 45, 18, 24, G.lit, G.line), p.rect(x - 16, y - 20, 2, 7, G.line);
    p.box(x + 4, y - 44, 22, 16, G.dark, G.line), says(p, "90", x + 15, y - 41, G.lit, 2);
    p.box(x + 46, y - 12, 14, 12, G.wood, G.line), p.line(x + 58, y - 12, x + 64, y - 24, G.line);
    for (const [a, b] of [[-30, -66], [-22, -70], [-12, -65]] as const) p.disc(x + a, y + b, 4, G.white2, 0.6);
  },
  phones: (p, x, y) => {
    // One for each ear, and one more.
    table(p, x, y, 120, 20);
    for (const [i, a] of [-40, 0, 40].entries()) {
      const up = i === 1 ? 9 : 0;
      p.poly([[x + a - 15, y - 21], [x + a - 10, y - 34], [x + a + 10, y - 34], [x + a + 15, y - 21]], G.line), p.poly([[x + a - 13, y - 22], [x + a - 9, y - 33], [x + a + 9, y - 33], [x + a + 13, y - 22]], [G.stone, G.white2, G.wood][i]!);
      for (let k = 0; k < 9; k++) p.rect(x + a - 5 + (k % 3) * 4, y - 31 + Math.floor(k / 3) * 3, 2, 2, G.dark);
      p.box(x + a - 14, y - 39 - up, 28, 4, G.dark, G.line), p.box(x + a - 16, y - 38 - up, 7, 5, G.dark, G.line), p.box(x + a + 9, y - 38 - up, 7, 5, G.dark, G.line);
      if (up > 0) for (const [dx, dy] of [[-22, -48], [-24, -56], [22, -48], [24, -56]] as const) p.line(x + dx, y + dy, x + dx * 1.3, y + dy - 3, G.white);
    }
  },
  boxes: (p, x, y) => {
    // Three years in the house, and nothing unpacked but the lamp.
    const box = (dx: number, foot: number, s: string): void => { p.box(x + dx, y - foot - 19, 38, 19, G.wood, G.line); p.rect(x + dx + 16, y - foot - 18, 6, 5, G.white2); says(p, s, x + dx + 19, y - foot - 10, G.line); };
    box(-62, 0, "PLATES"), box(-23, 0, "BOOKS"), box(-56, 20, "TOWELS"), box(-17, 20, "SPOONS"), box(-38, 40, "BED");
    p.rect(x + 52, y - 36, 2, 36, G.line), p.poly([[x + 44, y - 34], [x + 48, y - 46], [x + 58, y - 46], [x + 62, y - 34]], G.lit);
    p.poly([[x + 22, y], [x + 22, y - 7], [x + 60, y - 7], [x + 64, y - 3], [x + 62, y]], G.line), p.poly([[x + 24, y - 1], [x + 24, y - 6], [x + 59, y - 6], [x + 62, y - 3], [x + 61, y - 1]], G.stone), p.box(x + 24, y - 10, 11, 5, G.white, G.line);
  },
  // Act 2.
  lawoffice: (p, x, y) => shelves(p, x, y, 124, 4, (at, foot, n) => (p.rect(at, foot - 12, 7, 12, n % 9 === 4 ? G.stone : G.wood), p.rect(at, foot - 9, 7, 2, G.lit), 8)),
  nightdesk: (p, x, y) => {
    // Three clocks for three cities, and it is late in all of them.
    for (const [i, name] of ["HERE", "THERE", "HOME"].entries()) ((a) => (p.disc(a, y - 46, 14, G.line), p.disc(a, y - 46, 13, G.white), p.line(a, y - 46, a, y - 55, G.dark), p.line(a, y - 46, a + [7, -6, 6][i]!, y - 46 + [3, 5, -4][i]!, G.dark), p.box(a - 13, y - 29, 27, 8, G.dark, G.line), says(p, name, a + 1, y - 27, G.lit)))(x - 42 + i * 42);
    p.box(x - 40, y - 12, 80, 9, G.stone2, G.line), p.box(x - 40, y - 17, 18, 6, G.white, G.line), p.rect(x - 36, y - 3, 3, 4, G.line), p.rect(x + 33, y - 3, 3, 4, G.line);
  },
  garage: (p, x, y) => {
    // Where it began, he says. The door has never been opened.
    p.box(x - 60, y - 62, 82, 62, G.white2, G.line);
    for (let i = 1; i < 6; i++) p.rect(x - 60, y - 62 + i * 10.500, 82, 1, G.wall2);
    p.box(x - 24, y - 6, 10, 3, G.dark, G.line);
    p.box(x + 28, y - 60, 34, 32, G.wood, G.line), p.line(x + 34, y - 54, x + 34, y - 38, G.steel), p.line(x + 42, y - 54, x + 42, y - 42, G.steel), p.box(x + 38, y - 56, 9, 4, G.dark, G.line), p.disc(x + 54, y - 48, 5, G.steel), p.disc(x + 54, y - 48, 2, G.wood);
    p.disc(x + 45, y - 9, 10, G.line), p.disc(x + 45, y - 9, 9, G.dark), p.disc(x + 45, y - 9, 5, G.steel);
  },
  longtable: (p, x, y) => {
    // It goes on through the wall.
    for (let i = 0; i < 9; i++) (p.box(x - 76 + i * 19, y - 38, 11, 17, G.wood, G.line));
    p.box(x - 84, y - 22, 460, 6, G.white, G.line), p.rect(x - 84, y - 15, 460, 3, G.white2);
    for (let i = 0; i < 6; i++) p.rect(x - 74 + i * 34, y - 12, 3, 13, G.line);
    for (let i = 0; i < 9; i++) (p.rect(x - 74 + i * 19, y - 24, 8, 1, G.wall2), p.box(x - 64 + i * 19, y - 27, 3, 4, G.white, G.line));
  },
  thesis: (p, x, y) => {
    p.box(x - 60, y - 62, 76, 40, G.dark, G.wood);
    for (let i = 0; i < 5; i++) p.rect(x - 54, y - 56 + i * 7, 18 + lot(i, 9) * 44, 1, G.white2);
    p.disc(x + 4, y - 32, 5, G.white2), p.disc(x + 4, y - 32, 4, G.dark), p.rect(x - 60, y - 20, 76, 2, G.wood);
    for (const [k, a] of [22, 36, 50].entries()) for (let i = 0; i < 18 - k * 5; i++) p.box(x + a + lot(i, k) * 3, y - 3 - i * 3, 11, 2, i % 5 === 2 ? G.lit : G.white, G.wall2);
  },
  penthouse: (p, x, y) => {
    // The grand piano. Nobody here plays.
    p.poly([[x - 56, y - 30], [x + 50, y - 30], [x + 56, y - 20], [x + 50, y - 14], [x - 56, y - 14]], G.line);
    p.poly([[x - 54, y - 28], [x + 48, y - 28], [x + 53, y - 20], [x + 48, y - 16], [x - 54, y - 16]], G.dark);
    p.poly([[x - 24, y - 31], [x + 40, y - 62], [x + 54, y - 58], [x + 48, y - 31]], G.line), p.poly([[x - 18, y - 32], [x + 40, y - 60], [x + 51, y - 57], [x + 46, y - 32]], G.roof), p.line(x + 24, y - 32, x + 30, y - 52, G.steel);
    p.rect(x - 60, y - 22, 14, 4, G.white), [0, 4, 8].forEach((a) => p.rect(x - 58 + a, y - 22, 2, 2, G.line));
    for (const a of [-48, 8, 44]) p.rect(x + a, y - 13, 3, 14, G.line);
    p.box(x - 78, y - 14, 14, 4, G.dark, G.line), p.rect(x - 76, y - 9, 2, 10, G.line), p.rect(x - 67, y - 9, 2, 10, G.line);
  },
  triplex: (p, x, y) => {
    // The stairs to the next floor of the three.
    p.rect(x - 1, y - 140, 4, 141, G.steel);
    for (let i = 0; i < 16; i++) ((w) => p.box(w > 0 ? x : x + w, y - 4 - i * 7, Math.abs(w), 3, G.white, G.line))(Math.round(Math.cos(i * 0.55) * 34) || 3);
    p.box(x + 42, y - 30, 14, 30, G.stone2, G.line), p.disc(x + 49, y - 36, 5, G.dark), p.box(x - 58, y - 40, 16, 20, G.white, G.line), p.line(x - 54, y - 24, x - 46, y - 36, G.dark);
  },
  retreat: (p, x, y) => {
    // It has cost eleven thousand dollars, and here is page one.
    table(p, x - 8, y, 74, 24, G.wood);
    p.box(x - 24, y - 36, 26, 10, G.dark, G.line), p.box(x - 20, y - 50, 18, 13, G.white, G.line), p.rect(x - 17, y - 46, 9, 1, G.dark), p.rect(x - 22, y - 30, 22, 1, G.steel);
    chair(p, x - 58, y + 2);
    for (const [i, [a, b]] of ([[40, 0], [49, -1], [57, 1], [46, -7], [54, -7], [50, -13], [28, 1]] as const).entries()) (p.disc(x + a, y + b - 3, 4, G.line), p.disc(x + a, y + b - 3, 3, i % 2 ? G.white : G.snow));
  },
  thirteenth: (p, x, y) => {
    // The car wash: two brushes, and the car that goes through them all day.
    p.box(x - 66, y - 66, 132, 8, G.steel, G.line), p.box(x - 14, y - 70, 28, 14, G.white, G.line), says(p, "13", x + 1, y - 68, G.dark, 2);
    p.poly([[x - 36, y - 6], [x - 36, y - 20], [x - 22, y - 22], [x - 12, y - 34], [x + 16, y - 34], [x + 26, y - 22], [x + 38, y - 19], [x + 38, y - 6]], G.line);
    p.poly([[x - 34, y - 7], [x - 34, y - 19], [x - 21, y - 20], [x - 11, y - 32], [x + 15, y - 32], [x + 25, y - 20], [x + 36, y - 17], [x + 36, y - 7]], G.wall);
    p.poly([[x - 17, y - 21], [x - 10, y - 30], [x, y - 30], [x, y - 21]], G.glass), p.poly([[x + 3, y - 21], [x + 3, y - 30], [x + 14, y - 30], [x + 21, y - 21]], G.glass);
    for (const a of [-20, 22]) (p.disc(x + a, y - 5, 6, G.line), p.disc(x + a, y - 5, 3, G.steel));
    for (const a of [-56, 54]) { p.rect(x + a, y - 58, 3, 58, G.steel); for (let i = 0; i < 25; i++) p.rect(x + a - 8 - (i % 2) * 2, y - 56 + i * 2.200, 19 + (i % 2) * 4, 1, i % 3 === 0 ? G.snow : G.water); }
    for (let i = 0; i < 14; i++) p.disc(x - 40 + lot(i, 5) * 84, y - 24 - lot(i, 6) * 26, 1 + (i % 3), G.snow);
  },
  villa: (p, x, y) => {
    p.rect(x, y - 62, 2, 62, G.wood2), p.poly([[x - 44, y - 48], [x + 1, y - 66], [x + 46, y - 48]], G.line), p.poly([[x - 41, y - 49], [x + 1, y - 64], [x + 43, y - 49]], G.white2), p.poly([[x - 12, y - 49], [x + 1, y - 64], [x + 14, y - 49]], G.stone);
    for (const a of [-54, 12]) (p.box(x + a, y - 10, 42, 4, G.white, G.line), p.poly([[x + a, y - 10], [x + a - 8, y - 26], [x + a - 4, y - 27], [x + a + 6, y - 10]], G.white2), p.rect(x + a + 4, y - 5, 2, 6, G.line), p.rect(x + a + 36, y - 5, 2, 6, G.line));
  },
  // Act 3.
  studio: (p, x, y) => {
    for (let i = 0; i < 11; i++) for (let k = 0; k < 4; k++) p.box(x - 62 + i * 11, y - 64 + k * 10, 9, 8, (i + k) % 2 ? G.dark : G.roof2, G.roof);
    p.box(x - 18, y - 74, 38, 11, G.lit, G.line), says(p, "ON AIR", x + 1, y - 71, G.dark);
    table(p, x, y, 100, 20, G.wood);
    for (const a of [-30, 26]) (p.line(x + a, y - 21, x + a - 6, y - 34, G.steel), p.line(x + a - 6, y - 34, x + a + 4, y - 40, G.steel), p.box(x + a + 3, y - 45, 7, 11, G.dark, G.line), p.rect(x + a + 4, y - 41, 5, 1, G.steel));
    p.box(x - 6, y - 26, 12, 5, G.dark, G.line);
  },
  glassfloor: (p, x, y) => {
    // The floor is glass. The town goes on under it.
    p.box(x - 66, y - 2, 134, 26, G.near, G.line);
    for (let i = 0; i < 14; i++) for (let k = 0; k < 3; k++) if (lot(i, k + 20) > 0.2) (p.rect(x - 64 + i * 9.500, y + k * 8, 7, 5, lot(i, k) > 0.6 ? G.stone2 : G.far2), lot(i, k + 3) > 0.6 && p.rect(x - 62 + i * 9.500, y + 1 + k * 8, 2, 1, G.lit));
    for (const a of [-22, 22]) p.rect(x + a, y - 2, 1, 26, G.white2);
    for (const a of [-60, -30, 0, 30, 60]) (p.box(x + a, y - 28, 3, 26, G.steel, G.line)), p.box(x - 62, y - 32, 128, 3, G.steel, G.line);
    p.box(x - 22, y - 60, 48, 17, G.white, G.line), says(p, "DO NOT", x + 2, y - 57, G.dark), says(p, "LOOK DOWN", x + 2, y - 50, G.dark);
  },
  corridor: (p, x, y) => {
    // Doors, and every one is somebody's.
    for (let i = 0; i < 5; i++) ((a) => (p.box(a, y - 56, 20, 57, i % 2 ? G.wood : G.wood2, G.line), p.box(a + 4, y - 50, 12, 6, G.white, G.line), says(p, String(41 + i), a + 10, y - 49, G.dark), p.rect(a + 16, y - 28, 2, 3, G.lit)))(x - 65 + i * 27);
  },
  boathouse: (p, x, y) => {
    for (const [k, b] of [-16, -38].entries()) (p.poly([[x - 64, y + b - 8], [x + 64, y + b - 8], [x + 48, y + b + 4], [x - 48, y + b + 4]], G.line), p.poly([[x - 60, y + b - 7], [x + 60, y + b - 7], [x + 46, y + b + 2], [x - 46, y + b + 2]], k ? G.white2 : G.wood), p.rect(x - 52, y + b - 4, 104, 1, k ? G.stone2 : G.wood2));
    for (const a of [-40, 38]) p.box(x + a, y - 54, 4, 55, G.steel, G.line);
    for (const a of [-8, 4]) (p.line(x + a, y - 48, x + a, y - 72, G.lit), p.box(x + a - 2, y - 78, 5, 14, G.white, G.line));
  },
  places: (p, x, y) => {
    // Everything a kindergarten has, but the children.
    p.poly([[x - 60, y], [x - 60, y - 40], [x - 50, y - 40], [x - 12, y - 3], [x - 12, y]], G.line), p.poly([[x - 50, y - 38], [x - 14, y - 2], [x - 20, y - 2], [x - 54, y - 36]], G.white), p.box(x - 64, y - 46, 14, 7, G.steel, G.line);
    for (let i = 0; i < 5; i++) p.rect(x - 64, y - 6 - i * 7, 7, 1, G.white);
    for (const [i, [a, b, s]] of ([[0, 0, "A"], [13, 0, "B"], [26, 0, "C"], [6, -12, "Q"], [19, -12, "3"], [13, -24, "$"]] as const).entries()) (p.box(x + a, y + b - 11, 11, 11, i % 2 ? G.stone : G.white2, G.line), p.text(s, x + a + 4, y + b - 8, G.dark));
    chair(p, x + 48, y, 0.7);
  },
  members: (p, x, y) => {
    p.box(x - 12, y - 66, 30, 36, G.wood, G.line), p.rect(x - 9, y - 63, 24, 30, G.dark), p.put(person("stand-9", { grey: 1, pose: "stand", t: 1, zoom: 0.62 }), x + 3, y - 6);
    p.rect(x - 14, y - 29, 36, 32, G.stone), p.box(x - 12, y - 31, 30, 2, G.wood, G.line);
    for (const a of [-60, 28]) (p.box(x + a, y - 36, 32, 34, G.wood2, G.line), p.box(x + a + 5, y - 20, 22, 9, G.wood, G.line), p.box(x + a - 3, y - 24, 8, 22, G.wood2, G.line), p.box(x + a + 27, y - 24, 8, 22, G.wood2, G.line), [10, 16, 22].forEach((b) => p.rect(x + a + b, y - 31, 1, 1, G.lit)));
    p.box(x - 14, y - 16, 28, 3, G.wood, G.line), p.rect(x - 1, y - 12, 2, 13, G.line), p.box(x - 5, y - 24, 4, 7, G.glass2, G.line);
  },
  heights: (p, x, y) => {
    // A telescope, and the boat one sees through it, small, on a shelf.
    p.line(x - 34, y - 30, x - 46, y, G.line), p.line(x - 34, y - 30, x - 22, y, G.line), p.line(x - 34, y - 30, x - 34, y - 2, G.line);
    p.poly([[x - 56, y - 26], [x - 54, y - 32], [x - 14, y - 50], [x - 10, y - 42]], G.line), p.poly([[x - 54, y - 27], [x - 53, y - 31], [x - 15, y - 48], [x - 12, y - 43]], G.white2);
    p.box(x + 8, y - 20, 52, 20, G.wood, G.line);
    p.poly([[x + 12, y - 28], [x + 56, y - 28], [x + 50, y - 21], [x + 18, y - 21]], G.white), p.line(x + 34, y - 28, x + 34, y - 62, G.line), p.poly([[x + 36, y - 60], [x + 36, y - 31], [x + 52, y - 31]], G.snow), p.poly([[x + 32, y - 54], [x + 32, y - 31], [x + 18, y - 31]], G.white2);
  },
  screens: (p, x, y) => {
    for (let i = 0; i < 8; i++) screen(p, x - 62 + (i % 4) * 32, y - 62 + Math.floor(i / 4) * 21, 28, 17, i + 60);
    table(p, x, y, 128, 17);
    chair(p, x - 6, y + 5);
  },
  sleeplab: (p, x, y) => {
    p.box(x - 62, y - 20, 70, 8, G.white, G.line), p.box(x - 60, y - 26, 18, 6, G.snow, G.line), p.rect(x - 58, y - 11, 3, 12, G.line), p.rect(x + 2, y - 11, 3, 12, G.line), p.rect(x - 30, y - 20, 38, 9, G.far);
    p.box(x + 20, y - 58, 42, 30, G.dark, G.line);
    for (let k = 0; k < 3; k++) for (let i = 0; i < 36; i++) p.rect(x + 23 + i, y - 51 + k * 9 + Math.round(Math.sin(i * (0.4 + k * 0.5)) * (3 - k)), 1, 1, G.lit);
    p.rect(x + 40, y - 27, 3, 28, G.steel);
    for (const a of [0, 3, 6]) (p.line(x + 20, y - 40 + a, x - 8, y - 46 + a, G.line), p.line(x - 8, y - 46 + a, x - 46 + a * 2, y - 27, G.line));
  },
  standing: (p, x, y) => {
    // Each of them walks, and nobody gets anywhere.
    for (const [i, a] of [-44, 0, 44].entries()) (p.box(x + a - 18, y - 5, 36, 5, G.dark, G.line), p.rect(x + a + 12, y - 36, 2, 32, G.steel), p.box(x + a - 6, y - 38, 24, 3, G.white, G.line), screen(p, x + a - 4, y - 54, 20, 14, i + 80));
  },
  gym: (p, x, y) => {
    p.box(x - 62, y - 30, 58, 4, G.dark, G.line), p.box(x - 62, y - 14, 58, 4, G.dark, G.line), p.rect(x - 58, y - 30, 3, 31, G.steel), p.rect(x - 12, y - 30, 3, 31, G.steel);
    for (const [k, b] of [-34, -18].entries()) for (let i = 0; i < 4; i++) (p.box(x - 60 + i * 14, y + b - 1, 3, 6, G.roof, G.line), p.box(x - 52 + i * 14, y + b - 1, 3, 6, G.roof, G.line), p.rect(x - 57 + i * 14, y + b + 1, 5, 2, k ? G.steel : G.white2));
    p.rect(x + 34, y - 62, 2, 62, G.steel), p.disc(x + 35, y - 38, 11, G.line), p.disc(x + 35, y - 38, 10, G.stone2);
  },
  // Act 4.
  helpline: (p, x, y) => {
    // Whoever calls is the ninth.
    for (let i = 0; i < 4; i++) ((a) => (p.box(a, y - 44, 30, 45, G.white2, G.line), table(p, a + 15, y, 26, 18), p.box(a + 9, y - 26, 12, 7, G.dark, G.line)))(x - 66 + i * 33);
    p.box(x - 34, y - 66, 68, 14, G.dark, G.line), says(p, "WAITING: 9", x, y - 62, G.lit);
  },
  plunge: (p, x, y) => {
    p.box(x - 40, y - 24, 80, 25, G.wood, G.line), p.box(x - 37, y - 25, 74, 5, G.glass, G.line);
    for (const [a, b] of [[-28, 0], [-8, 1], [12, 0], [26, 1]] as const) p.box(x + a, y - 28 + b, 9, 6, G.snow, G.line);
    p.box(x + 46, y - 60, 22, 30, G.white, G.line), says(p, "2:00", x + 57, y - 50, G.dark);
  },
  winewall: (p, x, y) => shelves(p, x, y, 120, 4, (at, foot, n) => (p.disc(at + 4, foot - 5, 4, G.line), p.disc(at + 4, foot - 5, 3, lot(n, 3) > 0.25 ? G.wood : G.dark), 9)),
  quiet: (p, x, y) => {
    for (const a of [-60, -14]) (p.box(x + a, y - 60, 36, 61, G.white2, G.line), p.box(x + a + 5, y - 54, 26, 50, G.glass, G.line), p.rect(x + a + 8, y - 26, 20, 3, G.wood), p.rect(x + a + 27, y - 30, 2, 8, G.lit));
    p.rect(x + 46, y - 28, 2, 28, G.steel), p.box(x + 30, y - 52, 34, 24, G.white, G.line), says(p, "SHH", x + 47, y - 45, G.dark, 2);
  },
  tower: (p, x, y) => {
    // This building, small, with a light where the boss sits.
    p.box(x - 34, y - 14, 70, 15, G.wood, G.line);
    for (const [w, a, b] of [[26, 14, 24], [20, 38, 18], [12, 56, 14]] as const) { p.box(x - w / 2, y - a - b, w, b, G.white2, G.line); for (let i = 3; i < w - 3; i += 4) for (let k = 3; k < b - 2; k += 4) p.rect(x - w / 2 + i, y - a - b + k, 2, 2, G.glass); }
    p.rect(x - 2, y - 66, 4, 3, G.lit), p.line(x, y - 71, x, y - 80, G.line);
    for (const a of [-28, 22]) p.box(x + a, y - 24, 9, 10, G.stone, G.line);
  },
  gala: (p, x, y) => {
    for (const a of [-60, 52]) p.box(x + a, y - 56, 8, 57, G.white2, G.line);
    p.box(x - 60, y - 66, 120, 16, G.white, G.line), says(p, "FINISH", x + 1, y - 63, G.dark, 2);
    p.box(x - 38, y - 38, 76, 28, G.lit, G.line), says(p, "$10000", x + 1, y - 33, G.dark, 2), says(p, "TO BE PAID", x + 1, y - 19, G.dark), p.rect(x - 28, y - 9, 2, 10, G.line), p.rect(x + 27, y - 9, 2, 10, G.line);
  },
  summit: (p, x, y) => {
    p.box(x - 62, y - 64, 74, 46, G.glass2, G.line), p.poly([[x - 60, y - 20], [x - 36, y - 52], [x - 24, y - 38], [x - 12, y - 58], [x + 10, y - 20]], G.far2), p.poly([[x - 43, y - 43], [x - 36, y - 52], [x - 29, y - 44]], G.snow), p.poly([[x - 19, y - 47], [x - 12, y - 58], [x - 6, y - 47]], G.snow);
    p.poly([[x + 26, y], [x + 22, y - 32], [x + 54, y - 32], [x + 50, y]], G.line), p.poly([[x + 28, y - 1], [x + 24, y - 30], [x + 52, y - 30], [x + 48, y - 1]], G.wood), p.box(x + 20, y - 36, 36, 4, G.wood2, G.line), p.line(x + 34, y - 37, x + 38, y - 46, G.line), p.disc(x + 38, y - 47, 2, G.dark);
  },
  waiting: (p, x, y) => {
    p.box(x - 32, y - 64, 64, 22, G.dark, G.line), says(p, "NOW 0012", x, y - 61, G.steel), says(p, "YOU 9048", x, y - 52, G.lit);
    for (let i = 0; i < 6; i++) (p.box(x - 60 + i * 20, y - 26, 16, 12, G.steel, G.line), p.box(x - 60 + i * 20, y - 13, 16, 4, G.steel, G.line));
    p.rect(x - 62, y - 8, 124, 2, G.line), p.rect(x - 50, y - 7, 2, 8, G.line), p.rect(x + 48, y - 7, 2, 8, G.line);
  },
  pool: (p, x, y) => {
    p.poly([[x - 66, y - 2], [x + 66, y - 2], [x + 84, y + 24], [x - 84, y + 24]], G.white), p.poly([[x - 60, y + 1], [x + 60, y + 1], [x + 74, y + 21], [x - 74, y + 21]], G.water2);
    for (let i = 0; i < 9; i++) p.rect(x - 56 + lot(i, 2) * 100, y + 4 + (i % 4) * 4, 12, 1, G.snow);
    p.poly([[x - 20, y + 7], [x + 20, y + 7], [x + 24, y + 14], [x - 24, y + 14]], G.white2), p.rect(x - 18, y + 8, 9, 3, G.snow);
    for (const a of [44, 52]) p.line(x + a, y - 16, x + a, y + 8, G.line), p.rect(x + 44, y - 8, 9, 1, G.line);
  },
  garden: (p, x, y) => {
    for (const [k, a] of [-46, 14].entries()) { p.box(x + a - 14, y - 10, 52, 11, G.wood, G.line); for (let i = 0; i < 9; i++) (p.line(x + a - 10 + i * 5.500, y - 11, x + a - 10 + i * 5.500, y - 20 - lot(i, k) * 14, G.long), p.disc(x + a - 10 + i * 5.500, y - 20 - lot(i, k) * 14, 2, i % 3 ? G.grass2 : G.stone)); }
    p.rect(x + 60, y - 20, 1, 20, G.line), p.box(x + 51, y - 30, 21, 11, G.white, G.line), says(p, "$90", x + 62, y - 27, G.dark);
  },
  rooflawn: (p, x, y) => {
    // The largest lawn there is, and what waters it.
    p.rect(x, y - 8, 2, 9, G.line), p.box(x - 5, y - 10, 12, 3, G.steel, G.line);
    for (const s of [-1, 1]) for (let i = 1; i < 16; i++) p.rect(x + 1 + s * i * 3.500, y - 10 - 20 * Math.sin((i / 16) * Math.PI) + i * 0.6, 2, 1, G.snow);
    p.box(x + 40, y - 34, 26, 16, G.white, G.line), says(p, "KEEP", x + 54, y - 32, G.dark), says(p, "OFF", x + 54, y - 25, G.dark), p.rect(x + 52, y - 17, 2, 18, G.wood2);
  },
  plsfix: (p, x, y) => {
    // Version nineteen.
    p.box(x - 58, y - 38, 48, 39, G.white2, G.line), p.box(x - 54, y - 44, 40, 6, G.stone2, G.line), p.rect(x - 50, y - 30, 30, 3, G.dark), p.box(x - 20, y - 34, 6, 4, G.lit, G.line);
    p.poly([[x - 48, y - 27], [x - 22, y - 27], [x - 8, y - 2], [x - 36, y - 2]], G.white);
    for (let k = 0; k < 8; k++) for (let i = 0; i < 5 - Math.floor(k / 2); i++) p.box(x - 8 + k * 4 + i * 14 + lot(i, k) * 5, y - 1 - k * 3, 13, 2, G.white, G.wall2);
    p.box(x + 4, y - 62, 58, 24, G.white, G.line), says(p, "V19 FINAL", x + 33, y - 58, G.dark), says(p, "FINAL 2", x + 33, y - 50, G.dark);
  },
  smalltable: (p, x, y) => {
    p.box(x - 7, y - 9, 16, 2, G.white, G.line), p.rect(x - 5, y - 6, 1, 7, G.line), p.rect(x + 6, y - 6, 1, 7, G.line), chair(p, x + 14, y + 1, 0.45);
    p.disc(x + 1, y - 11, 1, G.white2);
    // A rope, so that nobody comes too near.
    for (const a of [-52, 48]) (p.rect(x + a, y - 24, 3, 25, G.steel), p.disc(x + a + 1, y - 25, 2, G.lit));
    for (let i = 0; i <= 97; i++) p.rect(x - 50 + i, y - 22 + Math.sin((i / 97) * Math.PI) * 9, 1, 2, G.wood2);
  },
  calmvoice: (p, x, y) => {
    p.rect(x - 52, y - 58, 3, 59, G.wood), p.rect(x - 8, y - 58, 3, 59, G.wood), p.rect(x - 56, y - 60, 56, 3, G.wood), p.line(x - 40, y - 58, x - 36, y - 48, G.line), p.line(x - 16, y - 58, x - 20, y - 48, G.line);
    p.disc(x - 28, y - 34, 18, G.line), p.disc(x - 28, y - 34, 17, G.steel), p.disc(x - 28, y - 34, 11, G.stone2), p.disc(x - 28, y - 34, 4, G.white2);
    for (const a of [18, 42, 62]) cushion(p, x + a, y);
    p.poly([[x + 28, y - 10], [x + 25, y - 22], [x + 32, y - 32], [x + 39, y - 20], [x + 36, y - 10]], G.lit);
  },
  posted: (p, x, y) => {
    for (let i = 0; i < 9; i++) for (let k = 0; k < 4; k++) ((full) => (p.box(x - 62 + i * 14, y - 60 + k * 13, 12, 11, G.dark, G.line), full && p.box(x - 60 + i * 14, y - 56 + k * 13, 8, 6, G.white, G.line)))(lot(i, k) > 0.35);
    p.box(x - 64, y - 7, 128, 4, G.wood, G.line);
  },
  lighthouse: (p, x, y) => {
    // The lamp that is always on.
    p.poly([[x - 16, y], [x - 10, y - 46], [x + 10, y - 46], [x + 16, y]], G.line), p.poly([[x - 14, y - 1], [x - 9, y - 45], [x + 9, y - 45], [x + 14, y - 1]], G.white);
    p.poly([[x - 12, y - 18], [x - 11, y - 30], [x + 11, y - 30], [x + 12, y - 18]], G.stone2);
    p.box(x - 13, y - 50, 27, 4, G.dark, G.line), p.box(x - 8, y - 64, 17, 14, G.lit, G.line), p.rect(x, y - 64, 1, 14, G.dark), p.poly([[x - 11, y - 65], [x, y - 74], [x + 12, y - 65]], G.dark);
    for (const a of [-56, 34]) (p.box(x + a, y - 24, 22, 25, G.stone2, G.line), p.box(x + a + 5, y - 18, 12, 9, G.lit, G.line));
  },
};
