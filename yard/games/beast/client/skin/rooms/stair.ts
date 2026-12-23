import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Paint, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk, placed } from "./strokes.ts";

// The Moth Catcher (2026-12-23): the iron stair between the floors of the block. A night guard hung his coat over the
// landing's rail, under the only lamp, and went to get his net: by now there is more hole than coat, and the light comes
// through every one.
// It is the first room of all (asked for, 2026-12-23): the open cage, its money, the moth and the first hand are the lightest
// things in it, and the coat comes second. So its lamp is a cold and a low one, and the moth the one warm thing here.

const { deep, light, signal } = ROOM_INKS.stair;

/** The landing, and the lamp over it. */
const LAND = { x0: -960, x1: -196, y: 452 } as const, LAMP = { x: -500, y: 118 } as const;
/** The rail over the landing's edge, and the coat over the rail: its middle. */
const RAIL = LAND.y - 176, COAT = { x: -500, y: RAIL } as const, SIZE = 0.9;
/** A flight's steps: how far across and up each is. */
const STEP = { w: 62, h: 34 } as const;

/** A flight from its foot (or its top) at `x`, `y`, `n` steps, going `to` right (1) or left (-1) and `up` or down; its rail with it. */
function flight(b: Brush, x: number, y: number, n: number, to: 1 | -1, up: 1 | -1, iron: Paint, edge: Paint): void {
  const at = (k: number): readonly [number, number] => [x + to * k * STEP.w, y - up * k * STEP.h];
  const [ex, ey] = at(n);
  // Its two strings, the treads between them, and light on each tread's nose.
  b.shape(iron, [x, y - 8], [ex, ey - 8], [ex, ey + 40], [x, y + 40]);
  for (let k = 0; k <= n; k++) { const [sx, sy] = at(k); b.rect(sx - 38, sy - 8, 76, 9, iron); b.rect(sx - 38, sy - 9, 76, 3, edge); }
  for (let k = 0; k <= n; k += 1) { const [sx, sy] = at(k); b.rect(sx - 3, sy - 150, 6, 146, iron); }
  b.stroke(iron, 16, [x, y - 152], [ex, ey - 152]);
  b.stroke(edge, 4, [x, y - 158], [ex, ey - 158]);
}

/** The coat, about the middle of its shoulders on the rail: a long heavy one, and its hem and one cuff are eaten too. */
const CUT = "M-104 -16C-70 -34 -34 -40 -20 -46C-8 -36 8 -36 20 -46C34 -40 70 -34 104 -16C126 -2 136 40 142 96C146 142 150 176 150 210C146 204 134 200 130 212C124 218 114 216 110 208L100 118L108 300C96 304 92 290 78 292C62 294 66 318 50 322C36 326 34 312 22 314L6 330C-10 330 -10 306 -28 304C-46 302 -50 326 -68 324C-84 322 -84 306 -108 308L-100 118L-110 214C-116 224 -128 222 -134 214C-142 222 -150 218 -150 210C-150 176 -146 142 -142 96C-136 40 -126 -2 -104 -16Z";
/** Where it is eaten through: the holes' middles, how wide and tall, and how they lie. */
const EATEN = [[-54, 62, 24, 31, 0.5], [58, 96, 31, 25, -0.4], [-60, 176, 30, 36, -0.2], [46, 206, 27, 38, 0.35], [-16, 262, 24, 17, 0.2], [60, 24, 12, 9, 0.3], [-86, 116, 9, 12, 0], [24, 142, 10, 14, 0.6], [-26, 118, 7, 6, 0], [84, 158, 8, 11, 0.2], [-20, 214, 9, 8, 0], [126, 116, 9, 15, 0.1], [-126, 158, 9, 13, -0.1], [-84, 252, 11, 14, 0.3], [84, 262, 10, 12, 0], [14, 60, 6, 6, 0], [-32, 24, 6, 5, 0], [6, 186, 5, 6, 0]] as const;
/** A hole's edge, `far` out from its own. */
const bitten = ([x, y, w, h, lean]: (typeof EATEN)[number], k: number, far: number): string => `M${Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * Math.PI * 2, d = 1 + 0.13 * Math.sin(a * 3 + k * 1.9) + 0.07 * Math.sin(a * 5 + k), u = Math.cos(a) * (w * d + far), v = Math.sin(a) * (h * d + far); return `${(x + u * Math.cos(lean) - v * Math.sin(lean)).toFixed(1)} ${(y + u * Math.sin(lean) + v * Math.cos(lean)).toFixed(1)}`; }).join("L")}Z`;

