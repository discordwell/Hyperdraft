import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk } from "./strokes.ts";
import { sky, town } from "./yard.ts";

// The Last Van (2026-12-23): the car park, every bay of it empty but one. The van stands with its back to us, its engine going and
// its doors wide open; in it a cage, a lamp, straw, and three bowls, one for each of them. The dust on the asphalt is from the rest.

const { deep, light, signal } = ROOM_INKS.last_van;

/** The van: its middle, half its width, its roof, its sill, the ground under it. */
const VAN = { x: 372, half: 206, top: 132, sill: 562, foot: 676 } as const, DOOR = 156;

/** Concrete, in panels as a motorway has them, with its painted foot; the town over it. */
function yard(b: Brush, pen: Pen, random: () => number): void {
  sky(b, pen, random, 330, 200, "#1a1a1e", "#3a3630", "#6a5a44");
  town(b, pen, random, 338, "#2a2826", "#ffca70");
  b.rect(-1920, 330, 3840, 378, b.shade(330, FLOOR, "#a89c84", "#8c8270", "#5a5448"));
  b.rect(-1920, 330, 3840, 12, "#d0c4a8"); b.rect(-1920, 342, 3840, 5, "#2a262280");
  for (let x = -1860; x < 1920; x += 310) { b.rect(x, 342, 5, 366, "#2a2622b0"); b.rect(x + 5, 342, 4, 366, "#d0c4a850"); for (const y of [380, 640]) { b.oval(x + 34, y, 7, 7, "#2a262290"); b.oval(x + 276, y, 7, 7, "#2a262290"); } }
  // One bay for each van, its bumper stop, and how it has worn the wall behind it.
  for (let x = -1715; x < 1920; x += 310) { b.round(x - 96, 672, 192, 30, 8, "#1c1a18"); b.round(x - 92, 675, 184, 20, 6, "#c8a83c"); for (let k = -80; k < 90; k += 46) b.shape("#1c1a18", [x + k, 675], [x + k + 20, 675], [x + k + 8, 695], [x + k - 12, 695]); b.rect(x - 70, 470 + random() * 40, 140, 7, "#2a262260"); }
}
/** What is in the van, from its far end: tin walls, a cage as wide as it is, its door off the latch. */
function inside(b: Brush, pen: Pen): void {
  const { x, half, top, sill } = VAN, l = x - half + 26, r = x + half - 26, t = top + 44, bl = x - 122, br = x + 122, bt = t + 38, bs = sill - 62;
  b.rect(l, t, r - l, sill - t, "#fff0c4");
  b.shape(b.across(l, bl, "#d8b878", "#fff0c4"), [l, t], [bl, bt], [bl, bs], [l, sill]); b.shape(b.across(br, r, "#fff0c4", "#c8a468"), [r, t], [br, bt], [br, bs], [r, sill]);
  b.shape("#fffbe8", [l, t], [r, t], [br, bt], [bl, bt]); b.rect(bl, bt, br - bl, bs - bt, b.shade(bt, bs, "#fff6d4", "#ecc888"));
  b.shape(b.shade(bs, sill, "#b8843c", "#e8bc60"), [bl, bs], [br, bs], [r, sill], [l, sill]);
  // Straw, and three bowls: two licked clean and one turned over.
  for (let k = 0; k < 46; k++) { const u = ((k * 37) % 46) / 46, v = ((k * 17) % 46) / 46, y = bs + 6 + v * (sill - bs - 12), wide = 120 + 60 * v, at = x - wide + 2 * wide * u; b.stroke(k % 3 ? "#ffe490" : "#8a5c24", 4, [at - 13, y + 4], [at + 12, y - 5]); }
  for (const [dx, c] of [[-104, "#d84a3c"], [0, "#3c78b8"]] as const) { b.form(c, "M-38 -24H38L30 0H-30Z", x + dx, sill - 14, 1, ["#1c1210", 6]); b.oval(x + dx, sill - 38, 36, 7, "#1c1210"); b.oval(x + dx, sill - 37, 30, 4, "#fff6e0"); }
  b.form("#58a054", "M-30 -26H30L39 0H-39Z", x + 106, sill - 12, 1, ["#1c1210", 6]);
  // The cage's front, and its door, which nobody has shut.
  const ink = "#1c1814";
  for (let k = 0; k <= 9; k++) { const at = l + 4 + k * ((r - l - 8) / 9); if (k > 4 && k < 9) continue; b.rect(at - 6, t, 12, sill - t - 50, ink); b.rect(at - 3, t, 4, sill - t - 50, "#a0a8a8"); }
  b.rect(l, t + 34, r - l, 14, ink); b.rect(l, t + 37, r - l, 5, "#a0a8a8"); b.rect(l, sill - 60, (r - l) * 0.46, 14, ink); b.rect(l, sill - 57, (r - l) * 0.46, 5, "#a0a8a8");
  b.round(x - 46, t + 4, 92, 17, 8, "#ffffff");
  // As bright as his cage's bars and no brighter.
  b.rect(l, t, r - l, sill - t, "#5c3c1c48");
}
function van(b: Brush, pen: Pen): void {
  const { x, half, top, sill, foot } = VAN, ink = "#14100e";
  b.oval(x, FLOOR - 14, half + 60, 22, "#0c0a0a");
  for (const s of [-1, 1]) b.round(x + s * (half - 48) - 34, 596, 68, 108, 14, "#0c0a0a");
  b.round(x - half - 8, top - 8, half * 2 + 16, foot - top + 8, 34, ink);
  b.round(x - half, top, half * 2, foot - top - 8, 28, b.shade(top, foot, "#a4a89c", "#84887e", "#565850"));
  b.rect(x - half + 18, top + 36, half * 2 - 36, sill - top - 28, ink);
  inside(b, pen);
  // Its doors, folded right back; on each a lamp, tall and red, and the plate's place empty.
  for (const s of [-1, 1]) {
    const a = x + s * half, c = a + s * DOOR;
    b.shape(ink, [a - s * 4, top + 22], [c + s * 8, top - 6], [c + s * 8, sill + 44], [a - s * 4, sill + 16]);
    b.shape(b.across(Math.min(a, c), Math.max(a, c), ...(s < 0 ? ["#5c6058", "#989c90"] : ["#989c90", "#5c6058"])), [a, top + 30], [c, top + 4], [c, sill + 34], [a, sill + 8]);
    b.shape(ink, [a + s * 26, top + 64], [c - s * 22, top + 50], [c - s * 22, top + 176], [a + s * 26, top + 176]); b.shape("#3a4440", [a + s * 32, top + 70], [c - s * 28, top + 57], [c - s * 28, top + 170], [a + s * 32, top + 170]);
    b.stroke(ink, 10, [a + s * 44, top + 250], [a + s * 44, top + 330]);
    b.round(x + s * (half - 24) - 15, sill + 22, 30, 74, 6, ink); b.round(x + s * (half - 24) - 10, sill + 27, 20, 64, 4, b.shade(sill + 27, sill + 91, "#ff8a70", signal, "#b81c1c"));
  }
  b.round(x - half - 4, foot - 26, half * 2 + 8, 26, 8, ink); b.round(x - half + 2, foot - 21, half * 2 - 4, 13, 5, "#8a8e84");
  b.round(x - 62, sill + 30, 124, 38, 5, ink); b.round(x - 56, sill + 35, 112, 28, 3, "#d8d0a8");
  b.round(x - 152, foot - 4, 46, 17, 8, ink);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.last_van), random = randomSource(193), { x, half, sill } = VAN;
  yard(b, pen, random);
  dusk(pen, "17 15 14", { x, y: 420, w: 430, h: 300 }, { top: 0.44, low: 0.42, side: 0.12, most: 0.88 });
  van(b, pen);
  b.glow(x, 370, 420, 330, `${light}1c`);
  for (const s of [-1, 1]) b.glow(x + s * (half - 24), sill + 60, 150, 120, `${signal}80`);
  b.rect(-1920, 650, 3840, 58, b.shade(650, FLOOR, `${deep}00`, `${deep}80`));
}

