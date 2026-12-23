import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, dusk, placed } from "./strokes.ts";

// Feeding Time (2026-12-23): the block's kitchen. The guard who feeds them has nodded off, and nobody has turned the gas down:
// the big pot is boiling over, and what they get for breakfast is getting out by itself.

const { deep, light, signal } = ROOM_INKS.kitchen;

/** The pot: the middle of its foot, half its width, how tall; the range it stands on. */
const POT = { x: 884, foot: 452, half: 172, tall: 212 } as const, RANGE = { x0: 540, x1: 1270, top: 470 } as const;
const RIM = POT.foot - POT.tall;

function tiles(b: Brush, pen: Pen, random: () => number): void {
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#c4848c", "#d8979a", "#8a5660"));
  pen.fillStyle = "#6a344280";
  pen.beginPath();
  for (let y = 0, row = 0; y < FLOOR; y += 44, row++) { pen.rect(-1920, y, 3840, 3); for (let x = -1920 + (row % 2) * 44; x < 1920; x += 88) pen.rect(x, y, 3, 44); }
  pen.fill();
  for (let k = 0; k < 60; k++) { const row = Math.floor(random() * 15); b.rect(-1917 + (row % 2) * 44 + Math.floor(random() * 43) * 88, row * 44 + 3, 85, 41, random() > 0.5 ? "#ffe0dc30" : "#4a202c30"); }
}
/** Pans on their hooks, from the largest to one for an egg; ladles after them. */
function pans(b: Brush, pen: Pen): void {
  const y = 118;
  b.rect(-1920, y - 14, 2300, 16, "#2a121a"); b.rect(-1920, y - 11, 2300, 8, "#b8a0a0");
  for (let k = 0, x = -1840; k < 13; k++) {
    const r = 92 - (k % 7) * 11;
    pen.strokeStyle = "#2a121a"; pen.lineWidth = 9; pen.lineCap = "round";
    b.stroke("#2a121a", 13, [x + r, y - 4], [x + r, y + 74]); b.stroke("#a88890", 6, [x + r, y - 2], [x + r, y + 74]);
    pen.fillStyle = "#2a121a"; pen.beginPath(); pen.arc(x + r, y + 66 + r, r + 5, 0, TAU); pen.fill();
    pen.fillStyle = b.across(x, x + r * 2, k % 3 === 1 ? "#d88a58" : "#9a8890", k % 3 === 1 ? "#8a4a2c" : "#5c4a54"); pen.beginPath(); pen.arc(x + r, y + 66 + r, r, 0, TAU); pen.fill();
    pen.strokeStyle = "#2a121a50"; pen.lineWidth = 5; pen.beginPath(); pen.arc(x + r, y + 66 + r, r * 0.74, 0, TAU); pen.stroke();
    x += r * 2 + 26;
  }
}
/** The bowls it goes into, on their shelf: each its own size, and one of them a bath. */
function bowls(b: Brush): void {
  const y = 520;
  b.rect(-1860, y, 2120, 20, "#2a121a"); b.rect(-1860, y + 2, 2120, 12, "#c89a90");
  for (const [x, w, h, c] of [[-1660, 150, 74, "#7fa0b8"], [-1440, 76, 40, "#d8c070"], [-1270, 210, 108, "#b8c4c8"], [-1010, 56, 30, "#c86a5a"], [-900, 34, 20, "#7fa0b8"], [-90, 120, 60, "#d8c070"], [80, 190, 96, "#8aa88a"]] as const) {
    b.form("#2a121a", `M${-w / 2 - 5} ${-h - 5}H${w / 2 + 5}C${w / 2} ${-h * 0.2} ${w * 0.3} 0 ${w * 0.2} 2H${-w * 0.2}C${-w * 0.3} 0 ${-w / 2} ${-h * 0.2} ${-w / 2 - 5} ${-h - 5}Z`, x, y, 1);
    b.form(b.across(-w / 2, w / 2, c, "#4a3440"), `M${-w / 2} ${-h}H${w / 2}C${w / 2 - 4} ${-h * 0.24} ${w * 0.28} -3 ${w * 0.18} -3H${-w * 0.18}C${-w * 0.28} -3 ${-w / 2 + 4} ${-h * 0.24} ${-w / 2} ${-h}Z`, x, y, 1);
  }
}

