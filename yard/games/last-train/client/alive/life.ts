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
const UNIFORMS = ["paint", "area", "kind", "box", "a", "b", "c", "ink", "lod", "spine", "sky"] as const;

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

/** An area as a picture of itself: white in it, its edge as soft as told; `wider` by so many px. */
function areaOf(a: Area, box: Box, wider = 0): { readonly px: Uint8Array; readonly w: number; readonly h: number } {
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

/**
 * What makes the painting meet all round the place of a thing that goes away: the colours at that place's rim (or how far
 * those are from the ones `from` px beside), run together over it, four px of the painting to one.
 */
function healed(picture: ImageBitmap, area: Uint8Array, w: number, h: number, box: Box, from: Behind): Uint8Array {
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
  const known = new Uint8Array(m * n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < m; x++) {
      let most = 0;
      for (let j = Math.floor(((y - 0.5) * h) / n); j <= ((y + 1.5) * h) / n; j++) for (let i = Math.floor(((x - 0.5) * w) / m); i <= ((x + 1.5) * w) / m; i++) if (j >= 0 && j < h && i >= 0 && i < w) most = Math.max(most, area[j * w + i]!);
      known[y * m + x] = most < 6 && box[0] + (x * box[2]) / m >= 0 && box[0] + ((x + 1) * box[2]) / m <= WIDE && box[1] + (y * box[3]) / n >= 0 && box[1] + ((y + 1) * box[3]) / n <= HIGH ? 1 : 0;
    }
  const at = new Float32Array(m * n * 3);
  const mean = [0, 0, 0];
  let many = 0;
  for (let i = 0; i < m * n; i++) {
    if (known[i] === 0) continue;
    many++;
    for (const k of [0, 1, 2] as const) mean[k]! += at[i * 3 + k] = there === null ? here[i * 4 + k]! : here[i * 4 + k]! - there[i * 4 + k]!;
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

type Spine = { readonly long: number; readonly told: Float32Array; readonly mesh: Float32Array; readonly half: number };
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
  return { long, told, mesh: new Float32Array(mesh), half: at[0]![2] };
}

/**
 * The sky beside a way, as a painter's wash: how it goes from the way's beginning to its end, on its left and on its
 * right. Told by the painting just outside of what is carried; what is no sky there (a puff that stands out, a roof) is
 * far from the rest, and left out.
 */
function skyOf(picture: ImageBitmap, told: Float32Array, above: boolean): Float32Array {
  const [m, n] = [WIDE / 8, Math.ceil(HIGH / 8)];
  const c = document.createElement("canvas");
  [c.width, c.height] = [m, n];
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.imageSmoothingQuality = "high";
  g.drawImage(picture, 0, 0, m, n);
  const px = g.getImageData(0, 0, m, n).data;
  const sides = ([-1, 1] as const).map((side): readonly number[] => {
    let seen: { readonly k: number; readonly c: readonly number[] }[] = [];
    for (let i = 0; i < SPINE; i++) {
      const [x, y] = [Math.floor((told[i * 4]! + side * 1.12 * told[i * 4 + 2]!) / 8), Math.floor((told[i * 4 + 1]! + side * 1.12 * told[i * 4 + 3]!) / 8)];
      if (x >= 0 && y >= 0 && x < m && y < n) seen.push({ k: i / (SPINE - 1), c: [0, 1, 2].map((j) => px[(y * m + x) * 4 + j]! / 255) });
    }
    let line = [0, 0, 0, 0, 0, 0];
    for (const keep of [0.6, 0.6, 1]) {
      if (seen.length < 2) break;
      const k = seen.reduce((a, b) => a + b.k, 0) / seen.length;
      const wide = seen.reduce((a, b) => a + (b.k - k) ** 2, 0) + 0.02;
      line = [0, 1, 2].flatMap((j) => {
        const at = seen.reduce((a, b) => a + b.c[j]!, 0) / seen.length;
        const goes = seen.reduce((a, b) => a + (b.k - k) * (b.c[j]! - at), 0) / wide;
        return [at - goes * k, at + goes * (1 - k)];
      });
      const off = (p: (typeof seen)[number]): number => [0, 1, 2].reduce((a, j) => a + Math.abs(p.c[j]! - line[j * 2]! * (1 - p.k) - line[j * 2 + 1]! * p.k), 0);
      seen = [...seen].sort((a, b) => off(a) - off(b)).slice(0, Math.ceil(seen.length * keep));
    }
    return [line[0]!, line[2]!, line[4]!, line[1]!, line[3]!, line[5]!].map((v) => near(v, 0.04, 1));
  });
  // The left is above where the way goes to the right.
  const up = sides[told[(SPINE - 1) * 4]! > told[0]! ? 0 : 1]!;
  return new Float32Array(above ? [...up, ...up] : sides.flat());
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
      if (m.sky !== undefined) gl.uniform3fv(at.sky, m.sky);
      return show("run", m, [long, (s * part.speed) / half, from * long, clean], [(part.seam ?? 0.15) * clean, part.churn ?? 0, part.edge ?? 0.25, m.sky === undefined ? 0 : part.level!], [comes * long, goes * long, up, s]);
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
      for (const m of made.flatMap((x) => (x.behind === undefined ? [x] : [x, x.behind]))) {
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

type Made = { readonly area: WebGLTexture | null; readonly box: Box; readonly mesh: WebGLBuffer | null; readonly count: number; readonly spine: Spine | null; /** What stands behind a thing that is cut out. */ readonly behind?: Made; /** The sky beside a way that takes on its light. */ readonly sky?: Float32Array };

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
    const { px, w, h } = areaOf(area, box, wider);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    if (from === null) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, px);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, healed(picture, px, w, h, box, from));
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return { area: texture, box, mesh, count: spine === null ? 4 : spine.mesh.length / 4, spine };
  };
  // A place that is healed has room round it, to see what it is to meet.
  const room = boxOf(area, area.soft + 14);
  if (part.kind === "patch") return made(room, room, null, part.from, 0);
  const box = boxOf(area, area.soft + 2);
  const [x, y, w, h] = part.kind === "wheel" ? boxOf(circle(part.c, part.r[1] + 3), 0) : box;
  const r = reach(box);
  const own = made(box, [x - r, y - r, w + 2 * r, h + 2 * r], part.kind === "run" ? spineOf(part.spine) : null, null, 0);
  if (part.kind === "run" && part.level !== undefined) return { ...own, sky: skyOf(picture, own.spine!.told, part.sky === "above") };
  return part.kind === "cut" && part.behind !== undefined ? { ...own, behind: made(room, room, null, part.behind, WIDER) } : own;
}
