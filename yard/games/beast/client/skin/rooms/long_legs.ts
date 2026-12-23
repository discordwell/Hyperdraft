import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk } from "./strokes.ts";
import { sky } from "./yard.ts";

// Over the Fence (2026-12-23): the field on the other side of the wire, with the moon coming up out of its mist, as large as it
// is only then. There are legs before it. They go up out of the picture, and one of them is on its way over.

const { deep, light, signal } = ROOM_INKS.long_legs;

const MOON = { x: 665, y: 372, r: 214 } as const, WIRE = 424, GROUND = 640;
/** Where the fence is trodden down: its middle, how far to either side, how deep. */
const BENT = { x: 640, half: 270, down: 128 } as const;
const top = (x: number): number => { const t = Math.min(1, Math.abs(x - BENT.x) / BENT.half); return WIRE + BENT.down * (1 - t * t * (3 - 2 * t)); };

/** A leg, from out of the picture down to its foot: a knee that is too high, and one more. */
function leg(b: Brush, color: string, x: number, lean: number, w: number, foot: number): void {
  const knee = [x + lean, 236] as const, second = [x + lean * 0.35, 470] as const;
  b.shape(color, [x - w * 0.7, -10], [x + w * 0.7, -10], [knee[0] + w * 0.55, knee[1]], [second[0] + w * 0.42, second[1]], [x + w * 0.3, foot], [x - w * 0.3, foot], [second[0] - w * 0.42, second[1]], [knee[0] - w * 0.55, knee[1]]);
  b.oval(knee[0], knee[1], w * 0.86, w * 1.05, color); b.oval(second[0], second[1], w * 0.62, w * 0.8, color);
  b.shape(color, [x - w * 0.4, foot - 22], [x + w * 0.4, foot - 22], [x + w * 1.7, foot], [x + w * 0.5, foot - 4], [x - w * 0.2, foot + 3], [x - w * 1.4, foot]);
}
/** The fence: its posts, its mesh, its three wires with barbs; all of it goes down where they come over. */
function fence(b: Brush, pen: Pen): void {
  pen.strokeStyle = "#8a5a7466"; pen.lineWidth = 2.6; pen.beginPath();
  for (let x = -2300; x < 1920; x += 30) for (const s of [1, -1]) { let first = true; for (let y = 0; y <= 284; y += 71) { const at = x + (s > 0 ? y : 284 - y), t = top(at), py = t + (FLOOR - t) * (y / 284); if (first) pen.moveTo(at, py); else pen.lineTo(at, py); first = false; } }
  pen.stroke();
  for (const [dy, w] of [[0, 7], [-30, 4], [-56, 4]] as const) { pen.strokeStyle = "#2a1024"; pen.lineWidth = w; pen.beginPath(); for (let x = -1920; x <= 1920; x += 24) pen.lineTo(x, top(x) + dy); pen.stroke(); }
  pen.strokeStyle = "#2a1024"; pen.lineWidth = 3; pen.beginPath();
  for (const dy of [-30, -56]) for (let x = -1900; x < 1920; x += 48) { const y = top(x) + dy; pen.moveTo(x - 6, y - 7); pen.lineTo(x + 6, y + 7); pen.moveTo(x + 6, y - 7); pen.lineTo(x - 6, y + 7); }
  pen.stroke();
  for (let x = -1860; x < 1920; x += 250) { const y = top(x), tip = (x - BENT.x) * (y - WIRE) * -0.0016; b.shape("#2a1024", [x - 9, FLOOR], [x + 9, FLOOR], [x + tip + 9, y - 66], [x + tip - 9, y - 66]); b.shape("#a86a80", [x - 5, FLOOR], [x - 1, FLOOR], [x + tip - 1, y - 60], [x + tip - 5, y - 60]); }
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.long_legs), random = randomSource(191);
  sky(b, pen, random, GROUND, 150, "#2a1238", "#5c2850", "#a04c5e", "#d88470");
  b.glow(MOON.x, MOON.y, 620, 520, `${signal}50`);
  b.oval(MOON.x, MOON.y, MOON.r, MOON.r, b.shade(MOON.y - MOON.r, MOON.y + MOON.r, "#ffdca0", "#ffb878", "#f08a62"));
  for (const [dx, dy, rx, ry] of [[-84, -70, 52, 38], [60, -110, 34, 22], [96, 20, 60, 44], [-40, 66, 40, 26], [-128, 40, 24, 30]] as const) b.oval(MOON.x + dx, MOON.y + dy, rx, ry, "#e08a5c50");
  // The field's edge, far off; then those who are still on it, the nearer the darker; mist about their feet.
  b.form("#7a3a54", `M-1920 ${GROUND}V560C-1500 520 -1200 580 -800 548C-300 516 200 590 700 566C1200 544 1500 580 1920 548V${FLOOR}H-1920Z`, 0, 0, 1);
  for (const [x, lean, w] of [[-1720, 36, 15], [-1600, -30, 15], [-760, 30, 13], [-690, -22, 13], [60, 34, 14], [130, -26, 14], [1420, 40, 16], [1540, -30, 16]] as const) leg(b, "#6a3050", x, lean, w, 612);
  b.rect(-1920, 520, 3840, 188, b.shade(520, FLOOR, "#e8a08a00", "#e8a08a58", "#c0707030"));
  for (const [x, lean, w] of [[566, -52, 25], [806, 60, 25]] as const) leg(b, "#2a1024", x, lean, w, 668);
  dusk(pen, "27 10 34", { x: MOON.x, y: MOON.y, w: 440, h: 330 }, { top: 0.44, low: 0.38, side: 0.14, most: 0.86 });
  fence(b, pen);
  b.rect(-1920, 620, 3840, 88, b.shade(620, FLOOR, `${deep}00`, `${deep}a0`));
}