export const last_van: Room = {
  wall,
  tints: { tar: "#6a665c", paint: "#e8dfc0", lamp: light, tail: signal },
  // Asphalt with the bays' white lines, wheel marks out of every one, the van's light and its two red ones.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float own = fract(sin(dot(floor(pos*vec2(22.,30.)),vec2(12.99,78.2)))*437.5), down = pos.y + 6.;
    vec3 color = tar * (.5+.35*own) * (.07 + .13*near);
    float bay = (pos.x + 18.6)/3.1;
    float line_ = 1.-smoothstep(.02,.03,min(fract(bay),1.-fract(bay)));
    color += paint * .11 * line_ * (1.-smoothstep(3.4,3.6,down)) * (.5+.5*own);
    float lane = pos.x + 18.6 - 1.55 - .16*down*down, mark = abs(abs(mod(lane,3.1)-.0) - 1.55);
    color *= 1. - .5*(1.-smoothstep(.13,.2,abs(mark-.85))) * smoothstep(1.2,2.4,down);
    float from = (pos.x - ${(VAN.x / 100).toFixed(2)}) / (1.+.3*down);
    color += lamp * .17 * (1.-smoothstep(1.3,1.95,abs(from))) * exp(-.34*down) * (.7+.4*own);
    color += tail * .2 * exp(-pow((abs(from)-1.9)*2.4,2.)) * exp(-.6*down);
    return color * (.9+.18*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, soft }) {
    // Its engine is going: puffs out of its pipe, and all of its light shakes a little.
    const { x, half, foot, sill } = VAN;
    const puffs = [0, 1, 2, 3].map((k) => ({ k, mesh: patch({ x: x - 200, y: foot, w: 80, h: 80 }, 2 + k * 0.1, new THREE.MeshBasicMaterial({ map: soft, color: "#ffd0b8", transparent: true, depthWrite: false })) }));
    const tails = [-1, 1].map((s) => patch({ x: x + s * (half - 24) - 90, y: sill - 20, w: 180, h: 160 }, 3, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
    const glow = patch({ x: x - 360, y: 110, w: 720, h: 560 }, 3.2, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      for (const { k, mesh } of puffs) { const t = (time * 0.5 + k / 4) % 1; mesh.position.set((x - 140 - 190 * t) / 100, (540 - (foot + 2 - 70 * t * t)) / 100, mesh.position.z); mesh.scale.set(0.4 + 1.3 * t, 0.36 + 1.05 * t, 1); mesh.material.opacity = 0.3 * (1 - t) * Math.min(1, t * 5); }
      const shake = 0.03 * Math.sin(time * 23) * Math.sin(time * 5);
      for (const mesh of tails) mesh.material.opacity = 0.34 + shake;
      glow.material.opacity = 0.09 + shake * 0.3;
    };
  },
};
