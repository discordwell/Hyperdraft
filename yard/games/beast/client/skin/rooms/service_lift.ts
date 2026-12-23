import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, dusk } from "./strokes.ts";

// The Service Lift (2026-12-23): an iron tower with a car in it no larger than a cupboard, up through every floor of the block.
// On each landing stands something he would like. It climbs as far as it is pushed, never quite to the next of them, and comes down.

const { deep, light, signal } = ROOM_INKS.service_lift;

/** The tower: its two posts; the car in it, and how low and high its floor goes; the landings, by their floor. */
const TOWER = { x0: 208, x1: 532 } as const, MID = (TOWER.x0 + TOWER.x1) / 2, CAR = { w: 268, h: 232, low: 552, high: 494 } as const, LANDINGS = [252, 480] as const;

function bricks(b: Brush, pen: Pen, random: () => number): void {
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#8a96a4", "#a4aeb8", "#5e6874"));
  pen.fillStyle = "#3a445250";
  pen.beginPath();
  for (let y = 0, row = 0; y < FLOOR; y += 30, row++) { pen.rect(-1920, y, 3840, 2.5); for (let x = -1920 + (row % 2) * 38; x < 1920; x += 76) pen.rect(x, y, 2.5, 30); }
  pen.fill();
  for (let k = 0; k < 70; k++) { const row = Math.floor(random() * 23); b.rect(-1917 + (row % 2) * 38 + Math.floor(random() * 50) * 76, row * 30 + 3, 73, 27, random() > 0.5 ? "#e8f0f838" : "#2c364438"); }
}
/** A landing: iron plate and rail, from the wall's far left to the tower, and on from it. */
function landing(b: Brush, pen: Pen, y: number): void {
  for (const [x0, x1] of [[-1920, TOWER.x0 - 12], [TOWER.x1 + 12, 1920]] as const) {
    b.rect(x0, y, x1 - x0, 20, "#141a22"); b.rect(x0, y + 2, x1 - x0, 7, "#d86a3c"); b.rect(x0, y + 9, x1 - x0, 7, "#7a3422");
    for (const dy of [-104, -56]) { b.rect(x0, y + dy, x1 - x0, 9, "#141a22"); b.rect(x0, y + dy + 2, x1 - x0, 4, "#b85430"); }
    pen.fillStyle = "#141a22"; pen.beginPath();
    for (let x = x0 < 0 ? x1 - 8 : x0; x0 < 0 ? x > x0 : x < x1; x += x0 < 0 ? -128 : 128) pen.rect(x, y - 104, 9, 104);
    pen.fill();
    for (let x = x0 < 0 ? x1 - 60 : x0 + 40; x0 < 0 ? x > x0 : x < x1; x += x0 < 0 ? -384 : 384) b.shape("#141a22", [x, y + 20], [x + 20, y + 20], [x + 8, y + 74]);
  }
}
/** What he wants: a wrapped one, a cup, a bag with a coin's shape on it, a card larger than a card. */
function wants(b: Brush, pen: Pen): void {
  // On the upper landing, a present and a cup; on the lower, a bag and a record.
  const [up, low] = LANDINGS;
  b.rect(620, up - 88, 106, 88, "#141a22"); b.rect(625, up - 83, 96, 80, "#c84a7a"); b.rect(664, up - 83, 18, 80, "#ffe0a0"); b.form("#ffe0a0", "M0 0C-34 -34 -44 -4 0 0C34 -34 44 -4 0 0Z", 673, up - 84, 1, ["#141a22", 5]);
  b.form("#ffc84a", "M-34 -92H34C34 -52 20 -34 9 -30V-14H24V0H-24V-14H-9V-30C-20 -34 -34 -52 -34 -92Z", 96, up, 1, ["#141a22", 6]);
  for (const s of [-1, 1]) { pen.strokeStyle = "#141a22"; pen.lineWidth = 11; pen.beginPath(); pen.arc(96 + s * 38, up - 70, 15, 0, TAU); pen.stroke(); pen.strokeStyle = "#ffc84a"; pen.lineWidth = 5; pen.stroke(); }
  b.form("#7a9a6a", "M-20 -84C-14 -92 14 -92 20 -84L14 -70C48 -50 54 -6 40 0H-40C-54 -6 -48 -50 -14 -70Z", 676, low, 1, ["#141a22", 6]); b.oval(676, low - 32, 15, 15, "#ffc84a");
  b.form("#4a6ab0", "M-46 -104H46V0H-46Z", 80, low, 1, ["#141a22", 6]); b.form("#ffe0a0", "M0 -84L10 -62L34 -60L16 -44L22 -20L0 -34L-22 -20L-16 -44L-34 -60L-10 -62Z", 80, low, 1);
}

