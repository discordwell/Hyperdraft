import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { breath, light as shines, shown, spell, steam, type Part } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk } from "./strokes.ts";

// The Tenant (2026-12-23): a cell somebody has made himself at home in. He has kept every paper: eleven stacks, one for each year. He is behind the last of
// them, and has not looked up.
// The moon comes in by the curtain, through a hole in the shape of a man running (2026-12-24, asked for so).

const { deep, light, signal } = ROOM_INKS.paper_cell;

/** The window, by its middle and top; the hole in its curtain, by its middle. */
const WINDOW = { x: 330, top: 84, w: 400, h: 372 } as const, HOLE = { x: 330, y: 262 } as const;
/** Where he sits. */
const READER = 1270;
/** The eleven stacks: their middles, how wide, how tall. */
const STACKS = [[-1790, 190, 610], [-1560, 176, 500], [-1330, 196, 566], [-1100, 170, 430], [-880, 186, 520], [-650, 178, 376], [-420, 190, 470], [-180, 172, 300], [80, 180, 170], [580, 186, 206], [860, 176, 402]] as const;

/** Who went through it, running: one arm and one knee before him, a foot in the air behind; his middle at 0,0. */
const RUNNER = "M29 -99A31 31 0 1 1 56 -99C65 -94 72 -85 76 -74L94 -47L116 -81C123 -94 146 -85 139 -69L110 -16C103 -4 90 -7 83 -16L56 -45C54 -25 49 -9 43 7L99 22C114 27 119 40 114 54L94 116L123 123C134 128 132 143 119 143L69 141C58 139 56 130 60 119L74 63L18 49L-13 47L-25 94C-27 110 -38 116 -52 114L-108 108L-105 134C-108 146 -123 148 -128 137L-139 87C-141 74 -130 67 -119 69L-58 74L-52 27C-54 4 -45 -13 -34 -31L-56 -31L-65 2C-69 16 -92 13 -92 -2L-85 -47C-83 -58 -74 -63 -63 -65L0 -94C9 -99 20 -99 29 -99Z";

