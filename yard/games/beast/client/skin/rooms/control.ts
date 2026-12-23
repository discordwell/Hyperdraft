import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, disc, dusk } from "./strokes.ts";

// The Control Room (2026-12-23): she has a screen here for every cell there is. All of them are off but the big one in the
// middle, and that one shows a cell with nobody in it: a bed broken in two, a gate drawn on the wall in pink. She has gone on
// watching it, for the tea by it is hot.

const { deep, light, signal } = ROOM_INKS.control;

/** The screen that is on, over the heads and under the counters: its middle, and half of its width and height. */
const ON = { x: 372, y: 222, w: 214, h: 152 } as const;
/** The rows of the others: their middles, one screen's size, and how far apart they stand. */
const ROWS = [92, 222, 352] as const, SET = { w: 146, h: 108 } as const, EVERY = 178;
/** The desk along all of it. */
const DESK = 470;

/** A set, about its middle: its case, its glass bulging, and what window there is in it. */
function set(b: Brush, x: number, y: number, w: number, h: number): void {
  b.round(x - w / 2, y - h / 2, w, h, 12, "#1d0c14");
  b.round(x - w / 2 + 4, y - h / 2 + 3, w - 8, h - 9, 10, b.shade(y - h / 2, y + h / 2, "#a87a78", "#6e464c", "#3f2630"));
}
const glass = (x: number, y: number, w: number, h: number): string => { const l = x - w / 2, r = x + w / 2, t = y - h / 2, d = y + h / 2, q = Math.min(w, h) * 0.07; return `M${l + q} ${t}Q${x} ${t - q} ${r - q} ${t}Q${r} ${t} ${r} ${t + q}Q${r + q} ${y} ${r} ${d - q}Q${r} ${d} ${r - q} ${d}Q${x} ${d + q} ${l + q} ${d}Q${l} ${d} ${l} ${d - q}Q${l - q} ${y} ${l} ${t + q}Q${l} ${t} ${l + q} ${t}Z`; };

function sets(b: Brush, pen: Pen, random: () => number): void {
  const dead: string[] = [], shine: (readonly [number, number])[] = [];
  for (const y of ROWS) for (let x = ON.x - EVERY * 13; x < 1960; x += EVERY) {
    if (x < -1960 || (Math.abs(x - ON.x) < ON.w + 60 && Math.abs(y - ON.y) < ON.h + 60)) continue;
    set(b, x, y, SET.w, SET.h);
    dead.push(glass(x - 12, y - 4, 102, 80));
    shine.push([x, y]);
    // Two knobs, and a lamp that says it has been switched off.
    pen.fillStyle = "#2c1620";
    pen.beginPath();
    for (const dy of [-26, -4]) { pen.moveTo(x + 62, y + dy); pen.arc(x + 56, y + dy, 6, 0, TAU); }
    pen.fill();
    disc(pen, x + 56, y + 26, 4, random() > 0.12 ? "#5a1c24" : "#ff5a4a");
  }
  b.form("#0f0a12", dead.join(""), 0, 0, 1);
  pen.fillStyle = "#c9a8b426";
  pen.beginPath();
  for (const [x, y] of shine) { pen.moveTo(x - 58, y - 38); pen.lineTo(x - 22, y - 40); pen.lineTo(x - 50, y + 24); pen.lineTo(x - 60, y + 26); pen.closePath(); }
  pen.fill();
}

