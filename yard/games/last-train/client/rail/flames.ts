// The paint of every fire on the train (fire.ts, wide.ts): flames on a line, and a drawing lit and blackened by them.
//
// Flames are painted by a shader from one tile of noise, in the game's flat bands (white at the heart, lemon, an edge, the
// plum line), so no two are alike and none is a picture seen twice. A drawing is burned by being drawn again over itself.

import type { Container } from "pixi.js";
import { Geometry, GlProgram, Mesh, Shader, UniformGroup } from "pixi.js";
import type { Texture } from "pixi.js";
import { INK } from "../skin.tsx";
import { noise, vec3 } from "./ink.ts";
import type { Outline } from "./outline.ts";
import { COLS, topAt } from "./outline.ts";

const VERTEX = `#version 300 es
in vec2 aPosition;
in vec2 aFlame;
out vec2 vAt;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
// How high it burns, and how far the wind lays it over.
uniform vec4 uShape;
void main() {
  float up = max(aFlame.y, 0.0);
  vec2 p = vec2(aPosition.x + uShape.y * uShape.x * up * (0.35 + 0.65 * up), -(aPosition.y + up * uShape.x));
  gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(p, 1.0)).xy, 0.0, 1.0);
  vAt = aFlame;
}`;

const FLAME = `#version 300 es
precision highp float;
in vec2 vAt;
out vec4 finalColor;
uniform sampler2D uNoise;
uniform vec4 uWorldColorAlpha;
// Its clock, its own seed, how much of it burns, how far gone it is.
uniform vec4 uFire;
// How many tongues there are along it, how much of each end is bare, how soon it thins out under its line, how far it is blown off its deck.
uniform vec4 uTongues;
// In its third: how thick it burns where no tongue stands.
uniform vec4 uShape;
float peak(float n) { return 1.0 - abs(2.0 * n - 1.0); }
void main() {
  float u = vAt.x;
  float v = vAt.y;
  float up = max(v, 0.0);
  float t = uFire.x;
  // Tall thin noise going up: where it peaks, a tongue stands, drawn to a point; the small breaks its sides.
  vec2 p = vec2(u * uTongues.x + uFire.y, v * 0.13 - t * 0.27);
  float bend = texture(uNoise, vec2(u * uTongues.x * 0.6 - uFire.y, v * 0.3 - t * 0.41)).g - 0.5;
  p.x += bend * 0.1 * up;
  float a = peak(texture(uNoise, p).r);
  float b = peak(texture(uNoise, p * vec2(2.3, 1.7) + vec2(0.37, -t * 0.19)).r);
  float n = a * 0.72 + b * 0.28;
  float ends = smoothstep(0.0, uTongues.y, u) * smoothstep(1.0, 1.0 - uTongues.y, u);
  float full = mix(-0.2, 0.1, uFire.w) + uShape.z;
  float h = (1.3 * pow(n, 1.8) + full) * ends * uFire.z - up;
  h += min(v, 0.0) * uTongues.z;
  // Blown off its deck: it empties from its foot up, and what is left of it is in the air.
  h -= uTongues.w * (1.25 - up) * (0.75 + 0.7 * b);
  float w = fwidth(h) * 0.8 + 0.002;
  float line = 0.05;
  float edge = 0.17;
  float heart = 0.6 - 0.12 * uFire.w;
  vec3 far = mix(${vec3(INK.brim)}, ${vec3(INK.raspberry)}, uFire.w);
  vec3 c = ${vec3(INK.plum)};
  c = mix(c, far, smoothstep(line - w, line + w, h));
  c = mix(c, ${vec3(INK.lemon)}, smoothstep(edge - w, edge + w, h));
  c = mix(c, ${vec3(INK.white)}, smoothstep(heart - w, heart + w, h));
  float alpha = smoothstep(-w, w, h);
  finalColor = vec4(c * alpha, alpha) * uWorldColorAlpha.a;
}`;

