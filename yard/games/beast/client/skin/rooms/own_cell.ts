import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, dusk } from "./strokes.ts";

// The Drain (2026-12-23): his own cell, at night. It has a bed that was never made for him and gave way in the middle, and
// no view; so he has drawn himself one in pink marker, from wall to wall, with a gate in it. The moon comes in by the window
// at our backs and lies on the gate, at the far end from his bed (asked for, 2026-12-23: on the right). His blanket has been
// pulled off the bed, toward the hole in the floor.

const { deep, light } = ROOM_INKS.own_cell;
const PINK = "#ff4fb2", FAR = "#c9489c";

/** The window's light on the wall: where its top left pane's corner lies, and how far a pane goes across and down. */
const MOON = { x: 1080, y: 158, across: [122, -17], down: [30, 178] } as const, PANES = [3, 2] as const;
/** The gate he drew, under the counters and over the last figure's number, its foot on the drawn hill; and his bed, behind the cage. */
const GATE = { x: 1318, y: 458 } as const, BED = { x0: -800, x1: -330, y: 508 } as const;

type Way = readonly (readonly [number, number])[];
/** Lines by one marker, all in one stroke of the pen. */
function drawn(pen: Pen, color: string, width: number, lines: readonly Way[]): void {
  pen.strokeStyle = color;
  pen.lineWidth = width;
  pen.lineCap = pen.lineJoin = "round";
  pen.beginPath();
  for (const line of lines) line.forEach(([x, y], k) => (k === 0 ? pen.moveTo(x, y) : pen.lineTo(x, y)));
  pen.stroke();
}
/** As a hand draws it that has never held anything so small: round the shape and a little past where it began. */
const loop = (x: number, y: number, rx: number, ry: number, turns = 1.06, from = 0): Way => Array.from({ length: Math.ceil(26 * turns) + 1 }, (_, k) => { const a = from + (k / 26) * TAU, r = 1 + 0.05 * Math.sin(a * 3 + x) + 0.03 * Math.sin(a * 5 + y); return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r] as const; });
const hill = (x: number): number => 452 + 34 * Math.sin(x / 310 + 2.3) + 14 * Math.sin(x / 131);

/** What he has drawn: hills, trees like sweets on sticks, a house with smoke, a kite, clouds, birds; a road through all of it to the gate. */
function view(pen: Pen): void {
  const lines: Way[] = [Array.from({ length: 129 }, (_, k) => { const x = -1920 + k * 30; return [x, hill(x)] as const; })];
  for (const [x, size] of [[-1720, 1], [-1120, 0.8], [-430, 1.05], [250, 0.8], [960, 1], [1760, 0.95]] as const) {
    const y = hill(x);
    lines.push([[x - 7 * size, y], [x - 5 * size, y - 86 * size]], [[x + 9 * size, y], [x + 6 * size, y - 86 * size]], loop(x, y - 140 * size, 62 * size, 58 * size, 1.05, 1), Array.from({ length: 34 }, (_, k) => { const a = k * 0.42, r = (4 + k * 1.25) * size; return [x + Math.cos(a) * r, y - 140 * size + Math.sin(a) * r] as const; }));
  }
  const h = hill(640);
  lines.push([[560, h], [558, h - 104], [724, h - 100], [722, h]], [[534, h - 96], [642, h - 178], [750, h - 92]], [[616, h], [618, h - 58], [660, h - 58], [660, h]], [[690, h - 134], [690, h - 176], [710, h - 176], [710, h - 118]], ...[0, 1, 2].map((k) => loop(712 + k * 22, h - 206 - k * 34, 15 + k * 5, 11 + k * 4, 0.96, 2)));
  for (const [x, y, k] of [[-1420, 120, 1.1], [-60, 84, 0.9], [944, 92, 1.1], [1830, 90, 1]] as const) lines.push(Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * TAU, r = 1 + 0.2 * Math.abs(Math.sin(a * 2.5)); return [x + Math.cos(a) * 92 * k * r, y + Math.sin(a) * 36 * k * r] as const; }));
  for (const [x, y] of [[-1230, 220], [-1160, 190], [80, 190], [160, 222], [226, 184], [-700, 170], [-630, 140]] as const) lines.push([[x - 26, y - 4], [x - 14, y - 16], [x, y], [x + 14, y - 17], [x + 28, y - 6]]);
  // A kite, its string down to nobody.
  lines.push([[-1000, 96], [-958, 150], [-992, 216], [-1036, 152], [-1000, 96], [-992, 216]], [[-1036, 152], [-958, 150]], Array.from({ length: 16 }, (_, k) => [-992 + 16 * Math.sin(k * 0.9) + k * 3, 216 + k * 15] as const));
  for (let x = -1880; x < 1900; x += 74) { if (Math.abs(x - GATE.x) < 190) continue; const y = hill(x) + 34 + 40 * Math.abs(Math.sin(x)); lines.push([[x, y + 30], [x + 2, y]], loop(x + 2, y - 9, 8, 8, 1), [[x - 12, y + 10], [x, y + 25], [x + 13, y + 7]]); }
  drawn(pen, FAR, 7, lines);
}

