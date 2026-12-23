import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, dusk } from "./strokes.ts";

// Overtime (2026-12-23): an office at an hour when every window across the street has been dark for a long while. Nobody has told
// them. The machine is on, and there is no room on its table any more for what they have drunk out of.

const { deep, light, signal } = ROOM_INKS.night_shift;

/** The pile of cups: the middle of its foot, a cup's size, how many stand in its lowest row, how many rows; the machine by it. */
const PILE = { x: 700, foot: 566, w: 47, h: 45, n: 10, rows: 9 } as const, MACHINE = { x: 344, foot: 566 } as const;

/** Partition walls of brown wood, and over them the street, by night: a great many windows, not one of them lit. */
function office(b: Brush, pen: Pen, random: () => number): void {
  b.rect(-1920, 0, 3840, 1080, "#1c2434"); b.rect(-1920, 0, 3840, 430, b.shade(0, 430, "#141c30", "#22304c"));
  pen.fillStyle = "#2c3a58"; pen.beginPath(); for (let x = -1920; x < 1920;) { const w = 240 + random() * 200, top = 40 + random() * 130; pen.rect(x, top, w - 16, 400); x += w; } pen.fill();
  pen.fillStyle = "#161e32"; pen.beginPath(); for (let x = -1900; x < 1920; x += 44) for (let y = 186; y < 420; y += 40) pen.rect(x, y, 27, 25); pen.fill();
  pen.fillStyle = "#4a5c80"; pen.beginPath(); for (let x = -1900; x < 1920; x += 44) for (let y = 186; y < 420; y += 40) if (random() > 0.7) pen.rect(x + 3, y + 3, 8, 4); pen.fill();
  // The panes' frames; the partition; a calendar with every day crossed off, coats on their hooks, still.
  for (let x = -1920; x <= 1920; x += 320) { b.rect(x - 14, 0, 28, 430, "#20120e"); b.rect(x - 9, 0, 18, 430, b.across(x - 9, x + 9, "#a87a50", "#6c4a30")); }
  for (const y of [0, 148]) { b.rect(-1920, y - 4, 3840, 24, "#20120e"); b.rect(-1920, y, 3840, 15, "#8a6242"); }
  b.rect(-1920, 420, 3840, 288, b.shade(420, FLOOR, "#9a6a44", "#7c5234", "#4c301e")); b.rect(-1920, 414, 3840, 22, "#20120e"); b.rect(-1920, 418, 3840, 13, "#c89868");
  for (let x = -1920; x < 1920; x += 160) { b.rect(x, 436, 4, 272, "#2c1a10"); b.rect(x + 4, 436, 3, 272, "#c8986840"); }
  for (const [x, c] of [[-1500, "#5c6a5c"], [-1390, "#6a5a70"], [-1290, "#7a6a4c"]] as const) { b.round(x - 6, 446, 12, 20, 4, "#20120e"); b.form(c, "M-10 0C-34 10 -44 30 -44 60L-50 190H50L44 60C44 30 34 10 10 0Z", x, 458, 1, ["#20120e", 6]); }
}
/** The table, its cloth of rings; what stands under it. */
function table(b: Brush): void {
  const y = PILE.foot, ink = "#20120e";
  for (const x of [170, 1000]) { b.rect(x - 13, y, 26, FLOOR - y, ink); b.rect(x - 8, y, 16, FLOOR - y, "#8a5c3a"); }
  b.rect(140, y - 4, 890, 28, ink); b.rect(145, y, 880, 18, b.shade(y, y + 18, "#e0a870", "#a06a40"));
  b.rect(560, y + 20, 280, 118, ink); b.rect(566, y + 26, 268, 112, "#8a6a4c"); b.rect(566, y + 26, 268, 14, "#a88a64"); b.rect(692, y + 26, 16, 112, "#c8a878");
}
/** One cup, by the middle of its foot, upside down as they stack them; a ring of what was in it round its rim. */
function cup(b: Brush, x: number, y: number, k: number): void {
  const { w, h } = PILE, a = w / 2 - 1, c = a * 0.7;
  b.shape("#20120e", [x - a - 2, y], [x + a + 2, y], [x + c + 2, y - h], [x - c - 2, y - h]);
  b.shape(b.across(x - a, x + a, "#f0dcb8", "#d8b88c", "#94704c"), [x - a + 1.5, y - 7], [x + a - 1.5, y - 7], [x + c, y - h + 3], [x - c, y - h + 3]);
  b.rect(x - a, y - 7, a * 2, 5, "#fff4dc"); b.shape(k % 5 === 2 ? "#c8543c" : "#3c8a80", [x - a * 0.92, y - 15], [x + a * 0.92, y - 15], [x + a * 0.82, y - 27], [x - a * 0.82, y - 27]);
}
function pile(b: Brush): void {
  const { x, foot, w, h, n, rows } = PILE;
  for (let row = 0; row < rows; row++) for (let k = 0; k < n - row; k++) if (!(row === rows - 1 && k === 1)) cup(b, x + (k - (n - row - 1) / 2) * w, foot - 4 - row * h, k * 3 + row);
  // And those that found no place in it.
  for (const [dx, y] of [[-420, FLOOR - 2], [-374, FLOOR - 2], [326, FLOOR - 2]] as const) cup(b, x + dx, y, 1);
}
/** The machine: tin, a red light, its glass pot with a finger's breadth left in it. */
function machine(b: Brush, pen: Pen): void {
  const { x, foot } = MACHINE, ink = "#20120e";
  b.round(x - 106, foot - 262, 212, 262, 18, ink); b.round(x - 99, foot - 255, 198, 248, 13, b.across(x - 99, x + 99, "#e8dcd0", "#b0a49c", "#6c625e"));
  b.rect(x - 76, foot - 170, 152, 142, ink); b.rect(x - 70, foot - 164, 140, 130, "#3a2620"); b.shape(ink, [x - 42, foot - 170], [x + 42, foot - 170], [x + 24, foot - 138], [x - 24, foot - 138]);
  b.round(x - 84, foot - 240, 88, 44, 6, ink); for (let k = 0; k < 6; k++) b.rect(x - 76 + k * 13, foot - 232, 7, 28, "#8a7e78");
  b.oval(x + 54, foot - 218, 17, 17, ink); b.oval(x + 54, foot - 218, 11, 11, "#ff4c38");
  b.form("#c8dcd860", "M-44 0C-60 -18 -56 -50 -34 -64V-80H34V-64C56 -50 60 -18 44 0Z", x, foot - 34, 1, [ink, 7]); b.form("#4a2010", "M-50 -8C-54 -18 -54 -26 -52 -32H52C54 -26 54 -18 50 -8L44 0H-44Z", x, foot - 34, 0.94); b.stroke("#ffffffb0", 5, [x - 38, foot - 62], [x - 34, foot - 82]);
  pen.strokeStyle = ink; pen.lineWidth = 15; pen.beginPath(); pen.arc(x + 58, foot - 72, 24, -1.3, 1.5); pen.stroke();
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.night_shift), random = randomSource(239), { x } = PILE;
  office(b, pen, random);
  dusk(pen, "24 14 14", { x: x - 60, y: 400, w: 430, h: 280 }, { top: 0.36, low: 0.46, side: 0.14, most: 0.88 });
  // One lamp, hung low, over the table and nothing else.
  pen.save(); pen.globalCompositeOperation = "lighter"; b.shape(b.shade(90, 600, `${light}58`, `${light}08`), [x - 160, 98], [x + 20, 98], [x + 370, 590], [x - 560, 590]); pen.restore();
  b.glow(x - 60, 330, 430, 300, `${signal}30`);
  table(b);
  machine(b, pen);
  pile(b);
  b.rect(x - 74, -10, 8, 60, "#20120e"); b.form(b.across(-110, 110, "#3c7a70", "#8cc8b4", "#28524c"), "M-118 40C-104 -6 -46 -20 0 -20C46 -20 104 -6 118 40Z", x - 70, 56, 1, ["#20120e", 8]); b.oval(x - 70, 98, 106, 10, light);
  b.rect(-1920, 650, 3840, 58, b.shade(650, FLOOR, `${deep}00`, `${deep}70`));
}

