import * as THREE from "three";
import { ROOM_INKS, brush, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk } from "./strokes.ts";

// Held (2026-12-23): the hall outside the shelters, one door after another, and one of them is ready for somebody. Whoever saw
// to it is fond of her: the bed is turned down, there are slippers, a book, a flower in a glass. The door has seven bolts, and
// they are all on this side.

const { deep, light, signal } = ROOM_INKS.spare_room;

/** The doorway: its middle, half its width, its top. How far on the next door is. */
const DOOR = { x: 610, half: 158, top: 188 } as const, EVERY = 620;

const frame = (b: Brush, x: number): void => { const { half, top } = DOOR; b.round(x - half - 40, top - 40, half * 2 + 80, FLOOR - top + 60, 26, "#14202c"); b.round(x - half - 33, top - 33, half * 2 + 66, FLOOR - top + 60, 21, b.across(x - half - 33, x + half + 33, "#d8e8f0", "#98b4c8", "#64849c")); };
/** One bolt, shut (`home`) or drawn: its bar, its two keepers, its knob. */
function bolt(b: Brush, x: number, y: number, w: number, size: number): void {
  b.round(x - 5, y - 8 * size, w + 10, 17 * size, 6, "#14202c"); b.round(x, y - 4 * size, w, 9 * size, 4, b.shade(y - 5, y + 6, "#ffffff", "#8a9aa8"));
  for (const t of [0.2, 0.72]) { b.round(x + w * t - 9, y - 13 * size, 18, 26 * size, 4, "#14202c"); b.round(x + w * t - 5, y - 9 * size, 10, 18 * size, 3, "#c8a050"); }
  b.oval(x + w * 0.46, y + 11 * size, 8, 8 * size, "#14202c"); b.oval(x + w * 0.46, y + 10 * size, 5, 5 * size, "#e8d8a0");
}
/** A door that is shut: a slab, seven bolts home, a hatch. */
function shut(b: Brush, x: number): void {
  const { half, top } = DOOR;
  frame(b, x);
  b.rect(x - half - 4, top - 4, half * 2 + 8, FLOOR - top, "#14202c"); b.rect(x - half, top, half * 2, FLOOR - top, b.across(x - half, x + half, "#8cacc4", "#6c8ca8", "#48647c"));
  b.round(x - 62, top + 44, 124, 40, 8, "#14202c"); b.round(x - 57, top + 49, 114, 30, 5, "#3c5468");
  for (let k = 0; k < 7; k++) bolt(b, x + half - 92, top + 34 + k * 68, 108, 1);
}
/** The room: rose paper, a lamp under a pink shade, the bed, and all that was thought of. */
function inside(b: Brush, pen: Pen): void {
  const { x, half, top } = DOOR, l = x - half, back = 566, ink = "#4a1c2c";
  b.rect(l, top, half * 2, back - top, b.shade(top, back, "#ffdcc8", "#ffc4b0", "#e89488"));
  pen.fillStyle = "#e8787838"; pen.beginPath(); for (let k = 0; k < 9; k++) pen.rect(l + 6 + k * 36, top, 14, back - top); pen.fill();
  b.rect(l, back, half * 2, FLOOR - back, b.shade(back, FLOOR, "#a8584c", "#d88468")); b.rect(l, back - 14, half * 2, 14, "#fff0e4");
  // A picture of the sea; a shelf with books, and her binder's own place among them.
  b.rect(l + 26, top + 40, 104, 78, ink); b.rect(l + 31, top + 45, 94, 68, "#fff4e8"); b.rect(l + 39, top + 53, 78, 28, "#a8dcf0"); b.rect(l + 39, top + 81, 78, 24, "#3c84a8"); b.shape("#ffffff", [l + 70, top + 82], [l + 78, top + 60], [l + 92, top + 82]);
  b.rect(x + 20, top + 120, 122, 10, ink); for (const [dx, w, h, c] of [[26, 14, 46, "#4c8a80"], [41, 18, 54, "#c8543c"], [60, 13, 42, "#e8b050"], [94, 16, 50, "#5c6aa0"], [111, 20, 44, "#4c8a80"]] as const) { b.rect(x + dx - 2, top + 120 - h - 2, w + 4, h + 2, ink); b.rect(x + dx, top + 120 - h, w, h, c); }
  // The lamp on its table, a glass with a flower.
  b.rect(l + 14, 470, 66, 10, ink); b.stroke(ink, 9, [l + 24, 480], [l + 24, 600]); b.stroke(ink, 9, [l + 70, 480], [l + 70, 600]);
  b.stroke(ink, 9, [l + 36, 470], [l + 36, 430]); b.form(b.shade(-52, 0, "#ff9aa8", "#ffd8c0"), "M-32 0L-19 -46H19L32 0Z", l + 38, 434, 1, [ink, 6]);
  b.stroke("#3c8a58", 4, [l + 66, 468], [l + 64, 436]); for (let k = 0; k < 5; k++) b.oval(l + 64 + Math.cos(k * 1.257) * 9, 432 + Math.sin(k * 1.257) * 9, 6.5, 6.5, "#fffbf0"); b.oval(l + 64, 432, 5, 5, "#ffc040"); b.form("#c8ecf4c0", "M-9 -22H9L7 0H-7Z", l + 66, 470, 1, [ink, 3]);
  // The bed: its head by the lamp, the quilt turned down, a book on the pillow; the slippers side by side.
  b.round(l + 92, 452, 16, 178, 7, ink); b.round(l + 96, 456, 8, 170, 4, "#c88850"); b.round(l + 96, 560, 236, 62, 8, ink); b.round(l + 100, 540, 236, 40, 13, ink); b.round(l + 104, 544, 232, 32, 10, "#fffaf2");
  b.round(l + 104, 508, 84, 40, 17, ink); b.round(l + 109, 513, 74, 30, 13, "#ffffff"); b.form("#c8543c", "M-26 0L-22 -15H24L26 0Z", l + 146, 512, 1, [ink, 5]); b.rect(l + 124, 507, 46, 4, "#fff4dc");
  b.form("#5a8ac0", "M0 0C60 -14 130 -10 170 -8V74H-8C-2 50 -8 24 0 0Z", l + 176, 548, 1, [ink, 6]); b.form("#fff4e8", "M0 0C10 -4 22 -6 32 -6C28 18 32 46 28 74H-8C-2 50 -8 24 0 0Z", l + 176, 548, 1); for (let k = 0; k < 6; k++) b.oval(l + 228 + (k % 3) * 34, 566 + Math.floor(k / 3) * 28, 7, 7, "#ffd890");
  for (const dx of [122, 160]) { b.form("#ff9aa8", "M-17 0C-19 -12 -10 -18 2 -18C16 -18 21 -10 19 0Z", l + dx, 672, 1, [ink, 5]); b.oval(l + dx + 2, 657, 7, 5, "#ffffff"); }
}
/** Its own door, folded back along the wall to the right: as thick as an arm, and all its bolts drawn. */
function leaf(b: Brush): void {
  const { x, half, top } = DOOR, l = x + half + 12, r = l + 178;
  b.shape("#14202c", [l - 6, top - 8], [r + 6, top - 34], [r + 6, FLOOR + 6], [l - 6, FLOOR + 2]);
  b.shape(b.across(l, r, "#546e84", "#6c889c"), [l + 22, top + 2], [r, top - 26], [r, FLOOR], [l + 22, FLOOR]); b.shape("#30465a", [l, top], [l + 22, top + 2], [l + 22, FLOOR], [l, FLOOR]);
  for (let k = 0; k < 7; k++) bolt(b, l + 40, top + 28 + k * 68, 98, 1.05);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.spare_room), { x, half, top } = DOOR;
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#a4c4dc", "#94b4cc", "#54728a"));
  // Plates of it, riveted; a dark blue foot, a rail; the pipe that brings them all their air.
  pen.fillStyle = "#3c587070"; pen.beginPath(); for (let at = -1920 + 300; at < 1920; at += EVERY / 2) pen.rect(at, 0, 4, FLOOR); pen.rect(-1920, 128, 3840, 4); pen.fill();
  b.rect(-1920, 560, 3840, 148, "#28425c"); b.rect(-1920, 556, 3840, 8, "#e0f0f8");
  b.rect(-1920, 46, 3840, 44, "#14202c"); b.rect(-1920, 51, 3840, 34, b.shade(51, 85, "#d8e8f0", "#7894a8", "#48647c")); for (let at = -1880; at < 1920; at += 206) { b.rect(at, 42, 20, 52, "#14202c"); b.rect(at + 4, 46, 12, 44, "#a8c0d0"); }
  for (let k = -4; k <= 2; k++) if (k !== 0 && k !== 1) shut(b, x + k * EVERY);
  dusk(pen, "14 22 36", { x: x + 20, y: 420, w: 350, h: 350 }, { top: 0.56, low: 0.32, side: 0.12, most: 0.88 });
  b.glow(x, 430, 420, 360, `${signal}30`);
  leaf(b);
  frame(b, x);
  b.round(x - half - 33, top - 33, half * 2 + 66, FLOOR - top + 60, 21, "#14202c60");
  b.rect(x - half - 5, top - 5, half * 2 + 10, FLOOR - top + 5, "#4a1c2c");
  b.within(new Path2D(`M${x - half} ${top}H${x + half}V${FLOOR}H${x - half}Z`), () => { inside(b, pen); b.rect(x - half, top, half * 2, FLOOR - top, "#5c203034"); b.glow(x - half + 38, 410, 170, 150, `${light}38`); });
  b.rect(-1920, 650, x - half - 40 + 1920, 58, b.shade(650, FLOOR, `${deep}00`, `${deep}80`)); b.rect(x + half + 200, 650, 1920, 58, b.shade(650, FLOOR, `${deep}00`, `${deep}80`));
}

