import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, disc, dusk } from "./strokes.ts";
import { night } from "./yard.ts";

// The Kennels (2026-12-23): six runs for the Site's six dogs, every gate hanging open. At the end of the row there is a seventh,
// knocked together out of pallets, higher than the rest, and the heat lamp is on in it. Something in there wags.

const { deep, light, signal } = ROOM_INKS.kennels;

/** The six: the first one's left side, how far apart, their roof and their gates' top. */
const FIRST = -292, EVERY = 336, ROOF = 262, GATE = 318;
/** The seventh: its middle, its door's half width, its roof and its door's top; the lamp in it. */
const HIS = { x: -522, half: 146, roof: 112, top: 206 } as const;
const LAMP = { x: HIS.x + 34, y: 296 } as const;

/** Wire in a frame, leaning as a gate that swung open does: `far` is how far its free side stands from its hinge. */
function gate(pen: Pen, b: Brush, hinge: number, far: number, top: number, foot: number, drop: number): void {
  const x = (u: number): number => hinge + u * far, y0 = (u: number): number => top + u * drop, y1 = (u: number): number => foot + u * drop;
  pen.strokeStyle = "#7fa0ae80";
  pen.lineWidth = 2;
  pen.beginPath();
  for (let u = 0.12; u < 1; u += 0.125) { pen.moveTo(x(u), y0(u)); pen.lineTo(x(u), y1(u)); }
  for (let v = top + 24; v < foot; v += 24) { pen.moveTo(hinge, v); pen.lineTo(hinge + far, v + drop); }
  pen.stroke();
  b.stroke("#0b1826", 13, [x(0), y0(0)], [x(1), y0(1)], [x(1), y1(1)], [x(0), y1(0)], [x(0), y0(0)]);
  b.stroke("#8fb0bd", 7, [x(0), y0(0)], [x(1), y0(1)], [x(1), y1(1)], [x(0), y1(0)], [x(0), y0(0)]);
}

/** One of the six: block walls, a tin roof, the dark run, its bowl on its side or not, its gate as the dog left it. */
function run(b: Brush, pen: Pen, x: number, k: number): void {
  const w = EVERY - 30;
  b.rect(x - 15, ROOF + 26, EVERY, FLOOR - ROOF - 26, b.shade(ROOF, FLOOR, "#5f8290", "#33505f"));
  for (let y = ROOF + 60, row = 0; y < FLOOR; y += 36, row++) { b.rect(x - 15, y, 34, 3, "#1d3342"); b.rect(x + w - 19, y, 34, 3, "#1d3342"); }
  b.rect(x + 19, GATE - 20, w - 38, FLOOR - GATE + 20, b.shade(GATE, FLOOR, "#071019", "#0c1a26", "#142735"));
  b.shape("#203644", [x + 19, FLOOR], [x + 62, FLOOR - 40], [x + w - 62, FLOOR - 40], [x + w - 19, FLOOR]);
  if (k % 3 === 1) b.form("#8fb0bd", "M-26 0C-30 -30 -8 -40 6 -36C22 -30 24 -6 16 0Z", x + w / 2, FLOOR - 8, 1);
  else { b.form("#9dbcc8", "M-36 0L-28 -24H28L36 0Z", x + w / 2, FLOOR - 8, 1); b.oval(x + w / 2, FLOOR - 32, 28, 6, "#16283a"); }
  gate(pen, b, x + 19, -(78 + ((k * 31) % 40)), GATE, FLOOR - 14, 12);
  b.rect(x - 15, ROOF, EVERY, 30, b.shade(ROOF, ROOF + 30, "#a3c2cc", "#57798a", "#22394a"));
  for (let at = x - 12; at < x + EVERY - 20; at += 21) b.rect(at, ROOF, 5, 30, "#1d334266");
}

/** Boards from `x0` to `x1`, no two of one width or one tree, their ends uneven. */
function boards(b: Brush, random: () => number, x0: number, x1: number, top: number, foot: number, tones: readonly string[]): void {
  for (let x = x0; x < x1;) { const w = Math.min(x1 - x, 34 + random() * 26), up = random() * 16; b.rect(x, top - up, w - 3, foot - top + up, tones[Math.floor(random() * tones.length)]!); b.rect(x + 3, top - up + 8, 3, 3, "#20140e"); b.rect(x + w - 11, top - up + 8, 3, 3, "#20140e"); x += w; }
}

