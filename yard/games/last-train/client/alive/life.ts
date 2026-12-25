// What moves in a painting of the story while it stands on the page: smoke, wheels, the land, a tail, a flame. It is one
// transparent canvas over the painting, drawn from the painting itself (draws.ts), empty where nothing moves; what moves in
// which painting, and how, is told in shots/. All of it is a function of the ms since it began, and begins as it was painted.

import { INK } from "../skin.tsx";
import { KINDS, PLACED, SHOWN, SPINE } from "./draws.ts";
import type { Drawn } from "./draws.ts";
import type { Area, Beat, Behind, Bend, Like, P, Part } from "./shot.ts";
import { SHOTS } from "./shots/all.ts";

export type Life = { readonly canvas: HTMLCanvasElement; readonly draw: (ms: number) => void; readonly end: () => void };

const WIDE = 1672;
const HIGH = 941;
const TURN = Math.PI * 2;
const UNIFORMS = ["paint", "area", "kind", "box", "a", "b", "c", "ink", "lod", "spine"] as const;

// ---- numbers -----------------------------------------------------------------------------------------------------------

const near = (n: number, low: number, high: number): number => Math.max(low, Math.min(high, n));
const eased = (n: number): number => near(n, 0, 1) ** 2 * (3 - 2 * near(n, 0, 1));
/** A number of its own from 0 to 1 for each whole `n`. */
function hashed(n: number): number {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}
/** From 0 to 1, going from one such number to the next as `t` goes by one; `own` for each thing that uses it. */
function rough(t: number, own: number): number {
  const n = Math.floor(t);
  const a = hashed(n + own * 7919);
  return a + (hashed(n + 1 + own * 7919) - a) * eased(t - n);
}

/** Seconds gone for what has weight: it gathers way over the first `GATHERS` ms. */
const GATHERS = 900;
const gone = (ms: number): number => (ms < GATHERS ? ms ** 2 / (2 * GATHERS) : ms - GATHERS / 2) / 1000;

/** How far round its beat a thing is, and how much of its reach it uses now. */
function beating(b: Beat, ms: number, own: number): { readonly turn: number; readonly much: number } {
  const calm = b.calm ?? 0;
  const up = calm === 0 ? 0.78 + 0.22 * rough(ms / (b.every * 1.7), own) : eased((rough(ms / ((b.spell ?? 4000) / 2) + 0.5, own) - calm + 0.18) / 0.3);
  return { turn: ms / b.every + (b.phase ?? 0), much: up * eased(ms / GATHERS) };
}

/** A fire that sinks goes toward ember, not toward grey: shares of the colour round it. A blue one goes toward a deeper blue. */
const EMBER = [1, 0.52, 0.58, 1] as const;
/** A lamp that burns low keeps its yellow: it only gets weaker. */
const LOW = [0.86, 0.74, 0.62, 0] as const;
/** What goes out goes toward the dark of what is round it. */
const DARK = [0.55, 0.55, 0.6, 0] as const;
/** What is lit has the painting's own colours; a sign that is out and tries to come on is warmer than it is painted. */
const ONE = [1, 1, 1] as const;
const COMES_ON = [1.5, 0.75, 0.8] as const;

/** What a light has now, from -1 to 1. */
function lit(like: Like, ms: number, own: number): number {
  if (like === "fire") return near((rough(ms / 210, own) * 0.65 + rough(ms / 83, own + 1) * 0.35) * 2.4 - 1.2, -1, 1);
  if (like === "lamp") return near(rough(ms / 900, own) * 1.4 - 0.5 - (rough(ms / 130, own + 1) > 0.86 ? 0.7 : 0), -1, 1);
  if (like === "loose") {
    const bad = hashed(Math.floor(ms / 2300) + own * 31) > 0.45 && ms % 2300 < 620;
    return bad && hashed(Math.floor(ms / 65) + own * 17) > 0.5 ? -1 : 0;
  }
  if (like === "tries") {
    const at = (ms + 2700) % 5300;
    return at > 900 || ms < 1500 ? 0 : hashed(Math.floor(ms / 55) + own) * eased(at / 300) * (1 - eased((at - 600) / 300));
  }
  return "out" in like ? -eased((ms - like.out) / 260) : 0;
}

// ---- places ------------------------------------------------------------------------------------------------------------

