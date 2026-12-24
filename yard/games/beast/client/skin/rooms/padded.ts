import { ROOM_INKS, brush, randomSource, type Pen } from "../brush.ts";
import { light as shines } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, dusk, placed } from "./strokes.ts";

// The padded cell (2026-12-24, asked for so): cream felt in buttoned pads from wall to wall, and under the lamp they are pressed
// flat where a figure has leaned on them with its arms up. Nobody is in it. In Is Now a Good Time? somebody else has waited
// there: up to a child's height, round, with two short wings.

const { deep, steel, light } = ROOM_INKS.padded;

/** A pad is a lozenge so wide and so high; a button holds it at each corner. */
const PAD = { w: 212, h: 188 } as const;
/** Somebody who leaned there: how far down the wall the top of the head came, the outline from there, and the creases in it. */
type Leaned = { readonly y: number; readonly outline: string; readonly creases: readonly string[] };
/** Where, right of the cage and short of the first figure. */
const LEANED = { x: -322 } as const;
const OUTLINE = [
  // The head's top, its left side down: the arm up, the hand with its fingers apart, the body, the leg.
  "M0 76C-28 76 -43 98 -41 126 -39 146 -30 160 -19 168L-21 186",
  "C-48 192 -82 188 -103 168 -109 148 -106 120 -102 98 -98 84 -96 74 -90 62 -82 48 -84 40 -92 42L-100 54 -98 10C-98 -4 -112 -4 -113 9L-116 42 -124 0",
  "C-127 -13 -141 -10 -139 3L-134 46 -148 12C-153 0 -166 6 -162 18L-150 58 -160 46C-170 38 -178 48 -170 58L-140 96",
  "C-145 126 -146 158 -139 184 -122 214 -88 222 -60 240 -54 270 -50 300 -49 328 -60 366 -67 392 -68 420 -75 470 -75 530 -75 588L-17 588",
  "C-14 524 -7 462 0 412",
  // And up its right.
  "C7 462 14 524 17 588L75 588C75 530 75 470 68 420 67 392 60 366 49 328 50 300 54 270 60 240 88 222 122 214 139 184 146 158 145 126 140 96L170 58",
  "C178 48 170 38 160 46L150 58 162 18C166 6 153 0 148 12L134 46 139 3C141 -10 127 -13 124 0L116 42 113 9C112 -4 98 -4 98 10L100 54 92 42",
  "C84 40 82 48 90 62 96 74 98 84 102 98 106 120 109 148 103 168 82 188 48 192 21 186L19 168C30 160 39 146 41 126 43 98 28 76 0 76Z",
].join("");

const FIGURE: Leaned = { y: 120, outline: OUTLINE, creases: ["M-34 262Q-6 284 30 276", "M-30 330Q4 342 34 330", "M34 300Q14 316 -8 318", "M-54 440Q-34 452 -14 446", "M56 470Q36 484 18 478", "M-126 170Q-112 176 -100 186", "M126 168Q112 176 102 188"] };
/** A penguin: its head with the bill to one side, its wings held off, its two feet. */
const PENGUIN: Leaned = {
  y: 372, creases: ["M-40 150Q-6 172 38 158", "M-46 214Q0 236 50 218", "M-30 282Q4 294 36 284", "M-110 152Q-98 142 -88 140", "M112 150Q98 140 90 138"],
  outline: "M2 0C36 0 54 22 54 50C54 72 62 88 74 104L132 148C146 160 134 176 120 170L86 156C96 200 94 250 68 290L96 312C104 326 92 336 74 336H14L4 318L-6 336H-66C-84 336 -98 326 -90 312L-64 290C-90 250 -92 200 -82 156L-116 170C-130 176 -142 160 -128 148L-70 104C-60 90 -52 76 -50 62L-92 50C-100 46 -98 40 -90 38L-49 34C-44 14 -26 0 2 0Z",
};

function button(pen: Pen, x: number, y: number): void {
  const g = pen.createRadialGradient(x, y, 3, x, y, 34);
  g.addColorStop(0, "#6d4e30");
  g.addColorStop(0.45, "#8c693fb0");
  g.addColorStop(1, "#a9875a00");
  pen.fillStyle = g;
  pen.fillRect(x - 34, y - 34, 68, 68);
  const b = pen.createRadialGradient(x - 4, y - 5, 1, x, y, 13);
  b.addColorStop(0, "#fbe9c4");
  b.addColorStop(0.6, "#c39d68");
  b.addColorStop(1, "#7a5836");
  pen.fillStyle = b;
  pen.beginPath();
  pen.arc(x, y, 12, 0, TAU);
  pen.fill();
}

/** One pad about its middle: full towards the light, and falling away to its seams. */
function pad(pen: Pen, x: number, y: number, tone: number): void {
  const { w, h } = PAD, at = (u: number, v: number): string => `${x + u * w} ${y + v * h}`;
  const path = new Path2D(`M${at(0, -0.5)}Q${at(0.2, -0.2)} ${at(0.5, 0)}Q${at(0.2, 0.2)} ${at(0, 0.5)}Q${at(-0.2, 0.2)} ${at(-0.5, 0)}Q${at(-0.2, -0.2)} ${at(0, -0.5)}Z`);
  const g = pen.createRadialGradient(x - w * 0.08, y - h * 0.17, 4, x, y, w * 0.52);
  for (const [at, c] of [[0, "#f8e8c4"], [0.34, "#e6cd9c"], [0.7, "#c4a26c"], [1, "#94713f"]] as const) g.addColorStop(at, c);
  pen.fillStyle = g;
  pen.fill(path);
  pen.fillStyle = tone > 0 ? `rgb(255 246 220 / ${tone})` : `rgb(120 84 48 / ${-tone})`;
  pen.fill(path);
}

