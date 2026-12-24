// The flat parts of a card's picture (stills.ts): the ground behind him by what kind of card it is, the crowd before him,
// and what is drawn on it by hand, a star where he strikes or a snore. Plain 2D canvas, in the picture's own pixels.

import { PALETTE } from "./palette.ts";
import type { Kind, Mark, MarkName, Shot } from "./shots.ts";

/** A picture's size: twice the widest a card shows one at. */
export const WIDE = 480, HIGH = 240;
/** What it is painted on: a canvas of the page's, or one of a worker's own (compose-worker.ts). */
export type Pen = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
export const TAU = Math.PI * 2;
const { sin, cos } = Math;

const fill = (pen: Pen, color: string): void => { pen.fillStyle = color; pen.fillRect(0, 0, WIDE, HIGH); };
const disc = (pen: Pen, color: string, x: number, y: number, r: number): void => { pen.fillStyle = color; pen.beginPath(); pen.arc(x, y, r, 0, TAU); pen.fill(); };
const shape = (pen: Pen, color: string, points: readonly (readonly [number, number])[]): void => { pen.fillStyle = color; pen.beginPath(); for (const [x, y] of points) pen.lineTo(x, y); pen.closePath(); pen.fill(); };
/** Rays out of a point, every other wedge. */
function rays(pen: Pen, color: string, x: number, y: number, many: number): void {
  for (let k = 0; k < many; k++) {
    const a = .1 + (k / many) * TAU, b = a + TAU / many / 2;
    shape(pen, color, [[x, y], [x + cos(a) * 700, y + sin(a) * 700], [x + cos(b) * 700, y + sin(b) * 700]]);
  }
}
const starred = (r: number, points: number, inner: number, wide = 1): [number, number][] =>
  Array.from({ length: points * 2 }, (_, k) => { const a = (k / points / 2) * TAU - TAU / 4, far = r * (k % 2 === 0 ? 1 : inner); return [cos(a) * far * wide, sin(a) * far]; });

type Ground = {
  /** The line round everything on it. */
  readonly edge: string;
  readonly behind: (pen: Pen, shot: Shot, face: number, thing: readonly [number, number]) => void;
  readonly before?: (pen: Pen) => void;
};
const pick = <T>(from: readonly T[], tone: number): T => from[tone % from.length]!;

/** A scare's inks: its ground, its rays, and the burst the thing jumps from. */
const HOT = [["#ff4d6d", "#ff7a5c", "#ffd84a"], ["#ff8a1f", "#ffa63f", "#fff1a8"], ["#ffc21f", "#ffd75a", "#ff5a6e"], ["#e8309a", "#f655b0", "#ffd84a"]] as const;
/** The cage's: the wall and the floor; the last with the lights down. */
const COOL = [["#8fd3dc", "#6fbfcb"], ["#bfe3f2", "#93c8df"], ["#7fb7e6", "#5f9bd0"], ["#1c3f66", "#16324f"]] as const;