/** What it shows: his cell from the camera over its door, in the grey-green of such things; only his pink comes through. */
function empty(b: Brush, pen: Pen): void {
  const { x, y, w, h } = ON, at = (u: number, v: number): readonly [number, number] => [x + u * w, y + v * h];
  b.within(new Path2D(glass(x, y, w * 2 - 44, h * 2 - 44)), () => {
    b.rect(x - w, y - h, w * 2, h * 2, "#7fc4bc");
    b.shape(b.across(x - w, x - 0.5 * w, "#4f9a98", "#79bcb4"), at(-1.1, -1.1), at(-0.52, -0.62), at(-0.52, 0.26), at(-1.1, 1.1));
    b.shape(b.shade(y - h, y + 0.3 * h, "#a4dcd0", "#c4f0e2"), at(-0.52, -0.62), at(0.66, -0.62), at(0.66, 0.26), at(-0.52, 0.26));
    b.shape(b.across(x + 0.6 * w, x + w, "#8accc2", "#5fa8a4"), at(0.66, -0.62), at(1.1, -1.1), at(1.1, 1.1), at(0.66, 0.26));
    b.shape(b.shade(y + 0.2 * h, y + h, "#4c9492", "#76b8b0"), at(-0.52, 0.26), at(0.66, 0.26), at(1.1, 1.1), at(-1.1, 1.1));
    b.shape("#5fa8a4", at(-1.1, -1.1), at(1.1, -1.1), at(0.66, -0.62), at(-0.52, -0.62));
    // On the far wall his gate, and hills; before it the bed that broke in the middle, hung on its two chains.
    const line = (color: string, width: number, ...points: readonly (readonly [number, number])[]): void => b.stroke(color, width, ...points.map(([u, v]) => at(u, v)));
    for (const [color, width] of [["#c43a90", 8], ["#ff72c4", 5]] as const) {
      line(color, width, [-0.5, -0.02], [-0.3, -0.1], [-0.08, -0.03], [0.12, -0.06]);
      line(color, width, [0.5, -0.05], [0.58, -0.09], [0.65, -0.05]);
      line(color, width, [-0.36, -0.1], [-0.36, -0.24], [-0.43, -0.33], [-0.36, -0.42], [-0.29, -0.33], [-0.36, -0.24]);
      for (const s of [-1, 1]) { line(color, width, [0.32 + s * 0.16, 0.02], [0.32 + s * 0.16, -0.44]); line(color, width, [0.32 + s * 0.15, -0.37], [0.32 + s * 0.07, -0.29], [0.32 + s * 0.07, -0.04], [0.32 + s * 0.15, 0.01]); }
      line(color, width, [0.22, 0.12], [0.3, -0.06], [0.34, -0.06], [0.44, 0.12]);
    }
    for (const u of [-0.47, 0.03]) line("#2a6468", 4, [u, 0.0], [u, -0.2]);
    b.shape("#1f5054", at(-0.5, 0.06), at(-0.22, 0.36), at(0.06, 0.06), at(0.06, 0.4), at(-0.5, 0.4));
    line("#e8fff8", 17, [-0.48, 0.0], [-0.3, 0.2], [-0.22, 0.24], [-0.14, 0.2], [0.04, 0.0]);
    line("#8fc8c0", 4, [-0.48, 0.07], [-0.24, 0.32], [-0.2, 0.32], [0.04, 0.07]);
    // Of the blanket one end is on the bed yet, and the other in the hole in the floor.
    const [hx, hy] = at(0.2, 0.62);
    b.oval(hx, hy, 56, 16, "#d0f4ea");
    b.oval(hx, hy + 2, 49, 13, "#0c2a30");
    b.shape("#ff8ccc", at(-0.1, 0.02), at(0.07, -0.05), at(0.1, 0.3), at(0.26, 0.6), at(0.22, 0.7), at(0.06, 0.64), at(-0.02, 0.36));
    // What a camera does to it: lines across, the corners dark.
    pen.fillStyle = "#0c3a4030";
    pen.beginPath();
    for (let v = y - h; v < y + h; v += 6) pen.rect(x - w, v, w * 2, 2);
    pen.fill();
    const edge = pen.createRadialGradient(x, y, h * 0.7, x, y, w * 1.16);
    edge.addColorStop(0, "#08262c00");
    edge.addColorStop(1, "#08262cc0");
    b.rect(x - w, y - h, w * 2, h * 2, edge);
    b.shape("#ffffff20", at(-0.86, -0.9), at(-0.3, -0.92), at(-0.62, 0.4), at(-0.86, 0.5));
  });
}