/** The pads as they are where it leaned: no height left in them, the felt creased from button to button. */
function flat(pen: Pen, who: Leaned): void {
  const b = brush(pen, ROOM_INKS.padded), { x } = LEANED, { y } = who, { w, h } = PAD, foot = FLOOR - y, outline = new Path2D(who.outline);
  const edge = (n: number, wide: number, color: string, off = 0): void => {
    pen.strokeStyle = color;
    for (let k = 0; k < n; k++) { const width = wide * (1 - k / n); pen.save(); pen.translate(off * width * 0.5, off * width); pen.lineWidth = width; pen.stroke(outline); pen.restore(); }
  };
  // The felt round it is drawn in towards its edge.
  pen.lineJoin = "round";
  edge(9, 44, "#7a55300e");
  b.within(outline, () => {
    b.rect(-200, -20, 400, foot + 20, b.shade(0, foot, "#d9ba84", "#cba871", "#b28d58"));
    pen.strokeStyle = "#8a653870";
    pen.lineWidth = 4;
    pen.beginPath();
    for (let k = -8; k <= 8; k++) for (const side of [-1, 1]) { pen.moveTo(k * w - x, -54 - y); pen.lineTo(k * w - x + side * 9 * w / 2, -54 - y + 9 * h / 2); }
    pen.stroke();
    // Creases, each with its light under it.
    for (const d of who.creases) { b.form("#0000", d, 2, 5, 1, ["#fff0c890", 4]); b.form("#0000", d, 0, 0, 1, ["#7a553090", 4]); }
    // The pads about it stand over it: their shade falls in from above, and its lower edges take the light.
    edge(12, 46, "#4a2c1220", 0.2);
    edge(5, 12, "#fff6d838", -0.42);
  });
}

const wall = (who: Leaned) => (pen: Pen): void => {
  const b = brush(pen, ROOM_INKS.padded), random = randomSource(9), { w, h } = PAD;
  b.rect(-1920, 0, 3840, 1080, "#8a6940");
  for (let row = -1; row < 9; row++) for (let k = -10; k <= 10; k++) pad(pen, k * w + (Math.abs(row) % 2) * w / 2, row * h / 2 + 40, (random() - 0.55) * 0.22);
  for (let row = -1; row < 9; row++) for (let k = -10; k <= 10; k++) button(pen, k * w + (Math.abs(row) % 2) * w / 2 + w / 2, row * h / 2 + 40);
  // Where it came out: a seam gone, the stuffing hanging out of it, and nothing to be seen behind.
  const gap = new Path2D("M640 92C700 150 690 220 742 268C770 300 772 344 752 372C716 340 700 300 672 266C632 214 624 150 640 92Z");
  b.within(new Path2D("M600 60H830V420H600Z"), () => {
    pen.lineJoin = "round";
    for (const [width, color] of [[54, "#8a65382e"], [34, "#8a653852"], [13, "#e9d5a8"]] as const) { pen.strokeStyle = color; pen.lineWidth = width; pen.stroke(gap); }
  });
  pen.fillStyle = "#2a1a12";
  pen.fill(gap);
  for (let k = 0; k < 46; k++) {
    const u = random() ** 0.7, x = 652 + 104 * u + (random() - 0.5) * 34, y = 190 + 190 * u + (random() - 0.5) * 26, r = 7 + random() * 15;
    const g = pen.createRadialGradient(x - r * 0.3, y - r * 0.4, 1, x, y, r);
    g.addColorStop(0, "#fff9e8");
    g.addColorStop(0.7, "#e2d0a6e0");
    g.addColorStop(1, "#c2a97a00");
    pen.fillStyle = g;
    pen.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  // One lamp, let into the ceiling, over all of it; the foot of the wall and its corners stand in shade.
  b.glow(-150, -80, 1650, 470, `${light}38`);
  placed(pen, LEANED.x, who.y, 0, 1, () => flat(pen, who));
  dusk(pen, "26 14 7", { x: LEANED.x, y: 330, w: 430, h: 400 }, { top: 0.14, low: 0.6, side: 0.3, most: 0.82 });
  b.rect(-1920, 676, 3840, 40, b.shade(676, 716, `${steel}00`, "#3d2816a0"));
};

const cell = (who: Leaned): Room => ({
  wall: wall(who),
  tints: { felt: "#a5814f", seam: "#4b3119", lamp: "#ffe7b4" },
  // Mats, laid square and buttoned: soft, so nothing is seen in them.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(2.1,1.45) + vec2(.5,.2), cell = fract(at) - .5;
    vec2 edge = .5 - abs(cell), f = fwidth(at);
    float full = pow(clamp(16.*edge.x*edge.y,0.,1.),.42);
    float lit = dot(normalize(vec3(cell*vec2(1.,-1.6)*(1.1-full),.55)), normalize(vec3(-.35,.5,.8)));
    vec3 color = mix(seam, felt, full) * (.34+.72*lit);
    color = mix(color, seam*.5, .7*(1.-smoothstep(0.,1.6,min(edge.x/f.x,edge.y/f.y))));
    float over = length(vec2(pos.x+3.2,(pos.y+3.6)*1.5));
    color *= .15 + .3*exp(-over*over*.03);
    color += shine(pos, vec2(.05,.12)) * .05;
    return color * (.96+.08*grit) * (1. - .62*smoothstep(-.8,2.,pos.y));
  }`,
  moves: [
    { w: 560, h: 700, at: [LEANED.x, 370], color: light, lit: true, does: shines({ seen: 0.2, by: 0.05, every: 5.4 }) },
  ],
});

export const padded = cell(FIGURE);
export const good_time = cell(PENGUIN);