type Box = readonly [x: number, y: number, w: number, h: number];
const boxOf = (a: Area, more: number): Box => {
  const [xs, ys] = [a.at.map((p) => p[0]), a.at.map((p) => p[1])];
  const [x, y] = [Math.min(...xs) - more, Math.min(...ys) - more];
  return [x, y, Math.max(...xs) + more - x, Math.max(...ys) + more - y];
};
/** Two triangles over a box: each corner's place, twice (only `run` and `spark` have a second place of their own). */
const over = ([x, y, w, h]: Box): Float32Array => new Float32Array([[x, y], [x, y + h], [x + w, y], [x + w, y + h]].flatMap(([a, b]) => [a!, b!, 0, 0]));

/** An area as a picture of itself: white in it, its edge as soft as told; `wider` by so many px; only what lies `within` an outline too. */
function areaOf(a: Area, box: Box, wider = 0, within?: readonly P[]): { readonly px: Uint8Array; readonly w: number; readonly h: number } {
  const k = Math.min(1, 720 / Math.max(box[2], box[3]), a.soft > 6 ? 6 / a.soft : 1);
  const [w, h] = [Math.max(4, Math.ceil(box[2] * k)), Math.max(4, Math.ceil(box[3] * k))];
  const c = document.createElement("canvas");
  [c.width, c.height] = [w, h];
  const px = new Uint8Array(w * h);
  const g = c.getContext("2d", { willReadFrequently: true });
  if (g === null) return { px, w, h };
  g.setTransform(w / box[2], 0, 0, h / box[3], (-box[0] * w) / box[2], (-box[1] * h) / box[3]);
  const fill = (at: readonly P[]): void => {
    g.beginPath();
    for (const [i, [x, y]] of at.entries()) i === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
    g.fill();
  };
  fill(a.at);
  if (wider > 0) {
    [g.lineWidth, g.lineJoin] = [wider * 2, "round"];
    g.closePath();
    g.stroke();
  }
  g.globalCompositeOperation = "destination-out";
  for (const n of a.not ?? []) fill(n);
  if (within !== undefined) {
    g.globalCompositeOperation = "destination-in";
    fill(within);
  }
  const { data } = g.getImageData(0, 0, w, h);
  for (let i = 0; i < px.length; i++) px[i] = data[i * 4 + 3]!;
  const r = Math.round((a.soft * k) / 2);
  if (r < 1) return { px, w, h };
  // Twice evened out, across and down.
  const line = new Uint8Array(Math.max(w, h));
  for (let twice = 0; twice < 2; twice++)
    for (const [n, m, step, next] of [[h, w, 1, w], [w, h, w, 1]] as const)
      for (let j = 0; j < n; j++) {
        const at = j * next;
        let sum = 0;
        for (let i = 0; i < m; i++) line[i] = px[at + i * step]!;
        for (let i = -r; i < m; i++) {
          if (i + r < m) sum += line[i + r]!;
          if (i - r - 1 >= 0) sum -= line[i - r - 1]!;
          if (i >= 0) px[at + i * step] = sum / (2 * r + 1);
        }
      }
  return { px, w, h };
}

/** What holds a sky straight where little of it is known: on how light it is, how that goes across, down, and down again. */
const STRAIGHT = [0, 0.0005, 0.0005, 0.0005] as const;
/**
 * A sky over a box of `m` by `n` places, as a painter's wash: how it goes across and down, told by what is `seen` where it
 * is `known` to stand beside the smoke. `sure` says how sure each place is to be sky at all (a roof, a lamp may stand
 * there); what is far from the rest has less and less to say.
 */
