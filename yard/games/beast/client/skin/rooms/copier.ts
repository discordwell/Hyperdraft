import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk, placed, small } from "./strokes.ts";

// Two of Everything (2026-12-23): the copier has been left on, and he has laid his hand on it once. It is still going: the wall
// is full of that hand, sheet by sheet, and so is the tray, and so is the floor before it.

const { deep, light, signal } = ROOM_INKS.copier;

/** The machine: its middle, half its width, its glass, its foot. */
const BOX = { x: 372, half: 176, top: 446, foot: 700 } as const;

/** One copy: his hand, flat, black where it pressed and pale where it did not, and a line down the sheet where the glass is dirty. */
const SHEET = { w: 104, h: 136 } as const;
const copy = (): HTMLCanvasElement => small(SHEET.w * 2, SHEET.h * 2, (pen) => {
  const b = brush(pen, ROOM_INKS.copier); pen.scale(2, 2);
  b.rect(0, 0, SHEET.w, SHEET.h, "#1a2030"); b.rect(2, 2, SHEET.w - 4, SHEET.h - 4, "#f2f4ee"); b.rect(2, 2, SHEET.w - 4, 9, "#c8ccd0"); b.rect(78, 2, 1.6, SHEET.h - 4, "#9aa0a8");
  for (const [grow, c] of [[7, "#8a90a0"], [0, "#2c3040"]] as const) { for (const [x0, y0, x1, y1, w] of [[34, 76, 22, 38, 17], [47, 70, 43, 26, 18], [61, 72, 66, 30, 17], [72, 88, 89, 62, 16]] as const) b.stroke(c, w + grow, [x0, y0], [x1, y1]); b.oval(51, 94, 27 + grow / 2, 25 + grow / 2, c); }
  for (const [x, y] of [[22, 40], [43, 28], [66, 32], [88, 64]] as const) b.oval(x, y, 5, 6, "#5c6274"); b.oval(51, 98, 15, 12, "#5c6274");
  for (const [x, y] of [[38, 80], [64, 82], [52, 76]] as const) b.stroke("#8a90a0", 2, [x - 6, y], [x + 6, y + 3]);
});

/** The machine: a chest of drawers with a lid, which will not shut on what is under it; its panel, its two trays. */
function machine(b: Brush, pen: Pen, sheet: HTMLCanvasElement): void {
  const { x, half, top, foot } = BOX, ink = "#141a2c";
  b.oval(x, FLOOR - 6, half + 70, 15, "#0a0e1c");
  // What has come out: up in the tray at its side, and over.
  b.shape(ink, [x + half - 4, 548], [x + half + 122, 520], [x + half + 126, 534], [x + half - 4, 572]); b.shape("#a8b0b8", [x + half, 553], [x + half + 117, 526], [x + half + 119, 531], [x + half, 566]);
  for (let k = 0; k < 9; k++) b.shape(k % 2 ? "#f2f4ee" : "#b8c0c8", [x + half - 2, 552 - k * 5], [x + half + 108 - (k % 3) * 6, 526 - k * 5], [x + half + 108 - (k % 3) * 6, 531 - k * 5], [x + half - 2, 557 - k * 5]);
  b.round(x - half - 6, top, half * 2 + 12, foot - top + 4, 14, ink); b.round(x - half, top + 6, half * 2, foot - top - 8, 10, b.across(x - half, x + half, "#e0dcd0", "#c4c0b8", "#88868a"));
  b.rect(x - half, top + 6, half * 2, 34, "#5a6072"); b.rect(x - half, top + 40, half * 2, 4, "#ffffff70");
  for (const [y, h] of [[top + 66, 74], [top + 150, 86]] as const) { b.round(x - half + 18, y, half * 2 - 36, h, 7, ink); b.round(x - half + 22, y + 4, half * 2 - 44, h - 8, 5, b.shade(y, y + h, "#d0ccc4", "#9a989a")); b.round(x - 40, y + 14, 80, 13, 6, "#4a5064"); }
  b.round(x + half - 116, top + 11, 104, 23, 5, ink); b.rect(x + half - 110, top + 16, 46, 13, "#8cffb0"); for (let k = 0; k < 3; k++) b.oval(x + half - 48 + k * 15, top + 22, 5, 5, k === 0 ? "#ff5a4c" : "#c8ccd4");
  // The glass, with the light in it; the lid, propped up by one more of what it has made.
  b.round(x - half - 2, top - 16, half * 2 + 4, 20, 6, ink); b.rect(x - half + 6, top - 12, half * 2 - 12, 11, light);
  b.shape(ink, [x - half - 6, top - 20], [x + half + 10, top - 92], [x + half + 14, top - 122], [x - half - 6, top - 52]); b.shape(b.across(x - half, x + half, "#c4c0b8", "#eceae0"), [x - half + 1, top - 28], [x + half + 4, top - 97], [x + half + 6, top - 114], [x - half + 1, top - 47]);
  pen.save(); pen.globalCompositeOperation = "lighter"; b.shape(b.across(x - half, x + half + 150, `${signal}20`, `${light}c0`, `${signal}00`), [x - half + 6, top - 16], [x + half - 4, top - 16], [x + half + 150, top - 96], [x + half + 6, top - 94]); pen.restore();
  // The heap before it, sheet on sheet.
  for (const [dx, y, a, s] of [[-250, 676, 0.5, 0.8], [-206, 690, -0.9, 0.8], [220, 672, 1.2, 0.86], [262, 690, -0.5, 0.8], [300, 684, 0.2, 0.76], [186, 694, 1.7, 0.8]] as const) placed(pen, x + dx, y, a, s, () => { pen.transform(1, 0, 0.3, 0.5, 0, 0); pen.drawImage(sheet, -SHEET.w / 2, -SHEET.h / 2, SHEET.w, SHEET.h); });
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.copier), random = randomSource(233), sheet = copy();
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#3c62c8", "#3457b4", "#1e3478"));
  b.rect(-1920, 560, 3840, 148, "#1a2a60"); b.rect(-1920, 560, 3840, 10, "#7a9af0"); b.rect(-1920, 570, 3840, 4, "#101a3c");
  // The same hand, in rows, taped by one corner each and no two of them straight.
  for (let row = 0; row < 4; row++) for (let k = 0; k < 28; k++) {
    if (random() < 0.06 + row * 0.05) continue;
    const x = -1900 + k * 138 + (row % 2) * 52 + random() * 12, y = 84 + row * 146 + random() * 14, a = (random() - 0.5) * (random() > 0.85 ? 0.7 : 0.16);
    if (y > 545) continue;
    placed(pen, x, y, a, 1, () => { b.rect(-SHEET.w / 2 + 5, -SHEET.h / 2 + 7, SHEET.w, SHEET.h, "#0e173c80"); pen.drawImage(sheet, -SHEET.w / 2, -SHEET.h / 2, SHEET.w, SHEET.h); b.rect(-15, -SHEET.h / 2 - 7, 30, 13, "#f0d878b0"); });
  }
  dusk(pen, "12 18 44", { x: BOX.x + 40, y: 400, w: 330, h: 260 }, { top: 0.66, low: 0.24, side: 0.1, most: 0.89 });
  b.glow(BOX.x + 60, 380, 420, 300, `${signal}38`);
  machine(b, pen, sheet);
  b.rect(-1920, 650, BOX.x - 320 + 1920, 58, b.shade(650, FLOOR, `${deep}00`, `${deep}80`));
}

