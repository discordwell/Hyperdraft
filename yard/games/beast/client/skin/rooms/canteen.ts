import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk, placed } from "./strokes.ts";

// The Canteen (2026-12-23), long after it has shut: the chairs are up on the tables, every plate has been scraped. In the glass
// case on the counter, whose light nobody put out, there is one pudding left, and it shakes.

const { deep, light, signal } = ROOM_INKS.canteen;

/** The counter's top; the case on it: its middle, half its width, its top. */
const COUNTER = 470, CASE = { x: 372, half: 236, top: 150 } as const;

function tiles(b: Brush, pen: Pen, random: () => number): void {
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#6fae9c", "#7fbeaa", "#4f8a7c"));
  pen.fillStyle = "#2f5e5470";
  pen.beginPath();
  for (let y = 0; y < FLOOR; y += 48) pen.rect(-1920, y, 3840, 3);
  for (let x = -1920; x < 1920; x += 48) pen.rect(x, 0, 3, FLOOR);
  pen.fill();
  for (let k = 0; k < 70; k++) b.rect(-1917 + Math.floor(random() * 80) * 48, 3 + Math.floor(random() * 14) * 48, 45, 45, random() > 0.5 ? "#d8fff028" : "#1d443c30");
  // Two lines of dark ones, all along.
  for (const y of [96, 384]) for (let x = -1920; x < 1920; x += 96) b.rect(x + 3, y + 3, 45, 45, "#d0604e");
}
/** A table with its chairs standing on it, legs up. */
function table(b: Brush, x: number): void {
  const ink = "#12332e", edge = "#5a8a7e";
  for (const s of [-1, 1]) {
    const at = x + s * 92;
    for (const dx of [-38, 38]) { b.stroke(ink, 11, [at + dx * 0.8, 390], [at + dx * 1.15, 236]); b.stroke(edge, 3, [at + dx * 0.8 - 3, 390], [at + dx * 1.15 - 3, 240]); }
    b.stroke(ink, 8, [at - 38, 306], [at + 38, 306]);
    b.round(at - 48, 384, 96, 20, 7, ink);
    b.stroke(ink, 10, [at + s * 40, 400], [at + s * 54, 466]);
    b.round(at + s * 54 - 22, 430, 44, 38, 8, ink);
  }
  b.round(x - 196, 468, 392, 20, 6, ink); b.rect(x - 190, 469, 380, 5, edge);
  b.rect(x - 12, 486, 24, 200, ink); b.shape(ink, [x - 84, FLOOR], [x - 14, 672], [x + 14, 672], [x + 84, FLOOR]);
}
/** The counter: its steel top, the rail one slides a tray along, a stack of trays. */
function counter(b: Brush): void {
  const x0 = -260, x1 = 1010, y = COUNTER;
  b.rect(x0, y + 22, x1 - x0, FLOOR - y - 22, b.shade(y + 22, FLOOR, "#4c6e68", "#26403c"));
  for (let x = x0 + 16; x < x1 - 60; x += 158) { b.round(x, y + 62, 142, 156, 8, "#1c3430"); b.round(x + 4, y + 66, 134, 148, 6, b.shade(y + 66, y + 214, "#5a8078", "#35544e")); }
  b.rect(x0 - 10, y, x1 - x0 + 20, 22, b.shade(y, y + 22, "#f0faf6", "#9cb4ae", "#4c625e"));
  for (const dy of [36, 48]) { b.rect(x0 - 10, y + dy, x1 - x0 + 20, 6, "#a8c0ba"); b.rect(x0 - 10, y + dy + 6, x1 - x0 + 20, 3, "#12282499"); }
  for (let k = 0; k < 9; k++) b.round(780 + (k % 2) * 5, y - 12 - k * 11, 176, 12, 5, k % 2 === 0 ? "#b8583e" : "#8c3c30");
}
/** The case: its shelves of plates with nothing on them, the tube along its top. */
function glassCase(b: Brush, pen: Pen): void {
  const { x, half, top } = CASE, foot = COUNTER;
  b.round(x - half - 12, top - 26, half * 2 + 24, foot - top + 26, 16, "#12282a");
  b.round(x - half - 6, top - 20, half * 2 + 12, foot - top + 16, 12, b.shade(top - 20, foot, "#d4e4e0", "#7c9a94"));
  b.rect(x - half + 8, top + 8, half * 2 - 16, foot - top - 22, b.shade(top, foot, "#d8f2e8", "#a8d8ca", "#74ae9f"));
  b.round(x - half + 26, top + 14, half * 2 - 52, 12, 6, "#ffffff");
  for (const [y, empty] of [[top + 118, [-150, -48, 54, 156]], [foot - 22, [-162, 162]]] as const) {
    b.rect(x - half + 8, y, half * 2 - 16, 9, "#6fa89c"); b.rect(x - half + 8, y, half * 2 - 16, 3, "#ffffff");
    for (const dx of empty) { b.oval(x + dx, y - 5, 44, 7, "#4f8478"); b.oval(x + dx, y - 8, 44, 7, "#ffffff"); b.oval(x + dx, y - 8, 28, 4, "#cfe4de"); for (let k = 0; k < 4; k++) b.oval(x + dx - 18 + k * 11 + ((dx + k * 7) % 5), y - 9 - (k % 2), 2.6, 1.8, "#c8504a"); }
  }
  b.oval(x, foot - 27, 92, 10, "#4f8478"); b.oval(x, foot - 31, 92, 10, "#ffffff"); b.oval(x, foot - 31, 64, 6, "#d8ece6");
  void pen;
}
/** The pudding, by the middle of its foot: turned out of a tall fluted mould, in three colours, wet. */
function pudding(b: Brush, pen: Pen): void {
  const ink = "#6a1030";
  b.form(ink, "M-76 0C-80 -26 -70 -44 -62 -50C-66 -74 -54 -92 -46 -96C-48 -116 -30 -134 0 -134C30 -134 48 -116 46 -96C54 -92 66 -74 62 -50C70 -44 80 -26 76 0Z", 0, 2, 1.05);
  b.form(b.across(-72, 72, "#ff7a9c", "#ff3f74", "#b01850"), "M-72 0C-76 -26 -66 -42 -58 -48C-20 -38 20 -38 58 -48C66 -42 76 -26 72 0C30 8 -30 8 -72 0Z", 0, 0, 1);
  b.form(b.across(-58, 58, "#ffe28a", "#ffc23c", "#d07a1c"), "M-58 -49C-60 -72 -52 -88 -44 -94C-16 -86 16 -86 44 -94C52 -88 60 -72 58 -49C20 -39 -20 -39 -58 -49Z", 0, 0, 1);
  b.form(b.across(-44, 44, "#ff7a9c", "#ff3f74", "#b01850"), "M-44 -95C-46 -114 -28 -130 0 -130C28 -130 46 -114 44 -95C16 -87 -16 -87 -44 -95Z", 0, 0, 1);
  // Its flutes, and what light does in it.
  pen.lineCap = "round";
  for (const [x0, x1, x2] of [[-40, -30, -22], [-13, -10, -7], [16, 12, 9], [44, 34, 25]] as const) { b.stroke("#7a103a38", 7, [x0, -4], [x0 * 0.92, -42]); b.stroke("#7a4a1030", 7, [x1, -52], [x1 * 0.92, -86]); b.stroke("#7a103a38", 6, [x2, -98], [x2 * 0.8, -122]); }
  b.stroke("#ffffffd8", 8, [-56, -14], [-53, -36]); b.stroke("#ffffffd8", 7, [-44, -60], [-40, -82]); b.stroke("#ffffffd8", 7, [-28, -106], [-16, -120]);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.canteen), random = randomSource(131);
  tiles(b, pen, random);
  for (const x of [-1680, -1180, -640, 1340, 1830]) table(b, x);
  counter(b);
  dusk(pen, "6 22 24", { x: CASE.x, y: 320, w: 400, h: 270 }, { top: 0.5, low: 0.36, side: 0.14, most: 0.89 });
  // Its light, on the tiles and down the counter's front.
  b.glow(CASE.x, 320, 520, 330, `${light}30`);
  glassCase(b, pen);
  b.shape(b.shade(COUNTER + 22, 640, `${light}50`, `${light}00`), [CASE.x - 230, COUNTER + 22], [CASE.x + 230, COUNTER + 22], [CASE.x + 330, 640], [CASE.x - 330, 640]);
  b.rect(-1920, 620, 3840, 88, b.shade(620, FLOOR, `${deep}00`, `${deep}90`));
}