function washOf(seen: Uint8ClampedArray, known: Uint8Array, sure: (i: number) => number, m: number, n: number): Float32Array {
  // Red, green, blue: each by four numbers, for how light it is, across, down, and down again.
  const told = [0, 1, 2].map(() => [0, 0, 0, 0]);
  const of = (k: number, x: number, y: number): number => told[k]![0]! + told[k]![1]! * x + told[k]![2]! * y + told[k]![3]! * y * y;
  const [across, down] = [(i: number): number => (i % m) / m - 0.5, (i: number): number => Math.floor(i / m) / n - 0.5];
  // A few thousand places tell it as well as all.
  const beside = Array.from(known.keys()).filter((i) => known[i] !== 0);
  const apart = Math.ceil(beside.length / 3000);
  const places = beside.filter((_, j) => j % apart === 0);
  const v = [1, 0, 0, 0, 0, 0, 0];
  for (let round = 0; round < 10; round++) {
    // The four numbers of each colour, as least squares have them.
    const sums = [0, 1, 2, 3].map((j) => [0, 1, 2, 3, 4, 5, 6].map((k) => (j === k ? STRAIGHT[j]! * places.length : 0)));
    for (const i of places) {
      const [x, y] = [across(i), down(i)];
      let off = 0;
      for (let k = 0; k < 3; k++) off += Math.abs((v[4 + k] = seen[i * 4 + k]!) - of(k, x, y));
      if (round === 0) off = 0;
      const w = sure(i) / (1 + (off / 40) ** 2) ** 2;
      v[1] = x;
      v[2] = y;
      v[3] = y * y;
      for (let j = 0; j < 4; j++) for (let k = 0; k < 7; k++) sums[j]![k]! += w * v[j]! * v[k]!;
    }
    for (let j = 0; j < 4; j++)
      for (let l = 0; l < 4; l++) {
        const share = l === j ? 0 : sums[l]![j]! / (sums[j]![j]! || 1);
        if (share !== 0) for (let k = j; k < 7; k++) sums[l]![k]! -= share * sums[j]![k]!;
      }
    for (const k of [0, 1, 2]) told[k] = [0, 1, 2, 3].map((j) => sums[j]![4 + k]! / (sums[j]![j]! || 1));
  }
  const all = new Float32Array(m * n * 3);
  for (let i = 0; i < m * n; i++) for (let k = 0; k < 3; k++) all[i * 3 + k] = of(k, across(i), down(i));
  return all;
}
/** So far from that, red, green and blue together, or so much darker, it is something else: a puff, a lamp; an outline. So near, it is sky even where the smoke's way goes. */
const NO_SKY = 70;
const NO_SKY_SO_DARK = 0.85;
const SURELY_SKY = 26;
/** So much from one place to the next, 4 px on, and nothing has begun there. */
const NO_STEP = 20;
const lightOf = (c: ArrayLike<number>): number => 0.3 * c[0]! + 0.59 * c[1]! + 0.11 * c[2]!;

/**
 * What makes the painting meet all round the place of a thing that goes away: the colours at that place's rim (or how far
 * those are from the ones `from` px beside), run together over it, four px of the painting to one. Where smoke goes by
 * before a `sky`, that is what is behind it: sky is what lies within all of the smoke's place but beside the core of its
 * way, and what is no sky at the rim (a chimney, a rope) has no part in it.
 */