/** Paper on the wall, from a year when it was the fashion: brown stripes, and a leaf in every other one. */
function paper(b: Brush, pen: Pen): void {
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#e08a48", "#d47a3c", "#94482a"));
  pen.fillStyle = "#a84e2c"; pen.beginPath();
  for (let x = -1920; x < 1920; x += 160) pen.rect(x, 0, 52, FLOOR);
  pen.fill();
  pen.fillStyle = "#f4b070"; pen.beginPath();
  for (let x = -1920; x < 1920; x += 160) for (const dx of [-8, 54]) pen.rect(x + dx, 0, 5, FLOOR);
  pen.fill();
  pen.fillStyle = "#f6c084a0"; pen.beginPath();
  for (let k = 0, x = -1812; x < 1920; x += 160, k++) for (let y = 30 + (k % 2) * 60; y < FLOOR; y += 120) { pen.moveTo(x, y - 36); pen.quadraticCurveTo(x + 27, y, x, y + 36); pen.quadraticCurveTo(x - 27, y, x, y - 36); }
  pen.fill();
}
function window(b: Brush, pen: Pen): void {
  const { x, top, w, h } = WINDOW;
  // The moon fills it, and of the bars before it three are sawn through.
  b.rect(x - w / 2, top, w, h, "#101c3c");
  b.within(new Path2D(`M${x - w / 2} ${top}H${x + w / 2}V${top + h}H${x - w / 2}Z`), () => {
    b.oval(HOLE.x, HOLE.y, 230, 230, "#a9d6ff");
    b.oval(HOLE.x + 6, HOLE.y - 16, 128, 128, "#d3ecff");
    b.oval(HOLE.x + 6, HOLE.y - 16, 84, 84, light);
    for (const [at, from, to] of [[-118, 0, 0], [-62, -78, 34], [-6, -52, 16], [50, -58, 4], [106, 0, 0]] as const) for (const [y, foot] of from === to ? [[top, top + h]] as const : [[top, HOLE.y + from], [HOLE.y + to, top + h]] as const) {
      b.rect(HOLE.x + at - 9, y, 18, foot - y, b.across(HOLE.x + at - 9, HOLE.x + at + 9, "#0f1838", "#33478a", "#0f1838"));
    }
  });
  // The one on the wall is cut open wide: the one that moves hangs before it, and nothing of this one's hole may look out of that one's.
  curtain(b, pen, "M-150 -156H150V156H-150Z");
  rod(b);
}
/** The curtain: its folds, its hole, and the hole's edge, lit from behind. */
function curtain(b: Brush, pen: Pen, hole: string): void {
  const { x, top, w, h } = WINDOW, y0 = top - 22, y1 = top + h + 44, x0 = x - w / 2 - 40, x1 = x + w / 2 + 40;
  const hx = HOLE.x, hy = HOLE.y, hem = Array.from({ length: 10 }, (_, k) => { const a = x1 + 14 - hx - (k + 1) * (x1 - x0 + 28) / 10; return `Q${a + 26} ${y1 - hy + (k % 2 ? 16 : -12)} ${a} ${y1 - hy}`; }).join("");
  const cloth = new Path2D(`M${x0 - hx} ${y0 - hy}H${x1 - hx}L${x1 + 14 - hx} ${y1 - hy}${hem}Z${hole}`);
  pen.save(); pen.translate(hx, hy);
  pen.lineWidth = 9; pen.strokeStyle = "#24100e"; pen.lineJoin = "round"; pen.stroke(cloth);
  pen.fillStyle = "#3f7f78"; pen.fill(cloth, "evenodd");
  pen.clip(cloth, "evenodd"); pen.translate(-hx, -hy);
  for (let k = 0; k < 10; k++) { const at = x0 + 8 + k * 48.5; b.shape(b.across(at, at + 34, "#1c4a4c00", "#1c4a4cd0", "#1c4a4c00"), [at, y0], [at + 30, y0], [at + 36, y1 + 20], [at - 4, y1 + 20]); b.shape("#a8e0cc50", [at + 34, y0], [at + 41, y0], [at + 46, y1 + 20], [at + 38, y1 + 20]); }
  b.rect(x0 - 20, y1 - 34, x1 - x0 + 60, 9, "#f0b46a");
  pen.restore();
  pen.save(); pen.translate(HOLE.x, HOLE.y); pen.strokeStyle = "#e8fbff"; pen.lineWidth = 5; pen.stroke(new Path2D(hole)); pen.restore();
}
/** What it hangs from. */
function rod(b: Brush): void {
  const { x, top, w } = WINDOW, y0 = top - 22, x0 = x - w / 2 - 40, x1 = x + w / 2 + 40;
  b.round(x0 - 44, y0 - 14, x1 - x0 + 88, 16, 8, "#24100e"); b.round(x0 - 40, y0 - 11, x1 - x0 + 80, 8, 4, "#d89a50");
  for (const ex of [x0 - 48, x1 + 48]) { b.oval(ex, y0 - 7, 17, 17, "#24100e"); b.oval(ex, y0 - 7, 12, 12, "#d89a50"); }
}
/** A year of papers: bundles, each tied, none quite over the one below. */
function stack(b: Brush, random: () => number, x: number, w: number, h: number): void {
  let y = FLOOR;
  while (y > FLOOR - h) {
    const tall = 44 + Math.floor(random() * 3) * 10, off = (random() - 0.5) * 22, wide = w - random() * 18, l = x - wide / 2 + off, near = 1 - Math.min(1, Math.abs(x - WINDOW.x) / 900);
    b.round(l - 4, y - tall - 4, wide + 8, tall + 6, 6, "#24100e");
    b.round(l, y - tall, wide, tall - 2, 4, b.across(l, l + wide, x < WINDOW.x ? "#b8a07c" : "#f8ecd0", "#e4d2ac", x < WINDOW.x ? "#f8ecd0" : "#b8a07c"));
    for (let line = y - tall + 8; line < y - 6; line += 8) b.rect(l + 2, line, wide - 4 - random() * 14, 2, "#7a604480");
    b.rect(x + off - 5, y - tall, 9, tall - 2, near > 0.3 ? "#c8483a" : "#8a3a34");
    y -= tall;
  }
  b.form("#c8483a", "M0 0C-26 -22 -30 4 0 0C26 -22 30 4 0 0Z", x, y + 2, 1, ["#24100e", 4]);
}