const SHEET = `#version 300 es
in vec2 aPosition;
in vec2 aUV;
out vec2 vUV;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
void main() {
  gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(aPosition, 1.0)).xy, 0.0, 1.0);
  vUV = aUV;
}`;

const SCORCH = `#version 300 es
precision highp float;
in vec2 vUV;
out vec4 finalColor;
uniform sampler2D uCar;
uniform sampler2D uNoise;
uniform vec4 uWorldColorAlpha;
// How lit it is, how black, how much of it has burned away, its own seed.
uniform vec4 uBurn;
// The drawing's top and its deck, as rows of the picture; the light's flicker.
uniform vec4 uRows;
void main() {
  vec4 car = texture(uCar, vUV);
  if (car.a < 0.01) discard;
  vec3 c = car.rgb / car.a;
  float n = texture(uNoise, vUV * vec2(1.35, 0.8) + uBurn.w).b;
  // Its load burns first: the deck and the wheels under it are iron, and only blacken.
  float load = 1.0 - smoothstep(uRows.y - 0.03, uRows.y + 0.05, vUV.y);
  float high = clamp((uRows.y - vUV.y) / max(0.05, uRows.y - uRows.x), 0.0, 1.0);
  float gone = uBurn.y * 1.42 - (1.0 - n) * 0.95 + 0.14 * high * uBurn.y - 0.12;
  float black = smoothstep(0.0, 0.08, gone) * mix(0.55, 1.0, load);
  // Black, it is split by its own heat: thin lines that glow and sink.
  float split = abs(texture(uNoise, vUV * vec2(1.1, 0.62) + uBurn.w * 1.7).r - 0.5) + 0.35 * abs(texture(uNoise, vUV * vec2(2.7, 1.5) - uBurn.w).g - 0.5);
  float ember = smoothstep(-0.055, -0.01, gone) * (1.0 - smoothstep(0.02, 0.075, gone)) * step(0.01, uBurn.y);
  ember = max(ember, black * (1.0 - smoothstep(0.022, 0.05, split)) * (0.55 + 0.45 * uRows.z)) * load;
  float grey = dot(c, vec3(0.3, 0.55, 0.15));
  c = mix(c, mix(${vec3(INK.plumDeep)} * 0.6, ${vec3(INK.soot)}, grey * 0.9), black);
  // The light of its own fire: from over the deck and from under what hangs over it.
  float near = mix(0.5, 1.0, 1.0 - abs(vUV.y - uRows.y) * 1.6);
  // A lemon light on it: what is pale goes lemon, and what is dark is seen.
  vec3 warm = c * mix(vec3(1.0), ${vec3(INK.lemon)} * 1.12, min(1.0, uBurn.x)) + ${vec3(INK.lemon)} * 0.16 * uBurn.x * (1.0 - grey);
  c = mix(c, warm, near * uRows.z * (1.0 - 0.5 * black));
  c = mix(c, mix(${vec3(INK.raspberry)}, ${vec3(INK.lemon)}, smoothstep(0.3, 0.9, ember)), ember);
  float eaten = uBurn.z * 1.25 - n;
  float a = car.a * (1.0 - smoothstep(0.0, 0.03, eaten));
  c = mix(c, mix(${vec3(INK.raspberry)}, ${vec3(INK.lemon)}, smoothstep(-0.09, -0.02, eaten)), smoothstep(-0.14, -0.08, eaten) * step(0.001, uBurn.z));
  finalColor = vec4(min(c, 1.0) * a, a) * uWorldColorAlpha.a;
}`;

type Vec4 = Float32Array;
const four = (): { value: Vec4; type: "vec4<f32>" } => ({ value: new Float32Array(4), type: "vec4<f32>" });

/** A strip of flames on a line of points: rows from its root under the line to the tips over it. */
const RUNGS = [-1, 0, 0.18, 0.4, 0.68, 1.06, 1.5] as const;