/** The tower's own iron: posts, rings at each floor, crosses between them. `front`: its near side, thinner. */
function iron(b: Brush, pen: Pen, x0: number, x1: number, front: boolean): void {
  const ink = "#1c0f10", face = front ? "#f0683a" : "#7a3422", w = front ? 7 : 6;
  for (const [c, more] of [[ink, 7], [face, 0]] as const) {
    pen.strokeStyle = c; pen.lineWidth = w + more; pen.beginPath();
    for (let y = -20; y < FLOOR; y += 114) { pen.moveTo(x0, y); pen.lineTo(x1, y + 114); pen.moveTo(x1, y); pen.lineTo(x0, y + 114); }
    pen.stroke();
  }
  if (!front) return;
  for (const x of [x0, x1]) { b.rect(x - 17, -10, 34, FLOOR + 10, ink); b.rect(x - 12, -10, 24, FLOOR + 10, b.across(x - 12, x + 12, "#ff9a68", "#d8502c", "#8a2c1c")); }
  for (const y of [...LANDINGS, FLOOR - 16]) { b.rect(x0 - 22, y - 4, x1 - x0 + 44, 28, ink); b.rect(x0 - 17, y, x1 - x0 + 34, 18, b.shade(y, y + 18, "#ff9a68", "#a83a24")); }
}
/** The car, from its top left at 0,0: a lamp in its roof, tin walls, a rail, a stool somebody sat on. */
function car(b: Brush): void {
  const { w, h } = CAR;
  b.round(0, 0, w, h, 8, "#1c1210");
  b.rect(8, 20, w - 16, h - 38, b.shade(20, h, "#fffbe0", "#ffe8a8", "#e8b868"));
  for (let x = 34; x < w - 16; x += 34) b.rect(x, 20, 3, h - 38, "#b8884860");
  b.shape("#c8985060", [8, 20], [38, 20], [38, h - 44], [8, h - 18]); b.shape("#c8985060", [w - 8, 20], [w - 38, 20], [w - 38, h - 44], [w - 8, h - 18]);
  b.rect(38, 128, w - 76, 8, "#8a5a30"); b.rect(38, 128, w - 76, 3, "#fff4d0");
  b.rect(6, 6, w - 12, 13, "#d8502c"); b.round(w / 2 - 44, 19, 88, 11, 5, "#ffffff");
  b.rect(6, h - 19, w - 12, 13, "#d8502c"); b.rect(6, h - 19, w - 12, 4, "#ffb088");
  b.round(150, 170, 54, 10, 4, "#6a3c20"); for (const x of [156, 192]) b.rect(x, 178, 6, 36, "#6a3c20");
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.service_lift), random = randomSource(163);
  bricks(b, pen, random);
  for (const y of LANDINGS) landing(b, pen, y);
  wants(b, pen);
  dusk(pen, "13 17 25", { x: MID, y: 420, w: 330, h: 330 }, { top: 0.48, low: 0.38, side: 0.16, most: 0.89 });
  b.rect(TOWER.x0, 0, TOWER.x1 - TOWER.x0, FLOOR, b.shade(0, FLOOR, "#120e14", "#1e181e", "#120e14"));
  iron(b, pen, TOWER.x0 + 40, TOWER.x1 - 40, false);
  b.glow(MID, 430, 420, 330, `${signal}30`);
  b.rect(-1920, 620, 3840, 88, b.shade(620, FLOOR, `${deep}00`, `${deep}90`));
}

export const service_lift: Room = {
  wall,
  tints: { stone: "#7a8694", gap: "#0d1119", lamp: light },
  // Flags; the tower's crosses lie on them, long, in the car's light.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(1.7,1.15); at.x += .5*mod(floor(at.y),2.); vec2 cell = fract(at)-.5;
    float own = fract(sin(dot(floor(at),vec2(12.99,78.2)))*437.5), seam = min(line(cell.x,.006) + line(cell.y,.012), 1.);
    vec3 color = mix(stone*(.78+.3*own), gap, .8*seam) * (.07 + .13*near);
    float down = pos.y + 6., from = (pos.x - ${(MID / 100).toFixed(2)}) / (1.+.24*down);
    float lit = (1.-smoothstep(1.2,1.7,abs(from))) * exp(-.4*down), bar = min(abs(fract(from*.62+down*.4)-.5), abs(fract(from*.62-down*.4)-.5));
    color += lamp * .15 * lit * smoothstep(.02,.08,bar);
    color += shine(pos, vec2(.012,.05)) * .1;
    return color * (.92+.14*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const paper = (w: number, h: number, draw: (b: Brush, pen: Pen) => void) => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(w, h, (pen) => draw(brush(pen, ROOM_INKS.service_lift), pen)) });
    const { w, h, low, high } = CAR, room = { x: TOWER.x0 - 26, w: TOWER.x1 - TOWER.x0 + 52 };
    const ropes = patch({ x: MID - 12, y: -10, w: 24, h: 330 }, 1, paper(24, 200, (b) => { for (const x of [3, 15]) { b.rect(x, 0, 7, 200, "#0c0a0e"); b.rect(x + 2, 0, 3, 200, "#a89a90"); } }));
    const cabin = patch({ x: MID - w / 2, y: low - h, w, h }, 2, paper(w, h, (b) => car(b)));
    patch({ x: room.x, y: 0, w: room.w, h: FLOOR }, 3, paper(room.w, FLOOR, (b, pen) => iron(b, pen, 26, room.w - 26, true)));
    const glow = patch({ x: MID - 380, y: 0, w: 760, h: 640 }, 4, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      // Up by three pushes, a moment there, and down again of its own weight.
      const t = (time * 0.12) % 1, push = t * 5, up = t < 0.6 ? (Math.floor(push) + Math.min(1, (push % 1) * 2.6)) / 3 : t < 0.7 ? 1 : Math.max(0, 1 - ((t - 0.7) / 0.16) ** 2), foot = low - (low - high) * up;
      cabin.position.y = (540 - foot + h / 2) / 100;
      const long = foot - h + 10;
      ropes.scale.y = long / 100;
      ropes.position.y = (540 + 10 - long / 2) / 100;
      glow.position.y = (540 - foot + h / 2) / 100;
      glow.material.opacity = 0.1 + 0.01 * Math.sin(time * 2.1);
    };
  },
};