function coat(b: Brush): void {
  b.form("#0a081899", CUT, 16, 14, 1);
  // The lamp is behind it: dark, and bright along its shoulders.
  b.form(b.shade(-46, 320, "#4a4f86", "#2b2f60", "#1c1c44"), CUT, 0, 0, 1);
  b.form("#1a1a40", "M-20 -46C-30 -20 -14 4 0 20C14 4 30 -20 20 -46C8 -36 -8 -36 -20 -46Z", 0, 0, 1);
  b.form("#565c96", "M-22 -45C-46 -30 -50 -6 -38 16L-4 34C-16 6 -24 -16 -22 -45ZM22 -45C46 -30 50 -6 38 16L4 34C16 6 24 -16 22 -45Z", 0, 0, 1);
  b.stroke("#14143a", 4, [2, 34], [4, 120], [8, 316]);
  for (const s of [-1, 1]) { b.stroke("#14143a", 4, [s * 100, 40], [s * 101, 206]); b.round(s * 60 - 28, 226, 56, 9, 3, "#14143a"); }
  for (const s of [-1, 1]) b.stroke("#a59ce0", 4, [s * 128, 30], [s * 104, -14], [s * 60, -31], [s * 24, -44]);
  for (const y of [70, 122, 236]) { b.oval(-12, y, 6.5, 6.5, "#8d86bd"); b.oval(-13.5, y - 1.5, 2.6, 2.6, "#c9c3ee"); }
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.stair), random = randomSource(23);
  // The shaft: painted brick, two storeys of it, a dado as high as a shoulder.
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#4a3f78", "#5a4c86", "#3a3064"));
  pen.fillStyle = "#2b225266";
  for (let row = 0, y = 0; y < FLOOR; row++, y += 30) { pen.fillRect(-1920, y, 3840, 2); for (let x = -1920 + (row % 2) * 44; x < 1920; x += 88) if (row % 2 === 0 || random() > 0.4) pen.fillRect(x, y, 2, 30); }
  // The floor above: its slab, and the hole the stair goes up through.
  b.rect(-1920, 0, 760, 40, "#1c1638");
  b.rect(-1920, 40, 760, 8, "#7a6cab");
  b.rect(620, 0, 1300, 40, "#1c1638");
  b.rect(620, 40, 1300, 8, "#7a6cab");
  // A tall window on the stair, night behind it.
  for (const x of [330, 1180]) { b.rect(x - 8, 92, 226, 330, "#241c46"); b.rect(x, 100, 210, 314, b.shade(100, 414, "#1b2350", "#2c3a72")); for (let k = 1; k < 3; k++) b.rect(x + k * 70 - 4, 100, 8, 314, "#241c46"); for (const y of [204, 308]) b.rect(x, y, 210, 8, "#241c46"); b.rect(x - 18, 418, 246, 14, "#6d60a0"); }
  // The flight behind, from the landing up and away to the left.
  flight(b, LAND.x0 + 10, LAND.y, 14, -1, 1, "#33285e", b.across(LAND.x0 - 500, LAND.x0, "#8577b8", "#8f86c6"));
  dusk(pen, "20 14 40", { x: LAMP.x, y: 290, w: 470, h: 340 }, { top: 0.36, low: 0.4, side: 0.26, most: 0.86 });
  b.glow(LAMP.x, LAMP.y + 60, 620, 480, `${signal}48`);
  // The landing on its two posts, dark under it, and the flight down to the floor on the right.
  b.rect(LAND.x0 + 30, LAND.y + 30, LAND.x1 - LAND.x0 - 60, FLOOR - LAND.y - 30, b.shade(LAND.y, FLOOR, "#0e0a20e8", "#171130a0"));
  for (const x of [LAND.x0 + 24, LAND.x1 - 50]) b.rect(x, LAND.y + 20, 26, FLOOR - LAND.y - 20, b.across(x, x + 26, "#5b4d8c", "#2a2150", "#17112e"));
  for (const s of [0, 1]) b.stroke("#2a2150", 10, [LAND.x0 + 40 + s * (LAND.x1 - LAND.x0 - 80), LAND.y + 40], [LAND.x0 + 170 + s * (LAND.x1 - LAND.x0 - 340), FLOOR]);
  flight(b, LAND.x1 - 6, LAND.y, 7, 1, -1, b.across(LAND.x1, LAND.x1 + 460, "#4b3866", "#2a2050"), b.across(LAND.x1, LAND.x1 + 460, "#9188c8", "#5f5494"));
  b.rect(LAND.x0, LAND.y, LAND.x1 - LAND.x0, 34, b.shade(LAND.y, LAND.y + 34, "#7a6fae", "#3a2d62", "#1a1334"));
  b.rect(LAND.x0, LAND.y - 3, LAND.x1 - LAND.x0, 6, "#a59ce0");
  for (let x = LAND.x0 + 20; x < LAND.x1; x += 52) b.rect(x, LAND.y + 10, 30, 6, "#120d27");
  // Its rail, with the light behind it.
  for (let x = LAND.x0; x <= LAND.x1; x += 47.75) b.rect(x - 4, RAIL, 8, LAND.y - RAIL, b.across(x - 4, x + 4, "#8a80c0", "#40345e"));
  b.rect(LAND.x0 - 8, RAIL - 10, LAND.x1 - LAND.x0 + 16, 18, b.shade(RAIL - 10, RAIL + 8, "#aba3e2", "#6a5f9c", "#352a54"));
  // The lamp: a plain enamel shade on a rod, moths' dust on it.
  b.rect(LAMP.x - 4, 0, 8, LAMP.y - 60, "#191230");
  b.form(b.shade(-66, 8, "#6d5aa0", "#2d2352"), "M-20 -66H20L30 -44C84 -34 112 -14 118 8H-118C-112 -14 -84 -34 -30 -44Z", LAMP.x, LAMP.y, 1);
  b.oval(LAMP.x, LAMP.y + 8, 118, 13, "#a39ad8");
  b.oval(LAMP.x, LAMP.y + 14, 34, 20, "#cfc9f6");
  b.shape(b.shade(LAMP.y + 8, LAND.y, `${light}50`, `${light}08`), [LAMP.x - 116, LAMP.y + 8], [LAMP.x + 116, LAMP.y + 8], [LAMP.x + 330, LAND.y], [LAMP.x - 330, LAND.y]);
  // What comes through goes on, down into the dark under the landing and out over the floor.
  for (const [x, y, w] of EATEN.slice(0, 7)) {
    const hx = COAT.x + x * SIZE, hy = COAT.y + y * SIZE, slope = ((hx - LAMP.x) * 1.5) / (hy - LAMP.y), to = hx + slope * (FLOOR - hy), r = w * SIZE;
    b.shape(b.shade(hy, FLOOR, `${light}66`, `${light}20`), [hx - r, hy], [hx + r, hy], [to + r * 1.9, FLOOR], [to - r * 1.9, FLOOR]);
  }
  placed(pen, COAT.x, COAT.y, -0.02, SIZE, () => {
    coat(b);
    for (const [k, hole] of EATEN.entries()) { b.form("#0f0d2c", bitten(hole, k, 3.5), 0, -1.5, 1); b.form(b.shade(hole[1] - 40, hole[1] + 40, "#aba2e6", "#7f75c4"), bitten(hole, k, 0), 0, 0, 1); }
  });
  b.glow(COAT.x, COAT.y + 90, 250, 230, `${light}24`);
  b.rect(-1920, 610, 3840, 110, b.shade(610, FLOOR, `${deep}00`, `${deep}98`));
}