function healed(picture: ImageBitmap, area: Uint8Array, w: number, h: number, box: Box, from: Behind, sky?: { readonly all: Uint8Array; readonly core: Uint8Array; readonly hard: boolean }): Uint8Array {
  const [m, n] = [Math.max(3, Math.ceil(box[2] / 4)), Math.max(3, Math.ceil(box[3] / 4))];
  const seen = (dx: number, dy: number): Uint8ClampedArray => {
    const c = document.createElement("canvas");
    [c.width, c.height] = [m, n];
    const g = c.getContext("2d", { willReadFrequently: true })!;
    const [kx, ky] = [picture.width / WIDE, picture.height / HIGH];
    g.imageSmoothingQuality = "high";
    g.drawImage(picture, (box[0] + dx) * kx, (box[1] + dy) * ky, box[2] * kx, box[3] * ky, 0, 0, m, n);
    return g.getImageData(0, 0, m, n).data;
  };
  const here = seen(0, 0);
  const there = from === "round" ? null : seen(from[0], from[1]);
  // Known where no part of the thing is, at the very rim too.
  const beside = (thing: Uint8Array): Uint8Array =>
    Uint8Array.from({ length: m * n }, (_, i) => {
      const [x, y] = [i % m, Math.floor(i / m)];
      if (box[0] + (x * box[2]) / m < 0 || box[0] + ((x + 1) * box[2]) / m > WIDE || box[1] + (y * box[3]) / n < 0 || box[1] + ((y + 1) * box[3]) / n > HIGH) return 0;
      for (let j = Math.max(0, Math.floor(((y - 0.5) * h) / n)); j <= Math.min(h - 1, ((y + 1.5) * h) / n); j++) for (let k = Math.max(0, Math.floor(((x - 0.5) * w) / m)); k <= Math.min(w - 1, ((x + 1.5) * w) / m); k++) if (thing[j * w + k]! >= 6) return 0;
      return 1;
    });
  const known = beside(area);
  let wash: Float32Array | null = null;
  if (sky !== undefined) {
    const by = beside(sky.core);
    const within = (i: number): boolean => sky.all[Math.floor(((Math.floor(i / m) + 0.5) * h) / n) * w + Math.floor((((i % m) + 0.5) * w) / m)]! > 200;
    wash = washOf(here, by, (i) => (!within(i) ? 0.001 : known[i] === 0 ? 0.3 : 1), m, n);
    for (let i = 0; i < known.length; i++) {
      const seen = here.subarray(i * 4, i * 4 + 3);
      const told = wash.subarray(i * 3, i * 3 + 3);
      const off = seen.reduce((a, v, k) => a + Math.abs(v - told[k]!), 0);
      known[i] = by[i] === 1 && off < (known[i] === 0 || sky.hard ? SURELY_SKY : within(i) ? NO_SKY : NO_SKY / 2) && lightOf(seen) > NO_SKY_SO_DARK * lightOf(told) ? 1 : 0;
    }
    if (sky.hard) {
      // From there it is sky as far as nothing begins all at once: over clouds, into a lamp's glow, up to an outline.
      const round = [-m - 1, -m, 1 - m, -1, 1, m - 1, m, m + 1];
      const step = (i: number, j: number): number => [0, 1, 2].reduce((a, k) => a + Math.abs((here[i * 4 + k] ?? 0) - (here[j * 4 + k] ?? 0)), 0);
      const reached = Array.from(known.keys()).filter((i) => known[i] === 1);
      for (const i of reached)
        for (const j of round.map((d) => i + d))
          if (by[j] === 1 && known[j] === 0 && step(i, j) < NO_STEP) {
            known[j] = 1;
            reached.push(j);
          }
      // Right beside an outline a place is part smoke.
      known.set(known.map((v, i) => (round.every((d) => by[i + d] !== 1 || known[i + d] === 1) ? v : 0)));
    }
  }
  const at = new Float32Array(m * n * 3);
  const mean = [0, 0, 0];
  let many = 0;
  for (let i = 0; i < m * n; i++) {
    if (known[i] === 0) continue;
    many++;
    for (const k of [0, 1, 2] as const) mean[k]! += at[i * 3 + k] = here[i * 4 + k]! - (there?.[i * 4 + k] ?? wash?.[i * 3 + k] ?? 0);
  }
  for (let i = 0; i < m * n; i++) if (known[i] === 0) for (const k of [0, 1, 2] as const) at[i * 3 + k] = mean[k]! / Math.max(1, many);
  // Each unknown place becomes the middle of its neighbours, again and again, a little beyond each time.
  for (let round = 0; round < 70; round++)
    for (let y = 0; y < n; y++)
      for (let x = 0; x < m; x++) {
        const i = y * m + x;
        if (known[i] !== 0) continue;
        const [l, r, u, d] = [x > 0 ? i - 1 : i, x < m - 1 ? i + 1 : i, y > 0 ? i - m : i, y < n - 1 ? i + m : i];
        for (let k = 0; k < 3; k++) at[i * 3 + k]! += 1.7 * ((at[l * 3 + k]! + at[r * 3 + k]! + at[u * 3 + k]! + at[d * 3 + k]!) / 4 - at[i * 3 + k]!);
      }
  if (wash !== null) for (const [i, v] of wash.entries()) at[i]! += v;
  const px = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const [fx, fy] = [near(((x + 0.5) * m) / w - 0.5, 0, m - 1.001), near(((y + 0.5) * n) / h - 0.5, 0, n - 1.001)];
      const [i, j] = [Math.floor(fx), Math.floor(fy)];
      const [a, b, o] = [fx - i, fy - j, (j * m + i) * 3];
      for (let k = 0; k < 3; k++) {
        const v = (at[o + k]! * (1 - a) + at[o + 3 + k]! * a) * (1 - b) + (at[o + m * 3 + k]! * (1 - a) + at[o + m * 3 + 3 + k]! * a) * b;
        px[(y * w + x) * 4 + k] = near(there === null ? v : (v + 255) / 2, 0, 255);
      }
      px[(y * w + x) * 4 + 3] = area[y * w + x]!;
    }
  return px;
}

