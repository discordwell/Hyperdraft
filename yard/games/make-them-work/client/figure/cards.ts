// A small picture for every card, in the dots everything here is drawn in: the thing its name is, and never a sign for what
// it does, which its words say. A player by hand, 2026-12-27: three of the first five cards had one sign, and could not be
// told apart. 0, 0 is the middle of the floor. In a hand on a desk only x from -23 to 23 and y from -16 to 2 is seen, so
// what tells the thing is in there (or `LOW` says where); an offered card shows more of the wall above and of the floor.

import { person, type Picture, portrait } from "./drawn/index.js";
import { whoOf } from "../../fight/joins.ts";
import { Pen as AnyPen } from "./pen.ts";

const L = "#1d1b22", W = "#f4f0e6", W2 = "#cfcabd", S = "#aeb5bd", S2 = "#7b838d", D = "#3b3d47", Y = "#f0b429", Y2 = "#c0841d", R = "#cc4433", R2 = "#8f2a22", G = "#7ab065", G2 = "#4b7a42", B = "#5b7fd0", B2 = "#33488a", O = "#7c5138", O2 = "#b47f52", K = "#cfa76e", K2 = "#a27c4a", P = "#ea9ab0", SKIN = ["#f0c39c", "#a9704a", "#d99f73", "#6f4630"];

/** So wide and so high a picture is, in dots, and where its floor's middle is. */
export const CARD = { w: 80, h: 72, x: 40, y: 44 } as const;

/** Where a pen writes when what it draws goes into an svg and not onto a canvas. */
class Dots {
  fillStyle = "";
  readonly ink: (string | null)[] = Array.from({ length: CARD.w * CARD.h }, () => null);
  fillRect(x: number, y: number, w: number, h: number): void {
    for (let b = Math.max(0, y); b < Math.min(CARD.h, y + h); b++) for (let a = Math.max(0, x); a < Math.min(CARD.w, x + w); a++) this.ink[b * CARD.w + a] = this.fillStyle;
  }
}

type Pen = AnyPen<Dots>;

/** Somebody's drawing, its feet at x, y (a head has none: its foot is its lower edge). */
function put(p: Pen, of: Picture, x: number, y: number): void {
  const [fx, fy] = of.feet ?? [of.w / 2, of.h];
  for (let b = 0; b < of.h; b++) for (let a = 0; a < of.w; a++) ((i) => of.data[i + 3]! >= 128 && p.rect(x + a - Math.round(fx), y + b - Math.round(fy), 1, 1, `rgb(${of.data[i]},${of.data[i + 1]},${of.data[i + 2]})`))((b * of.w + a) * 4);
}
const head = (p: Pen, who: string, x: number, y: number, h: number, mood: "calm" | "glad" | "grit" | "asleep" | "startled" = "calm"): void => put(p, { ...portrait(who, { mood, w: h, h, zoom: h / 36, day: 0, gear: {} }), feet: [h / 2, h] }, x, y);

const many = (n: number, f: (i: number) => void): void => Array.from({ length: n }, (_, i) => i).forEach(f);
const floor = (p: Pen, ink = "rgba"): void => p.rect(-40, 1, 80, 40, ink === "rgba" ? "#00000040" : ink);
const letter = (p: Pen, x: number, y: number, w: number, h: number, ink: string = W): void => {
  p.box(x, y, w, h, ink, L);
  p.line(x, y, x + w / 2, y + h * 0.6, L), p.line(x + w - 1, y, x + w / 2 - 1, y + h * 0.6, L);
};
const paper = (p: Pen, x: number, y: number, w: number, h: number, lines: number, ink: string = W): void => {
  p.box(x, y, w, h, ink, L);
  many(lines, (i) => p.rect(x + 2, y + 3 + i * 3, w - 4 - ((i * 5) % 7), 1, S2));
};
const can = (p: Pen, x: number, y: number, ink: string = B): void => {
  p.box(x, y - 11, 6, 11, ink, L), p.rect(x, y - 11, 6, 1, S), p.rect(x, y - 1, 6, 1, S), p.rect(x + 1, y - 8, 2, 5, W), p.rect(x + 5, y - 10, 1, 9, L);
};
const plate = (p: Pen, x: number, y: number, says: string, ink: string = Y): void => {
  p.box(x, y, says.length * 8 + 3, 14, ink, L), p.text(says, x + 2, y + 2, L, 2);
};
const bubble = (p: Pen, x: number, y: number, w: number, h: number, ink: string, left = true): void => {
  p.poly(left ? [[x + 2, y + h - 1], [x + 9, y + h - 1], [x + 1, y + h + 6]] : [[x + w - 9, y + h - 1], [x + w - 2, y + h - 1], [x + w - 1, y + h + 6]], L);
  p.box(x, y, w, h, ink, L);
};
const man = (p: Pen, x: number, y: number, ink: string, skin: string, high = 0): void => {
  p.box(x - 2, y - 8 - high, 5, 8 + high, ink, L), p.box(x - 1, y - 14 - high, 3, 5, skin, L), p.rect(x - 1, y - 14 - high, 3, 1, D);
};