/** The gate, and the road out of it: the one place he has gone over again and again. */
function gate(pen: Pen): void {
  const { x, y } = GATE, lines: Way[] = [];
  for (const s of [-1, 1]) lines.push([[x + s * 96, y + 6], [x + s * 94, y - 236]], [[x + s * 124, y + 4], [x + s * 122, y - 232]], [[x + s * 92, y - 238], [x + s * 126, y - 234]], loop(x + s * 108, y - 256, 17, 17));
  // Its leaves stand open, away from us; the road goes on between them and over the hill.
  for (const s of [-1, 1]) { lines.push([[x + s * 92, y - 206], [x + s * 50, y - 176], [x + s * 50, y - 34], [x + s * 92, y - 14]]); for (let k = 1; k < 4; k++) lines.push([[x + s * (92 - k * 10.5), y - 206 + k * 7], [x + s * (92 - k * 10.5), y - 14 - k * 5]]); }
  lines.push([[x - 84, y + 40], [x - 44, y - 20], [x - 16, y - 66], [x + 14, y - 96]], [[x + 96, y + 40], [x + 60, y - 16], [x + 32, y - 62], [x + 26, y - 96]]);
  // The sun, half up behind the hill the road goes over, and its rays.
  lines.push(Array.from({ length: 15 }, (_, k) => { const a = Math.PI + (k / 14) * Math.PI; return [x + 20 + Math.cos(a) * 34, y - 98 + Math.sin(a) * 34] as const; }), ...[0, 1, 2, 3, 4].map((k): Way => { const a = Math.PI * (1.12 + k * 0.19); return [[x + 20 + Math.cos(a) * 48, y - 98 + Math.sin(a) * 48], [x + 20 + Math.cos(a) * (74 + (k % 2) * 12), y - 98 + Math.sin(a) * (74 + (k % 2) * 12)]]; }));
  drawn(pen, "#8a2070", 14, lines);
  drawn(pen, PINK, 10, lines);
}