export const GROUNDS: Readonly<Record<Kind, Ground>> = {
  scare: {
    edge: PALETTE.paper,
    behind: (pen, s, _, [x, y]) => { const [ground, ray, burst] = pick(HOT, s.tone); fill(pen, ground); rays(pen, ray, x, y, 14); pen.save(); pen.translate(x, y); shape(pen, burst, starred(128, 13, .64, 1.25)); pen.restore(); },
  },
  dread: {
    edge: "#b7f07a",
    behind: (pen, _s, x) => {
      fill(pen, "#241438");
      for (const [r, c] of [[210, "#34204f"], [150, "#472c66"], [104, "#5c3a7c"]] as const) disc(pen, c, x, HIGH * .46, r);
      for (const [left, up] of [[.06, .2], [.42, .14], [.62, .24], [.9, .16], [.5, .84], [.94, .86]] as const) for (const side of [-1, 1]) { pen.fillStyle = "#b7f07a"; pen.beginPath(); pen.ellipse(left * WIDE + side * 7, up * HIGH, 4, 6, side * .5, 0, TAU); pen.fill(); }
    },
  },
  bars: {
    edge: PALETTE.paper,
    behind: (pen, s) => { const [wall, floor] = pick(COOL, s.tone); fill(pen, wall); if (s.floor === null) return; pen.fillStyle = floor; pen.fillRect(0, HIGH * (s.floor ?? .76), WIDE, HIGH); },
  },
  calm: {
    edge: PALETTE.paper,
    behind: (pen) => { fill(pen, "#4c56ad"); disc(pen, "#f6efc4", WIDE * .57, HIGH * .3, 32); disc(pen, "#4c56ad", WIDE * .57 + 14, HIGH * .3 - 9, 29); for (const [x, y] of [[.08, .2], [.5, .62], [.93, .16], [.72, .12], [.16, .7], [.9, .5]] as const) disc(pen, "#f6efc4", x * WIDE, y * HIGH, 3.4); },
  },
  block: {
    edge: PALETTE.paper,
    behind: (pen) => { fill(pen, "#b8e08a"); for (let k = -2; k < 9; k++) shape(pen, "#a2d172", [[k * 70, HIGH], [k * 70 + 35, HIGH], [k * 70 + 135, 0], [k * 70 + 100, 0]]); },
  },
  crowd: {
    edge: PALETTE.paper,
    behind: (pen, _, x) => {
      fill(pen, "#1d2364");
      for (const side of [-1, 1]) shape(pen, "#39429a", [[x + side * 190, -20], [x + side * 210, -20], [x + side * 20 + 90, HIGH], [x + side * 20 - 90, HIGH]]);
      disc(pen, "#ffd84a", x, HIGH * .5, 108);
    },
    before: (pen) => {
      const dark = "#0c1036";
      pen.strokeStyle = dark; pen.lineCap = "round"; pen.lineWidth = 11;
      for (let k = 0; k < 11; k++) {
        const x = k * 48 + 4, y = HIGH - 16 - 9 * sin(k * 2.3);
        disc(pen, dark, x, y, 19);
        if (k % 2 !== 0 && k % 5 !== 1) continue;
        const lift = 40 + 10 * sin(k * 3.1);
        pen.beginPath(); pen.moveTo(x + 15, y + 12); pen.lineTo(x + 24, y - lift); pen.stroke();
        disc(pen, dark, x + 24, y - lift - 3, 8);
      }
    },
  },
  gift: {
    edge: PALETTE.paper,
    behind: (pen) => { fill(pen, "#ff9ccf"); scattered(pen, 60, ["#fff6d8", "#7ed0ce", "#ffd84a", "#e23aae"]); },
  },
  desk: {
    edge: PALETTE.ink,
    behind: (pen) => { fill(pen, "#f6e7a8"); for (let x = 0; x < 17; x++) for (let y = 0; y < 9; y++) disc(pen, "#efd983", x * 32 + (y % 2) * 16, y * 30, 5); },
  },
};

function scattered(pen: Pen, many: number, inks: readonly string[]): void {
  for (let k = 0; k < many; k++) { pen.save(); pen.translate((k * 97.3) % WIDE, (k * 53.9) % HIGH); pen.rotate(k * 1.7); pen.fillStyle = inks[k % inks.length]!; pen.fillRect(-7, -3.5, 14, 7); pen.restore(); }
}