/** What is drawn for each, the kinds in the order of fight/cards.ts. */
const THINGS: Readonly<Record<string, (p: Pen) => void>> = {
  // ---- his own list
  lawn(p) {
    p.rect(-40, 0, 80, 30, G2);
    many(23, (i) => ((x, h) => (p.poly([[x, 2], [x + 2 + (i % 3) - 1, -h], [x + 4, 2]], i % 2 ? G : G2)))(-24 + i * 2, 9 + ((i * 7) % 9)));
    for (const [x, y] of [[-15, -14], [-3, -17], [12, -13]] as const) p.line(x, y, x + 1, 0, G2), p.disc(x, y, 2, Y), p.rect(x, y, 1, 1, Y2);
    p.line(4, -12, 5, 0, G2), p.disc(4, -13, 3, W), p.disc(4, -13, 1, W2);
  },
  gutters(p) {
    p.poly([[-40, -28], [40, -28], [40, -8], [-40, -8]], D);
    many(9, (i) => p.line(-40 + i * 10, -28, -40 + i * 10, -9, L)), p.rect(-40, -18, 80, 1, L);
    p.box(-26, -8, 44, 7, S, L), p.rect(-26, -8, 44, 2, W2), p.box(8, -1, 6, 24, S, L);
    many(8, (i) => p.poly([[-24 + i * 4, -8], [-22 + i * 4, -13 - ((i * 3) % 4)], [-18 + i * 4, -8]], [Y2, O2, R, G2][i % 4]!));
    p.line(-12, -8, -13, -16, G2), p.disc(-13, -17, 1, G), p.disc(-15, -15, 1, G), p.rect(-20, 2, 1, 3, B), p.rect(-20, 7, 1, 2, B);
  },
  garage(p) {
    floor(p), p.box(-23, -26, 46, 27, L, L), p.rect(-23, -26, 46, 27, D);
    p.box(-20, -10, 13, 10, K, L), p.rect(-15, -10, 3, 10, K2), p.box(-17, -18, 10, 7, K2, L), p.box(8, -8, 12, 8, K, L), p.rect(13, -8, 2, 8, K2);
    p.disc(0, -5, 5, S2), p.disc(0, -5, 4, D), p.line(-4, -5, 4, -5, S2), p.line(0, -9, 0, -1, S2), p.line(9, -18, 12, -9, O2), p.box(7, -20, 5, 3, R, L);
    p.box(-23, -27, 46, 10, W2, L), p.rect(-23, -24, 46, 1, S2), p.rect(-23, -20, 46, 1, S2), p.rect(-3, -19, 6, 1, L);
  },
  drawer(p) {
    p.rect(-40, -28, 80, 60, O), p.rect(-40, -20, 80, 1, L);
    p.poly([[-20, -9], [20, -9], [16, -18], [-16, -18]], L);
    p.line(-14, -10, -8, -19, D), p.line(-8, -19, -3, -11, D), p.line(-3, -11, 1, -20, D), p.box(4, -18, 4, 9, R, L), p.rect(5, -20, 2, 2, S), p.disc(13, -14, 4, Y), p.disc(13, -14, 2, L), p.box(-19, -16, 7, 6, W, L), p.rect(-18, -14, 5, 1, S2);
    p.box(-22, -9, 44, 11, O2, L), p.rect(-22, -9, 44, 1, K), p.box(-5, -5, 10, 3, Y, L);
  },
  duck(p) {
    head(p, "doug", 0, 5, 27);
    for (const s of [-1, 1]) {
      const at = (x: number): number => (s < 0 ? -x : x);
      p.poly([[at(10), 3], [at(18), -4], [at(21), -1], [at(13), 8]], B2), p.poly([[at(16), -5], [at(23), -8], [at(23), -5], [at(19), -2]], SKIN[0]!);
      many(3, (i) => p.line(at(19 + i), -7 - (i % 2), at(20 + i * 2), -11 + i, SKIN[0]!));
    }
  },
  you(p) {
    paper(p, -17, -18, 15, 18, 5), paper(p, 3, -18, 15, 18, 5, "#ead798");
    p.poly([[-7, -13], [3, -13], [3, -17], [10, -10], [3, -3], [3, -7], [-7, -7]], L), p.poly([[-6, -12], [4, -12], [4, -15], [9, -10], [4, -5], [4, -8], [-6, -8]], R);
  },
  promotion(p) {
    floor(p), p.box(-1, -4, 8, 4, W2, L), p.box(7, -9, 8, 9, W2, L), p.box(15, -14, 8, 14, W2, L), many(3, (i) => p.rect(-1 + i * 8, -4 - i * 5, 8, 1, W));
    p.poly([[-12, -18], [-2, -9], [-7, -9], [-7, 0], [-17, 0], [-17, -9], [-22, -9]], L), p.poly([[-12, -16], [-5, -10], [-8, -10], [-8, -1], [-16, -1], [-16, -10], [-19, -10]], Y);
  },
  // ---- people
  agency(p) {
    p.poly([[-22, -4], [22, -4], [19, 2], [-19, 2]], L), p.poly([[-21, -3], [21, -3], [18, 1], [-18, 1]], O2);
    many(4, (i) => (p.poly([[-18 + i * 10, -14], [-10 + i * 10, -14], [-11 + i * 10, -3], [-17 + i * 10, -3]], L), p.poly([[-17 + i * 10, -13], [-11 + i * 10, -13], [-12 + i * 10, -4], [-16 + i * 10, -4]], W), p.rect(-16 + i * 10, -10, 5, 3, i === 2 ? R : G2), p.box(-18 + i * 10, -16, 8, 2, D, L)));
    many(2, (i) => (p.line(-14 + i * 20, -19, -13 + i * 20, -21, W), p.line(-13 + i * 20, -22, -14 + i * 20, -24, W)));
  },
  allhands(p) {
    [[-17, -2, B], [-6, 1, R], [6, -1, G2], [17, 2, Y2]].forEach(([x, up, ink], i) => ((x: number, y: number) => {
      p.rect(x - 4, y - 12, 9, 13, L), p.rect(x + 5, y - 7, 2, 5, L), p.box(x - 3, y, 7, 16, ink as string, L), p.rect(x - 3, y - 6, 7, 5, SKIN[i]!), p.rect(x + 5, y - 6, 1, 3, SKIN[i]!);
      many(4, (n) => p.rect(x - 3 + n * 2, y - 11 + (n === 0 || n === 3 ? 1 : 0), 1, 6, SKIN[i]!));
    })(x as number, -3 - (up as number)));
  },
  welcome(p) {
    floor(p), can(p, -9, -7, R), p.box(-1, -17, 9, 9, W, L), p.rect(9, -15, 2, 1, L), p.rect(9, -11, 2, 1, L), p.rect(11, -15, 1, 5, L), p.rect(1, -14, 5, 3, G);
    p.poly([[-16, -9], [16, -9], [21, -15], [-21, -15]], L), p.poly([[-15, -10], [-9, -10], [-12, -14], [-19, -14]], K2), p.poly([[9, -10], [15, -10], [19, -14], [12, -14]], K2);
    p.box(-15, -9, 30, 9, K, L), p.rect(-2, -9, 4, 9, R), p.text("HI", -12, -7, L);
  },
  offer(p) {
    paper(p, -14, -23, 24, 24, 4), p.rect(-11, -4, 13, 1, L), p.line(-10, -5, -7, -8, B2), p.line(-7, -8, -6, -5, B2), p.line(-6, -5, -3, -7, B2), p.line(-3, -7, 1, -5, B2);
    p.poly([[2, -5], [15, -19], [19, -16], [6, -2]], L), p.poly([[4, -5], [15, -17], [17, -16], [6, -4]], R), p.rect(2, -5, 2, 2, Y);
  },
  firstday(p) {
    p.line(-12, -30, -2, -17, R), p.line(-11, -30, -1, -17, R), p.line(12, -30, 2, -17, R), p.line(11, -30, 1, -17, R);
    p.box(-16, -15, 32, 18, W, L), p.rect(-16, -15, 32, 7, R), p.text("NEW", -5, -14, W), p.box(-13, -6, 8, 8, S, L), p.disc(-9, -3, 2, SKIN[2]!), p.rect(-12, 0, 6, 2, B), p.rect(-1, -5, 13, 1, D), p.rect(-1, -2, 9, 1, S2), p.rect(-1, 1, 11, 1, S2);
  },
  headcount(p) {
    p.box(-14, -24, 28, 27, O2, L), p.box(-11, -20, 22, 21, W, L), p.box(-5, -26, 10, 4, S, L);
    for (const y of [-16, -7]) many(4, (i) => p.rect(-8 + i * 3, y, 1, 6, L)), p.line(-10, y + 5, 3, y, R);
    p.rect(6, -16, 1, 6, L), p.rect(6, -7, 1, 6, L), p.rect(9, -7, 1, 6, L);
  },
  wedding(p) {
    floor(p), p.box(-16, -5, 32, 5, W, L), p.box(-10, -10, 20, 4, W, L), many(8, (i) => p.rect(-15 + i * 4, -5, 2, 2, P)), many(5, (i) => p.rect(-9 + i * 4, -10, 2, 1, P));
    p.box(-4, -15, 3, 4, D, L), p.box(-4, -18, 3, 2, SKIN[1]!, L), p.poly([[1, -16], [4, -16], [7, -10], [0, -10]], L), p.poly([[2, -15], [4, -15], [5, -11], [1, -11]], W), p.box(2, -18, 2, 2, SKIN[0]!, L);
  },
  friends(p) {
    head(p, "intern", -11, 4, 24, "glad"), head(p, "consultant", 11, 4, 24, "calm");
  },
  letgo(p) {
    floor(p), p.line(-7, -12, -10, -22, G2), p.line(-7, -12, -5, -23, G2), p.disc(-11, -21, 3, G), p.disc(-5, -23, 3, G), p.disc(-8, -18, 3, G2), p.box(2, -20, 10, 9, O, L), p.rect(4, -18, 6, 5, W), p.disc(6, -16, 1, SKIN[0]!);
    p.box(-16, -11, 32, 11, K, L), p.rect(-16, -11, 32, 2, K2), p.box(-4, -7, 8, 2, L, L);
  },
  party(p) {
    p.line(-40, -24, 0, -15, L), p.line(0, -15, 40, -24, L);
    many(9, (i) => ((x) => ((y) => p.poly([[x - 3, y], [x + 3, y], [x, y + 7]], [R, Y, G, B, P][i % 5]!))(-15 - Math.round(Math.abs(x) * 0.22)))(-28 + i * 7));
    floor(p), p.poly([[-9, -7], [9, -7], [6, 0], [-6, 0]], L), p.poly([[-8, -6], [8, -6], [5, -1], [-5, -1]], R), p.rect(-10, -8, 20, 1, S), p.line(-5, 0, -8, 6, L), p.line(5, 0, 8, 6, L), many(3, (i) => p.box(-7 + i * 5, -10, 3, 1, O, L));
  },
  // ---- cans and nights
  nightshift(p) {
    floor(p), many(5, (i) => can(p, -18 + i * 8, -7, i % 2 ? R : B)), p.box(-20, -8, 40, 9, Y, L), p.rect(-20, -8, 40, 2, Y2), p.box(-6, -5, 12, 3, L, L), p.rect(-16, -5, 5, 1, Y2), p.rect(11, -5, 5, 1, Y2);
  },
  quick(p) {
    floor(p), p.box(-6, -15, 12, 16, R, L), p.rect(-6, -15, 12, 2, S), p.rect(-6, -1, 12, 2, S), p.poly([[1, -13], [-4, -6], [0, -6], [-2, -1], [4, -8], [0, -8], [3, -13]], Y), p.rect(4, -13, 2, 12, R2), p.box(-2, -17, 5, 1, S, L);
    p.line(-10, -14, -15, -17, W), p.line(10, -14, 15, -17, W), p.line(-10, -8, -16, -8, W), p.line(10, -8, 16, -8, W);
  },
  alarm(p) {
    p.box(-22, -17, 44, 18, D, L), p.box(-19, -14, 38, 12, L, L), p.text("4:55", -15, -13, R, 2);
    p.box(-15, -20, 9, 2, S, L), p.box(6, -20, 9, 2, S, L), p.rect(-18, 2, 6, 2, L), p.rect(12, 2, 6, 2, L);
  },
  everyone(p) {
    p.poly([[-12, -13], [6, -21], [6, 2], [-12, -5]], L), p.poly([[-11, -12], [5, -19], [5, 0], [-11, -6]], R), p.box(-16, -13, 4, 8, S, L), p.poly([[-10, -5], [-4, -3], [-5, 4], [-9, 4]], L), p.rect(6, -21, 2, 23, W);
    for (const [y, d] of [[-18, -5], [-10, 0], [-2, 5]] as const) p.line(12, y, 21, y + d, Y), p.line(12, y + 1, 21, y + d + 1, Y);
  },
  noclocks(p) {
    floor(p), p.box(-14, -27, 28, 28, R, L), p.box(-11, -24, 17, 19, L, L);
    many(3, (r) => (many(4, (i) => p.rect(-10 + i * 4, -23 + r * 6, 3, 4, [Y, B, W, G][(i + r) % 4]!)), p.rect(-11, -19 + r * 6, 17, 1, S)));
    p.box(9, -20, 3, 5, S, L), p.rect(9, -12, 3, 1, Y), p.box(-9, -3, 13, 2, L, L);
  },
  treadmill(p) {
    floor(p), p.poly([[-22, -1], [12, -5], [14, -2], [-20, 3]], L), p.poly([[-20, 0], [11, -4], [12, -3], [-19, 2]], S2), many(6, (i) => p.line(-16 + i * 5, -1 - Math.round(i * 0.6), -15 + i * 5, 1 - Math.round(i * 0.6), W2));
    p.line(12, -4, 17, -16, L), p.line(13, -4, 18, -16, S), p.line(14, -4, 19, -16, L), p.box(11, -18, 10, 4, D, L), p.rect(13, -17, 5, 1, R), p.rect(4, -13, 9, 1, L), p.rect(4, -12, 9, 1, S);
    // The can is on it itself.
    p.box(-10, -15, 7, 9, B, L), p.rect(-10, -15, 7, 1, S), p.rect(-9, -13, 2, 5, W), p.line(-9, -5, -12, -1, L), p.line(-5, -5, -2, -3, L), p.line(-2, -3, 0, -5, L), p.line(-11, -11, -14, -9, L), p.line(-2, -11, 1, -13, L), p.line(-20, -13, -16, -13, W), p.line(-22, -9, -17, -9, W);
  },
  sleepwalk(p) {
    p.box(-17, -15, 34, 13, B2, L), p.poly([[-4, -2], [4, -2], [0, -7]], L), p.rect(-3, -2, 6, 1, L);
    for (const s of [-10, 10]) p.line(s - 5, -8, s, -5, W), p.line(s, -5, s + 5, -8, W), p.line(s - 5, -7, s, -4, W), p.line(s, -4, s + 5, -7, W);
    p.rect(-30, -11, 12, 3, L), p.rect(18, -11, 12, 3, L), p.text("Z", 14, -25, W, 2), p.text("Z", 23, -31, W);
  },
  snooze(p) {
    floor(p), p.disc(-3, -6, 8, L), p.disc(-3, -6, 7, W), p.disc(-3, -6, 5, W2), p.line(-3, -6, -3, -10, L), p.line(-3, -6, 0, -5, L);
    p.disc(-10, -13, 3, L), p.disc(-10, -13, 2, R), p.line(-8, 1, -10, 3, L), p.line(2, 1, 4, 3, L);
    p.poly([[-5, -16], [4, -20], [14, -17], [11, -8], [6, -9], [4, -13], [-5, -12]], L), p.poly([[-4, -15], [4, -19], [13, -16], [10, -9], [7, -10], [5, -14], [-4, -13]], SKIN[0]!), p.poly([[12, -18], [40, -26], [40, -12], [11, -8]], L), p.poly([[13, -17], [40, -25], [40, -13], [12, -9]], B);
  },
  dayoff(p) {
    floor(p, G2), p.box(-22, -23, 3, 25, O, L), p.box(19, -23, 3, 25, O, L), p.disc(-21, -28, 8, G2), p.disc(20, -28, 8, G2);
    p.line(-19, -17, -12, -9, L), p.line(18, -17, 12, -9, L), p.poly([[-14, -11], [14, -11], [8, -3], [-8, -3]], L), p.poly([[-13, -10], [13, -10], [7, -4], [-7, -4]], W);
    many(4, (i) => p.rect(-9 + i * 5, -9, 2, 5, B)), p.disc(-10, -12, 3, L), p.disc(-10, -12, 2, SKIN[1]!), p.poly([[8, -12], [14, -14], [14, -10], [9, -9]], L), p.rect(12, -14, 2, 4, SKIN[1]!);
  },
  openbar(p) {
    p.box(-30, -4, 60, 14, O, L), p.rect(-30, -4, 60, 2, O2);
    p.poly([[-7, -19], [9, -19], [1, -10]], L), p.poly([[-5, -18], [7, -18], [1, -11]], P), p.rect(1, -11, 1, 6, W), p.rect(-2, -6, 7, 1, W), p.line(4, -17, 10, -24, G2), p.disc(5, -18, 1, R);
    p.box(-20, -17, 6, 12, G2, L), p.box(-18, -23, 2, 5, G2, L), p.rect(-20, -13, 6, 4, W), p.box(14, -15, 7, 10, Y2, L), p.box(16, -20, 3, 4, Y2, L), p.rect(14, -11, 7, 3, W);
  },
  // ---- steps
  fasttrack(p) {
    many(3, (i) => ((x) => (p.poly([[x, -20], [x + 7, -20], [x + 15, -9], [x + 7, 2], [x, 2], [x + 8, -9]], L), p.poly([[x + 2, -19], [x + 7, -19], [x + 14, -9], [x + 7, 1], [x + 2, 1], [x + 9, -9]], i === 2 ? Y : i ? "#dcae4d" : "#b99c60")))(-23 + i * 14));
  },
  demotion(p) {
    plate(p, -21, -15, "VP", W2), p.line(-24, 0, 0, -18, R), p.line(-24, 1, 0, -17, R), p.line(-24, 2, 0, -16, R);
    p.poly([[5, -18], [9, -18], [9, -13], [12, -13], [7, -8], [2, -13], [5, -13]], W), p.box(3, -5, 19, 8, W, L), p.text("LEAD", 5, -3, L);
  },
  titles(p) {
    many(3, (i) => (p.box(-21 + i * 15, -7 - i * 5, 12, 10 + i * 5, Y2, L), p.box(-21 + i * 15, -7 - i * 5, 12, 9, Y, L), p.text("VP", -18 + i * 15, -5 - i * 5, L)));
  },
  sametitle(p) {
    plate(p, -23, -14, "VP", Y), plate(p, 4, -14, "VP", Y), p.rect(-2, -10, 4, 2, W), p.rect(-2, -6, 4, 2, W);
  },
  month(p) {
    p.box(-13, -21, 26, 27, Y2, L), p.box(-10, -18, 20, 18, W, L), head(p, "rival", 0, 0, 18, "glad");
    p.poly([[12, -5], [15, 4], [12, 3]], R2), p.poly([[19, -5], [16, 4], [19, 3]], R2), p.disc(15, -7, 5, L), p.disc(15, -7, 4, R), p.text("1", 14, -9, W);
  },
  attic(p) {
    p.poly([[-32, 2], [0, -26], [32, 2]], L), p.poly([[-29, 1], [0, -24], [29, 1]], O), p.box(-3, -19, 6, 6, "#f3e6b8", L), p.rect(0, -19, 1, 6, L);
    p.box(-16, -7, 9, 7, K, L), p.rect(-13, -7, 2, 7, K2), p.box(-7, -5, 8, 5, K2, L), p.box(5, -9, 9, 9, K, L), p.rect(9, -9, 2, 9, K2), p.line(-20, -4, -14, -10, W2), p.line(-20, -7, -14, -10, W2);
  },
  bookcase(p) {
    floor(p), p.box(-22, -27, 44, 28, O, L), p.rect(-20, -25, 40, 24, "#4f3223");
    many(3, (r) => ((y) => {
      p.rect(-20, y, 40, 1, O2);
      many(9, (i) => (i + r * 2) % 7 !== 5 && ((h) => (p.rect(-19 + i * 4, y - h, 4, h, L), p.rect(-19 + i * 4, y - h + 1, 3, h - 1, [R, B, W, G, Y, P, S][(i * 3 + r) % 7]!)))(5 + ((i * 5 + r) % 3)));
    })(-1 - r * 9));
    p.line(-1, -2, 3, -7, L);
  },
  passwords(p) {
    floor(p), p.box(-19, -21, 38, 19, D, L), p.rect(-17, -19, 34, 15, "#5a666e"), p.box(-4, -1, 8, 2, D, L);
    for (const [x, y, says, ink] of [[-22, -17, "1234", Y], [2, -18, "PASS", P], [-13, -7, "ADMIN", "#c9e08a"]] as const) p.box(x, y, says.length * 4 + 3, 8, ink, L), p.text(says, x + 2, y + 2, L);
  },
  overqualified(p) {
    p.poly([[-9, -8], [9, -8], [9, -1], [0, 2], [-9, -1]], L), p.poly([[-8, -8], [8, -8], [8, -2], [0, 1], [-8, -2]], D);
    p.poly([[-20, -10], [0, -18], [20, -10], [0, -2]], L), p.poly([[-17, -10], [0, -17], [17, -10], [0, -3]], "#56586a"), p.line(0, -10, 15, -8, Y), p.line(15, -8, 15, -2, Y), p.rect(14, -3, 3, 5, Y), p.rect(-1, -11, 3, 1, Y);
  },
  cake(p) {
    floor(p), p.box(-16, -8, 32, 8, "#8a5638", L), p.rect(-16, -8, 32, 2, P), many(6, (i) => p.rect(-15 + i * 6, -6, 3, 1 + (i % 3), P)), p.rect(-16, -2, 32, 1, W2);
    many(5, (i) => (p.box(-13 + i * 6, -13, 1, 4, [B, W, G, W, R][i]!, L), p.rect(-13 + i * 6, -17, 1, 2, Y), p.rect(-14 + i * 6, -16, 3, 1, Y))), p.rect(-20, 0, 40, 1, S);
  },
  options(p) {
    p.box(-21, -23, 42, 26, W, L), many(4, (i) => p.rect(-21, -18 + i * 5, 42, 1, W2)), p.rect(-18, -21, 1, 22, S2), p.rect(-18, 0, 37, 1, S2);
    ([[-16, -3], [-9, -7], [-4, -5], [3, -12], [8, -10], [16, -19]] as const).forEach(([x, y], i, all) => i > 0 && [0, 1].forEach((d) => p.line(all[i - 1]![0], all[i - 1]![1] + d, x, y + d, G2)));
    p.poly([[11, -20], [18, -21], [17, -14]], G2);
  },
  // ---- rivals
  team(p) {
    floor(p), p.box(-7, -7, 14, 7, W, L), p.box(-21, -4, 14, 4, W2, L), p.box(7, -3, 14, 3, W2, L), p.text("1", -1, -6, R);
    man(p, 0, -8, R, SKIN[0]!, -4), man(p, -14, -5, B, SKIN[1]!, -4), man(p, 14, -4, G2, SKIN[2]!, -4), p.line(-4, -12, -7, -16, L), p.line(4, -12, 7, -16, L);
  },
  gossip(p) {
    bubble(p, -20, -20, 40, 15, W), p.text("SO", -17, -18, S2), p.text("HUMBLED", -17, -12, L), p.poly([[9, -17], [11, -18], [12, -16], [13, -18], [16, -18], [17, -16], [13, -11], [9, -15]], R);
  },
  carpool(p) {
    p.rect(-40, -28, 80, 26, "#4a4470"), p.rect(-40, -6, 80, 6, "#c2705a"), p.disc(14, -1, 8, Y), p.disc(14, -1, 5, "#f7d67c"), p.rect(-40, 0, 80, 40, L);
    p.text("5:00", -22, -15, W, 2);
  },
  meeting(p) {
    floor(p), p.poly([[-20, 0], [20, 0], [14, 6], [-14, 6]], "#00000030");
    ([[-17, 0, B, 1], [-8, -2, R, 2], [1, -3, Y2, 0], [10, -2, G2, 3], [18, 0, "#7d4f78", 1]] as const).forEach(([x, y, ink, s], i) => man(p, x, y, ink, SKIN[s]!, i % 2)), p.box(-4, 3, 8, 5, W, L);
  },
  openplan(p) {
    floor(p), many(3, (i) => ((x) => (p.box(x, -17, 12, 9, D, L), p.rect(x + 1, -16, 10, 7, i === 1 ? "#a9c7d9" : "#8fb0c4"), p.rect(x + 5, -7, 2, 2, L), p.disc(x + 6, -20, 3, L), p.disc(x + 6, -20, 2, [O, Y2, D][i]!)))(-21 + i * 15));
    p.box(-24, -5, 48, 3, O2, L), p.rect(-20, -2, 2, 6, L), p.rect(18, -2, 2, 6, L), p.rect(-1, -2, 2, 6, L);
  },
  groupchat(p) {
    bubble(p, -21, -18, 24, 7, W), bubble(p, -4, -7, 25, 7, "#a6d68c", false), p.text("LOL", -17, -17, L);
    for (const x of [1, 11]) p.rect(x, -4, 3, 1, L), p.rect(x + 1, -5, 1, 3, L), p.text("1", x + 4, -6, L);
  },
  parking(p) {
    floor(p), p.box(-21, -17, 15, 13, B, L), p.text("P", -17, -15, W, 2), p.text("P", -16, -15, W, 2), p.rect(-14, -3, 2, 4, L);
    p.poly([[-2, -7], [3, -13], [14, -13], [19, -7]], L), p.poly([[1, -7], [4, -12], [8, -12], [8, -7]], "#a9c7d9"), p.poly([[9, -7], [9, -12], [13, -12], [17, -7]], "#a9c7d9"), p.box(-4, -7, 27, 6, R, L), p.rect(-3, -5, 2, 2, Y), p.disc(2, -1, 3, L), p.disc(2, -1, 1, S), p.disc(16, -1, 3, L), p.disc(16, -1, 1, S);
  },
  hotdesk(p) {
    // An office chair on its way to the end of the row, still warm.
    floor(p), p.rect(-24, -21, 15, 2, S), p.rect(-18, -14, 15, 2, S), p.rect(-24, -7, 18, 2, S);
    p.box(16, -25, 4, 15, B, L), p.box(2, -11, 18, 4, B, L), p.rect(10, -7, 2, 5, L), p.rect(4, -2, 14, 2, L), p.disc(4, 0, 2, L), p.disc(18, 0, 2, L);
    p.poly([[3, -11], [5, -19], [7, -15], [9, -22], [12, -15], [13, -18], [14, -11]], R), p.poly([[6, -11], [7, -14], [9, -17], [11, -13], [11, -11]], Y);
  },
  swap(p) {
    // Two badges on their cords, each with the other one's face.
    for (const [x, ink, who, cord] of [[-12, B, "banker", R], [12, R, "lawyer", B]] as const) {
      p.line(x - 5, -30, x - 1, -20, cord), p.line(x + 5, -30, x + 1, -20, cord), p.line(x - 6, -30, x - 2, -20, cord), p.line(x + 6, -30, x + 2, -20, cord);
      p.box(x - 10, -20, 20, 24, W, L), p.rect(x - 9, -19, 18, 4, ink), p.rect(x - 2, -19, 4, 1, L), head(p, who, x, 1, 15), p.rect(x - 9, 1, 18, 2, ink);
    }
  },
  package(p) {
    // What one is given to move for: two boxes, a lamp out of the upper one, and a ribbon round it as if it were a present.
    floor(p), p.box(-20, -10, 40, 14, K, L), p.rect(-3, -9, 6, 12, K2), p.rect(-18, -4, 10, 5, W), p.rect(-17, -3, 7, 1, S2), p.rect(-17, -1, 5, 1, S2);
    p.box(-13, -21, 28, 12, K, L), p.rect(-13, -17, 28, 2, R), p.rect(0, -20, 2, 10, R), p.poly([[1, -21], [-5, -26], [-7, -22]], R2), p.poly([[1, -21], [7, -26], [9, -22]], R);
    p.line(13, -21, 18, -28, D), p.poly([[14, -31], [22, -28], [20, -23], [13, -27]], G2), p.rect(17, -24, 3, 2, Y);
  },
  // ---- what stays, ten more (30 December 2026)
  corner(p) {
    // Two walls of glass that meet, the town far below, and the good chair.
    p.rect(-40, -32, 80, 34, D), p.poly([[-24, -27], [-1, -23], [-1, -4], [-24, -1]], "#8fb6cf"), p.poly([[1, -23], [24, -27], [24, -1], [1, -4]], "#a9c9dc"), p.rect(-1, -24, 2, 22, L);
    for (const [x, h] of [[-21, 7], [-16, 11], [-11, 6], [-7, 9], [4, 8], [9, 12], [14, 6], [19, 10]] as const) p.rect(x, -4 - h, 4, h, S2), p.rect(x + 1, -3 - h, 1, 1, Y);
    p.line(-13, -26, -13, -2, L), p.line(12, -26, 12, -2, L), floor(p, O), p.box(-9, -15, 13, 13, R2, L), p.rect(-7, -13, 9, 2, R), p.box(-12, -6, 19, 5, R2, L), p.rect(-3, -1, 2, 5, L), p.rect(-8, 4, 12, 2, L);
  },
  chairs(p) {
    // Two that lean against the garage wall, folded, and one that stands.
    p.rect(-40, -32, 80, 34, "#8d9a86"), many(4, (i) => p.rect(-40, -26 + i * 8, 80, 1, "#7c8976")), floor(p, S2);
    for (const x of [-22, -13] as const) p.poly([[x, 2], [x + 5, -16], [x + 7, -16], [x + 2, 2]], L), p.poly([[x + 3, -5], [x + 6, -16], [x + 11, -15], [x + 8, -4]], L), p.poly([[x + 4, -6], [x + 6.5, -15], [x + 10, -14], [x + 7.5, -5]], O2);
    p.box(2, -15, 14, 5, O2, L), p.rect(3, -14, 12, 1, K), p.rect(3, -10, 2, 5, L), p.rect(13, -10, 2, 5, L), p.box(1, -5, 18, 2, O2, L);
    p.line(3, -2, 16, 3, L), p.line(4, -2, 17, 3, D), p.line(17, -2, 4, 3, L), p.line(16, -2, 3, 3, D);
  },
  nepotism(p) {
    // His plate stands on the desk already, and his dummy beside it.
    p.rect(-40, -32, 80, 34, "#6b5a78"), p.box(-28, 0, 56, 6, O, L), p.rect(-26, 1, 52, 1, O2);
    p.box(-19, -13, 27, 13, Y, L), p.rect(-18, -12, 25, 1, "#f7d67c"), p.text("JR.", -14, -10, L, 2);
    p.disc(15, -4, 5, L), p.disc(15, -4, 4, B), p.disc(15, -4, 2, "#6b5a78"), p.box(12, -11, 7, 4, W, L), p.disc(15, -13, 2, "#e98a7c");
  },
  exit(p) {
    // All he had on his desk, in one box, on its way to the door.
    p.rect(-40, -32, 80, 34, S2), p.box(-24, -28, 17, 30, D, L), p.rect(-11, -13, 2, 2, Y), p.box(-24, -25, 18, 7, G2, L), p.text("EXIT", -23, -24, W);
    floor(p), p.box(-5, -8, 26, 14, K, L), p.rect(5, -7, 6, 12, K2), p.box(-3, -18, 9, 10, O2, L), p.rect(-1, -16, 5, 6, "#8fb6cf"), p.disc(1, -12, 1, SKIN[0]!);
    p.line(14, -8, 14, -15, G2), p.poly([[14, -14], [8, -19], [13, -20]], G), p.poly([[14, -14], [20, -20], [21, -15]], G2), p.poly([[14, -15], [13, -22], [17, -21]], G);
  },
  redeye(p) {
    // The window seat, at three in the morning.
    p.rect(-40, -32, 80, 70, S), p.rect(-40, -32, 80, 2, W2), p.box(-17, -27, 34, 35, W2, L), p.poly([[-10, -24], [10, -24], [14, -19], [14, 1], [10, 6], [-10, 6], [-14, 1], [-14, -19]], L), p.poly([[-9, -23], [9, -23], [13, -18], [13, 0], [9, 5], [-9, 5], [-13, 0], [-13, -18]], "#232448");
    p.disc(-5, -15, 4, W), p.disc(-3, -16, 3, "#232448"), p.rect(6, -19, 1, 1, W), p.rect(2, -13, 1, 1, W), p.rect(9, -11, 1, 1, W), p.rect(-10, -7, 1, 1, W);
    p.poly([[-13, 2], [-13, -2], [10, -6], [11, -4]], S2), p.rect(9, -7, 3, 3, R);
  },
  hold(p) {
    // The receiver lies beside it, and somebody is still on.
    floor(p, O), p.poly([[-20, 0], [-16, -14], [4, -14], [8, 0]], L), p.poly([[-18, -1], [-15, -13], [3, -13], [6, -1]], R), p.disc(-6, -7, 4, W), p.disc(-6, -7, 1, L), p.rect(-15, -17, 5, 3, L), p.rect(-2, -17, 5, 3, L), p.box(1, -4, 3, 2, Y, L);
    p.poly([[9, -7], [13, -10], [22, 0], [19, 3]], L), p.poly([[10, -7], [13, -9], [21, 0], [19, 2]], R2), p.box(8, -10, 7, 5, R2, L), p.box(16, 0, 7, 5, R2, L);
    for (const [i, r] of [[0, 3], [1, 6], [2, 9]] as const) p.line(9 + i, -13 - r, 13 + i * 2, -13 - r, W), p.line(13 + i * 2, -13 - r, 14 + i * 2, -11 - r, W);
  },
  returns(p) {
    // Not known at this address, and a hand that says whose it is.
    p.box(-23, -20, 46, 27, W, L), p.box(13, -18, 8, 9, B, L), p.rect(15, -16, 4, 5, "#8fb6cf"), p.rect(-20, -17, 14, 1, S), p.rect(-20, -14, 10, 1, S);
    p.box(-19, -9, 28, 11, R, L), p.rect(-18, -8, 26, 9, W), p.text("RETURN", -16, -6, R), p.poly([[10, -4], [17, -9], [17, -6], [21, -6], [21, -1], [17, -1], [17, 2]], R);
  },
  micro(p) {
    // One of them at a desk, and somebody who wants to see that closer.
    p.rect(-40, -32, 80, 34, "#7f8f7a"), floor(p, O), p.box(-22, -5, 16, 3, O2, L), p.rect(-20, -2, 2, 6, L), p.rect(-10, -2, 2, 6, L), man(p, -14, 0, B, SKIN[1]!);
    p.disc(5, -11, 13, L), p.disc(5, -11, 11, "#cfe3ea"), head(p, "banker", 5, 1, 21, "startled"), p.line(15, -1, 24, 8, L), p.poly([[13, -1], [16, -4], [27, 7], [24, 10]], O), p.line(-1, -19, 2, -21, W);
  },
  tomorrow(p) {
    // The same hour, the same people, every page of it.
    p.rect(-40, -32, 80, 70, "#8a7f6a"), p.box(-16, -22, 34, 30, W2, L), p.box(-19, -25, 34, 30, W, L), p.rect(-18, -24, 32, 6, R), p.disc(-11, -25, 1, L), p.disc(7, -25, 1, L);
    p.text("10:00", -15, -14, L, 1), p.text("10:00", -15, -7, L, 1), p.rect(-15, -1, 14, 1, S), p.disc(8, -9, 5, R), p.disc(8, -9, 4, W), p.poly([[4, -10], [8, -13], [8, -7]], R);
  },
  parachute(p) {
    // Somebody leaves by the top floor, and lands softly.
    p.rect(-40, -32, 80, 70, "#a9c9dc"), p.box(-40, -24, 20, 60, S2, L), many(4, (i) => p.rect(-34, -20 + i * 7, 9, 3, Y));
    p.poly([[-12, -12], [-9, -20], [-2, -25], [6, -26], [14, -24], [20, -19], [23, -12], [17, -14], [11, -12], [5, -14], [-1, -12], [-7, -14]], L), p.poly([[-10, -13], [-8, -19], [-1, -24], [6, -25], [13, -23], [18, -18], [21, -13], [17, -15], [11, -13], [5, -15], [-1, -13], [-7, -15]], Y), p.poly([[2, -24], [6, -25], [9, -24], [10, -14], [5, -15], [1, -14]], Y2);
    p.line(-10, -12, 4, -1, L), p.line(21, -12, 7, -1, L), p.line(5, -13, 5, -1, L), man(p, 5, 9, D, SKIN[0]!, 0), p.box(9, 2, 7, 5, O, L);
  },
  fomo(p) {
    // Everybody is somewhere, and this is how one hears of it.
    p.rect(-40, -32, 80, 70, "#574a70"), p.box(-11, -28, 22, 40, L, L), p.rect(-9, -25, 18, 32, "#cfe3ea"), many(4, (i) => p.box(-8, -23 + i * 7, 16, 6, i % 2 ? W : W2, S)), many(4, (i) => p.disc(-5, -20 + i * 7, 1, [R, B, G, P][i]!)), many(4, (i) => p.rect(-2, -21 + i * 7, 8 - ((i * 3) % 4), 1, S2));
    p.disc(12, -20, 7, L), p.disc(12, -20, 6, R), p.text("99", 9, -22, W), p.line(-15, -20, -19, -23, Y), p.line(-15, -14, -20, -14, Y), p.line(15, -8, 20, -7, Y), p.line(15, -3, 19, 0, Y);
  },
  olympics(p) {
    for (const [x, ink, dark] of [[-15, S, S2], [0, Y, Y2], [15, O2, O]] as const) p.poly([[x - 6, -30], [x - 2, -30], [x + 2, -14], [x - 1, -13]], R), p.poly([[x + 6, -30], [x + 2, -30], [x - 2, -14], [x + 1, -13]], B), p.disc(x, -7, 7, L), p.disc(x, -7, 6, ink), p.disc(x, -7, 4, dark), p.disc(x, -7, 3, ink);
  },
  seating(p) {
    p.box(-23, -25, 46, 34, W, L), p.disc(0, -7, 5, L), p.disc(0, -7, 4, O2);
    ([[-9, -16], [5, -16], [-15, -9], [11, -9], [-9, -2], [5, -2]] as const).forEach(([x, y], i) => p.box(x, y, 4, 4, [R, B, Y, G, P, S][i]!, L)), p.line(-11, -14, -14, -11, R), p.line(-14, -11, -13, -11, R), p.line(-14, -11, -14, -13, R);
  },
  trophy(p) {
    p.box(-24, -1, 48, 3, O2, L);
    for (const [x, k, ink, dark] of [[-14, 0, S, S2], [0, 2, Y, Y2], [14, -1, O2, O]] as const) {
      const y = -5 - k;
      p.box(x - 4, -3, 8, 1, D, L), p.rect(x - 1, y - 2, 2, k + 3, dark), p.poly([[x - 5, y - 11], [x + 6, y - 11], [x + 3, y - 2], [x - 2, y - 2]], L), p.poly([[x - 4, y - 10], [x + 5, y - 10], [x + 2, y - 3], [x - 1, y - 3]], ink), p.rect(x - 2, y - 9, 1, 4, W), p.rect(x - 6, y - 9, 1, 4, dark), p.rect(x + 6, y - 9, 1, 4, dark);
    }
  },
  // ---- emails and calls
  readout(p) {
    letter(p, -18, -14, 32, 16), p.disc(14, -11, 6, L), p.disc(14, -11, 5, R), p.text("RE", 11, -13, W);
  },
  ooo(p) {
    p.rect(-40, -28, 80, 28, "#8cc0d8"), p.disc(17, -20, 5, "#f7d67c"), p.rect(-40, -5, 80, 6, B), p.poly([[-30, 3], [-10, -4], [14, -4], [34, 3]], "#e8d09a"), p.rect(-40, 3, 80, 30, "#e8d09a");
    p.poly([[-3, -3], [1, -3], [-3, -19], [-6, -19]], O), [[-20, -15], [-15, -22], [-2, -26], [8, -21], [9, -14]].forEach(([x = 0, y = 0]) => p.poly([[-5, -20], [x, y], [(x - 5) / 2, (y - 20) / 2 - 4]], G2)), p.poly([[6, 0], [17, -4], [18, -2], [8, 3]], R);
  },
  conference(p) {
    p.disc(0, -4, 21, L, 0.45), p.disc(0, -5, 20, D, 0.45), p.poly([[-3, -8], [3, -8], [2, -21], [-2, -21]], D), p.disc(-14, -5, 5, S2, 0.5), p.disc(14, -5, 5, S2, 0.5), p.box(-5, -12, 10, 5, "#a9c7d9", L), p.text("ON", -3, -12, L);
    many(6, (i) => p.rect(-4 + (i % 3) * 3, -5 + Math.floor(i / 3) * 3, 2, 2, i === 5 ? R : W)), p.line(-20, -17, -24, -21, W), p.line(20, -17, 24, -21, W), p.line(-17, -19, -19, -25, W), p.line(17, -19, 19, -25, W);
  },
  copier(p) {
    letter(p, 0, -17, 20, 12, W2), letter(p, -6, -13, 20, 12, W2), letter(p, -12, -9, 20, 12);
    p.poly([[-14, -12], [-22, -17], [-14, -22], [-14, -19], [-7, -19], [-7, -15], [-14, -15]], L), p.poly([[-15, -14], [-20, -17], [-15, -20], [-15, -18], [-8, -18], [-8, -16], [-15, -16]], Y);
  },
  everybody(p) {
    letter(p, -17, -16, 34, 19), p.box(-9, -11, 18, 13, Y, L), p.text("CC", -7, -9, L, 2);
  },
  archive(p) {
    many(5, (i) => p.box(-17 + (i % 2) * 2, -6 - i * 3, 26, 2, i % 2 ? W : W2, L)), letter(p, -17, -5, 27, 8), p.box(1, -17, 21, 9, R, L), p.text("4000", 4, -15, W);
  },
  urgent(p) {
    p.rect(-40, 1, 80, 40, D), p.poly([[-9, -3], [-8, -13], [-4, -18], [4, -18], [8, -13], [9, -3]], L), p.poly([[-8, -3], [-7, -12], [-3, -17], [3, -17], [7, -12], [8, -3]], R), p.rect(-4, -14, 2, 8, P), p.box(-12, -3, 24, 4, S2, L);
    for (const s of [-1, 1]) p.poly([[s * 11, -12], [s * 26, -20], [s * 26, -12]], Y), p.poly([[s * 12, -9], [s * 26, -8], [s * 26, 0]], Y);
  },
  voicemail(p) {
    p.box(-20, -14, 38, 16, D, L), p.disc(-11, -6, 5, S), p.disc(9, -6, 5, S), p.disc(-11, -6, 2, L), p.disc(9, -6, 2, L), p.rect(-11, -2, 20, 1, S), many(3, (i) => p.rect(-7 + i * 5, -12, 3, 2, i === 0 ? R : S2));
    p.box(11, -18, 11, 9, R, L), p.text("40", 13, -16, W);
  },
  unsubscribe(p) {
    p.poly([[-16, -18], [0, -18], [-2, -11], [1, -6], [-1, 1], [-16, 1]], L), p.poly([[-15, -17], [-2, -17], [-4, -11], [-1, -6], [-3, 0], [-15, 0]], W), p.line(-15, -17, -4, -9, L);
    p.poly([[6, -18], [20, -18], [20, 1], [4, 1], [7, -6], [4, -11]], L), p.poly([[7, -17], [19, -17], [19, 0], [6, 0], [9, -6], [6, -11]], W), p.line(18, -17, 8, -9, L);
    p.line(2, -20, 3, -4, S), p.line(3, -20, 2, -4, S), p.disc(0, -24, 3, R), p.disc(0, -24, 1, L), p.disc(6, -24, 3, R), p.disc(6, -24, 1, L);
  },
  thread(p) {
    p.poly([[-12, -40], [10, -40], [10, -14], [16, -4], [16, 6], [-6, 6], [-6, -4], [-12, -14]], L), p.poly([[-11, -40], [9, -40], [9, -14], [15, -4], [15, 5], [-5, 5], [-5, -4], [-11, -14]], W);
    many(7, (i) => ((y) => (p.rect(-9 + (i > 5 ? 6 : i > 4 ? 3 : 0), y, 3, 2, [R, B, G2, Y2][i % 4]!), p.rect(-4 + (i > 5 ? 6 : i > 4 ? 3 : 0), y, 11 - ((i * 3) % 5), 1, S2)))(-34 + i * 5));
  },
  inboxzero(p) {
    p.poly([[-20, -9], [-14, -17], [14, -17], [20, -9]], L), p.poly([[-18, -9], [-13, -16], [13, -16], [18, -9]], D), p.box(-21, -9, 42, 13, S, L), p.rect(-21, -9, 42, 1, W2), p.box(-6, -7, 12, 10, W, L), p.text("0", -2, -5, L), p.text("0", -1, -5, L);
  },
  receipts(p) {
    for (const x of [-15, -4]) p.poly([[x, -9], [x + 4, -12], [x + 8, -6], [x + 17, -20], [x + 21, -17], [x + 9, 2]], L), p.poly([[x + 1, -9], [x + 4, -11], [x + 8, -4], [x + 17, -18], [x + 20, -17], [x + 9, 0]], x < -10 ? "#8fb4f0" : B);
  },
  // ---- what is nobody's
  hedge(p) {
    floor(p, G2), many(5, (i) => p.disc(-18 + i * 8, -8, 7, L)), p.rect(-22, -9, 40, 10, L), many(5, (i) => p.disc(-18 + i * 8, -8, 6, G)), p.rect(-22, -8, 40, 8, G), many(16, (i) => p.rect(-22 + ((i * 11) % 40), -12 + ((i * 7) % 11), 2, 1, G2));
    p.line(6, -8, 19, -22, S), p.line(7, -8, 20, -22, S), p.line(6, -22, 19, -8, S), p.line(7, -22, 20, -8, S), p.disc(13, -15, 1, L), p.line(19, -8, 23, -4, R), p.line(20, -8, 24, -4, R), p.line(5, -8, 2, -4, R), p.line(6, -8, 3, -4, R);
  },
  recycling(p) {
    floor(p), [B, G2, Y2].forEach((ink, i) => ((x) => (p.poly([[x, -13], [x + 12, -13], [x + 11, 1], [x + 1, 1]], L), p.poly([[x + 1, -12], [x + 11, -12], [x + 10, 0], [x + 2, 0]], ink), p.box(x - 1, -16, 14, 3, ink, L), p.poly([[x + 6, -10], [x + 9, -5], [x + 3, -5]], W), p.rect(x + 5, -7, 3, 1, ink)))(-21 + i * 15));
    p.box(-17, -22, 4, 5, W2, L), p.rect(14, -21, 6, 3, W);
  },
  sowhat(p) {
    bubble(p, -18, -18, 36, 14, W), p.text("SO", -14, -16, L, 2), p.rect(5, -16, 6, 2, L), p.rect(9, -14, 2, 3, L), p.rect(7, -11, 2, 2, L), p.rect(7, -8, 2, 2, L);
  },
  referral(p) {
    // An envelope, left on the table, and what is in it looks out.
    floor(p), p.rect(-13, -22, 26, 14, L), p.rect(-12, -21, 24, 13, G), p.rect(-10, -19, 20, 10, G2), p.text("$", -3, -19, W, 2);
    p.box(-18, -9, 36, 17, W, L), p.line(-17, -8, 0, 2, S), p.line(17, -8, 0, 2, S), p.line(-17, 7, -5, -1, W2), p.line(17, 7, 5, -1, W2), p.disc(0, 2, 3, R), p.rect(-1, 1, 2, 1, "#e98a7c");
  },
  sleepin(p) {
    floor(p, O), p.box(-24, -18, 3, 20, O2, L), p.box(21, -9, 3, 11, O2, L), p.box(-21, -8, 42, 8, W, L), p.box(-20, -12, 12, 5, W, L), p.disc(-12, -13, 4, L), p.disc(-12, -13, 3, SKIN[1]!), p.rect(-14, -17, 6, 2, L), p.rect(-13, -12, 2, 1, L);
    p.poly([[-9, -11], [4, -15], [20, -10], [20, 0], [-9, 0]], L), p.poly([[-8, -10], [4, -14], [19, -9], [19, -1], [-8, -1]], B), many(4, (i) => p.rect(-5 + i * 6, -11, 1, 10, B2)), p.text("Z", 2, -24, W, 1), p.text("Z", 8, -30, W, 2);
  },
};