export const copier: Room = {
  wall,
  tints: { carpet: "#4a5a94", dark: "#10183a", lamp: signal, sheet: "#dfe6ea" },
  // Office carpet in squares; copies all over it, one by one, thickest by the machine.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(1.4,1.05); float odd = mod(floor(at.x)+floor(at.y),2.), pile = fract(sin(dot(floor(pos*vec2(40.,52.)),vec2(12.99,78.2)))*437.5);
    vec3 color = mix(dark, carpet, .5+.2*odd+.24*pile) * (.07 + .13*near);
    float from = pos.x - ${(BOX.x / 100).toFixed(2)}, down = pos.y + 6.;
    color += lamp * .13 * exp(-pow(from*.4,2.)) * exp(-.5*down);
    for (int layer = 0; layer < 2; layer++) {
      float n = float(layer); vec2 cell = pos/vec2(1.5,1.3) + n*vec2(.43,.57), id = floor(cell); float own = fract(sin(dot(id+n*7.,vec2(12.99,78.2)))*437.5), more = fract(own*91.7);
      vec2 in_ = (fract(cell)-.5-.16*vec2(more-.5,own-.5))*vec2(1.5,1.3); float turn = 6.28*own; in_ = mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*in_;
      float there = step(own, .62*exp(-pow((id.x*1.5-n*.6-${(BOX.x / 100).toFixed(2)}+.7)*.2,2.)));
      float paper = (1.-smoothstep(.27,.285,abs(in_.x)))*(1.-smoothstep(.36,.375,abs(in_.y)))*there;
      float hand = 1.-smoothstep(.12,.14,length(in_*vec2(1.,.8)-vec2(0.,.06)));
      color = mix(color, sheet*(.05+.1*near)*(1.-.7*hand), paper);
    }
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const { x, half, top } = BOX;
    // Its lamp goes along under the glass and back; when it has got there, one more sheet is on its way out.
    const bar = patch({ x: x - 60, y: top - 60, w: 120, h: 100 }, 2, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    const next = patch({ x: x + half + 4, y: 488, w: 104, h: 14 }, 2.2, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(208, 28, (pen) => { pen.fillStyle = "#141a2c"; pen.fillRect(0, 0, 208, 28); pen.fillStyle = "#f2f4ee"; pen.fillRect(4, 4, 200, 20); }) }));
    const glow = patch({ x: x - 330, y: 160, w: 760, h: 480 }, 3, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      const t = (time * 0.34 + 0.3) % 1, go = t < 0.5 ? t * 2 : 2 - t * 2, at = x - half + 40 + (half * 2 - 80) * go;
      bar.position.x = at / 100;
      bar.material.opacity = 0.9;
      const out = Math.min(1, Math.max(0, (t - 0.5) * 3));
      next.scale.set((104 * Math.max(0.02, out)) / 100, 0.14, 1);
      next.rotation.z = 0.23;
      next.position.x = (x + half + 2 + 50 * out) / 100;
      next.position.y = (540 - (506 - 12 * out)) / 100;
      glow.position.x = (at * 0.4 + (x + 50) * 0.6) / 100;
      glow.material.opacity = 0.13 + 0.04 * go;
    };
  },
};