/** The desk: switches by the hundred, and what she had by her. */
function desk(b: Brush, pen: Pen, random: () => number): void {
  b.rect(-1920, DESK, 3840, 14, "#c08a80");
  b.shape(b.shade(DESK + 14, 560, "#7a4a50", "#4e2c38"), [-1920, DESK + 14], [1920, DESK + 14], [1920, 562], [-1920, 562]);
  b.rect(-1920, 562, 3840, FLOOR - 562, b.shade(562, FLOOR, "#3a1e2a", "#24121c"));
  b.rect(-1920, 560, 3840, 6, "#a0706c");
  const keys: Readonly<Record<string, (readonly [number, number])[]>> = { "#d9b0a4": [], "#8a5a5c": [], "#c4504a": [] }, colors = Object.keys(keys);
  for (let x = -1900; x < 1920; x += 26) for (const y of [496, 520, 542]) if (random() > 0.16) keys[colors[random() > 0.9 ? 2 : random() > 0.5 ? 1 : 0]!]!.push([x, y]);
  for (const color of colors) { pen.fillStyle = color; pen.beginPath(); for (const [x, y] of keys[color]!) pen.rect(x, y, 15, 9); pen.fill(); }
  for (let x = -1760; x < 1920; x += 356) b.rect(x, 566, 4, FLOOR - 566, "#1a0c14");
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.control), random = randomSource(71);
  // Dark red leather, buttoned, behind all of it: it is her room.
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#7c2c3e", "#8c3646", "#4e1e2e"));
  for (const y of [27, 157, 287, 417]) { b.rect(-1920, y - 5, 3840, 10, "#4a1a2a"); b.rect(-1920, y + 5, 3840, 3, "#b4606a"); }
  sets(b, pen, random);
  desk(b, pen, random);
  dusk(pen, "28 9 20", { x: ON.x, y: 240, w: 470, h: 300 }, { top: 0.46, low: 0.38, side: 0.22, most: 0.88 });
  b.glow(ON.x, ON.y, 560, 420, `${signal}40`);
  // The big one, and its light down over the desk.
  b.round(ON.x - ON.w - 14, ON.y - ON.h - 10, ON.w * 2 + 28, ON.h * 2 + 26, 22, "#1d0c14");
  b.round(ON.x - ON.w - 7, ON.y - ON.h - 4, ON.w * 2 + 14, ON.h * 2 + 10, 18, b.shade(ON.y - ON.h, ON.y + ON.h, "#d8a49a", "#9a6666", "#5a3440"));
  b.round(ON.x - ON.w + 10, ON.y - ON.h + 11, ON.w * 2 - 20, ON.h * 2 - 24, 22, "#12080e");
  empty(b, pen);
  b.shape(b.shade(DESK, 562, `${light}50`, `${light}08`), [ON.x - 190, DESK], [ON.x + 190, DESK], [ON.x + 270, 562], [ON.x - 270, 562]);
  // Her cup.
  b.form("#f4e6dc", "M-19 -34H19L15 0H-15Z", ON.x + 246, DESK + 4, 1);
  b.stroke("#f4e6dc", 6, [ON.x + 264, DESK - 24], [ON.x + 280, DESK - 20], [ON.x + 262, DESK - 8]);
  b.rect(-1920, 610, 3840, 98, b.shade(610, FLOOR, `${deep}00`, `${deep}80`));
}

export const control: Room = {
  wall,
  tints: { pile: "#7a2c40", line: "#2a0e1a", lamp: "#a8f0e0" },
  // Carpet, in her red, with a border woven into it; the screen's light lies on it, shaking a little.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec3 color = pile * (.08 + .13*near) * (.9 + .16*grit);
    vec2 at = abs(fract(pos / vec2(2.3,1.7)) - .5);
    float knot = 1. - smoothstep(.0,.03+fwidth(pos.y),abs(at.x*.8 + at.y - .3));
    color = mix(color, line, .5*knot);
    float over = length(vec2((pos.x - ${(ON.x / 100).toFixed(2)})*.72, (pos.y + 6.)*1.1));
    color += lamp * (.12 + .008*sin(clock*17.)) * exp(-over*over*.16);
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const glow = patch({ x: ON.x - 420, y: ON.y - 330, w: 840, h: 700 }, 1, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    // The bar that rolls down such a picture; and the steam from the cup.
    const w = ON.w * 2 - 56, roll = patch({ x: ON.x - w / 2, y: ON.y, w, h: 34 }, 2, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: picture(8, 32, (pen) => { const g = pen.createLinearGradient(0, 0, 0, 32); for (const [at, a] of [[0, 0], [0.7, 0.2], [1, 0]] as const) g.addColorStop(at, `rgb(200 255 240 / ${a})`); pen.fillStyle = g; pen.fillRect(0, 0, 8, 32); }) }));
    const steam = [0, 1].map((k) => patch({ x: ON.x + 226, y: DESK - 110, w: 40, h: 76 }, 3 + k, new THREE.MeshBasicMaterial({ map: soft, color: "#ffe9dc", transparent: true, depthWrite: false })));
    return (time) => {
      glow.material.opacity = 0.17 + 0.02 * Math.sin(time * 17) * Math.sin(time * 3.1);
      const down = (time * 0.21) % 1, y = ON.y - ON.h + 42 + down * (ON.h * 2 - 84);
      roll.position.y = (540 - y) / 100;
      for (const [k, s] of steam.entries()) { const t = (time * 0.3 + k * 0.5) % 1; s.position.set((ON.x + 246 + 9 * Math.sin(t * 5 + k)) / 100, (540 - (DESK - 44 - t * 74)) / 100, s.position.z); s.material.opacity = 0.2 * Math.sin(t * Math.PI); }
    };
  },
};