/** His bed: on two chains, made for a man; and he is not one. The blanket goes over its edge and away along the floor. */
function bed(b: Brush): void {
  const { x0, x1, y } = BED, mid = (x0 + x1) / 2 + 14;
  for (const x of [x0 + 14, x1 - 14]) for (let k = 0; k < 7; k++) b.stroke(k % 2 === 0 ? "#9db6c4" : "#5c7a8c", 6, [x, 330 + k * 25 + 4], [x, 330 + k * 25 + 20]);
  for (const x of [x0 + 14, x1 - 14]) b.round(x - 13, 314, 26, 20, 4, "#7f9aaa");
  b.form("#060e18b0", `M${x0} ${y + 26}L${mid} ${y + 176}L${x1} ${y + 26}V${FLOOR}H${x0}Z`, 0, 0, 1);
  // The frame, broken in the middle; the mattress folded into it with the shape of him.
  b.stroke("#1a2c3c", 26, [x0, y + 14], [mid - 12, y + 150]);
  b.stroke("#1a2c3c", 26, [mid + 14, y + 156], [x1, y + 14]);
  b.stroke("#8fabba", 8, [x0, y + 8], [mid - 14, y + 142]);
  b.stroke("#8fabba", 8, [mid + 16, y + 148], [x1, y + 8]);
  b.form(b.shade(y - 40, y + 140, "#d4e6f0", "#93adbe", "#4d6578"), `M${x0 - 6} ${y - 32}C${x0 + 60} ${y - 26} ${mid - 80} ${y + 92} ${mid} ${y + 96}C${mid + 80} ${y + 92} ${x1 - 60} ${y - 26} ${x1 + 6} ${y - 32}V${y + 6}C${x1 - 60} ${y + 20} ${mid + 60} ${y + 140} ${mid} ${y + 144}C${mid - 60} ${y + 140} ${x0 + 60} ${y + 20} ${x0 - 6} ${y + 6}Z`, 0, 0, 1);
  for (let k = 0; k < 6; k++) { const u = (k + 0.7) / 6.4, x = x0 + (x1 - x0) * u, d = 122 * Math.sin(Math.PI * u) ** 1.5; b.stroke("#7f9ab080", 5, [x - 4, y - 24 + d], [x + 4, y + 6 + d]); }
  b.form(b.shade(y - 70, y - 10, "#e6f4fc", "#9fb8c8"), `M${x0 + 2} ${y - 34}C${x0 - 10} ${y - 72} ${x0 + 20} ${y - 80} ${x0 + 56} ${y - 62}C${x0 + 92} ${y - 52} ${x0 + 116} ${y - 28} ${x0 + 104} ${y + 6}C${x0 + 70} ${y + 4} ${x0 + 30} ${y - 18} ${x0 + 2} ${y - 34}Z`, 0, 0, 1);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.own_cell), random = randomSource(43);
  // Blocks as long as he is, painted over so often that their edges are round.
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#4c6a80", "#456178", "#2c4256"));
  pen.fillStyle = "#1c2f4090";
  pen.beginPath();
  for (let row = 0, y = -20; y < FLOOR; row++, y += 118) { pen.rect(-1920, y, 3840, 5); for (let x = -1920 + (row % 2) * 150; x < 1920; x += 300) pen.rect(x, y, 5, 118); }
  pen.fill();
  pen.fillStyle = "#a9c6d626";
  pen.beginPath();
  for (let row = 0, y = -15; y < FLOOR; row++, y += 118) pen.rect(-1920, y, 3840, 4);
  pen.fill();
  for (let k = 0; k < 26; k++) b.oval(-1900 + random() * 3800, 40 + random() * 600, 20 + random() * 60, 8 + random() * 26, "#1c2f4018");
  view(pen);
  bed(b);
  dusk(pen, "12 22 38", [{ x: 1318, y: 320, w: 440, h: 270 }, { x: -580, y: 520, w: 420, h: 260, full: 0.6 }], { top: 0.4, low: 0.44, side: 0.2, most: 0.86 });
  // The moon, through two rows of three panes and what is between them.
  const { x, y, across, down } = MOON;
  for (const [grow, color] of [[7, "#cfeaff14"], [3, "#cfeaff1c"], [0, "#cfe4ff4c"]] as const) {
    pen.save();
    pen.globalCompositeOperation = "lighter";
    pen.transform(across[0] / 100, across[1] / 100, down[0] / 100, down[1] / 100, x, y);
    pen.fillStyle = color;
    pen.beginPath();
    for (let row = 0; row < PANES[1]; row++) for (let k = 0; k < PANES[0]; k++) pen.rect(k * 100 + k * 18 - grow, row * 100 + row * 9 - grow * 0.6, 100 + grow * 2, 100 + grow * 1.2);
    pen.fill();
    pen.restore();
  }
  gate(pen);
  b.rect(-1920, 610, 3840, 110, b.shade(610, FLOOR, `${deep}00`, `${deep}90`));
}