/** The tail's shadow on the boards at the back, from its root. */
const TAIL = "M-12 6C-14 -30 -34 -62 -36 -98C-38 -134 -14 -164 34 -176L16 -160L30 -154L6 -138L18 -128L-4 -112L10 -98L-6 -84L6 -66L0 -52C8 -32 13 -14 12 6Z";

function seventh(b: Brush, pen: Pen, random: () => number): void {
  const { x, half, roof, top } = HIS, out = half + 62;
  // The hole's own dark, and in it the lamp on the boards at the back.
  b.rect(x - out, roof + 20, 2 * out, FLOOR - roof - 20, "#120b0e");
  boards(b, random, x - half, x + half, top, FLOOR - 40, ["#b5563a", "#c4623e", "#a34a34"]);
  b.rect(x - half, top - 20, 2 * half, FLOOR - top, b.shade(top, FLOOR, "#14070aa0", "#14070a00", "#14070a30"));
  b.shape(b.shade(FLOOR - 44, FLOOR, "#8a3a2a", "#e08a52"), [x - half, FLOOR], [x - half + 46, FLOOR - 44], [x + half - 46, FLOOR - 44], [x + half, FLOOR]);
  pen.strokeStyle = "#ffc27a";
  pen.lineWidth = 3.4;
  pen.beginPath();
  for (let k = 0; k < 44; k++) { const at = x - half + 20 + random() * (2 * half - 70), y = FLOOR - 4 - random() * 32; pen.moveTo(at, y); pen.lineTo(at + 10 + random() * 26, y + (random() - 0.5) * 16); }
  pen.stroke();
  b.glow(LAMP.x, LAMP.y + 40, 230, 300, "#ff5a3a70");
  // A bowl for one that size.
  b.form("#3a2226", "M-76 0L-58 -52H58L76 0Z", x + 34, FLOOR - 4, 1);
  b.form("#c98a72", "M-60 -46L-66 -24H20L18 -46Z", x + 34, FLOOR - 4, 1);
  b.oval(x + 34, FLOOR - 56, 58, 11, "#1a0d10");
  // Its front: pallets, a door off something else for a side, and the doorway torn wider at the top.
  const front = ["#6d6350", "#7d6c4e", "#5a5a50", "#86754f", "#4f5b58"] as const;
  boards(b, random, x - out, x - half, roof + 40, FLOOR, front);
  boards(b, random, x + half, x + out, roof + 26, FLOOR, front);
  b.shape("#7a694c", [x - out - 6, top - 32], [x + out + 10, top - 50], [x + out + 10, top - 2], [x - out - 6, top + 10]);
  b.shape("#5f5a4c", [x - out + 8, roof + 34], [x + out - 4, roof + 22], [x + out - 4, top - 48], [x - out + 8, top - 32]);
  b.shape("#8c7a54", [x - half - 60, 500], [x - half + 4, 470], [x - half + 4, 500], [x - half - 60, 532]);
  for (const [px, py] of [[x - out + 10, top - 12], [x + out - 10, top - 26], [x - out + 30, top - 14], [x + out - 34, top - 24], [x - half - 48, 512], [x - half - 10, 490]] as const) disc(pen, px, py, 4, "#20140e");
  b.shape(b.shade(roof - 26, roof + 34, "#8fa7a4", "#4d6464"), [x - out - 38, roof + 32], [x - out - 24, roof + 6], [x + out + 22, roof - 24], [x + out + 40, roof + 6]);
  // The posts, clawed: four and four, higher up than the roofs of the others.
  for (const [px, py] of [[x + half + 20, 262], [x + half + 26, 372], [x - half - 40, 300]] as const) for (let k = 0; k < 4; k++) { b.stroke("#1a100c", 6, [px + k * 9 - 12, py - 8 + k * 4], [px + k * 9 - 20, py + 58 + k * 5]); b.stroke("#d9b684", 2, [px + k * 9 - 9, py - 6 + k * 4], [px + k * 9 - 17, py + 56 + k * 5]); }
}

