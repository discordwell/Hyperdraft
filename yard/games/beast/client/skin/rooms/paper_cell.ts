import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { light as shines, steam, type Part } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { disc, dusk } from "./strokes.ts";

// The Tenant (2026-12-23): a cell where nobody has slept for eleven years. Its bed is made, as tight as on the first day, and the dust is thick on its pillow; eleven
// stacks of paper, one for each year he lay awake. Who kept him awake is on the night camera's screen, and nowhere else.

const { deep, light, signal } = ROOM_INKS.paper_cell;

/** The window, by its middle and top; the bed under it: its head's post, its foot's, and the mattress' top. */
const WINDOW = { x: -300, top: 84, w: 330, h: 300 } as const, BED = { x0: -548, x1: -58, y: 586 } as const;
/** The middle of the camera's screen. */
const SCREEN = 560;
/** The eleven stacks: their middles, how wide, how tall. */
const STACKS = [[-1790, 190, 610], [-1560, 176, 500], [-1330, 196, 566], [-1100, 170, 430], [-880, 186, 520], [-690, 170, 376], [80, 180, 300], [940, 176, 402], [1150, 186, 470], [1370, 186, 206], [1640, 180, 560]] as const;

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
  const { x, top, w, h } = WINDOW, y0 = top - 22, x0 = x - w / 2 - 40, x1 = x + w / 2 + 40;
  b.round(x - w / 2 - 14, top - 14, w + 28, h + 28, 6, "#24100e");
  b.rect(x - w / 2, top, w, h, "#101c3c");
  b.within(new Path2D(`M${x - w / 2} ${top}H${x + w / 2}V${top + h}H${x - w / 2}Z`), () => {
    b.oval(x + 26, top + 130, 210, 210, "#5f8fd0"); b.oval(x + 26, top + 130, 132, 132, "#a9d6ff"); b.oval(x + 26, top + 130, 88, 88, light);
    for (const [dx, dy, r] of [[-26, -20, 17], [28, 18, 23], [-8, 40, 11]] as const) b.oval(x + 26 + dx, top + 130 + dy, r, r, "#d3e8fa");
  });
  // Five bars, and every one of them whole.
  for (let k = -2; k <= 2; k++) b.rect(x + k * 58 - 9, top, 18, h, b.across(x + k * 58 - 9, x + k * 58 + 9, "#0f1838", "#4a62a8", "#0f1838"));
  b.round(x - w / 2 - 26, top + h + 8, w + 52, 15, 4, "#24100e"); b.rect(x - w / 2 - 20, top + h + 10, w + 40, 7, "#d89a50");
  // His curtains, drawn to the sides; what they hang from.
  for (const s of [-1, 1]) {
    const at = x + s * (w / 2 - 2), cloth = `M${-46 * s} -8H${46 * s}C${54 * s} 120 ${22 * s} 176 ${18 * s} 214C${36 * s} 262 ${50 * s} 320 ${52 * s} 352Q${20 * s} 366 ${-8 * s} 352Q${-20 * s} 364 ${-34 * s} 350C${-34 * s} 300 ${-10 * s} 250 ${-6 * s} 214C${-20 * s} 160 ${-44 * s} 100 ${-46 * s} -8Z`;
    b.form(b.across(Math.min(-46 * s, 46 * s), 52, "#28605c", "#4f978c", "#28605c"), cloth, at, y0, 1, ["#24100e", 8]);
    for (const [dx, bend] of [[-24, 4], [4, 6], [28, 12]] as const) b.form("#0000", `M${dx * s} 2C${(dx + 4) * s} 100 ${bend * s} 170 ${bend * s} 206M${bend * s} 224C${(bend + 6) * s} 270 ${(dx + 8) * s} 310 ${(dx + 8) * s} 340`, at, y0, 1, ["#1c4a4cd0", 7]);
    b.round(at + 6 * s - 19, y0 + 204, 38, 17, 7, "#f0b46a");
  }
  b.round(x0 - 44, y0 - 14, x1 - x0 + 88, 16, 8, "#24100e"); b.round(x0 - 40, y0 - 11, x1 - x0 + 80, 8, 4, "#d89a50");
  for (const ex of [x0 - 48, x1 + 48]) { b.oval(ex, y0 - 7, 17, 17, "#24100e"); b.oval(ex, y0 - 7, 12, 12, "#d89a50"); }
}
/** His bed: iron, the blanket tucked in all round without one fold, and on the pillow eleven years of dust. */
function bed(b: Brush, pen: Pen): void {
  const { x0, x1, y } = BED, ink = "#24100e";
  b.oval((x0 + x1) / 2, FLOOR + 1, (x1 - x0) / 2 + 40, 9, "#1a0a0cc0");
  b.rect(x0 + 10, y + 74, x1 - x0 - 20, FLOOR - y - 74, "#1a0a0ce0");
  // Its head and its foot: two posts each, a rail, rods between.
  for (const [at, top] of [[x0, 452], [x1, 524]] as const) { b.rect(at - 11, top, 22, FLOOR - top, ink); b.rect(at - 6, top + 4, 12, FLOOR - top - 6, b.across(at - 6, at + 6, "#dfe8f0", "#8493a8", "#3c4658")); b.oval(at, top - 2, 17, 17, ink); b.oval(at, top - 2, 12, 12, "#d89a50"); b.oval(at - 3, top - 6, 4, 4, "#fff0c8"); }
  // The blanket over its side, as flat as a board, one stripe along it; the sheet turned down a hand's breadth.
  b.form(ink, `M${x0 + 8} ${y - 12}C${x0 + 160} ${y - 22} ${x1 - 140} ${y - 20} ${x1 - 10} ${y - 8}V${y + 86}H${x0 + 8}Z`, 0, 0, 1);
  b.form(b.shade(y - 20, y + 82, "#e2e8f2", "#a8b2c8", "#5c6480"), `M${x0 + 14} ${y - 6}C${x0 + 160} ${y - 16} ${x1 - 140} ${y - 14} ${x1 - 16} ${y - 2}V${y + 80}H${x0 + 14}Z`, 0, 0, 1);
  b.form(b.shade(y - 16, y + 82, "#c25a48", "#8c3430", "#4a1a22"), `M${x0 + 172} ${y - 14}C${x0 + 260} ${y - 16} ${x1 - 140} ${y - 14} ${x1 - 16} ${y - 2}V${y + 80}H${x0 + 172}Z`, 0, 0, 1);
  b.rect(x0 + 142, y - 13, 32, 93, b.shade(y - 13, y + 80, "#ffffff", "#c8d2e4", "#7c86a0"));
  b.rect(x0 + 172, y + 42, x1 - x0 - 188, 10, "#f0b46ac0");
  b.form("#0000", `M${x1 - 70} ${y - 4}L${x1 - 22} ${y + 76}`, 0, 0, 1, ["#4a1a22", 4]);
  // The pillow, never dented, and what has come down on it: grey, a finger deep, and hanging over its edge.
  b.form(b.shade(y - 64, y + 4, "#ffffff", "#c4cee0"), `M${x0 + 18} ${y - 4}C${x0 + 8} ${y - 40} ${x0 + 20} ${y - 58} ${x0 + 46} ${y - 56}C${x0 + 76} ${y - 62} ${x0 + 112} ${y - 60} ${x0 + 132} ${y - 52}C${x0 + 152} ${y - 46} ${x0 + 150} ${y - 16} ${x0 + 142} ${y - 2}C${x0 + 100} ${y + 6} ${x0 + 50} ${y + 6} ${x0 + 18} ${y - 4}Z`, 0, 0, 1, [ink, 5]);
  b.form(b.shade(y - 72, y - 24, "#a7aebb", "#767d90"), `M${x0 + 14} ${y - 34}C${x0 + 10} ${y - 62} ${x0 + 30} ${y - 70} ${x0 + 56} ${y - 68}C${x0 + 84} ${y - 76} ${x0 + 116} ${y - 72} ${x0 + 138} ${y - 60}C${x0 + 152} ${y - 52} ${x0 + 154} ${y - 38} ${x0 + 148} ${y - 28}Q${x0 + 140} ${y - 40} ${x0 + 130} ${y - 32}Q${x0 + 122} ${y - 18} ${x0 + 112} ${y - 34}Q${x0 + 98} ${y - 44} ${x0 + 88} ${y - 32}Q${x0 + 78} ${y - 20} ${x0 + 68} ${y - 34}Q${x0 + 54} ${y - 44} ${x0 + 44} ${y - 32}Q${x0 + 30} ${y - 22} ${x0 + 14} ${y - 34}Z`, 0, 0, 1);
  // Somebody has spun from the post to the pillow.
  pen.strokeStyle = "#dfefffa0"; pen.lineWidth = 2; pen.beginPath();
  for (const [ax, ay, bx, by] of [[0, 470, 66, y - 68], [0, 496, 48, y - 66], [0, 524, 30, y - 64], [0, 470, 96, y - 72]] as const) { pen.moveTo(x0 + ax + 8, ay); pen.quadraticCurveTo(x0 + (ax + bx) / 2 - 4, (ay + by) / 2 + 12, x0 + bx, by); }
  for (const u of [0.3, 0.55, 0.78]) { pen.moveTo(x0 + 8 + 88 * u, 470 + (y - 542) * u); pen.quadraticCurveTo(x0 + 6 + 46 * u, 500 + (y - 560) * u, x0 + 8 + 22 * u, 524 + (y - 588) * u); }
  pen.stroke();
  for (const [at, top] of [[x0, 474], [x1, 546]] as const) b.stroke("#dfe8f0", 7, [at - 6, top], [at + 6, top]);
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

/**
 * What a night camera sees of the same cell, on its own little screen: the bed under the bars, and who stands bent over the pillow with its claws
 * out (SCP-966). On the wall there is nobody there. Until 2026-12-25 the tenant sat here behind a newspaper, and all one saw of him was a chair with hands.
 */
function monitor(b: Brush, pen: Pen): void {
  const x = SCREEN, y = 452, ink = "#0c0a0c", w = 292, h = 214;
  // Three legs, a head on them, a cable to the wall.
  for (const [dx, k] of [[-104, 1], [104, 1], [18, 0.96]] as const) { b.stroke(ink, 17, [x, y + 100], [x + dx, FLOOR * k + 14]); b.stroke("#6c7078", 7, [x, y + 100], [x + dx, FLOOR * k + 12]); }
  b.stroke(ink, 8, [x + 130, y + 40], [x + 250, y + 150], [x + 330, y + 120], [x + 420, FLOOR - 8]);
  b.round(x - w / 2 - 28, y - h / 2 - 26, w + 56, h + 56, 22, ink); b.round(x - w / 2 - 20, y - h / 2 - 18, w + 40, h + 40, 16, b.shade(y - h / 2, y + h / 2, "#8a8c92", "#4c4e58"));
  b.round(x - w / 2 - 6, y - h / 2 - 6, w + 12, h + 12, 12, ink);
  b.within(new Path2D(`M${x - w / 2} ${y - h / 2}H${x + w / 2}V${y + h / 2}H${x - w / 2}Z`), () => {
    b.rect(x - w / 2, y - h / 2, w, h, b.shade(y - h / 2, y + h / 2, "#123a1c", "#2c7a3c", "#0c2612"));
    b.glow(x - 10, y - 10, 170, 130, "#8cff9a50");
    // The window, the bed, its pillow.
    b.rect(x - 60, y - 96, 96, 82, "#5cc86c"); for (let k = 0; k < 5; k++) b.rect(x - 52 + k * 19, y - 96, 6, 82, "#0f3018");
    b.rect(x - 128, y + 40, 196, 40, "#0a2410"); b.rect(x - 122, y + 22, 184, 24, "#6cd07a"); b.round(x - 120, y + 8, 52, 20, 7, "#c8ffd0"); for (const dx of [-130, 62]) b.rect(x + dx, y - 14, 7, 98, "#0a2410");
    // It: a back bent nearly in two, a long skull, an arm down to the pillow with claws as long as the hand is, and two eyes for the lens.
    const flesh = "#d4ffd8";
    b.form(flesh, "M44 84C40 40 34 8 18 -22C2 -48 -26 -58 -50 -48L-46 -34C-28 -38 -12 -26 -2 -4C8 20 8 52 4 84Z", x + 40, y + 20, 1); b.form(flesh, "M-8 -10C6 -22 26 -14 26 2C24 14 4 20 -18 16C-34 14 -44 8 -44 2C-36 -6 -20 -4 -8 -10Z", x - 6, y - 34, 1);
    b.stroke(flesh, 9, [x + 32, y - 10], [x + 2, y + 6], [x - 40, y - 6]); b.stroke(flesh, 9, [x + 44, y + 2], [x + 20, y + 26], [x - 18, y + 14]);
    for (const [hx, hy] of [[-40, -6], [-18, 14]] as const) for (let k = 0; k < 4; k++) b.stroke("#ffffff", 2.6, [x + hx, y + hy], [x + hx - 24 + k * 3, y + hy + 4 + k * 5], [x + hx - 34 + k * 6, y + hy + 14 + k * 5]);
    for (const dx of [-16, -4]) { b.glow(x + dx, y - 34, 15, 15, "#ffffffe0"); disc(pen, x + dx, y - 34, 4.4, "#ffffff"); }
    // The lines it is read out in.
    pen.fillStyle = "#04140870"; for (let line = y - h / 2; line < y + h / 2; line += 6) pen.fillRect(x - w / 2, line, w, 2.4);
    disc(pen, x + w / 2 - 20, y - h / 2 + 18, 7, "#ff4c38");
  });
  b.form("#ffffff22", `M${x - w / 2 + 6} ${y - h / 2 + 6}H${x - 20}L${x - 110} ${y + h / 2 - 6}H${x - w / 2 + 6}Z`, 0, 0, 1);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.paper_cell), random = randomSource(167);
  paper(b, pen);
  b.rect(-1920, FLOOR - 40, 3840, 40, "#5a2a1c"); b.rect(-1920, FLOOR - 40, 3840, 5, "#c87844");
  for (const [x, w, h] of STACKS) stack(b, random, x, w, h);
  dusk(pen, "26 11 16", [{ x: WINDOW.x, y: 400, w: 420, h: 360 }, { x: SCREEN, y: 452, w: 250, h: 220, full: 0.9 }], { top: 0.5, low: 0.36, side: 0.14, most: 0.88 });
  b.glow(WINDOW.x, 240, 420, 290, `${signal}30`);
  window(b, pen);
  bed(b, pen);
  monitor(b, pen);
  b.glow(SCREEN, 452, 330, 270, "#7cff8c30");
  // The moon, down from the window on the head of the bed.
  pen.save(); pen.globalCompositeOperation = "lighter"; b.shape(b.shade(WINDOW.top + 150, 660, `${signal}00`, `${signal}38`, `${signal}18`), [WINDOW.x - 128, WINDOW.top + 150], [WINDOW.x + 128, WINDOW.top + 150], [WINDOW.x + 60, 660], [BED.x0 - 30, 660]); pen.restore();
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
    float down = pos.y + 5.1, from = abs(pos.x - ${(WINDOW.x / 100).toFixed(2)}) / (1.+.12*(down+1.));
    float pool = (1.-smoothstep(1.1,1.75,from + .2*abs(down-.7))) * smoothstep(-.9,-.4,down) * (1.-smoothstep(1.1,1.8,down));
    color += lamp * .13 * pool + lamp * .03 * exp(-pow(from*.4,2.)) * exp(-.4*(down+.9));
    return color * (.88+.2*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    // Dust, coming down through the moon on to the pillow, as it has all these years.
    ...[0, 1, 2, 3, 4, 5].map((k): Part => ({ w: 11, h: 11, at: [BED.x0 + 80 + 90 * Math.sin(k * 2.4), WINDOW.top + 170], color: "#f4fbff", lit: true, does: steam({ up: -300, sways: 30, every: 13, late: (k * 0.23) % 1, seen: 0.7, grows: 0 }) })),
    { w: 660, h: 600, at: [WINDOW.x, 330], color: signal, lit: true, does: shines({ seen: 0.13, by: 0.02, every: 6.2 }) },
  ],
};