export const long_legs: Room = {
  wall,
  tints: { grass: "#8a5468", dark: "#1e0c22", lamp: signal },
  // Trodden grass, and the fence's shadow on it, square by square, longer toward us.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float tuft = fract(sin(dot(floor(pos*vec2(26.,9.)+vec2(0.,sin(pos.x*3.))),vec2(12.99,78.2)))*437.5);
    vec3 color = mix(dark, grass, .4+.5*tuft) * (.075 + .13*near);
    float down = pos.y + 6., from = (pos.x - ${(MOON.x / 100).toFixed(2)}) / (1.+.12*down);
    vec2 net = vec2(from*1.7 + down*.7, from*1.7 - down*.7); float wire = min(abs(fract(net.x)-.5), abs(fract(net.y)-.5));
    float gap_ = 1.-smoothstep(1.6,2.6,abs(from+.25));
    color += lamp * .17 * exp(-pow(from*.27,2.)) * exp(-.24*down) * (1. - .55*(1.-gap_)*(1.-smoothstep(.03,.09,wire))) * (.7+.5*tuft);
    return color * (.88+.2*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    // The one on its way over: it lifts, and thinks about it, and is put down again on the side it came from.
    const w = 260, h = 700, step = patch({ x: 1010, y: -40, w, h }, 0.5, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(w, h, (pen) => { const b = brush(pen, ROOM_INKS.long_legs); pen.translate(130, 40); leg(b, "#32142c", 0, 64, 22, 640); }) }));
    const mist = [0, 1, 2].map((k) => ({ k, mesh: patch({ x: 0, y: 560, w: 1300, h: 170 }, 1 + k * 0.1, new THREE.MeshBasicMaterial({ map: soft, color: "#ffb8a0", transparent: true, depthWrite: false })) }));
    const glow = patch({ x: MOON.x - 460, y: MOON.y - 400, w: 920, h: 800 }, 2, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      const up = Math.max(0, Math.sin(time * 0.35 + 0.6)) ** 2;
      step.position.y = (540 - (310 - 86 * up)) / 100;
      step.position.x = (1140 - 46 * up) / 100;
      step.rotation.z = -0.07 * up;
      for (const { k, mesh } of mist) { mesh.position.x = (-1100 + k * 1100 + 240 * Math.sin(time * 0.11 + k * 2)) / 100; mesh.material.opacity = 0.13; }
      glow.material.opacity = 0.09;
    };
  },
};
