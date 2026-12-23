import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk, placed } from "./strokes.ts";

// SCP-096's cell (2026-12-23): a cube of plain steel, welded shut, alone in a dark hall, seen on its corner. Nothing in it
// may see what it holds, so it has no window and no camera, only beams across it that know where it is. It went out through
// the side nearest to whoever had looked. The hall's own camera has a paper bag over it.

const { deep, light, signal } = ROOM_INKS.cube;

/** The cube: its near edge, and how far its two sides go; each side's far edge is that much shorter, top and foot. */
const EDGE = { x: -196, top: -36, foot: FLOOR + 6 } as const;
const LEFT = { x: -1010, top: 74, foot: 640 } as const, RIGHT = { x: 372, top: 110, foot: 616 } as const;
/** A point of the torn side: `u` from its far edge 0 to the near one 1, `v` from its top 0 to its foot 1. */
const on = (u: number, v: number): readonly [number, number] => { const k = u / (u + (1 - u) * 1.32), x = LEFT.x + (EDGE.x - LEFT.x) * k, top = LEFT.top + (EDGE.top - LEFT.top) * k, foot = LEFT.foot + (EDGE.foot - LEFT.foot) * k; return [x, top + (foot - top) * v]; };

/** The tear, round it from its top: tall and thin, wider where its arms went. */
const TEAR: readonly (readonly [number, number])[] = [[0.6, 0.1], [0.66, 0.16], [0.645, 0.25], [0.72, 0.3], [0.79, 0.4], [0.765, 0.47], [0.7, 0.46], [0.72, 0.6], [0.7, 0.74], [0.735, 0.88], [0.64, 0.865], [0.6, 0.76], [0.565, 0.87], [0.47, 0.885], [0.5, 0.74], [0.485, 0.6], [0.5, 0.47], [0.44, 0.49], [0.4, 0.41], [0.47, 0.3], [0.54, 0.25], [0.53, 0.16]];
const MID = [0.6, 0.48] as const;
/**
 * All of it is drawn with the torn side at the left, and stood in the hall turned round and smaller, so the light is at the
 * right, between the two guards (2026-12-23): at the left it was the open chamber of room 173 over again.
 */
const SIZE = 0.8, LIT = { x: 890, y: FLOOR + (on(...MID)[1] - FLOOR) * SIZE } as const;

function steel(b: Brush): void {
  const side = (from: readonly [number, number, number], to: readonly [number, number, number], fill: CanvasGradient): void => b.shape(fill, [from[0], from[1]], [to[0], to[1]], [to[0], to[2]], [from[0], from[2]]);
  b.shape("#04060ac0", [LEFT.x - 120, 660], [EDGE.x, FLOOR + 40], [RIGHT.x + 150, 640], [RIGHT.x, 600], [LEFT.x, 620]);
  side([LEFT.x, LEFT.top, LEFT.foot], [EDGE.x, EDGE.top, EDGE.foot], b.across(LEFT.x, EDGE.x, "#5d6a7a", "#8595a6", "#a8b8c6", "#90a1b1", "#7c8c9d"));
  side([EDGE.x, EDGE.top, EDGE.foot], [RIGHT.x, RIGHT.top, RIGHT.foot], b.across(EDGE.x, RIGHT.x, "#4a5665", "#323c49", "#252d38"));
  // Brushed one way, and one weld all the way round.
  for (let k = 1; k < 16; k++) { const v = k / 16, [x0, y0] = on(0, v), [x1, y1] = on(1, v); b.stroke(k % 3 === 0 ? "#ffffff24" : "#1c263236", 2, [x0, y0], [x1, y1]); }
  for (const v of [0.035, 0.965]) { b.stroke("#2a333f", 7, on(0.02, v), on(0.985, v)); b.stroke("#c9d6e2", 2, on(0.02, v - 0.006), on(0.985, v - 0.006)); }
  for (const u of [0.02, 0.985]) b.stroke("#2a333f", 7, on(u, 0.035), on(u, 0.965));
  b.stroke("#e4eef6", 6, [EDGE.x, EDGE.top], [EDGE.x, EDGE.foot]);
}

/** What one sees through the tear: the far corner of the cube, bright, and the beams across it. */
function inside(b: Brush): void {
  const path = new Path2D(`M${TEAR.map((p) => on(...p).map((n) => n.toFixed(1)).join(" ")).join("L")}Z`);
  b.within(path, () => {
    const [x0] = on(0.38, 0), [x1] = on(0.82, 0), corner = on(0.63, 0)[0];
    b.rect(x0, 0, corner - x0, FLOOR, b.across(x0, corner, "#b4c8dc", "#7d95ad"));
    b.rect(corner, 0, x1 - corner, FLOOR, b.across(corner, x1, "#5f7790", "#98afc6"));
    b.shape("#3f5166", [x0, 560], [corner, 506], [x1, 556], [x1, FLOOR], [x0, FLOOR]);
    // The beams: whole up where nobody reaches and down by the floor, and cut short where it stood.
    for (let k = 0; k < 15; k++) {
      const v = 0.12 + k * 0.053, [ax, ay] = on(0.38, v), [bx, by] = on(0.82, v), y = (s: number): number => ay + (by - ay) * s, x = (s: number): number => ax + (bx - ax) * s;
      const cut = v > 0.2 && v < 0.8, ends = cut ? [[0, 0.3 + 0.07 * Math.sin(k * 2.3)], [0.72 + 0.06 * Math.sin(k * 1.7), 1]] : [[0, 1]];
      for (const [s, e] of ends) { b.stroke(`${signal}70`, 11, [x(s!), y(s!)], [x(e!), y(e!)]); b.stroke("#ff4238", 4, [x(s!), y(s!)], [x(e!), y(e!)]); }
    }
  });
}