/** The range: enamel, its doors, its rail with a cloth on it, the ring that burns. */
function range(b: Brush, pen: Pen): void {
  const { x0, x1, top } = RANGE;
  b.round(x0 - 8, top - 8, x1 - x0 + 16, FLOOR - top + 8, 10, "#1c0c14");
  b.round(x0, top, x1 - x0, FLOOR - top - 14, 8, b.shade(top, FLOOR, "#e8ddd4", "#b8a8a4", "#7a6a6c"));
  b.rect(x0, top, x1 - x0, 14, "#3a2630"); b.rect(x0, top + 14, x1 - x0, 3, "#ffffff80");
  for (const [x, w] of [[x0 + 26, 208], [x0 + 260, 208], [x0 + 494, 208]] as const) { b.round(x, top + 78, w, 134, 10, "#2a1a22"); b.round(x + 5, top + 83, w - 10, 124, 8, b.shade(top + 83, top + 207, "#d8ccc6", "#9a8a8a")); b.round(x + 20, top + 96, w - 40, 11, 5, "#5a484e"); }
  for (let k = 0; k < 7; k++) { const x = x0 + 70 + k * 98; b.oval(x, top + 44, 17, 17, "#2a1a22"); b.oval(x, top + 43, 13, 13, k === 3 ? "#e85a3c" : "#6a585e"); b.rect(x - 2, top + 31, 4, 13, "#f4ecea"); }
  // The flame, all round under the pot.
  for (const [n, r, h, c] of [[15, POT.half + 4, 40, "#2f6af0"], [15, POT.half - 4, 30, "#58b0ff"], [13, POT.half - 14, 18, "#dff6ff"]] as const) {
    pen.fillStyle = c; pen.beginPath();
    for (let k = 0; k < n; k++) { const x = POT.x - r + (k / (n - 1)) * r * 2, tall = h * (0.7 + 0.5 * Math.abs(Math.sin(k * 2.3))), lean = (x - POT.x) * 0.06; pen.moveTo(x - 11, top); pen.quadraticCurveTo(x - 9, top - tall * 0.5, x + lean, top - tall); pen.quadraticCurveTo(x + 9, top - tall * 0.5, x + 11, top); pen.closePath(); }
    pen.fill();
  }
  for (const dx of [-150, -50, 50, 150]) b.rect(POT.x + dx - 7, POT.foot - 2, 14, 20, "#1c0c14");
}
/** The pot, and what comes over its rim. */
function pot(b: Brush, pen: Pen): void {
  const { x, foot, half } = POT;
  for (const s of [-1, 1]) { pen.strokeStyle = "#1c0c14"; pen.lineWidth = 24; pen.beginPath(); pen.ellipse(x + s * (half + 6), RIM + 74, 32, 26, 0, 0, TAU); pen.stroke(); pen.strokeStyle = "#c8845c"; pen.lineWidth = 11; pen.stroke(); }
  b.round(x - half - 7, RIM - 4, half * 2 + 14, foot - RIM + 10, 26, "#1c0c14");
  b.round(x - half, RIM, half * 2, foot - RIM, 22, b.across(x - half, x + half, "#8a4a30", "#f0a874", "#c87850", "#7a3c28", "#4c2220"));
  b.shape(b.shade(foot - 70, foot, "#4a8af000", "#4a9aff90"), [x - half + 4, foot - 70], [x + half - 4, foot - 70], [x + half - 16, foot - 2], [x - half + 16, foot - 2]);
  for (const dy of [34, 160]) b.rect(x - half + 2, RIM + dy, half * 2 - 4, 6, "#5a2c2060");
  b.round(x - half - 12, RIM - 14, half * 2 + 24, 24, 11, "#1c0c14"); b.round(x - half - 7, RIM - 10, half * 2 + 14, 14, 7, b.across(x - half, x + half, "#c87850", "#ffd0a0", "#8a4a30"));
  // Porridge: green, and in no hurry.
  for (const [grow, color] of [[5, "#1c2c14"], [0, "#b4d848"]] as const) {
    pen.fillStyle = color; pen.beginPath();
    pen.moveTo(x - half + 6 - grow, RIM - 10);
    pen.bezierCurveTo(x - half + 6 - grow, RIM - 40 - grow, x + half - 6 + grow, RIM - 40 - grow, x + half - 6 + grow, RIM - 10);
    for (const [at, w, long] of [[126, 22, 74], [84, 16, 38], [38, 26, 126], [-14, 15, 46], [-62, 24, 92], [-118, 28, 168], [-152, 12, 58]] as const) { pen.lineTo(x + at + w + grow, RIM + 8); pen.lineTo(x + at + w * 0.7 + grow, RIM + long); pen.arc(x + at, RIM + long, w * 0.78 + grow, 0, Math.PI); pen.lineTo(x + at - w - grow, RIM + 8); }
    pen.closePath(); pen.fill();
  }
  for (const [at, y, l] of [[-126, 20, 110], [30, 16, 74], [118, 14, 40], [-68, 18, 48]] as const) b.stroke("#f0ffa8", 6, [x + at, RIM + y], [x + at - 1, RIM + y + l]);
  b.oval(x - 130, RANGE.top + 2, 54, 7, "#1c2c14"); b.oval(x - 130, RANGE.top, 48, 6, "#b4d848");
}
/** The lid, by the middle of its rim at 0,0; a ladle is caught under it. */
function lid(b: Brush): void {
  const h = POT.half - 4;
  b.form("#1c0c14", `M${-h - 7} 8C${-h * 0.9} -52 ${-h * 0.4} -70 0 -70C${h * 0.4} -70 ${h * 0.9} -52 ${h + 7} 8Z`, 0, 0, 1);
  b.form(b.across(-h, h, "#8a4a30", "#ffc090", "#c87850", "#5a2c22"), `M${-h} 2C${-h * 0.86} -48 ${-h * 0.4} -63 0 -63C${h * 0.4} -63 ${h * 0.86} -48 ${h} 2Z`, 0, 0, 1);
  b.round(-26, -94, 52, 34, 14, "#1c0c14"); b.round(-20, -89, 40, 23, 10, "#4a3038"); b.stroke("#ffe8d0", 6, [-h * 0.66, -30], [-h * 0.34, -48]);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.kitchen), random = randomSource(157);
  tiles(b, pen, random);
  pans(b, pen);
  bowls(b);
  // The hood over the range, black with years of it.
  b.shape("#1c0c14", [RANGE.x0 + 90, -10], [RANGE.x1 - 90, -10], [RANGE.x1 + 34, 92], [RANGE.x0 - 34, 92]);
  b.shape(b.shade(0, 90, "#5a444c", "#8a747a"), [RANGE.x0 + 98, -10], [RANGE.x1 - 98, -10], [RANGE.x1 + 20, 84], [RANGE.x0 - 20, 84]);
  dusk(pen, "28 11 20", { x: POT.x, y: 330, w: 400, h: 290 }, { top: 0.5, low: 0.38, side: 0.13, most: 0.89 });
  b.glow(POT.x, 330, 470, 310, `${light}34`);
  range(b, pen);
  b.form(b.shade(RANGE.top + 20, FLOOR, "#1c0c1420", "#1c0c14a0"), `M${RANGE.x0} ${RANGE.top + 20}H${RANGE.x1}V${FLOOR}H${RANGE.x0}Z`, 0, 0, 1);
  pot(b, pen);
  b.glow(POT.x, POT.foot + 8, 260, 70, "#4a9aff70");
  b.rect(-1920, 620, 3840, 88, b.shade(620, FLOOR, `${deep}00`, `${deep}90`));
}