export function strip(left: number, long: number, line: (u: number) => number, root: number): Geometry {
  const n = COLS / 2 + 1;
  const at = new Float32Array(n * RUNGS.length * 2);
  const flame = new Float32Array(n * RUNGS.length * 2);
  const index: number[] = [];
  RUNGS.forEach((v, r) => {
    for (let c = 0; c < n; c++) {
      const u = c / (n - 1);
      const i = (r * n + c) * 2;
      at[i] = left + long * u;
      at[i + 1] = v < 0 ? root : line(u);
      flame[i] = u;
      flame[i + 1] = v;
      if (r === RUNGS.length - 1 || c === n - 1) continue;
      const a = r * n + c;
      index.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
    }
  });
  return new Geometry({ attributes: { aPosition: { buffer: at, format: "float32x2" }, aFlame: { buffer: flame, format: "float32x2" } }, indexBuffer: new Uint16Array(index) });
}

/** What a carriage's fires are laid on, one for each drawing. */
export type Beds = { readonly over: Geometry; readonly deck: Geometry; readonly sheet: Geometry };

function bedsOf(o: Outline): Beds {
  // The line over its load, with its steps eased, so the tongues on it stand side by side.
  const eased = (u: number): number => {
    let sum = 0;
    for (let i = -3; i <= 3; i++) sum += Math.max(o.deck, topAt(o, u + i * 0.018));
    return sum / 7;
  };
  const { width: w, height: h, feetX, bottom } = o.art;
  return {
    over: strip(o.left + 0.02 * o.long, 0.96 * o.long, (u) => eased(0.02 + 0.96 * u) - 0.02 * o.long, 0.55 * o.deck),
    deck: strip(o.left + 0.03 * o.long, 0.94 * o.long, () => o.deck * 0.92, 0.6 * o.deck),
    sheet: new Geometry({
      attributes: {
        aPosition: { buffer: new Float32Array([-feetX, -bottom, w - feetX, -bottom, w - feetX, h - bottom, -feetX, h - bottom]), format: "float32x2" },
        aUV: { buffer: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), format: "float32x2" },
      },
      indexBuffer: new Uint16Array([0, 1, 2, 0, 2, 3]),
    }),
  };
}

/** The programs and the pictures every fire is drawn with, made once a stage. */
export class Kit {
  readonly noise: Texture = noise();
  readonly flame = GlProgram.from({ vertex: VERTEX, fragment: FLAME, name: "train-flame" });
  readonly scorch = GlProgram.from({ vertex: SHEET, fragment: SCORCH, name: "train-scorch" });
  private readonly beds = new Map<Outline, Beds>();
  private readonly parts = new Map<Outline, Geometry>();

  /** A part of a drawing, to be lit alone: from `left` to `right` along it, and down to `low` of its height. Each drawing is asked for one. */
  part(o: Outline, left: number, right: number, low: number): Geometry {
    let p = this.parts.get(o);
    if (p === undefined) {
      const { width: w, height: h, feetX, bottom, top } = o.art;
      const x0 = o.art.left + left * o.long;
      const x1 = o.art.left + right * o.long;
      const y1 = bottom - low * (bottom - top);
      p = new Geometry({
        attributes: {
          aPosition: { buffer: new Float32Array([x0 - feetX, -bottom, x1 - feetX, -bottom, x1 - feetX, y1 - bottom, x0 - feetX, y1 - bottom]), format: "float32x2" },
          aUV: { buffer: new Float32Array([x0 / w, 0, x1 / w, 0, x1 / w, y1 / h, x0 / w, y1 / h]), format: "float32x2" },
        },
        indexBuffer: new Uint16Array([0, 1, 2, 0, 2, 3]),
      });
      this.parts.set(o, p);
    }
    return p;
  }

  bed(o: Outline): Beds {
    let b = this.beds.get(o);
    if (b === undefined) this.beds.set(o, (b = bedsOf(o)));
    return b;
  }