export const own_cell: Room = {
  wall,
  tints: { slab: "#4d6a80", joint: "#0b1420", moon: "#cfe9ff" },
  // Bare concrete falling a little toward the hole in the middle of it. Its grate lies beside it, and the blanket's end is in it.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec3 color = slab * (.07 + .13*near);
    color *= .9 + .12*sin(pos.x*1.4+sin(pos.y*2.1))*sin(pos.y*1.6+pos.x*.4);
    vec2 to = (pos - vec2(-2.7,-4.35)) * vec2(1.,2.35);
    float d = length(to), wide = fwidth(d);
    color *= 1. - .3*exp(-d*.7);
    color = mix(color, moon*.16, smoothstep(.62-wide,.62,d) * (1.-smoothstep(.74,.74+wide,d)));
    color = mix(color, vec3(.002,.004,.008), 1.-smoothstep(.62-wide,.62,d));
    float wet = exp(-max(d-.7,0.)*1.5);
    color += shine(pos + .01*sin(pos.yx*9.), vec2(.006,.03)) * (.08 + .3*wet);
    vec2 off = (pos - vec2(-.95,-4.7)) * vec2(1.,2.35);
    float lid = length(off), bars = step(.32, fract((off.x*.9+off.y*.4)*3.6));
    float iron = max((1.-smoothstep(.72,.72+wide,lid))*bars, smoothstep(.6-wide,.6,lid)*(1.-smoothstep(.72,.72+wide,lid)));
    color = mix(color, moon*(.09+.05*near), iron);
    float over = length(vec2(pos.x - 13.2, (pos.y + 5.4)*1.3));
    color += moon * .05 * exp(-over*over*.2);
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    // Clouds go over the moon; and something under the floor has the blanket by its end, and pulls.
    const cloud = patch({ x: MOON.x - 60, y: MOON.y - 90, w: 560, h: 560 }, 3, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    const w = 330, h = 250, { x1, y } = BED;
    const blanket = patch({ x: x1 - 190, y: y - 44, w, h }, 2, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(w, h, (pen) => {
      const b = brush(pen, ROOM_INKS.own_cell);
      b.form("#07101a80", "M18 40C70 20 150 6 196 10C214 60 214 120 250 170C280 206 310 226 328 246H200C170 216 160 180 140 150C104 128 60 96 18 40Z", 6, 6, 1);
      b.form(b.shade(0, 250, "#c06a9e", "#97357a", "#451848"), "M18 34C70 16 150 0 196 6C214 56 214 116 250 166C280 202 306 226 326 250H196C170 212 160 176 140 146C104 124 60 92 18 34Z", 0, 0, 1);
      for (const [a, c, d, e] of [[[60, 24], [96, 70], [152, 104], [190, 170]], [[112, 12], [142, 60], [186, 110], [226, 190]], [[158, 6], [180, 60], [204, 116], [262, 200]]] as const) b.stroke("#d9a3c4", 7, a, c, d, e);
    }) }));
    const still = blanket.position.clone(), flat = blanket.scale.clone();
    return (time) => {
      cloud.material.opacity = 0.09 + 0.05 * Math.sin(time * 0.37) * Math.sin(time * 0.23 + 1);
      const t = time % 7.6, tug = t > 5 ? Math.exp(-(t - 5) * 3.2) * Math.abs(Math.sin((t - 5) * 9)) : 0;
      blanket.position.set(still.x + 0.05 * tug, still.y - 0.05 * tug, still.z);
      blanket.scale.set(flat.x * (1 + 0.03 * tug), flat.y * (1 + 0.04 * tug), 1);
    };
  },
};
