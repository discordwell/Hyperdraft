import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk } from "./strokes.ts";

// One Wish (2026-12-23): a cell like all the others, bunk and stool and bars, and every piece of it gold. On the stool, a cake
// with a single candle, which nobody has blown out yet.

const { deep, light, signal } = ROOM_INKS.gold_cell;

/** The cake: its middle, the plate it is on; the flame over it. */
const CAKE = { x: 665, y: 452 } as const, FLAME = { x: CAKE.x, y: 246 } as const;
const BAR = { w: 160, h: 59 } as const;

/** Bars of it, laid like bricks, each with its worked edge; the nearer the flame, the more they give back. */
function bars(b: Brush, pen: Pen, random: () => number): void {
  b.rect(-1920, 0, 3840, 1080, "#5c3410");
  for (let row = 0; row * BAR.h < FLOOR; row++) for (let x = -1920 - (row % 2) * BAR.w / 2; x < 1920; x += BAR.w) {
    const y = row * BAR.h, to = random(), l = x + 2, r = x + BAR.w - 2, t = y + 2, d = y + BAR.h - 2;
    b.shape("#fff0a8", [l, t], [r, t], [r - 18, t + 13], [l + 18, t + 13]);
    b.shape("#a8661c", [l, d], [r, d], [r - 18, d - 13], [l + 18, d - 13]);
    b.shape("#e8b040", [l, t], [l + 18, t + 13], [l + 18, d - 13], [l, d]); b.shape("#c88428", [r, t], [r - 18, t + 13], [r - 18, d - 13], [r, d]);
    b.rect(l + 18, t + 13, BAR.w - 40, BAR.h - 30, to > 0.7 ? "#f4c450" : to > 0.35 ? "#e8b23c" : "#d89c30");
    if (to > 0.8) b.shape("#fff4c070", [l + 40, t + 13], [l + 62, t + 13], [l + 48, d - 13], [l + 26, d - 13]);
  }
}
/** What every cell has: a window with bars, a bunk on its chains, a basin. */
function fittings(b: Brush, pen: Pen): void {
  b.rect(-1010, 92, 300, 190, "#3a1e0a"); b.rect(-998, 104, 276, 166, "#1a1030");
  for (let k = 0; k < 5; k++) b.round(-978 + k * 52, 96, 22, 182, 9, b.across(-978 + k * 52, -956 + k * 52, "#ffe890", "#d89a30", "#7a4414"));
  for (const x of [-1360, -420]) { pen.strokeStyle = "#3a1e0a"; pen.lineWidth = 13; pen.beginPath(); pen.moveTo(x, 330); pen.lineTo(x + (x < -900 ? 60 : -60), 500); pen.stroke(); pen.strokeStyle = "#f0b840"; pen.lineWidth = 6; pen.setLineDash([16, 7]); pen.stroke(); pen.setLineDash([]); }
  b.round(-1390, 496, 1000, 44, 10, "#3a1e0a"); b.round(-1384, 501, 988, 34, 8, b.shade(501, 535, "#ffe48a", "#c07c24"));
  b.round(-1370, 452, 960, 48, 20, "#3a1e0a"); b.round(-1364, 457, 948, 40, 18, b.shade(457, 497, "#f8d060", "#a8661c")); b.round(-1350, 424, 210, 56, 26, "#3a1e0a"); b.round(-1344, 429, 198, 46, 22, b.shade(429, 475, "#fff0a0", "#c88828"));
}
/** The stool, and on it the cake: pink, with cream, on a doily. */
function cake(b: Brush, pen: Pen): void {
  const { x, y } = CAKE, ink = "#3a1408";
  for (const [a, c] of [[-120, -166], [120, 166]] as const) { b.stroke(ink, 30, [x + a, y + 40], [x + c, FLOOR]); b.stroke("#e8ac3c", 18, [x + a, y + 40], [x + c, FLOOR]); }
  b.stroke(ink, 22, [x - 140, 606], [x + 140, 606]); b.stroke("#c07c24", 11, [x - 140, 606], [x + 140, 606]);
  b.round(x - 186, y + 12, 372, 46, 16, ink); b.round(x - 180, y + 17, 360, 35, 12, b.shade(y + 17, y + 52, "#fff0a8", "#d89a30", "#8a5018"));
  pen.fillStyle = ink; pen.beginPath(); pen.ellipse(x, y + 10, 168, 18, 0, 0, Math.PI * 2); pen.fill(); b.oval(x, y + 8, 162, 13, "#ffffff");
  // Two storeys.
  for (const [w, top, h] of [[126, y - 78, 84], [84, y - 140, 66]] as const) {
    b.round(x - w - 6, top - 6, w * 2 + 12, h + 12, 16, ink); b.round(x - w, top, w * 2, h, 12, b.across(x - w, x + w, "#d8568a", "#ff9ec4", "#ff8ab8", "#b83c74"));
    pen.fillStyle = "#fffaf0"; pen.beginPath(); pen.moveTo(x - w, top + 14); pen.lineTo(x - w, top + 6); pen.quadraticCurveTo(x - w, top - 2, x - w + 12, top - 2); pen.lineTo(x + w - 12, top - 2); pen.quadraticCurveTo(x + w, top - 2, x + w, top + 6); pen.lineTo(x + w, top + 14);
    const n = Math.round(w / 21), step = (w * 2) / n; for (let k = 0; k < n; k++) { const at = x + w - k * step; pen.bezierCurveTo(at, top + 34 + (k % 3) * 6, at - step, top + 34 + (k % 3) * 6, at - step, top + 14); }
    pen.fill();
  }
  for (let k = -5; k <= 5; k++) { b.oval(x + k * 23, y + 2, 14.5, 12.5, "#d89ab0"); b.oval(x + k * 23, y + 2, 12, 10, "#fffaf0"); }
  for (let k = -3; k <= 3; k++) { b.oval(x + k * 24, y - 77, 12.5, 10.5, "#d89ab0"); b.oval(x + k * 24, y - 77, 10, 8, "#fffaf0"); }
  // The candle.
  b.round(x - 13, y - 192, 26, 54, 5, ink); b.round(x - 8, y - 188, 16, 50, 3, "#bff0ff");
  for (const dy of [0, 16, 32]) b.shape("#4a8ae0", [x - 8, y - 176 + dy], [x + 8, y - 184 + dy], [x + 8, y - 177 + dy], [x - 8, y - 169 + dy]);
  b.rect(x - 2, y - 202, 4, 14, ink);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.gold_cell), random = randomSource(173);
  bars(b, pen, random);
  fittings(b, pen);
  dusk(pen, "30 13 6", { x: FLAME.x, y: 290, w: 420, h: 320 }, { top: 0.52, low: 0.34, side: 0.14, most: 0.88 });
  b.glow(FLAME.x, FLAME.y, 420, 330, `${signal}38`); b.glow(FLAME.x, FLAME.y, 170, 150, `${light}70`);
  cake(b, pen);
  b.rect(-1920, 620, 3840, 88, b.shade(620, FLOOR, `${deep}00`, `${deep}80`));
}