/** A line in white with the ink round it. */
function line(pen: Pen, color: string, wide: number, path: () => void): void {
  pen.lineCap = pen.lineJoin = "round";
  for (const [ink, w] of [[PALETTE.ink, wide + 6], [color, wide]] as const) { pen.strokeStyle = ink; pen.lineWidth = w; pen.beginPath(); path(); pen.stroke(); }
}
/** A shape with the ink round it. */
function cut(pen: Pen, color: string, points: readonly (readonly [number, number])[]): void {
  pen.lineJoin = "round"; pen.strokeStyle = PALETTE.ink; pen.lineWidth = 6;
  pen.beginPath(); for (const [x, y] of points) pen.lineTo(x, y); pen.closePath(); pen.stroke(); pen.fillStyle = color; pen.fill();
}
const heart = (r: number): [number, number][] => Array.from({ length: 30 }, (_, k) => { const a = (k / 30) * TAU; return [sin(a) ** 3 * r, -((13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 16) * r]; });
const note = (r: number): [number, number][] => ([[-.9, 1], [-.2, 1], [-.05, .7], [-.05, -.75], [.8, -.45], [.8, -.8], [-.2, -1.15], [-.35, -1.15], [-.35, .35], [-.9, .45]] as const).map(([x, y]) => [x * r, y * r]);
/** Three or four of a thing about a point, the middle one biggest. */
const about = (pen: Pen, r: number, draw: (size: number, k: number) => void): void => {
  for (const [k, [x, y, size]] of ([[0, 0, .3], [-.75, .4, .2], [.72, .34, .22], [.4, -.62, .18]] as const).entries()) { pen.save(); pen.translate(x * r, y * r); draw(size * r, k); pen.restore(); }
};

/** Each about 0, 0, `r` the half of its size, turned to where he faces. */
const MARKS: Readonly<Record<MarkName, (pen: Pen, r: number, face: 1 | -1) => void>> = {
  star: (pen, r) => { shape(pen, PALETTE.paper, starred(r * 1.12, 11, .6, 1.1)); shape(pen, "#ffd84a", starred(r, 11, .56, 1.1)); },
  rings: (pen, r, face) => { for (const far of [.35, .68, 1]) line(pen, PALETTE.paper, 8, () => pen.arc(-face * r * .5, 0, r * far * 1.3, face > 0 ? -.75 : Math.PI - .75, face > 0 ? .75 : Math.PI + .75)); },
  zz: (pen, r) => { for (const [x, y, s] of [[-.6, .6, .42], [.3, -.3, .62]] as const) line(pen, PALETTE.paper, 9, () => { pen.moveTo((x - s / 2) * r, (y - s / 2) * r); pen.lineTo((x + s / 2) * r, (y - s / 2) * r); pen.lineTo((x - s / 2) * r, (y + s / 2) * r); pen.lineTo((x + s / 2) * r, (y + s / 2) * r); }); },
  hearts: (pen, r) => about(pen, r, (size) => cut(pen, "#ff5c9e", heart(size))),
  notes: (pen, r) => about(pen, r, (size, k) => { pen.rotate(k % 2 ? .3 : -.2); cut(pen, k % 2 ? "#ffd84a" : PALETTE.paper, note(size)); }),
  sparks: (pen, r) => { for (let k = 0; k < 13; k++) { const a = (k / 13) * TAU, far = r * (.7 + .3 * sin(k * 5)); line(pen, k % 2 ? "#ffd84a" : PALETTE.paper, 5, () => { pen.moveTo(cos(a) * r * .3, sin(a) * r * .3); pen.lineTo(cos(a) * far, sin(a) * far); }); } disc(pen, "#ffffff", 0, 0, r * .22); },
  flash: (pen, r) => { const glow = pen.createRadialGradient(0, 0, 0, 0, 0, r * 1.5); glow.addColorStop(0, "#ffffff"); glow.addColorStop(.3, "#ffffffcc"); glow.addColorStop(1, "#ffffff00"); pen.fillStyle = glow; pen.fillRect(-r * 1.5, -r * 1.5, r * 3, r * 3); shape(pen, "#ffffff", starred(r * 1.3, 4, .16)); },
  shiver: (pen, r) => { for (const side of [-1, 1]) for (const out of [1, 1.22]) line(pen, "#b7f07a", 4, () => { for (let k = 0; k < 5; k++) pen.lineTo(side * r * out * .9 + (k % 2 ? 5 : -5), (k / 4 - .5) * r * .8 / out); }); },
  sweat: (pen, r) => about(pen, r, (size) => { cut(pen, "#9fe6ff", [[0, -size], [size * .6, size * .3], [0, size], [-size * .6, size * .3]]); }),
  stars: (pen, r) => about(pen, r, (size) => cut(pen, "#ffd84a", starred(size, 5, .45))),
  confetti: (pen, r) => { const inks = ["#e23aae", "#7ed0ce", "#ffd84a", "#fafaf2", "#a56bff"]; for (let k = 0; k < 26; k++) { const a = k * 2.4, far = r * Math.sqrt((k + .5) / 26); pen.save(); pen.translate(cos(a) * far * 1.2, sin(a) * far); pen.rotate(k); pen.fillStyle = PALETTE.ink; pen.fillRect(-9, -6, 18, 12); pen.fillStyle = inks[k % 5]!; pen.fillRect(-7, -4, 14, 8); pen.restore(); } },
  money: (pen, r) => { for (let k = 0; k < 9; k++) { const a = k * 2.4, far = r * Math.sqrt((k + .5) / 9); pen.save(); pen.translate(cos(a) * far * 1.3, sin(a) * far); pen.rotate(k * .9); cut(pen, "#7fd08a", [[-17, -10], [17, -10], [17, 10], [-17, 10]]); disc(pen, "#2c7052", 0, 0, 5); pen.restore(); } },
  frost: (pen, r) => { for (let k = 0; k < 6; k++) { pen.save(); pen.translate(cos(k * 2.4) * r * .8, sin(k * 2.4) * r * .6); const s = r * (.16 + .05 * (k % 3)); line(pen, "#d8f7ff", 4, () => { for (let j = 0; j < 3; j++) { const a = (j / 3) * Math.PI; pen.moveTo(cos(a) * s, sin(a) * s); pen.lineTo(-cos(a) * s, -sin(a) * s); } }); pen.restore(); } },
  slime: (pen, r) => about(pen, r, (size) => { pen.lineWidth = 6; pen.strokeStyle = PALETTE.ink; pen.beginPath(); pen.arc(0, 0, size * .8, 0, TAU); pen.stroke(); disc(pen, "#8fe04a", 0, 0, size * .8); disc(pen, "#d6ff9e", -size * .25, -size * .3, size * .2); }),
  // A camera's finder: its four corners and the red light, over the whole picture.
  finder: (pen, r) => { for (const x of [-1, 1]) for (const y of [-1, 1]) line(pen, PALETTE.paper, 6, () => { pen.moveTo(x * r * 1.6, y * r * .4); pen.lineTo(x * r * 1.6, y * r * .74); pen.lineTo(x * r * 1.34, y * r * .74); }); cut(pen, "#ff3b3b", Array.from({ length: 20 }, (_, k) => [-r * 1.4 + cos((k / 20) * TAU) * r * .1, -r * .52 + sin((k / 20) * TAU) * r * .1])); },
  glow: (pen, r) => { const light = pen.createRadialGradient(0, 0, 0, 0, 0, r); light.addColorStop(0, "#fffbe0"); light.addColorStop(.35, "#fff2a8b0"); light.addColorStop(1, "#ffe27a00"); pen.fillStyle = light; pen.fillRect(-r, -r, 2 * r, 2 * r); },
  dash: (pen, r) => { for (const [y, long] of [[-.5, .8], [0, 1], [.5, .7]] as const) line(pen, PALETTE.paper, 5, () => { pen.moveTo(-r * long * .6, y * r); pen.lineTo(r * long, y * r); }); },
  // One-way glass over what stands behind it: its frame, its shine, and the red light of the camera that is on.
  glass: (pen, r) => {
    const w = r * 1.02;
    pen.fillStyle = "#8fe3ff2b"; pen.fillRect(-w, -r, 2 * w, 2 * r);
    for (const [x, wide] of [[-.62, .3], [-.12, .12]] as const) shape(pen, "#ffffff3a", [[(x + .5) * w, -r], [(x + .5 + wide) * w, -r], [(x - .3 + wide) * w, r], [(x - .3) * w, r]]);
    line(pen, PALETTE.steel, 11, () => pen.rect(-w, -r, 2 * w, 2 * r));
    const lamp = pen.createRadialGradient(w, -r, 0, w, -r, r * .62);
    lamp.addColorStop(0, "#ff4a4acc"); lamp.addColorStop(1, "#ff4a4a00");
    pen.fillStyle = lamp; pen.fillRect(w - r, -r * 1.7, r * 2, r * 1.6);
    cut(pen, "#ff4a4a", Array.from({ length: 20 }, (_, k) => [w + cos((k / 20) * TAU) * 13, -r + sin((k / 20) * TAU) * 13] as const));
    disc(pen, "#ffd9d2", w - 4, -r - 4, 4);
  },
  // The Site's chute, its flap down and warning paint round its mouth, and what is on its way in.
  chute: (pen, r, face) => {
    const at = (points: readonly (readonly [number, number])[]): [number, number][] => points.map(([x, y]) => [x * face * r, y * r]);
    cut(pen, PALETTE.steelDark, at([[-.62, .1], [.78, -.24], [1.5, .9], [1.4, 1.6], [-.1, 1.6]]));
    shape(pen, "#5f7072", at([[.78, -.24], [1.5, .9], [1.4, 1.6], [1, 1.6], [.5, .3]]));
    cut(pen, PALETTE.lemon, at([[-.74, .08], [.86, -.34], [1, .06], [-.6, .5]]));
    for (let k = 0; k < 5; k++) { const x = -.6 + k * .32, y = .05 - k * .084; shape(pen, PALETTE.ink, at([[x, y], [x + .13, y - .034], [x + .27, y + .37], [x + .14, y + .404]])); }
    cut(pen, "#0c1a1c", at([[-.56, .14], [.76, -.2], [.84, .03], [-.48, .38]]));
    for (const [x, y, turn, ink, points] of [
      [-.34, -.52, .3, PALETTE.tile, [[-.2, -.16], [.2, -.16], [.2, .16], [-.2, .16]]],
      [.16, -.78, -.5, PALETTE.lemon, [[-.17, -.2], [.17, -.2], [.12, .2], [-.12, .2]]],
      [.3, -.26, .7, "#e23b3b", [[-.15, -.11], [.15, -.11], [.15, .11], [-.15, .11]]],
      [-.12, -.1, -.2, PALETTE.cream, [[-.19, -.13], [.19, -.13], [.19, .13], [-.19, .13]]],
    ] as const) { pen.save(); pen.translate(x * face * r, y * r); pen.rotate(turn * face); cut(pen, ink, points.map(([a, b]) => [a * r, b * r] as const)); pen.restore(); }
  },
  // His own mark, as he chalks it on everything.
  tally: (pen, r) => { for (const [x, y, to, down] of [[-.6, -.7, -.7, .7], [-.2, -.75, -.25, .7], [.2, -.7, .2, .75], [.6, -.75, .6, .7], [-1, .45, 1, -.4]] as const) line(pen, PALETTE.pink, 8, () => { pen.moveTo(x * r, y * r); pen.lineTo(to * r, down * r); }); },
  arrow: (pen, r, face) => { line(pen, PALETTE.pink, 12, () => { pen.moveTo(-face * r, -r * .5); pen.quadraticCurveTo(0, -r * .7, face * r * .7, r * .1); pen.moveTo(face * r * .15, r * .1); pen.lineTo(face * r * .72, r * .14); pen.lineTo(face * r * .8, -r * .45); }); },
  beam: (pen, r, face) => { pen.globalAlpha = .75; shape(pen, "#fff6c0", [[-face * r, -r * .12], [face * r * 1.3, -r], [face * r * 1.3, r], [-face * r, r * .12]]); pen.globalAlpha = 1; },
};
/** Drawn behind him and what is with him; the rest are drawn over them. */
const UNDER: ReadonlySet<MarkName> = new Set<MarkName>(["star", "beam", "flash"]);

export function drawMarks(pen: Pen, marks: readonly Mark[], under: boolean, face: 1 | -1): void {
  for (const [name, across, down, size, turn = 0] of marks) {
    if (UNDER.has(name) !== under) continue;
    pen.save();
    pen.translate((face > 0 ? across : 1 - across) * WIDE, down * HIGH);
    pen.rotate(turn * face);
    MARKS[name](pen, (size * HIGH) / 2, face);
    pen.restore();
  }
}

/** The lights go out: what is left is round his face, and dimly the rest. */
export function darken(pen: Pen, x: number, y: number): void {
  const light = pen.createRadialGradient(x, y, 50, x, y, 260);
  light.addColorStop(0, "#04061800"); light.addColorStop(.3, "#04061840"); light.addColorStop(1, "#040618b8");
  pen.fillStyle = light;
  pen.fillRect(0, 0, WIDE, HIGH);
}