export const canteen: Room = {
  wall,
  tints: { pale: "#8cc0b2", dark: "#3a5a56", gap: "#081a1a", lamp: light },
  // Two kinds of tile, corner to corner, mopped.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = vec2(pos.x + pos.y*.0, pos.y*1.1) / 1.25, cell = fract(at)-.5;
    float check = mod(floor(at.x)+floor(at.y), 2.), seam = min(line(cell.x,.01) + line(cell.y,.016), 1.);
    vec3 color = mix(mix(dark, pale, check*.8), gap, .6*seam) * (.06 + .14*near);
    color += lamp * .11 * exp(-pow((pos.x - ${(CASE.x / 100).toFixed(2)})*.34,2.)) * exp(-.42*(pos.y+6.));
    color += shine(pos, vec2(.02,.07)) * .16;
    return color * (.94+.1*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const W = 200, H = 170, shakes = patch({ x: CASE.x - W / 2, y: COUNTER - 32 - H + 12, w: W, h: H }, 2, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(W * 1.5, H * 1.5, (pen) => { pen.scale(1.5, 1.5); placed(pen, W / 2, H - 12, 0, 1, () => pudding(brush(pen, ROOM_INKS.canteen), pen)); }) }));
    // The glass over it, that it may stand inside.
    patch({ x: CASE.x - CASE.half + 8, y: CASE.top + 8, w: CASE.half * 2 - 16, h: COUNTER - CASE.top - 22 }, 2.5, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(228, 150, (pen) => { const b = brush(pen, ROOM_INKS.canteen); b.shape("#ffffff4c", [30, 0], [72, 0], [22, 150], [0, 150], [0, 90]); b.shape("#ffffff30", [92, 0], [106, 0], [56, 150], [42, 150]); }) }));
    const glow = patch({ x: CASE.x - 420, y: 40, w: 840, h: 600 }, 3, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      // Something heavy has taken a step somewhere: it shakes, and comes to rest, and shakes.
      const t = (time * 0.42) % 1, s = Math.exp(-3.2 * t) * Math.sin(t * 46);
      shakes.rotation.z = 0.05 * s;
      shakes.position.x = (CASE.x - 4 * s) / 100;
      shakes.scale.set((W / 100) * (1 - 0.05 * s), (H / 100) * (1 + 0.05 * s), 1);
      shakes.position.y = (540 - (COUNTER - 20) + (H * (1 + 0.05 * s)) / 2) / 100;
      // The tube is an old one.
      glow.material.opacity = 0.1 - (Math.sin(time * 13) * Math.sin(time * 2.3) > 0.93 ? 0.05 : 0);
    };
  },
};
