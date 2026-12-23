import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, dusk } from "./strokes.ts";

// The Mask (2026-12-23): the guardroom. They have pushed the lockers back and hung a curtain on the washing line, and put out the
// chairs, and one of them held the lamp: whoever had it on stood in that round of light. Nobody stands in it now.

const { deep, light, signal } = ROOM_INKS.curtain;

/** The round of light: its middle, how large. The line the curtain hangs on. */
const SPOT = { x: 140, y: 392, r: 218 } as const, LINE = 96;
const sag = (x: number): number => LINE + 22 * Math.sin(((((x + 1920) % 960) + 960) % 960) / 960 * Math.PI);

/** The curtain, in three pieces that never belonged together, sewn: its folds, its patches, its hem. */
function cloth(b: Brush, pen: Pen, random: () => number): void {
  b.rect(-1920, 0, 3840, 1080, b.shade(0, 200, "#241a24", "#3c2a34"));
  // The guardroom over it: a pipe, the tops of the lockers.
  b.rect(-1920, 34, 3840, 22, "#15101a"); b.rect(-1920, 38, 3840, 7, "#6c5860");
  const foot = 690, fold = (x: number): number => foot + 9 * Math.sin(x * 0.041);
  const outline = (): void => { pen.beginPath(); pen.moveTo(-1920, foot); for (let x = -1920; x <= 1920; x += 20) pen.lineTo(x, sag(x) + 14 + 7 * Math.abs(Math.sin((x + 20) * 0.0327))); for (let x = 1920; x >= -1920; x -= 20) pen.lineTo(x, fold(x)); pen.closePath(); };
  outline(); pen.fillStyle = b.shade(LINE, foot, "#d8384c", "#c42c42", "#8a1c34"); pen.fill(); pen.save(); outline(); pen.clip();
  for (let x = -1920, k = 0; x < 1920; k++) { const w = 38 + random() * 34; b.shape(b.across(x, x + w, "#5c0f2600", "#5c0f26d0", "#5c0f2620"), [x, 0], [x + w, 0], [x + w + 8, 720], [x - 4, 720]); b.shape("#ff8a8a40", [x + w - 3, 0], [x + w + 6, 0], [x + w + 13, 720], [x + w + 2, 720]); x += w + 22 + random() * 26; }
  // Two blankets let in where it was too short, and patches.
  for (const [x, y, w, h, c] of [[-1240, 470, 250, 260, "#5c6a88"], [820, 420, 300, 300, "#5c6a88"], [-760, 260, 96, 110, "#d8a048"], [560, 250, 84, 92, "#6c8a5c"], [1360, 190, 110, 100, "#d8a048"]] as const) {
    b.rect(x, y, w, h, `${c}c0`); pen.strokeStyle = "#ffe8c8c0"; pen.lineWidth = 4; pen.setLineDash([13, 10]); pen.strokeRect(x + 8, y + 8, w - 16, h - 16); pen.setLineDash([]);
  }
  b.rect(-1920, 660, 3840, 8, "#f0b858"); b.rect(-1920, 672, 3840, 4, "#f0b858");
  pen.restore();
  pen.strokeStyle = "#15101a"; pen.lineWidth = 9; pen.beginPath(); for (let x = -1920; x <= 1920; x += 24) pen.lineTo(x, sag(x)); pen.stroke(); pen.strokeStyle = "#e8dcc0"; pen.lineWidth = 4; pen.stroke();
  for (let x = -1896; x < 1920; x += 96) { b.round(x - 6, sag(x) - 13, 12, 36, 4, "#15101a"); b.round(x - 3, sag(x) - 10, 6, 30, 2, "#e8b868"); }
}
/** The chairs, from behind, in their row; one is down. */
function chairs(b: Brush, pen: Pen): void {
  const ink = "#120a14";
  for (const [x, down] of [[-1330, 0], [-1130, 0], [-930, 0], [-240, 0], [-60, 0], [390, 1], [760, 0], [960, 0], [1390, 0], [1580, 0]] as const) {
    pen.save(); pen.translate(x, FLOOR + 2); if (down) { pen.translate(20, -34); pen.rotate(1.45); }
    for (const [w, c] of [[17, ink], [8, "#5c4a5c"]] as const) { for (const s of [-1, 1]) b.stroke(c, w, [s * 46, 0], [s * 40, -166]); b.stroke(c, w, [-44, -30], [44, -30]); }
    b.round(-52, -92, 104, 20, 7, ink); b.round(-46, -88, 92, 11, 4, "#7c647c"); b.round(-46, -172, 92, 52, 10, ink); b.round(-40, -166, 80, 40, 7, "#6c566c"); pen.restore();
  }
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.curtain), random = randomSource(227), { x, y, r } = SPOT;
  cloth(b, pen, random);
  dusk(pen, "22 9 22", { x, y, w: 270, h: 250 }, { top: 0.58, low: 0.3, side: 0.12, most: 0.88 });
  chairs(b, pen);
  // The light, with the edge a lamp has through a tin; its beam comes down from the left, behind the chairs.
  pen.save(); pen.globalCompositeOperation = "lighter";
  pen.save(); pen.beginPath(); pen.rect(-1920, 0, 3840, FLOOR); pen.arc(x, y, r, 0, TAU); pen.clip("evenodd");
  b.shape(b.across(-1500, x, `${light}00`, `${light}22`), [-1500, -60], [-1440, -90], [x + 84, y - r + 14], [x - 84, y + r - 14]); pen.restore();
  pen.fillStyle = "#a8804858"; pen.beginPath(); pen.arc(x, y, r, 0, TAU); pen.fill(); pen.fillStyle = "#c8a06434"; pen.beginPath(); pen.arc(x - 6, y - 6, r - 18, 0, TAU); pen.fill(); pen.restore();
  b.glow(x, y, r + 130, r + 130, `${signal}20`);
  b.rect(-1920, 650, 3840, 58, b.shade(650, FLOOR, `${deep}00`, `${deep}90`));
}