type Spine = { readonly long: number; readonly told: Float32Array; readonly mesh: Float32Array; readonly half: number; /** The outline of so much of its breadth. */ readonly rim: (share: number) => readonly P[] };
/** How many lanes it is drawn in, side by side. */
const LANES = 8;
/** A spine through its places, as evenly told as what is carried along it goes: in half widths. */
function spineOf(at: readonly (readonly [number, number, number])[]): Spine {
  const fine: (readonly [number, number, number])[] = [];
  const get = (i: number): readonly [number, number, number] => at[near(i, 0, at.length - 1)]!;
  for (let i = 0; i < at.length - 1; i++)
    for (let j = 0; j < 24; j++) {
      const t = j / 24;
      const of = (k: 0 | 1 | 2): number => {
        const [a, b, c, d] = [get(i - 1)[k], get(i)[k], get(i + 1)[k], get(i + 2)[k]];
        return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
      };
      fine.push([of(0), of(1), Math.max(1, of(2))]);
    }
  fine.push(at[at.length - 1]!);
  const gone = [0];
  for (let i = 1; i < fine.length; i++) gone.push(gone[i - 1]! + Math.hypot(fine[i]![0] - fine[i - 1]![0], fine[i]![1] - fine[i - 1]![1]) / ((fine[i]![2] + fine[i - 1]![2]) / 2));
  const long = gone[gone.length - 1]!;
  const told = new Float32Array(SPINE * 4);
  let i = 0;
  const placed = Array.from({ length: SPINE }, (_, n): readonly [number, number, number] => {
    const s = (long * n) / (SPINE - 1);
    while (i < gone.length - 2 && gone[i + 1]! < s) i++;
    const k = near((s - gone[i]!) / (gone[i + 1]! - gone[i]!), 0, 1);
    const [a, b] = [fine[i]!, fine[i + 1]!];
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  });
  for (const [n, [x, y, half]] of placed.entries()) {
    // Across the way as it goes over a stretch, so that it does not turn all at once at one of its places.
    const [a, b] = [placed[Math.max(0, n - 5)]!, placed[Math.min(SPINE - 1, n + 5)]!];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [nx, ny] = [(-(b[1] - a[1]) / d) * half, ((b[0] - a[0]) / d) * half];
    told.set([x, y, nx, ny], n * 4);
  }
  // Lanes side by side along it, one strip after the other: a whole breadth in two triangles would step where it bends.
  const mesh: number[] = [];
  for (let lane = 0; lane < LANES; lane++) {
    const corner = (n: number, side: number): void => {
      const across = (2 * (lane + side)) / LANES - 1;
      mesh.push(told[n * 4]! + across * told[n * 4 + 2]!, told[n * 4 + 1]! + across * told[n * 4 + 3]!, (long * n) / (SPINE - 1), across);
    };
    if (lane > 0) corner(0, 0);
    for (let n = 0; n < SPINE; n++) [0, 1].forEach((side) => corner(n, side));
    if (lane < LANES - 1) corner(SPINE - 1, 1);
  }
  const side = (of: number): readonly P[] => placed.map(([x, y], n) => [x + of * told[n * 4 + 2]!, y + of * told[n * 4 + 3]!]);
  return { long, told, mesh: new Float32Array(mesh), half: at[0]![2], rim: (share) => [...side(share), ...side(-share).toReversed()] };
}

// ---- the canvas --------------------------------------------------------------------------------------------------------

type Stage = { readonly canvas: HTMLCanvasElement; readonly gl: WebGL2RenderingContext; readonly at: Readonly<Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>> };

/** Canvases whose programs are made already. A page that comes and the page that goes each have one. */
const kept: Stage[] = [];

