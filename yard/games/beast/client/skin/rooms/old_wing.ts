import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, disc, dusk } from "./strokes.ts";

// The Old Wing (2026-12-23): brick arches one behind another, further back than the building goes, roots down through all of
// them, and one small lamp still burning at the end. Now and then something crosses before it, each time an arch nearer.

const { deep, light } = ROOM_INKS.old_wing;

/** The passage: its middle across and, for each arch from the front, its half width, its spring's height and its foot. */
const AT = -520;
const ARCHES = [[330, 372, 708], [246, 392, 662], [184, 407, 628], [138, 418, 602], [103, 427, 583], [77, 433, 569]] as const;
/** The lamp at the end of it. */
const END = { x: AT, y: 470 } as const;
const arch = ([r, spring, foot]: readonly [number, number, number], x = AT, grow = 0): string => `M${x - r - grow} ${foot}V${spring}A${r + grow} ${(r + grow) * 0.92} 0 0 1 ${x + r + grow} ${spring}V${foot}Z`;

/** A ring of bricks set on end round an arch. */
function ring(pen: Pen, a: readonly [number, number, number], x: number, thick: number, inks: readonly [string, string, string], random: () => number): void {
  const [r, spring] = a, n = Math.max(13, Math.round((Math.PI * r) / (thick * 0.62)));
  for (let k = 0; k < n; k++) {
    const t0 = Math.PI + ((k + 0.06) / n) * Math.PI, t1 = Math.PI + ((k + 0.94) / n) * Math.PI;
    pen.fillStyle = inks[Math.floor(random() * 3)]!;
    pen.beginPath();
    for (const [t, d] of [[t0, 0], [t1, 0], [t1, thick], [t0, thick]] as const) pen.lineTo(x + Math.cos(t) * (r + d), spring + Math.sin(t) * (r + d) * 0.92);
    pen.fill();
  }
}

/** A root, from thick to nothing through its points, with its light side. */
function root(pen: Pen, points: readonly (readonly [number, number])[], thick: number, dark = "#1c1a10", face = "#6f6238", lit = "#b7a565"): void {
  const at = (u: number): readonly [number, number] => {
    const s = u * (points.length - 1), k = Math.min(points.length - 2, Math.floor(s)), f = s - k, p = (i: number) => points[Math.min(points.length - 1, Math.max(0, i))]!;
    const mix = (i: 0 | 1): number => { const [a, b, c, d] = [p(k - 1)[i], p(k)[i], p(k + 1)[i], p(k + 2)[i]]; return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); };
    return [mix(0), mix(1)];
  };
  // Its two sides, by a round every so often along it. Regression (2026-12-23): it was filled as thousands of rounds, and the
  // roots alone kept the room's first picture back two seconds.
  const rounds: (readonly [x: number, y: number, r: number])[] = [], long = points.slice(1).reduce((sum, p, k) => sum + Math.hypot(p[0] - points[k]![0], p[1] - points[k]![1]), 0);
  for (let u = 0; u < 1;) {
    const r = thick * (1 - u) ** 0.72 * (1 + 0.1 * Math.sin(u * points.length * 11)) + 1.4;
    rounds.push([...at(u), r]);
    u += Math.max(4, r * 0.4) / long;
  }
  for (const [ink, dx, dy, k] of [["#0a0c0890", 12, 12, 1], [dark, 0, 0, 1], [face, -0.12, -0.05, 0.74], [lit, -0.3, -0.12, 0.24]] as const) {
    const off = ink === "#0a0c0890", middles = rounds.map(([x, y, r]) => [x + dx * (off ? 1 : r), y + dy * (off ? 1 : r), r * k] as const), tip = middles.length - 1;
    const sides = middles.map(([x, y, r], i) => { const [p, q] = [middles[Math.max(0, i - 1)]!, middles[Math.min(tip, i + 1)]!], a = Math.atan2(q[1] - p[1], q[0] - p[0]); return { x, y, r, a, sx: r * Math.sin(a), sy: -r * Math.cos(a) }; });
    const [first, end] = [sides[0]!, sides[tip]!];
    pen.fillStyle = ink;
    pen.beginPath();
    pen.arc(first.x, first.y, first.r, first.a + TAU / 4, first.a + (3 * TAU) / 4);
    for (const s of sides) pen.lineTo(s.x + s.sx, s.y + s.sy);
    pen.arc(end.x, end.y, end.r, end.a - TAU / 4, end.a + TAU / 4);
    for (const s of sides.reverse()) pen.lineTo(s.x - s.sx, s.y - s.sy);
    pen.fill();
  }
}