export const kitchen: Room = {
  wall,
  tints: { tile: "#a87a80", gap: "#1c0c14", lamp: light, gas: "#4a9aff" },
  // Quarry tiles, laid square, greasy.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(.78,.74), cell = fract(at)-.5;
    float own = fract(sin(dot(floor(at),vec2(12.99,78.2)))*437.5), seam = min(line(cell.x,.014) + line(cell.y,.024), 1.);
    vec3 color = mix(tile*(.74+.4*own), gap, .75*seam) * (.07 + .13*near);
    float from = pos.x - ${(POT.x / 100).toFixed(2)}, down = pos.y + 6.;
    color += lamp * .07 * exp(-pow(from*.3,2.)) * exp(-.42*down) + gas * .05 * exp(-pow(from*.42,2.)) * exp(-.9*down);
    color += shine(pos, vec2(.03,.08)) * .16;
    return color * (.94+.1*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const W = POT.half * 2 + 30, H = 116, top = patch({ x: POT.x - W / 2, y: RIM - 30 - H + 14, w: W, h: H }, 2, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(W, H, (pen) => placed(pen, W / 2, H - 14, 0, 1, () => lid(brush(pen, ROOM_INKS.kitchen)))) }));
    const steam = [0, 1, 2].map((k) => ({ k, mesh: patch({ x: POT.x - 90, y: 60, w: 180, h: 180 }, 3 + k * 0.1, new THREE.MeshBasicMaterial({ map: soft, color: "#f4ffd8", transparent: true, depthWrite: false })) }));
    const flame = patch({ x: POT.x - 260, y: POT.foot - 60, w: 520, h: 130 }, 4, new THREE.MeshBasicMaterial({ map: soft, color: "#4a9aff", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    const glow = patch({ x: POT.x - 380, y: 20, w: 760, h: 620 }, 4.1, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      // It lifts its lid at one side, and lets it down, and lifts it at the other.
      const t = (time * 1.7) % 1, turn = Math.floor(time * 1.7) % 3 - 1, lift = Math.sin(Math.min(1, t * 1.6) * Math.PI);
      top.rotation.z = 0.035 + 0.05 * turn * lift;
      top.position.y = (540 - (RIM - 30 - H / 2 + 14) + 15 * lift) / 100;
      for (const { k, mesh } of steam) { const u = (time * 0.22 + k / 3) % 1; mesh.position.set((POT.x + (k - 1) * 90 + 30 * Math.sin(u * 4 + k)) / 100, (540 - (RIM - 40 - 170 * u)) / 100, mesh.position.z); mesh.scale.set(1.2 + 1.2 * u, 1.2 + 1.2 * u, 1); mesh.material.opacity = 0.16 * Math.sin(u * Math.PI); }
      flame.material.opacity = 0.34 + 0.08 * Math.sin(time * 11) * Math.sin(time * 3.7);
      glow.material.opacity = 0.09 + 0.02 * lift;
    };
  },
};
