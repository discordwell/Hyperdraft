import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, dusk } from "./strokes.ts";

// Left at the Gate (2026-12-23): the shed by the gate where bags are looked through. The belt has stopped, trays and all, with a
// suitcase in the machine; and on the glass over it one sees what somebody meant to take home.

const { deep, light, signal } = ROOM_INKS.scanner;

/** The belt's top; the machine: its middle, half its width; the glass over it. */
const BELT = 560, BOX = { x: 776, half: 212, top: 410 } as const, GLASS = { x: 776, w: 372, top: 192, h: 200 } as const;

/** Things as the machine sees them: thin ones pale, thick ones dark, each through the next. */
function seen(b: Brush, pen: Pen, w: number, h: number): void {
  b.rect(0, 0, w, h, b.shade(0, h, "#c4ecdc", "#94d4bc"));
  // The case: its shell, its corners, its handle, its two locks.
  b.round(28, 34, w - 56, h - 50, 18, "#4cc09a48"); pen.strokeStyle = "#1c8a78"; pen.lineWidth = 6; pen.beginPath(); pen.roundRect(28, 34, w - 56, h - 50, 18); pen.stroke(); pen.lineWidth = 7; pen.beginPath(); pen.roundRect(w / 2 - 34, 14, 68, 24, 9); pen.stroke(); for (const x of [92, w - 92]) b.rect(x - 9, 30, 18, 12, "#0c5a6a");
  pen.save(); pen.globalCompositeOperation = "multiply";
  // A hand with all its bones, waving; a trombone; a duck; an egg, and what is in the egg; a key as long as an arm.
  for (const [x0, y0, x1, y1] of [[84, 150, 84, 112], [98, 150, 100, 112], [72, 108, 58, 80], [84, 104, 80, 66], [96, 104, 100, 64], [106, 108, 120, 74], [70, 122, 46, 110]] as const) { b.stroke("#2a9ad0", 8, [x0, y0], [x1, y1]); b.oval(x0, y0, 6, 6, "#1c6ab0"); b.oval(x1, y1, 6, 6, "#1c6ab0"); b.stroke("#2a9ad0", 6, [x1, y1], [x1 + (x1 - x0) * 0.44, y1 + (y1 - y0) * 0.44]); }
  pen.strokeStyle = "#e88a30"; pen.lineWidth = 8; pen.beginPath(); pen.moveTo(142, 72); pen.lineTo(268, 72); pen.arc(268, 85, 13, -Math.PI / 2, Math.PI / 2); pen.lineTo(170, 98); pen.stroke(); b.shape("#e88a30", [146, 66], [120, 48], [112, 96], [146, 78]);
  b.form("#f0a83c", "M0 0C-24 0 -34 -18 -24 -32C-14 -42 4 -38 14 -30C12 -48 24 -58 36 -52C44 -48 46 -40 42 -34L56 -30L42 -24C44 -8 28 0 0 0Z", 190, 156, 1); b.oval(222, 113, 3.5, 3.5, "#7a3c10");
  b.oval(300, 138, 27, 34, "#7ad0a090"); pen.strokeStyle = "#1c6ab0"; pen.lineWidth = 5; pen.beginPath(); pen.arc(300, 142, 15, -2.4, 2.6); pen.stroke(); for (let k = 0; k < 6; k++) { const a = -2 + k * 0.75; b.stroke("#1c6ab0", 3, [300 + Math.cos(a) * 15, 142 + Math.sin(a) * 15], [300 + Math.cos(a) * 8, 142 + Math.sin(a) * 8]); }
  b.stroke("#1c4a8a", 8, [236, 166], [330, 166]); for (const x of [312, 326]) b.stroke("#1c4a8a", 7, [x, 166], [x, 178]); pen.strokeStyle = "#1c4a8a"; pen.lineWidth = 7; pen.beginPath(); pen.arc(226, 166, 11, 0, TAU); pen.stroke();
  pen.restore();
}
/** The belt from wall to wall on its rollers; trays on it, and in each what it was that beeped. */
function belt(b: Brush): void {
  const ink = "#12161c";
  b.rect(-1920, BELT + 10, 3840, 62, ink); b.rect(-1920, BELT + 14, 3840, 54, b.shade(BELT + 14, BELT + 68, "#8a948c", "#4c5650")); for (let x = -1890; x < 1920; x += 58) { b.oval(x, BELT + 41, 17, 17, ink); b.oval(x, BELT + 40, 11, 11, "#a8b0a8"); }
  b.rect(-1920, BELT, 3840, 16, ink); b.rect(-1920, BELT + 3, 3840, 5, "#5c645f");
  for (let x = -1800; x < 1920; x += 300) { b.rect(x, BELT + 72, 24, FLOOR - BELT - 72, ink); b.rect(x + 5, BELT + 72, 14, FLOOR - BELT - 72, "#6c766f"); }
  const tray = (x: number): void => { b.shape(ink, [x - 112, BELT - 48], [x + 112, BELT - 48], [x + 94, BELT + 4], [x - 94, BELT + 4]); b.shape("#c8a43c", [x - 103, BELT - 41], [x + 103, BELT - 41], [x + 88, BELT - 2], [x - 88, BELT - 2]); b.rect(x - 112, BELT - 50, 224, 9, ink); b.rect(x - 108, BELT - 48, 216, 4, "#ffe08a"); };
  // An umbrella and boots; a potted cactus; a tuba's mouth; a kite; a lamp somebody liked.
  b.stroke(ink, 13, [-1640, BELT - 20], [-1490, BELT - 150]); b.stroke("#c84a4a", 8, [-1640, BELT - 20], [-1490, BELT - 150]); b.form("#c84a4a", "M0 0L-64 34L-46 -18Z", -1500, BELT - 142, 1.2, [ink, 6]); tray(-1580);
  b.form("#4c8a5c", "M-24 0V-88C-24 -120 24 -120 24 -88V0ZM-24 -34H-46C-58 -34 -58 -70 -46 -70M24 -48H44C56 -48 56 -84 44 -84", -1160, BELT - 40, 1, [ink, 8]); tray(-1160);
  b.form("#d8a04c", "M-70 0C-60 -40 -20 -44 -16 -84C-14 -112 -44 -120 -54 -130H60C48 -118 22 -110 22 -84C22 -44 64 -40 66 0Z", -700, BELT - 40, 1, [ink, 8]); tray(-700);
  b.form("#5c6ab0", "M0 -128L56 -70L0 0L-46 -70Z", -250, BELT - 38, 1, [ink, 7]); b.stroke(ink, 4, [-250, BELT - 166], [-250, BELT - 40]); tray(-250);
  tray(180); b.form("#c86a8a", "M-52 0C-60 -40 -30 -64 -14 -66V-84H14V-66C30 -64 60 -40 52 0Z", 1160, BELT - 40, 1, [ink, 8]); tray(1160);
  b.round(1480, BELT - 118, 190, 122, 14, ink); b.round(1487, BELT - 111, 176, 108, 9, "#7a5438"); for (const x of [1524, 1612]) b.rect(x, BELT - 111, 13, 108, "#d8a860"); b.round(1540, BELT - 136, 70, 24, 9, ink);
}
/** The machine: a grey tunnel on the belt, with strips of rubber over its mouth, a lamp that is on; the glass on its arm. */
function machine(b: Brush): void {
  const { x, half, top } = BOX, ink = "#12161c", { w, h } = GLASS;
  b.round(x - half - 7, top - 7, half * 2 + 14, FLOOR - top + 7, 20, ink); b.round(x - half, top, half * 2, FLOOR - top - 6, 15, b.across(x - half, x + half, "#a8b4ac", "#8a968e", "#56605a"));
  b.rect(x - half + 44, top + 42, half * 2 - 88, BELT - top - 40, ink); for (let k = 0; k < 9; k++) b.rect(x - half + 50 + k * 35.5, top + 46, 31, BELT - top - 50 - (k % 3) * 7, k % 2 ? "#3a423e" : "#2c3430");
  b.caution(x - half + 6, top + 12, half * 2 - 12, 18); b.rect(x - half, BELT, half * 2, 16, ink); b.rect(x - half + 20, BELT + 40, half * 2 - 40, 76, "#6c7870"); for (let k = 0; k < 5; k++) b.rect(x - 90 + k * 40, BELT + 54, 24, 48, "#3a423e");
  b.rect(x - 22, GLASS.top + h, 44, 30, ink); b.round(x - w / 2 - 20, GLASS.top - 20, w + 40, h + 40, 18, ink); b.round(x - w / 2 - 13, GLASS.top - 13, w + 26, h + 26, 13, "#5c6862");
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.scanner), random = randomSource(251);
  // The shed: tin, in waves, painted once; a strip of window under its eaves, with night in it.
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#7ca494", "#6c9484", "#3c5a50"));
  for (let x = -1920; x < 1920; x += 40) { b.rect(x, 0, 13, FLOOR, "#a8ccba48"); b.rect(x + 22, 0, 11, FLOOR, "#1c2c2848"); }
  b.rect(-1920, 40, 3840, 76, "#12161c"); b.rect(-1920, 46, 3840, 64, "#1c2c44"); for (let k = 0; k < 60; k++) b.rect(-1920 + random() * 3840, 48 + random() * 50, 3, 3, "#ffffff70"); for (let x = -1900; x < 1920; x += 190) b.rect(x, 40, 14, 76, "#12161c");
  for (let k = 0; k < 18; k++) { const x = -1900 + random() * 3800, y = 120 + random() * 80; b.rect(x, y, 10 + random() * 26, 120 + random() * 260, b.shade(y, y + 340, "#8a502c50", "#8a502c00")); }
  dusk(pen, "12 20 22", { x: GLASS.x, y: 320, w: 380, h: 290 }, { top: 0.5, low: 0.32, side: 0.12, most: 0.86 });
  belt(b);
  b.form(b.shade(0, 100, `${deep}30`, `${deep}b0`), "M-1920 0H1920V100H-1920Z", 0, 460, 1); b.rect(-1920, 560, 3840, 148, `${deep}a0`);
  b.glow(GLASS.x, GLASS.top + 100, 420, 320, `${signal}40`);
  machine(b);
  b.rect(-1920, 650, 3840, 58, b.shade(650, FLOOR, `${deep}00`, `${deep}80`));
}