/** The steel it pushed before it, turned outward and curled over, a broad tongue to every two corners of the tear. */
function petals(b: Brush, random: () => number): void {
  for (let k = 0; k < TEAR.length; k += 2) {
    const p = TEAR[k]!, q = TEAR[(k + 2) % TEAR.length]!, a = on(...p), m = on(...TEAR[k + 1]!), c = on(...q), out = (u: number, v: number, long: number): readonly [number, number] => { const mu = (u - MID[0]) * 1.5, mv = (v - MID[1]) * 0.7, far = Math.hypot(mu, mv) || 1; return [(mu / far) * long, (mv / far) * long]; };
    const long = 62 + random() * 34, [dx, dy] = out(TEAR[k + 1]![0], TEAR[k + 1]![1], long), up = dy < 0 || dx < 0, tip = [m[0] + dx, m[1] + dy + 10] as const;
    const l = [a[0] + dx * 0.72, a[1] + dy * 0.72] as const, r = [c[0] + dx * 0.72, c[1] + dy * 0.72] as const;
    b.shape("#070b1090", a, [l[0] + 10, l[1] + 22], [tip[0] + 14, tip[1] + 26], [r[0] + 14, r[1] + 22], c);
    b.shape(up ? "#8c9db0" : "#5a6878", a, l, tip, r, c, m);
    b.shape(up ? "#c4d3e0" : "#7d8d9e", l, tip, r, [m[0] + dx * 0.6, m[1] + dy * 0.6]);
    b.stroke("#eaf4fc", 3, a, m, c);
  }
}

/** The hall: trusses far off, a rail round the cube, the camera with its bag. */
function hall(b: Brush): void {
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#1f2938", "#2e3b4d", "#1a2330"));
  for (let x = -1980; x < 1980; x += 330) {
    b.rect(x, 0, 34, FLOOR, b.across(x, x + 34, "#46566b", "#222d3b"));
    b.stroke("#3a495c", 10, [x + 34, 40], [x + 182, 190], [x + 330, 40]);
    b.stroke("#3a495c", 8, [x + 34, 196], [x + 330, 196]);
  }
  b.rect(-1920, 24, 3840, 26, "#46566b");
  for (const y of [560, 622]) { b.rect(-1920, y, 3840, 9, "#55677d"); b.rect(-1920, y + 9, 3840, 4, "#0f151e"); }
  for (let x = -1890; x < 1920; x += 210) b.rect(x, 560, 12, FLOOR - 560, "#4a5a6e");
}

function bagged(b: Brush, x: number, y: number): void {
  b.rect(x - 8, 40, 16, y - 130, "#5c6d82");
  b.stroke("#5c6d82", 14, [x, y - 96], [x - 52, y - 60]);
  // As much of the camera as the bag leaves: its back, and the end of its lens below.
  b.round(x - 60, y - 86, 70, 46, 8, "#8496aa");
  b.form(b.across(-70, 70, "#f0cd9c", "#d3a56c", "#96693a"), "M-60 -62L56 -70L74 60L-66 74Z", x - 70, y, 1);
  b.form("#00000026", "M-60 -62L-20 -65L-30 70L-66 74Z", x - 70, y, 1);
  b.stroke("#8a6236", 4, [x - 92, y - 62], [x - 80, y - 10], [x - 98, y + 34]);
  b.stroke("#fbe3bd", 3, [x - 40, y - 66], [x - 30, y - 6], [x - 44, y + 40]);
  b.shape("#7a5530", [x - 136, y + 74], [x + 4, y + 60], [x + 2, y + 48], [x - 135, y + 60]);
  b.stroke("#d8433a", 7, [x - 134, y - 34], [x - 6, y - 44]);
}

export const cube: Room = {
  wall(pen) {
    const b = brush(pen, ROOM_INKS.cube), random = randomSource(96);
    const stood = (draw: () => void) => placed(pen, LIT.x, FLOOR, 0, SIZE, () => { pen.scale(-1, 1); pen.translate(-on(...MID)[0], -FLOOR); draw(); });
    hall(b);
    bagged(b, -400, 236);
    stood(() => steel(b));
    dusk(pen, "10 14 21", { x: LIT.x, y: LIT.y, w: 400, h: 370 }, { top: 0.42, low: 0.4, side: 0.2, most: 0.86 });
    b.glow(LIT.x, LIT.y, 440, 360, `${light}34`);
    stood(() => { inside(b); petals(b, random); });
    b.glow(LIT.x, LIT.y, 250, 270, `${light}1a`);
    b.rect(-1920, 620, 3840, 100, b.shade(620, FLOOR, `${deep}00`, `${deep}90`));
  },
  tints: { plate: "#5f6f82", gap: "#080c12", lamp: light, beam: signal },
  // Steel plates, riveted down, wet with the light of the tear.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(2.4,1.5), f = fwidth(at) + .001;
    vec2 edge = min(fract(at), 1.-fract(at)) / (f + .008);
    vec3 color = mix(gap, plate, smoothstep(.2,1.2,min(edge.x,edge.y))) * (.09 + .15*near);
    float from = pos.x - ${(LIT.x / 100).toFixed(2)}, spill = exp(-pow(abs(from) / (1.2 + .8*(pos.y+6.)), 4.)) * exp(-(pos.y+6.)*.5);
    color += lamp * .3 * spill;
    color += shine(pos, vec2(.006,.03)) * (.12 + .3*near);
    return color * (.92+.16*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, soft }) {
    const glow = patch({ x: LIT.x - 310, y: LIT.y - 320, w: 620, h: 640 }, 1, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    // The beams still look for it: their red comes and goes, slowly.
    return (time) => { glow.material.opacity = 0.13 + 0.05 * Math.cos(time * 1.3); };
  },
};