/** A wall of bricks, those of one ink filled together: one by one, and most of them inside an arch, they kept the room's first picture back more than a second (2026-12-23). */
function bricks(pen: Pen, random: () => number, x0: number, x1: number, y0: number, y1: number, w: number, h: number, inks: readonly string[]): void {
  const laid = inks.map((): (readonly [number, number])[] => []);
  for (let row = 0, y = y0; y < y1; row++, y += h) for (let x = x0 - (row % 2) * w / 2; x < x1; x += w) laid[Math.floor(random() * inks.length)]!.push([x + 1.5, y + 1.5]);
  for (const [n, of] of laid.entries()) {
    pen.fillStyle = inks[n]!;
    pen.beginPath();
    for (const [x, y] of of) pen.roundRect(x, y, w - 3, h - 3, 3);
    pen.fill();
  }
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.old_wing), random = randomSource(77);
  const front = ["#7d8450", "#6f7746", "#646b3e", "#777049", "#5a6138"] as const;
  b.rect(-1920, 0, 3840, 1080, "#23291a");
  bricks(pen, random, -1960, 1920, 0, FLOOR, 92, 34, front);
  // Blind arches either way, bricked up long since; and the one that is open.
  for (const x of [AT - 860, AT + 860, AT + 1720]) {
    const a = [290, 380, 708] as const;
    pen.fillStyle = "#1a2013";
    pen.fill(new Path2D(arch(a, x)));
    b.within(new Path2D(arch(a, x)), () => { bricks(pen, random, x - 300, x + 300, 90, FLOOR, 78, 30, ["#4d5533", "#444b2d", "#3b4227"]); b.rect(x - 300, 90, 600, 200, b.shade(90, 290, "#0d110be0", "#0d110b00")); });
    ring(pen, a, x, 58, ["#8f9359", "#7f854e", "#6d7444"], random);
  }
  // Each arch further in, darker and greener, to the lamp.
  for (const [k, a] of ARCHES.entries()) {
    const far = k / (ARCHES.length - 1), next = ARCHES[k + 1], tone = (from: readonly number[], to: readonly number[]): string => `rgb(${from.map((v, i) => Math.round(v + (to[i]! - v) * far)).join(" ")})`;
    pen.fillStyle = "#0c100a";
    pen.fill(new Path2D(arch(a)));
    if (next !== undefined) b.within(new Path2D(arch(a)), () => {
      b.rect(AT - 400, 0, 800, 720, b.shade(100, 700, tone([40, 48, 28], [88, 98, 44]), tone([62, 72, 40], [126, 130, 58])));
      bricks(pen, random, AT - a[0], AT + a[0], a[1] - a[0], a[2], 60 * (a[0] / 330), 22 * (a[0] / 330), [tone([70, 80, 46], [138, 142, 66]), tone([58, 67, 38], [118, 124, 58]), tone([50, 58, 33], [104, 110, 50])]);
      b.rect(AT - 400, 0, 800, 720, b.across(AT - a[0], AT + a[0], "#0a0d08e0", "#0a0d0830", "#0a0d0830", "#0a0d08e0"));
    });
    ring(pen, a, AT, 62 * (a[0] / 330), k === 0 ? ["#a9aa68", "#959a5b", "#7f864e"] : [tone([110, 118, 66], [196, 188, 96]), tone([96, 104, 58], [170, 166, 84]), tone([82, 90, 50], [146, 146, 72])], random);
  }
  const last = ARCHES.at(-1)!;
  b.within(new Path2D(arch(last)), () => { b.rect(AT - 90, 340, 180, 260, b.shade(360, 569, "#6d6a28", "#e8d67a", "#8a8238")); });
  b.glow(END.x, END.y, 90, 100, `${light}d0`);
  disc(pen, END.x, END.y, 11, "#fffbe0");
  // Whatever it is has hold of the last arch's corner, from behind it.
  for (const [y, long, drop] of [[424, 44, -5], [441, 56, 2], [459, 52, 8], [476, 37, 14]] as const) root(pen, [[AT - 86, y + 4], [AT - 66, y - 7], [AT - 74 + long * 0.7, y - 3 + drop * 0.4], [AT - 72 + long, y + drop + 5]], 6.4, "#14160c", "#1d2012", "#3a3d20");
  // The passage's floor, wet, with the lamp in it.
  b.shape(b.shade(569, FLOOR, "#c9bd6860", "#3d452a00"), [AT - 40, 569], [AT + 40, 569], [AT + 150, FLOOR], [AT - 150, FLOOR]);
  dusk(pen, "10 15 12", { x: AT, y: 420, w: 380, h: 300 }, { top: 0.42, low: 0.42, side: 0.24, most: 0.88 });
  // The roots: down over the arch, through its crown, and along the wall for as long as it has stood.
  root(pen, [[-1020, -30], [-960, 60], [-900, 190], [-912, 330], [-866, 460], [-886, 600], [-850, 712]], 40);
  root(pen, [[-930, 130], [-820, 176], [-730, 120], [-640, 150], [-600, 236], [-624, 320]], 24);
  root(pen, [[-90, -30], [-150, 50], [-134, 160], [-186, 280], [-150, 430], [-176, 560]], 34);
  root(pen, [[-140, 60], [-250, 84], [-330, 50], [-420, 110], [-430, 214], [-404, 284]], 19);
  root(pen, [[-160, 230], [-60, 270], [70, 236], [190, 300], [330, 286], [450, 352]], 20);
  root(pen, [[700, -30], [660, 70], [720, 170], [676, 260], [720, 350]], 28);
  root(pen, [[690, 120], [820, 150], [900, 110], [1040, 170], [1130, 150], [1260, 220]], 18);
  root(pen, [[-560, -30], [-540, 40], [-560, 110], [-530, 170]], 15);
  root(pen, [[1500, -30], [1450, 120], [1500, 260], [1440, 420]], 30);
  // Moss where water comes down.
  for (let k = 0; k < 130; k++) { const x = -1900 + random() * 3800, y = random() * random() * 420; b.oval(x, y, 10 + random() * 26, 5 + random() * 9, random() > 0.5 ? "#5f8a3440" : "#7fa8483a"); }
  b.rect(-1920, 600, 3840, 120, b.shade(600, FLOOR, `${deep}00`, `${deep}80`));
}