export const gold_cell: Room = {
  wall,
  tints: { gold: "#c88a2c", gap: "#2a1206", lamp: light },
  // Gold underfoot too, in squares, and it gives the wall back.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(1.6,1.06), cell = fract(at)-.5;
    float own = fract(sin(dot(floor(at),vec2(12.99,78.2)))*437.5), seam = min(line(cell.x,.007) + line(cell.y,.013), 1.);
    vec3 color = mix(gold*(.7+.4*own), gap, .85*seam) * (.07 + .11*near);
    float from = pos.x - ${(FLAME.x / 100).toFixed(2)}, down = pos.y + 6.;
    color += lamp * gold * .3 * exp(-pow(from*.34,2.)) * exp(-.4*down);
    color += shine(pos, vec2(.008,.03)) * vec3(1.,.82,.5) * (.3 - .2*seam);
    return color * (.95+.1*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const lick = patch({ x: FLAME.x - 22, y: FLAME.y - 36, w: 44, h: 72 }, 2, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(88, 144, (pen) => { for (const [s, c] of [[1, "#ff8a2c"], [0.76, "#ffd050"], [0.46, "#fffbe0"]] as const) { pen.fillStyle = c; pen.beginPath(); pen.moveTo(44, 140 - 136 * s); pen.bezierCurveTo(44 + 14 * s, 140 - 90 * s, 44 + 40 * s, 140 - 66 * s, 44 + 36 * s, 140 - 32 * s); pen.bezierCurveTo(44 + 30 * s, 142, 44 - 30 * s, 142, 44 - 36 * s, 140 - 32 * s); pen.bezierCurveTo(44 - 40 * s, 140 - 66 * s, 44 - 14 * s, 140 - 90 * s, 44, 140 - 136 * s); pen.fill(); } }) }));
    const glow = patch({ x: FLAME.x - 330, y: FLAME.y - 260, w: 660, h: 520 }, 3, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      // Now and then a breath goes over it, and it ducks, and stands up again.
      const t = (time * 0.13) % 1, duck = t > 0.7 && t < 0.9 ? Math.sin(((t - 0.7) / 0.2) * Math.PI) : 0, flick = 0.05 * Math.sin(time * 9) * Math.sin(time * 2.3);
      const tall = 1 + flick - 0.45 * duck;
      lick.scale.set(0.44 * (1 + 0.2 * duck), 0.72 * tall, 1);
      lick.position.y = (540 - (FLAME.y + 36 - 36 * tall)) / 100;
      lick.rotation.z = 0.05 * Math.sin(time * 3.1) - 0.5 * duck;
      glow.material.opacity = 0.17 + 0.3 * flick - 0.08 * duck;
    };
  },
};