export const scanner: Room = {
  wall,
  tints: { slab: "#7a8a80", gap: "#0c1414", lamp: signal, paint: "#e0b43c" },
  // Concrete, and the yellow line one was to wait behind.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(3.6,2.3), cell = fract(at)-.5; float own = fract(sin(dot(floor(at),vec2(12.99,78.2)))*437.5), dust = fract(sin(dot(floor(pos*vec2(17.,23.)),vec2(12.99,78.2)))*437.5);
    vec3 color = mix(slab*(.7+.2*own+.18*dust), gap, .8*min(line(cell.x,.003)+line(cell.y,.006),1.)) * (.07 + .13*near);
    float down = pos.y + 6., from = pos.x - ${(GLASS.x / 100).toFixed(2)};
    color = mix(color, paint*(.05+.1*near), .8*(1.-smoothstep(.1,.13,abs(down-2.5)))*step(.22,fract(pos.x*.4+dust*.06)));
    color += lamp * .11 * exp(-pow(from*.34,2.)) * exp(-.42*down) + shine(pos, vec2(.02,.06)) * .1;
    return color * (.93+.13*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const { x, w, top, h } = GLASS;
    patch({ x: x - w / 2, y: top, w, h }, 2, new THREE.MeshBasicMaterial({ map: picture(w * 2, h * 2, (pen) => { pen.scale(2, 2); seen(brush(pen, ROOM_INKS.scanner), pen, w, h); }) }));
    // A line goes down it, over and over, as it did when somebody was looking.
    const line = patch({ x: x - w / 2, y: top, w, h: 12 }, 2.2, new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, depthWrite: false }));
    const glow = patch({ x: x - 420, y: 0, w: 840, h: 600 }, 3, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      const t = (time * 0.3 + 0.2) % 1;
      line.position.y = (540 - (top + 6 + (h - 12) * t)) / 100;
      line.material.opacity = 0.4;
      glow.material.opacity = 0.1 + (Math.sin(time * 19) * Math.sin(time * 1.6) > 0.95 ? 0.04 : 0);
    };
  },
};