export const old_wing: Room = {
  wall,
  tints: { stone: "#6f7a50", gap: "#0c100a", lamp: "#f2dc7c", moss: "#4d7a2c" },
  // Flagstones, no two alike, moss between them, and water lying where they have sunk.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float row = pos.y*.95 + .06*sin(pos.x*.9), lane = floor(row), at = pos.x*.52 + fract(lane*.37)*2.3;
    vec2 cell = vec2(fract(at), fract(row)), f = vec2(fwidth(at), fwidth(row));
    vec2 edge = min(cell, 1.-cell);
    float seam = smoothstep(.0,.05+1.5*max(f.x,f.y),min(edge.x*1.9,edge.y));
    float own = fract(sin(dot(vec2(floor(at),lane),vec2(12.99,78.2)))*437.5);
    vec3 color = mix(mix(gap,moss,.45), stone*(.66+.6*own), seam) * (.06 + .12*near);
    float pool = smoothstep(.1,.55,sin(pos.x*.8+1.4)*sin(pos.y*1.1+.6+.4*sin(pos.x)));
    float rings = sin(length((pos-vec2(-2.6,-3.4))*vec2(1.,1.7))*16. - clock*6.) * exp(-length(pos-vec2(-2.6,-3.4))*1.3);
    color = mix(color, color*.5, pool);
    color += shine(pos + vec2(.03,.06)*rings, vec2(.004,.02)) * (.07 + .5*pool) * (.5 + .6*near);
    float down = pos.y + 6.;
    color += lamp * .13 * (1. - smoothstep(.5,1.3,abs(pos.x + ${-AT / 100})/(1.1+.5*down))) * exp(-.4*down);
    return color * (.93+.14*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, soft }) {
    const glow = patch({ x: END.x - 260, y: END.y - 230, w: 520, h: 460 }, 1, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    // What goes by before it, long and in no hurry: at the far end first, then an arch nearer, then one nearer still.
    const passes = patch({ x: END.x - 60, y: END.y - 46, w: 120, h: 150 }, 2, new THREE.MeshBasicMaterial({ map: soft, color: "#070a06", transparent: true, depthWrite: false }));
    const drop = patch({ x: -262, y: 180, w: 5, h: 24 }, 3, new THREE.MeshBasicMaterial({ map: soft, color: "#f6ffd8", transparent: true, depthWrite: false }));
    return (time) => {
      const t = time % 11, u = (t - 5) / 2.8, by = u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0;
      const [r, spring, foot] = ARCHES[4 - (Math.floor(time / 11) % 3)]!, to = Math.floor(time / 11) % 2 === 0 ? 1 : -1;
      passes.material.opacity = Math.min(0.96, 1.7 * by);
      passes.scale.set((2.1 * r) / 100, (1.5 * (foot - spring + 0.5 * r)) / 100, 1);
      passes.position.set((END.x + to * r * 0.9 * (2 * u - 1)) / 100, (540 - (spring + foot) / 2) / 100, passes.position.z);
      glow.material.opacity = (0.3 + 0.03 * Math.sin(time * 6.1) * Math.sin(time * 2.7)) * (1 - 0.75 * by);
      const d = (time % 2.6) / 0.62;
      drop.material.opacity = time > 0 && d < 1 ? 0.8 : 0;
      drop.position.y = (540 - 190 - 510 * d * d) / 100;
    };
  },
};