/** The lamp a kennel keeps its pups warm by, on its chain. */
function heat(b: Brush, long: number): void {
  b.rect(-2, 0, 4, long - 30, "#120b0e");
  b.form("#3a2226", "M-9 -34H9C12 -20 40 -8 44 10H-44C-40 -8 -12 -20 -9 -34Z", 0, long, 1);
  b.form("#a0604e", "M-7 -32H-1C-6 -18 -30 -8 -36 8H-43C-39 -8 -11 -20 -7 -32Z", 0, long, 1);
  b.oval(0, long + 10, 33, 13, "#ffd2a0");
  b.oval(0, long + 9, 22, 8, "#fff4e0");
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.kennels), random = randomSource(7);
  night(b, pen, random, 420, 130);
  // Past the seventh the yard's fence goes on.
  b.rect(-1920, 420, 3840, FLOOR - 420, b.shade(420, FLOOR, "#2a4656", "#1a2f3e"));
  pen.strokeStyle = "#6f909e60";
  pen.lineWidth = 2.4;
  pen.beginPath();
  for (let x = -1960; x < -700; x += 34) { pen.moveTo(x, 270); pen.lineTo(x + 340, FLOOR); pen.moveTo(x + 340, 270); pen.lineTo(x, FLOOR); }
  pen.stroke();
  for (let x = -1880; x < -760; x += 290) { b.rect(x, 246, 14, FLOOR - 246, b.across(x, x + 14, "#9dbcc8", "#3d5c6c")); }
  b.rect(-1920, 262, 1200, 9, "#86a6b2");
  for (let k = 0; k < 6; k++) run(b, pen, FIRST + k * EVERY, k);
  dusk(pen, "9 18 30", { x: HIS.x, y: 380, w: 380, h: 400 }, { top: 0.36, low: 0.44, side: 0.26, most: 0.88 });
  seventh(b, pen, random);
  pen.save();
  pen.translate(HIS.x - 40, FLOOR - 40);
  pen.rotate(0.12);
  b.form("#3f1414b8", TAIL, 0, 0, 1.36);
  pen.restore();
  pen.save();
  pen.translate(LAMP.x, HIS.top - 22);
  heat(b, LAMP.y - HIS.top + 22);
  pen.restore();
  b.glow(LAMP.x, LAMP.y + 20, 120, 100, `${light}90`);
  b.glow(HIS.x, FLOOR - 20, 420, 120, `${signal}48`);
  b.rect(-1920, 630, 3840, 90, b.shade(630, FLOOR, `${deep}00`, `${deep}70`));
}

export const kennels: Room = {
  wall,
  tints: { grit1: "#54707c", straw: "#c9a868", lamp: "#ff6a40" },
  // Raked gravel, straw trodden out of the doors; the lamp's red lies as far as the door is wide.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 cell = floor(pos*vec2(15.,11.));
    float stone = fract(sin(dot(cell,vec2(12.99,78.23)))*43758.5), fine = 1. - smoothstep(.2,1.1,fwidth(pos.y)*11.);
    vec3 color = grit1 * (.8 + .4*(stone-.5)*fine + .1*sin(pos.x*1.1+sin(pos.y*1.9))) * (.08 + .16*near);
    vec2 lie = vec2(pos.x*7. + floor(pos.y*9.)*2.37, pos.y*9.);
    float stalk = step(.93, fract(sin(dot(floor(lie),vec2(39.3,11.13)))*24634.6)) * step(.3,fract(lie.y)) * step(fract(lie.y),.62);
    color = mix(color, straw*(.1+.2*near), stalk*.55*fine);
    float down = pos.y + 6.2, across = (pos.x + ${(-HIS.x / 100).toFixed(2)}) / (1.1 + .42*down);
    color += lamp * (1. - smoothstep(.55,1.25,abs(across))) * exp(-.42*down) * (.34 + .3*stalk);
    color += shine(pos, vec2(.03,.12)) * .05;
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const warm = patch({ x: HIS.x - 330, y: 150, w: 660, h: 640 }, 1, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    // The shadow at the back goes to and fro, about its root; the lamp hangs still but for a breath of air.
    const w = 120, h = 480;
    const tail = patch({ x: HIS.x - 40 - w / 2, y: FLOOR - 40 - h / 2, w, h }, 2, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(w, h, (pen) => { pen.translate(w / 2, h / 2); brush(pen, ROOM_INKS.kennels).form("#3f1414b8", TAIL, 0, 0, 1.36); }) }));
    return (time) => {
      const t = time % 7, wag = t < 3.4 ? Math.sin((t / 3.4) * Math.PI) * Math.sin(t * 13) : 0;
      tail.rotation.z = -0.12 + 0.26 * wag;
      warm.material.opacity = 0.17 + 0.02 * Math.sin(time * 1.9) + 0.01 * Math.sin(time * TAU);
    };
  },
};