export const night_shift: Room = {
  wall,
  tints: { cord: "#7c5a44", dark: "#1a0f0c", lamp: signal },
  // Brown cord carpet, worn along one way: from the desks to the machine and back.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float rib = .5+.5*sin(pos.x*52.), own = fract(sin(dot(floor(pos*vec2(9.,14.)),vec2(12.99,78.2)))*437.5), down = pos.y + 6.;
    vec3 color = mix(dark, cord, .45+.25*rib*(1.-.6*near)+.2*own) * (.07 + .13*near);
    float way = abs(pos.x - ${(MACHINE.x / 100).toFixed(2)} + .1 + .32*down*down*.5); color *= 1. + .5*(1.-smoothstep(.3+.12*down,.8+.2*down,way));
    float from = pos.x - ${((PILE.x - 60) / 100).toFixed(2)};
    color += lamp * .11 * (1.-smoothstep(2.6,4.6,length(vec2(from,down*1.3)))) * (.7+.4*own);
    vec2 ring = fract(pos/vec2(2.3,1.7)+vec2(own*0.,.3))-.5; float round_ = abs(length(ring*vec2(2.3,1.7))-.17); color *= 1. - .3*(1.-smoothstep(.012,.03,round_))*step(.5,fract(sin(dot(floor(pos/vec2(2.3,1.7)+vec2(0.,.3)),vec2(4.1,9.7)))*43.7));
    return color * (.9+.18*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, soft }) {
    // It drips; and what is in the pot is kept hot, and has been since the morning.
    const { x, foot } = MACHINE, drop = patch({ x: x - 4, y: foot - 138, w: 8, h: 14 }, 2, new THREE.MeshBasicMaterial({ map: soft, color: "#5c2814", transparent: true, depthWrite: false }));
    const lamp = patch({ x: x + 14, y: foot - 258, w: 80, h: 80 }, 2.1, new THREE.MeshBasicMaterial({ map: soft, color: "#ff4c38", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    const steam = [0, 1, 2].map((k) => ({ k, mesh: patch({ x, y: foot - 200, w: 60, h: 60 }, 2.2 + k * 0.1, new THREE.MeshBasicMaterial({ map: soft, color: "#ffe8cc", transparent: true, depthWrite: false })) }));
    const glow = patch({ x: PILE.x - 460, y: 60, w: 800, h: 620 }, 3, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      const t = (time * 0.7) % 1;
      drop.position.y = (540 - (foot - 134 + 74 * t * t)) / 100;
      drop.material.opacity = t < 0.9 ? 1 : 0;
      lamp.material.opacity = 0.5 + 0.2 * Math.sin(time * 1.9);
      for (const { k, mesh } of steam) { const u = (time * 0.2 + k / 3) % 1; mesh.position.x = (x + 14 * Math.sin(u * 6 + k * 2)) / 100; mesh.position.y = (540 - (foot - 110 - 230 * u)) / 100; mesh.scale.set(0.4 + 1.1 * u, 0.5 + 1.2 * u, 1); mesh.material.opacity = 0.2 * Math.sin(u * Math.PI); }
      glow.material.opacity = Math.sin(time * 17) * Math.sin(time * 1.3) > 0.95 ? 0.05 : 0.11;
    };
  },
};