/** What the holes let through, on the floor before the landing: each a small light place, about its middle. */
const SPOTS = EATEN.slice(0, 14).map(([x, y, w]) => `vec3(${((COAT.x + x * 2.1) / 100).toFixed(2)},${(-5.4 + y * 0.0064).toFixed(2)},${(w / 70).toFixed(2)})`);

export const stair: Room = {
  wall,
  tints: { tile: "#6a5c98", joint: "#120d24", lamp: "#a297ee" },
  // Worn tiles in a chequer; under the landing the lamp lies on them in as many pieces as there are holes.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(1.5,1.2), w = abs(fract(at*.5)*2.-1.)-.5, s = clamp(w/(fwidth(at)*1.2+.001),-1.,1.);
    vec3 color = mix(joint*1.6, tile, .5+.32*s.x*s.y) * (.07 + .13*near);
    color *= .92 + .14*sin(pos.x*1.6+sin(pos.y*2.1))*sin(pos.y*1.8);
    float lit = 0.;
    vec3 spots[${SPOTS.length}];
    ${SPOTS.map((s, i) => `spots[${i}] = ${s};`).join(" ")}
    for (int k = 0; k < ${SPOTS.length}; k++) { vec2 off = (pos - spots[k].xy) * vec2(1.,2.1); lit += 1. - smoothstep(spots[k].z*.7, spots[k].z*1.9, length(off)); }
    float over = length(vec2(pos.x + 5., (pos.y+5.)*1.4));
    color += lamp * (.34*min(lit,1.) + .1*exp(-over*over*.1));
    color += shine(pos, vec2(.008,.05)) * (.1 + .12*near);
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const glow = patch({ x: LAMP.x - 420, y: LAMP.y - 260, w: 840, h: 720 }, 1, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    // Small ones, at the lamp yet.
    const map = picture(48, 32, (pen) => { const b = brush(pen, ROOM_INKS.stair); for (const s of [-1, 1]) b.form("#2a1c30", `M0 0C${s * 4} -14 ${s * 20} -14 ${s * 21} -4C${s * 21} 4 ${s * 8} 6 ${s * 4} 4C${s * 12} 8 ${s * 8} 14 0 8Z`, 24, 16, 1); });
    const moths = [[0, 2.3, 120, 44, 1], [2.1, -1.7, 90, 60, 0.8], [4, 2.9, 60, 34, 0.66]].map(([from, speed, rx, ry, size]) => ({ from: from!, speed: speed!, rx: rx!, ry: ry!, size: size!, mesh: patch({ x: 0, y: 0, w: 48, h: 32 }, 3, new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false })) }));
    return (time) => {
      glow.material.opacity = 0.12 + 0.02 * Math.sin(time * 2.3);
      for (const { from, speed, rx, ry, size, mesh } of moths) {
        const a = from + time * speed, x = LAMP.x + rx * Math.cos(a), y = LAMP.y + 40 + ry * Math.sin(a) + 9 * Math.sin(a * 4.7);
        mesh.position.set(x / 100, (540 - y) / 100, mesh.position.z);
        mesh.scale.set(0.48 * size * (0.7 + 0.3 * Math.sin(time * 23 + from * 5)), 0.32 * size, 1);
        mesh.rotation.z = -0.6 * Math.cos(a) * Math.sign(speed);
      }
    };
  },
};