/** The lowest row that is seen in a hand, where what tells the thing stands higher than on the floor. */
const LOW: Readonly<Record<string, number>> = { corner: 4, exit: 4, redeye: 0, returns: 0, micro: 2, tomorrow: -1, parachute: 2, fomo: -2, nepotism: 3, hold: 3, everyone: 0, noclocks: -4, month: -2, team: 0, gossip: -3, openplan: -2, ooo: -4, hedge: -3, sowhat: 1, letgo: -3, party: -3, openbar: -3, attic: -1, unsubscribe: -4, copier: 3, headcount: -1, offer: 0, conference: 1 };
export const lowest = (id: string): number => LOW[id] ?? 2;

const drawn = new Map<string, readonly (string | null)[]>();
/** The ink of each dot of a card's picture, null where the ground is seen; null where there is no such card. */
export function onCard(id: string): readonly (string | null)[] | null {
  // Somebody of his who is a card (fight/joins.ts) has their own face on it.
  const who = whoOf(id), draw = who === null ? THINGS[id] : (p: Pen) => head(p, who, 0, 4, 27, "glad"), had = drawn.get(id);
  if (draw === undefined || had !== undefined) return had ?? null;
  const dots = new Dots();
  draw(new AnyPen(dots, CARD.x, CARD.y));
  drawn.set(id, dots.ink);
  return dots.ink;
}
