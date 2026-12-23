import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk } from "./strokes.ts";

// The Tenant (2026-12-23): a cell somebody has made himself at home in. He has kept every paper: eleven stacks, one for each year.
// The moon comes in by the curtain, through a hole with wings.

const { deep, light, signal } = ROOM_INKS.paper_cell;

/** The window, by its middle and top; the hole in its curtain, by its middle. */
const WINDOW = { x: 330, top: 84, w: 400, h: 372 } as const, HOLE = { x: 330, y: 262 } as const;
/** The eleven stacks: their middles, how wide, how tall. */
const STACKS = [[-1790, 190, 610], [-1560, 176, 500], [-1330, 196, 566], [-1100, 170, 430], [-880, 186, 520], [-650, 178, 376], [-420, 190, 470], [-180, 172, 300], [80, 180, 170], [580, 186, 206], [860, 176, 402]] as const;

/** The moth that made it: wings above, wings below, two feelers; its middle at 0,0. */
const MOTH = "M0 -34C-8 -62 -26 -82 -44 -92L-46 -86C-32 -76 -20 -58 -14 -38C-48 -84 -106 -104 -144 -92C-150 -52 -128 -4 -84 14C-110 26 -116 62 -98 98C-70 112 -30 88 -12 44L0 84L12 44C30 88 70 112 98 98C116 62 110 26 84 14C128 -4 150 -52 144 -92C106 -104 48 -84 14 -38C20 -58 32 -76 46 -86L44 -92C26 -82 8 -62 0 -34Z";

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
  // Night, and a moon right behind the hole; the bars before it.
  b.rect(x - w / 2, top, w, h, "#101c3c");
  b.within(new Path2D(`M${x - w / 2} ${top}H${x + w / 2}V${top + h}H${x - w / 2}Z`), () => {
    b.glow(HOLE.x + 20, HOLE.y - 10, 190, 190, "#9ac8ff90");
    b.oval(HOLE.x + 20, HOLE.y - 10, 116, 116, light);
    for (let k = -2; k <= 2; k++) { b.rect(x + k * 68 - 8, top, 16, h, "#0c1430"); }
  });
  // The curtain: hung from a rod by rings, its folds, its hole.
  const y0 = top - 22, y1 = top + h + 44, x0 = x - w / 2 - 40, x1 = x + w / 2 + 40;
  const hx = HOLE.x, hy = HOLE.y, hem = Array.from({ length: 10 }, (_, k) => { const a = x1 + 14 - hx - (k + 1) * (x1 - x0 + 28) / 10; return `Q${a + 26} ${y1 - hy + (k % 2 ? 16 : -12)} ${a} ${y1 - hy}`; }).join("");
  const cloth = new Path2D(`M${x0 - hx} ${y0 - hy}H${x1 - hx}L${x1 + 14 - hx} ${y1 - hy}${hem}Z${MOTH}`);
  pen.save(); pen.translate(hx, hy);
  pen.lineWidth = 9; pen.strokeStyle = "#24100e"; pen.lineJoin = "round"; pen.stroke(cloth);
  pen.fillStyle = "#3f7f78"; pen.fill(cloth, "evenodd");
  pen.clip(cloth, "evenodd"); pen.translate(-hx, -hy);
  for (let k = 0; k < 10; k++) { const at = x0 + 8 + k * 48.5; b.shape(b.across(at, at + 34, "#1c4a4c00", "#1c4a4cd0", "#1c4a4c00"), [at, y0], [at + 30, y0], [at + 36, y1 + 20], [at - 4, y1 + 20]); b.shape("#a8e0cc50", [at + 34, y0], [at + 41, y0], [at + 46, y1 + 20], [at + 38, y1 + 20]); }
  b.rect(x0 - 20, y1 - 34, x1 - x0 + 60, 9, "#f0b46a");
  pen.restore();
  // Its edge, lit from behind.
  pen.save(); pen.translate(HOLE.x, HOLE.y); pen.strokeStyle = "#e8fbff"; pen.lineWidth = 5; pen.stroke(new Path2D(MOTH)); pen.restore();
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

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.paper_cell), random = randomSource(167);
  paper(b, pen);
  b.rect(-1920, FLOOR - 40, 3840, 40, "#5a2a1c"); b.rect(-1920, FLOOR - 40, 3840, 5, "#c87844");
  for (const [x, w, h] of STACKS) stack(b, random, x, w, h);
  dusk(pen, "26 11 16", { x: HOLE.x, y: 280, w: 420, h: 330 }, { top: 0.5, low: 0.36, side: 0.14, most: 0.88 });
  b.glow(HOLE.x, 280, 480, 330, `${signal}30`);
  window(b, pen);
  b.rect(-1920, 620, 3840, 88, b.shade(620, FLOOR, `${deep}00`, `${deep}80`));
}

export const paper_cell: Room = {
  wall,
  tints: { carpet: "#8a4a34", pile: "#3a1814", lamp: signal },
  // A carpet, with the moon on it: two wings, long.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = fract(pos / vec2(1.1,.8) + vec2(.5*mod(floor(pos.y/.8),2.),0.)) - .5;
    float leaf = 1.-smoothstep(.0,.04,abs(at.x)*1.6 + at.y*at.y*2. - .28);
    vec3 color = mix(pile, carpet, .35+.5*leaf) * (.08 + .13*near);
    float down = pos.y + 5.1, from = abs(pos.x - ${(HOLE.x / 100).toFixed(2)}) / (1.+.12*(down+1.));
    float wings = (1.-smoothstep(1.5,1.75,from + .25*abs(down-.7))) * smoothstep(-.9,-.6,down - .5*from + .6) * (1.-smoothstep(1.3,1.7,down - .35*from + .3*(1.-smoothstep(0.,.5,from))));
    color += lamp * .13 * wings + lamp * .03 * exp(-pow(from*.4,2.)) * exp(-.4*(down+.9));
    return color * (.88+.2*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, soft }) {
    // Dust off its wings, in the moon; it has only just come in.
    const dust = Array.from({ length: 9 }, (_, k) => ({ k, mesh: patch({ x: HOLE.x, y: HOLE.y, w: 14, h: 14 }, 2 + k * 0.05, new THREE.MeshBasicMaterial({ map: soft, color: "#f4fbff", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })) }));
    const moon = patch({ x: HOLE.x - 330, y: HOLE.y - 260, w: 660, h: 540 }, 3, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      for (const { k, mesh } of dust) { const t = (time * 0.09 + k * 0.23) % 1; mesh.position.x = (HOLE.x + 150 * Math.sin(k * 2.4) + 34 * Math.sin(time * 0.6 + k)) / 100; mesh.position.y = (540 - (HOLE.y - 60 + 330 * t)) / 100; mesh.material.opacity = 0.75 * Math.sin(t * Math.PI); }
      moon.material.opacity = 0.13 + 0.02 * Math.sin(time * 0.7);
    };
  },
};