/** Him, at the far end, by a lamp of his own: a chair, two feet in slippers, two hands, and the rest is paper. */
function reader(b: Brush, pen: Pen): void {
  const x = READER, ink = "#24100e";
  b.round(x - 128, 372, 256, 316, 62, ink); b.round(x - 120, 380, 240, 300, 56, b.across(x - 120, x + 120, "#5c7a4c", "#48643e", "#2e4430"));
  for (const [dx, y] of [[-60, 420], [0, 408], [60, 420]] as const) b.oval(x + dx, y, 6, 6, "#24341f");
  for (const s of [-1, 1]) { b.round(x + s * 128 - 38, 526, 76, 172, 30, ink); b.round(x + s * 128 - 31, 533, 62, 158, 24, b.shade(533, 690, "#6c8a58", "#38502f")); b.rect(x + s * 128 - 10, 690, 20, 18, ink); }
  // One leg over the other, and the slipper on that one hangs by its toe.
  b.stroke(ink, 50, [x + 50, 618], [x + 60, 690]); b.stroke("#7a5a78", 37, [x + 50, 618], [x + 60, 688]); b.round(x + 34, 680, 72, 27, 12, ink); b.round(x + 39, 684, 61, 17, 8, "#c8483a");
  b.stroke(ink, 50, [x + 62, 612], [x - 40, 628], [x - 66, 652]); b.stroke("#8c6a88", 37, [x + 62, 612], [x - 40, 628], [x - 66, 652]); b.form("#f0c0a0", "M-10 -12L14 8L-2 22L-20 6Z", x - 78, 660, 1, [ink, 6]); b.form("#c8483a", "M-52 4C-50 -14 -30 -20 -12 -8L4 6L-6 22C-24 30 -46 24 -52 4Z", x - 82, 674, 1, [ink, 7]);
  // The paper, open, as wide as he is, with somebody's fingers round either edge.
  b.shape(ink, [x - 150, 398], [x, 414], [x + 150, 398], [x + 142, 602], [x, 618], [x - 142, 602]); b.shape(b.across(x - 142, x, "#fff4dc", "#d8c8a4"), [x - 142, 406], [x - 2, 421], [x - 2, 609], [x - 135, 595]); b.shape(b.across(x, x + 142, "#e8d8b4", "#c0ac84"), [x + 2, 421], [x + 142, 406], [x + 135, 595], [x + 2, 609]);
  for (const s of [-1, 1]) { b.shape("#3a2c28", [x + s * 14, 438], [x + s * 128, 426], [x + s * 127, 446], [x + s * 14, 458]); for (let k = 0; k < 7; k++) for (const [d0, d1] of [[14, 64], [76, 126]] as const) if (!(s < 0 && d0 > 20 && k < 4)) b.stroke("#8a7860", 4, [x + s * d0, 480 + k * 17 - d0 * 0.09], [x + s * d1, 480 + k * 17 - d1 * 0.09]); }
  b.shape("#7a6a5c", [x - 126, 464], [x - 76, 470], [x - 76, 532], [x - 126, 527]);
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { b.round(x + s * 143 - 17, 478 + k * 17, 34, 17, 8, ink); b.round(x + s * 143 - 13, 481 + k * 17, 26, 11, 5, "#f0c0a0"); }
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.paper_cell), random = randomSource(167);
  paper(b, pen);
  b.rect(-1920, FLOOR - 40, 3840, 40, "#5a2a1c"); b.rect(-1920, FLOOR - 40, 3840, 5, "#c87844");
  for (const [x, w, h] of STACKS) stack(b, random, x, w, h);
  reader(b, pen);
  dusk(pen, "26 11 16", [{ x: HOLE.x, y: 280, w: 420, h: 330 }, { x: READER, y: 500, w: 230, h: 220, full: 0.5 }], { top: 0.5, low: 0.36, side: 0.14, most: 0.88 });
  b.glow(HOLE.x, 280, 480, 330, `${signal}30`);
  window(b, pen);
  b.rect(-1920, 620, 3840, 88, b.shade(620, FLOOR, `${deep}00`, `${deep}80`));
}

export const paper_cell: Room = {
  wall,
  tints: { carpet: "#8a4a34", pile: "#3a1814", lamp: signal },
  // A carpet, with the moon on it.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = fract(pos / vec2(1.1,.8) + vec2(.5*mod(floor(pos.y/.8),2.),0.)) - .5;
    float leaf = 1.-smoothstep(.0,.04,abs(at.x)*1.6 + at.y*at.y*2. - .28);
    vec3 color = mix(pile, carpet, .35+.5*leaf) * (.08 + .13*near);
    float down = pos.y + 5.1, from = abs(pos.x - ${(HOLE.x / 100).toFixed(2)}) / (1.+.12*(down+1.));
    float pool = (1.-smoothstep(1.1,1.75,from + .2*abs(down-.7))) * smoothstep(-.9,-.4,down) * (1.-smoothstep(1.1,1.8,down));
    color += lamp * .13 * pool + lamp * .03 * exp(-pow(from*.4,2.)) * exp(-.4*(down+.9));
    return color * (.88+.2*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    // The curtain breathes, over its own like on the wall, which is for the floor to give back; its rod holds still.
    { w: 620, h: 500, at: [WINDOW.x, WINDOW.top - 22], hold: [310, 14], does: spell({ every: 20, from: 0, to: 12.4 }, breath({ wide: 0.022, tall: 0.02, every: 6.2 })), paint(pen) { pen.translate(310 - WINDOW.x, 36 - WINDOW.top); curtain(brush(pen, ROOM_INKS.paper_cell), pen, RUNNER); } },
    { w: 620, h: 44, at: [WINDOW.x, WINDOW.top - 22], paint(pen) { pen.translate(310 - WINDOW.x, 44 - WINDOW.top); rod(brush(pen, ROOM_INKS.paper_cell)); } },
    // Dust in the moon yet where he went.
    ...[0, 1, 2, 3, 4, 5].map((k): Part => ({ w: 14, h: 14, at: [HOLE.x + 150 * Math.sin(k * 2.4), HOLE.y - 60], color: "#f4fbff", lit: true, does: shown({ every: 20, from: 12, to: 20 }, steam({ up: -330, sways: 34, every: 11, late: (k * 0.23) % 1, seen: 0.75, grows: 0 })) })),
    { w: 660, h: 540, at: [HOLE.x, HOLE.y + 10], color: signal, lit: true, does: shines({ seen: 0.13, by: 0.02, every: 6.2 }) },
  ],
};