  destroy(): void {
    for (const b of this.beds.values()) for (const g of [b.over, b.deck, b.sheet]) g.destroy(true);
    for (const p of this.parts.values()) p.destroy(true);
    this.noise.destroy(true);
  }
}

/** One strip of flames, wherever it is laid. */
export class Flames {
  readonly fire: Vec4;
  readonly shape: Vec4;
  readonly tongues: Vec4;
  readonly shader: Shader;
  mesh: Mesh<Geometry, Shader> | null = null;
  private readonly group: UniformGroup;

  constructor(kit: Kit) {
    this.group = new UniformGroup({ uFire: four(), uShape: four(), uTongues: four() });
    const u = this.group.uniforms as { uFire: Vec4; uShape: Vec4; uTongues: Vec4 };
    this.fire = u.uFire;
    this.shape = u.uShape;
    this.tongues = u.uTongues;
    this.shader = new Shader({ glProgram: kit.flame, resources: { flame: this.group, uNoise: kit.noise.source, uSampler: kit.noise.source.style } });
  }

  /** On `parent`, laid on `bed`; a layer that was taken down with its figure takes its mesh with it, and it is made again. */
  on(parent: Container, bed: Geometry, x = 0, y = 0): void {
    if (this.mesh === null || this.mesh.destroyed) this.mesh = new Mesh({ geometry: bed, shader: this.shader });
    if (this.mesh.geometry !== bed) this.mesh.geometry = bed;
    if (this.mesh.parent !== parent) parent.addChild(this.mesh);
    this.mesh.position.set(x, y);
  }

  set(t: number, own: number, on: number, hot: number, high: number, lean: number, many: number, bare: number, sinks: number, blown = 0, thick = 0): void {
    this.fire.set([t, own, on, hot]);
    this.shape.set([high, lean, thick, 0]);
    this.tongues.set([many, bare, sinks, blown]);
    this.group.update();
  }

  destroy(): void {
    if (this.mesh !== null && !this.mesh.destroyed) this.mesh.destroy();
    this.shader.destroy();
  }
}

/** A drawing of the train's, lit and blackened by its fire. */
export class Scorch {
  readonly shader: Shader;
  mesh: Mesh<Geometry, Shader> | null = null;
  private readonly group: UniformGroup;
  private readonly burn: Vec4;
  private readonly rows: Vec4;
  private car: Texture;

  constructor(kit: Kit, car: Texture) {
    this.group = new UniformGroup({ uBurn: four(), uRows: four() });
    const u = this.group.uniforms as { uBurn: Vec4; uRows: Vec4 };
    this.burn = u.uBurn;
    this.rows = u.uRows;
    this.car = car;
    this.shader = new Shader({ glProgram: kit.scorch, resources: { scorch: this.group, uCar: car.source, uCarSampler: car.source.style, uNoise: kit.noise.source, uNoiseSampler: kit.noise.source.style } });
  }

  on(parent: Container, bed: Geometry, car: Texture, x = 0, y = 0): void {
    if (this.car !== car) {
      this.car = car;
      this.shader.resources["uCar"] = car.source;
    }
    if (this.mesh === null || this.mesh.destroyed) this.mesh = new Mesh({ geometry: bed, shader: this.shader });
    if (this.mesh.geometry !== bed) this.mesh.geometry = bed;
    if (this.mesh.parent !== parent) parent.addChildAt(this.mesh, 0);
    this.mesh.position.set(x, y);
  }

  set(o: Outline, lit: number, black: number, gone: number, own: number, flicker: number): void {
    const { top, bottom, height } = o.art;
    this.burn.set([lit, black, gone, own]);
    this.rows.set([top / height, (bottom - o.deck) / height, flicker, 0]);
    this.group.update();
  }

  destroy(): void {
    if (this.mesh !== null && !this.mesh.destroyed) this.mesh.destroy();
    this.shader.destroy();
  }
}