export const curtain: Room = {
  wall,
  tints: { board: "#8a6450", gap: "#170b14", lamp: light },
  // Boards, seen along, with chalk crosses to stand on; the light's lower edge lies on them.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float across_ = pos.x / (pos.y + 13.) * 15.; float own = fract(sin(floor(across_*1.4)*78.2)*437.5), seam = line(fract(across_*1.4)-.5,.02);
    vec3 color = mix(board*(.66+.5*own), gap, .85*seam) * (.07 + .13*near);
    vec2 to = vec2(pos.x - ${(SPOT.x / 100).toFixed(2)}, (pos.y + 5.2)*1.9);
    color += lamp * .13 * (1.-smoothstep(1.9,2.3,length(to)));
    vec2 chalk = abs(vec2(to.x, to.y*.55)); float mark = (1.-smoothstep(.03,.06,abs(chalk.x-chalk.y))) * (1.-step(.3,chalk.x));
    color += .1 * mark;
    color += shine(pos, vec2(.02,.05)) * .1;
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, soft }) {
    // Whoever held the lamp has put it down on something that is not steady; dust goes through its beam.
    const { x, y, r } = SPOT, spot = patch({ x: x - r * 1.5, y: y - r * 1.5, w: r * 3, h: r * 3 }, 1, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    const dust = Array.from({ length: 8 }, (_, k) => ({ k, mesh: patch({ x, y, w: 10, h: 10 }, 2 + k * 0.05, new THREE.MeshBasicMaterial({ map: soft, color: "#fff4d8", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })) }));
    return (time) => {
      spot.position.x = (x + 7 * Math.sin(time * 1.7)) / 100; spot.position.y = (540 - y + 4 * Math.sin(time * 2.3)) / 100;
      spot.material.opacity = 0.1;
      for (const { k, mesh } of dust) { const t = (time * 0.05 + k * 0.29) % 1; mesh.position.x = (x - 130 + 260 * ((k * 0.37) % 1) + 30 * Math.sin(time * 0.5 + k)) / 100; mesh.position.y = (540 - (y - 150 + 300 * t)) / 100; mesh.material.opacity = 0.7 * Math.sin(t * Math.PI); }
    };
  },
};