export const spare_room: Room = {
  wall,
  tints: { plate: "#6c8ca8", gap: "#0e1826", lamp: signal },
  // Steel plate with its tread; the room's rose light on it, in the shape of the door, and somebody in it who is not there.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos/vec2(3.1,1.6), cell = fract(at)-.5, tread = fract(pos*vec2(4.2,5.4)+vec2(.5*mod(floor(pos.y*5.4),2.),0.))-.5;
    float seam = min(line(cell.x,.003)+line(cell.y,.008),1.), bump = 1.-smoothstep(.08,.16,abs(tread.x*.7+tread.y*sign(mod(floor(pos.y*5.4),2.)-.5))+.4*abs(tread.x));
    vec3 color = mix(plate*(.72+.34*bump), gap, .85*seam) * (.07 + .13*near);
    float down = pos.y + 6., from = (pos.x - ${(DOOR.x / 100).toFixed(2)} + .3*down) / (1.+.22*down);
    color += lamp * .2 * (1.-smoothstep(1.35,1.6,abs(from))) * exp(-.34*down) * (.7+.5*bump);
    color += shine(pos, vec2(.015,.05)) * .14;
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, soft }) {
    const { x, half } = DOOR, glow = patch({ x: x - 360, y: 90, w: 720, h: 680 }, 2, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    const lamp = patch({ x: x - half - 32, y: 340, w: 140, h: 140 }, 2.1, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      const warm = 0.02 * Math.sin(time * 0.9);
      glow.material.opacity = 0.09 + warm * 0.5;
      lamp.material.opacity = 0.2 + warm * 2;
    };
  },
};