function stageOf(): Stage | null {
  for (let s = kept.pop(); s !== undefined; s = kept.pop()) if (!s.gl.isContextLost()) return s;
  const canvas = document.createElement("canvas");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
  if (gl === null) return null;
  const program = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, PLACED], [gl.FRAGMENT_SHADER, SHOWN]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "a_at");
  gl.bindAttribLocation(program, 1, "a_st");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return null;
  }
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.enableVertexAttribArray(0);
  gl.enableVertexAttribArray(1);
  const at = Object.fromEntries(UNIFORMS.map((u) => [u, gl.getUniformLocation(program, `u_${u}`)])) as Stage["at"];
  gl.uniform1i(at.paint, 0);
  gl.uniform1i(at.area, 1);
  return { canvas, gl, at };
}

const inkOf = (ink: keyof typeof INK): readonly [number, number, number] => {
  const n = Number.parseInt(INK[ink].slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
const ALL: Area = { at: [[0, 0], [WIDE, 0], [WIDE, HIGH], [0, HIGH]], soft: 0 };
const besideOf = (b: Behind, hangs = false): readonly number[] => (b === "round" ? [0, 0, 1, hangs ? 1 : 0] : [...b, 0, hangs ? 1 : 0]);
const reachOf = (b: Bend): number => Math.hypot(...b.by) * 1.4;

/**
 * The life of a painting whose `<img>` is here, on a canvas of its own to be laid over it; null where the painting has
 * none, or the browser cannot draw it.
 */
export async function lifeOf(painting: HTMLImageElement, key: string): Promise<Life | null> {
  const shot = SHOTS[key];
  if (shot === undefined) return null;
  // Read beside the page's own work, so that the page does not wait while it slides in.
  const picture = await createImageBitmap(painting).catch(() => null);
  const stage = picture === null ? null : stageOf();
  if (picture === null || stage === null) return null;
  const { canvas, gl, at } = stage;
  const paint = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, paint);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  // What comes in from beyond the painting's edge is the painting turned over there.
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
  const wide = picture.width;
  // One part at a time, and the page has its turn after each: whoever presses on while a painting's life is made ready is not kept waiting.
  const made: Made[] = [];
  for (const part of shot) {
    made.push(makeOf(gl, part, picture));
    await new Promise((on) => setTimeout(on));
  }
  picture.close();
  const spark = gl.createBuffer();

  function size(): void {
    const w = near(Math.round(canvas.clientWidth * devicePixelRatio), 1, wide);
    const h = Math.max(1, Math.round((w * canvas.clientHeight) / Math.max(1, canvas.clientWidth)));
    if (canvas.width === w && canvas.height === h) return;
    [canvas.width, canvas.height] = [w, h];
    gl.viewport(0, 0, w, h);
  }
  const watch = new ResizeObserver(size);
  watch.observe(canvas);

  const show = (kind: Drawn, m: Made, a: readonly number[], b: readonly number[] = [0, 0, 0, 0], c: readonly number[] = [0, 0, 0, 0]): void => {
    gl.uniform1i(at.kind, KINDS.indexOf(kind));
    gl.uniform4fv(at.box, m.box);
    gl.uniform4fv(at.a, a);
    gl.uniform4fv(at.b, b);
    gl.uniform4fv(at.c, c);
    if (m.spine !== null) gl.uniform4fv(at.spine, m.spine.told);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, m.area);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.mesh);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, m.count);
  };
  const bendOf = (b: Bend, ms: number, own: number): readonly [readonly number[], readonly number[]] => {
    const [dx, dy] = [b.tip[0] - b.root[0], b.tip[1] - b.root[1]];
    const long = dx * dx + dy * dy;
    const { turn, much } = beating(b.beat, ms, own);
    return [[...b.root, dx / long, dy / long], [b.by[0] * much, b.by[1] * much, turn, b.lag ?? 0.15]];
  };

  const one = (part: Part, m: Made, ms: number, own: number): void => {
    const s = gone(ms);
    const up = eased(ms / 500);
    if (part.kind === "sway") return show("sway", m, ...bendOf(part, ms, own));
    if (part.kind === "patch") return show("patch", m, besideOf(part.from));
    if (part.kind === "lick") return show("lick", m, [part.by * eased(ms / GATHERS), part.size, s * part.speed, 0]);
    if (part.kind === "cut") {
      const g = part.goes;
      if (part.behind !== undefined) show("patch", m.behind!, besideOf(part.behind, g.how === "bend"), g.how === "bend" ? bendOf(g, ms, own)[0] : undefined);
      if (part.goesOn !== undefined) show("moveCut", m.goesOn!, [0, 0, ...part.goesOn.by], [1, 0, 0, 0]);
      if (g.how === "bend") return show("bendCut", m, ...bendOf(g, ms, own));
      if (g.how === "crank") {
        const [r, a] = [g.r * up, (((g.from ?? -90) + s * g.speed) * TURN) / 360];
        return show("moveCut", m, [0, 0, Math.cos(a) * r, Math.sin(a) * r], [1, 0, 0, 0]);
      }
      const { turn, much } = beating(g.beat, ms, own);
      const now = Math.sin(TURN * turn) * much;
      if (g.how === "bob") return show("moveCut", m, [0, 0, g.by[0] * now, g.by[1] * now], [1, 0, 0, 0]);
      const a = (g.deg * now * TURN) / 360;
      return show("moveCut", m, [...g.pivot, 0, 0], [Math.cos(a), Math.sin(a), 0, 0]);
    }
    if (part.kind === "run") {
      const { long, half } = m.spine!;
      const [from, to] = part.from ?? [0, 1];
      const clean = (to - from) * long;
      const [comes, goes] = part.fade ?? [0, 0];
      return show("run", m, [long, (s * part.speed) / half, from * long, clean], [(part.seam ?? 0.15) * clean, part.churn ?? 0, part.edge ?? 0.25, part.level ?? 0], [comes * long, goes * long, up, s]);
    }
    if (part.kind === "wheel") {
      const [x, y, deg] = part.lie ?? [1, 1, 0];
      const a = (deg * TURN) / 360;
      gl.uniform3f(at.ink, part.hub ?? -9, 0, 0);
      return show("wheel", m, [...part.c, ...part.r], [x, y, Math.cos(a), Math.sin(a)], [(part.clean * TURN) / 360, TURN / part.spokes, (((s * part.speed) % 360) * TURN) / 360, up]);
    }
    if (part.kind === "light") {
      const each = typeof part.like !== "object" ? 0 : "twinkle" in part.like ? part.like.twinkle : "wave" in part.like ? part.like.wave : 0;
      const wave = typeof part.like === "object" && "wave" in part.like ? [ms / part.like.every, 1] : [0, 0];
      const v = lit(part.like, ms * (part.beat ?? 1), own) * eased(ms / 300);
      if (each === 0 && v === 0) return;
      const [r, g, b] = part.like === "tries" ? COMES_ON : ONE;
      gl.uniform3f(at.ink, r, g, b);
      return show("light", m, [v > 0 ? v * part.more : v * part.less, part.bright === true ? 1 : 0, each, s], [part.more * up, part.less * up, ...wave], part.like === "fire" ? EMBER : part.like === "lamp" ? LOW : DARK);
    }
    gl.uniform3f(at.ink, ...inkOf(part.ink));
    // Each spark comes a little before or after its time, goes its own way, and burns down as it goes.
    for (let n = Math.floor(ms / part.every); n >= 0 && n >= Math.floor((ms - part.lasts) / part.every) - 1; n--) {
      const h = (i: number): number => hashed(n * 11 + i + own * 104729);
      const age = (ms - (n + h(0)) * part.every) / (part.lasts * (0.6 + 0.4 * h(1)));
      if (age <= 0 || age >= 1) continue;
      const way = 1 - (1 - age) ** 1.6;
      const x = part.at[0] + part.to[0] * way * (0.7 + 0.5 * h(2)) + (h(3) - 0.5) * 2 * part.spread * way + Math.sin(age * 9 + h(4) * TURN) * part.spread * 0.12;
      const y = part.at[1] + part.to[1] * way * (0.7 + 0.5 * h(5)) + (h(6) - 0.5) * 2 * part.spread * way + (part.falls ?? 0) * age * age;
      const r = part.size * (0.6 + 0.6 * h(7)) * (1 - 0.5 * age);
      gl.bindBuffer(gl.ARRAY_BUFFER, spark);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([x - r, y - r, -1, -1, x - r, y + r, -1, 1, x + r, y - r, 1, -1, x + r, y + r, 1, 1]), gl.STREAM_DRAW);
      show("spark", { ...m, mesh: spark, count: 4 }, [eased((1 - age) * 2.2) * (0.6 + 0.4 * hashed(Math.floor(ms / 70) + n)), 0, 0, 0]);
    }
  };

  return {
    canvas,
    draw(ms) {
      if (gl.isContextLost()) return;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(at.lod, Math.max(0, Math.log2(wide / canvas.width) - 0.25), Math.log2(wide / 26));
      shot.forEach((part, own) => one(part, made[own]!, ms, own));
    },
    end() {
      watch.disconnect();
      canvas.remove();
      for (const m of made.flatMap((x) => [x, x.behind, x.goesOn].filter((y) => y !== undefined))) {
        gl.deleteTexture(m.area);
        gl.deleteBuffer(m.mesh);
      }
      gl.deleteBuffer(spark);
      gl.deleteTexture(paint);
      if (kept.length < 2) kept.push(stage);
      else gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

type Made = { readonly area: WebGLTexture | null; readonly box: Box; readonly mesh: WebGLBuffer | null; readonly count: number; readonly spine: Spine | null; /** What stands behind a thing that is cut out. */ readonly behind?: Made; /** What goes on there. */ readonly goesOn?: Made };

/** How far a thing that is cut out stands beyond its own outline on the place behind it, px. */
const WIDER = 5;

function makeOf(gl: WebGL2RenderingContext, part: Part, picture: ImageBitmap): Made {
  const circle = (c: P, r: number): Area => ({ at: [[c[0] - r, c[1] - r], [c[0] + r, c[1] - r], [c[0] + r, c[1] + r], [c[0] - r, c[1] + r]], soft: 0 });
  const area = part.kind === "cut" ? part.of : part.kind === "sparks" ? ALL : part.kind === "wheel" ? (part.in ?? circle(part.c, part.r[1] + 3)) : part.in;
  // How far a thing that is cut out leaves its own box.
  const reach = (box: Box): number => (part.kind !== "cut" ? 0 : part.goes.how === "bend" ? reachOf(part.goes) : part.goes.how === "bob" ? Math.hypot(...part.goes.by) : part.goes.how === "crank" ? part.goes.r : (Math.hypot(box[2], box[3]) * part.goes.deg * TURN) / 360);
  const made = (box: Box, over_: Box, spine: Spine | null, from: Behind | null, wider: number): Made => {
    const mesh = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh);
    gl.bufferData(gl.ARRAY_BUFFER, spine?.mesh ?? over(over_), gl.STATIC_DRAW);
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    const hard = part.kind === "run" && part.hard === true;
    const sky = spine === null || from === null ? undefined : { all: areaOf(area, box).px, core: areaOf(area, box, 0, spine.rim(hard ? 0.5 : 0.8)).px, hard };
    const { px, w, h } = areaOf(area, box, wider, sky && spine!.rim(1));
    const rgba = from === null ? null : healed(picture, px, w, h, box, from, sky);
    // The sky is told round the smoke's way; where smoke may be at all is all of its area.
    if (sky !== undefined) for (const [i, a] of sky.all.entries()) rgba![i * 4 + 3] = a;
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    if (rgba === null) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, px);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return { area: texture, box, mesh, count: spine === null ? 4 : spine.mesh.length / 4, spine };
  };
  // A place that is healed has room round it, to see what it is to meet.
  const room = boxOf(area, area.soft + 14);
  if (part.kind === "patch") return made(room, room, null, part.from, 0);
  const box = boxOf(area, area.soft + 2);
  const [x, y, w, h] = part.kind === "wheel" ? boxOf(circle(part.c, part.r[1] + 3), 0) : box;
  const r = reach(box);
  if (part.kind === "run") {
    const spine = spineOf(part.spine);
    return part.level === undefined ? made(box, box, spine, null, 0) : made(room, room, spine, "round", 0);
  }
  const own = made(box, [x - r, y - r, w + 2 * r, h + 2 * r], null, null, 0);
  if (part.kind !== "cut" || part.behind === undefined) return own;
  const behind = made(room, room, null, part.behind, WIDER);
  return part.goesOn === undefined ? { ...own, behind } : { ...own, behind, goesOn: makeOf(gl, { kind: "cut", of: part.goesOn.of, goes: { how: "bob", by: part.goesOn.by, beat: { every: 1 } } }, picture) };
}
