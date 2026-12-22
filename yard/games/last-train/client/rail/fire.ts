// Fire on a carriage (the train's `alight`, by card). A carriage with two turn ends left burns along its deck and over what
// it carries, the flames licking back as fast as the train goes; one that goes this turn burns higher, its load black and
// cracked with light. A carriage whose time is up goes in one blow: a burst, its load thrown back over the train in burning
// pieces, a roll of smoke, and the light it threw is gone.
//
// The flames are painted by a shader from one tile of noise, in the game's flat bands (white at the heart, lemon, an edge,
// the plum line), so no two are alike and none is a picture seen twice. They stand on the carriage's own outline
// (outline.ts). What is behind the carriage is drawn in `back`; what is on it goes in its figure's own layer (`dress`), so a
// foe before the train is before its fire too. A frame that is not moving draws the state at rest.

import { Container, Geometry, GlProgram, Mesh, Shader, UniformGroup } from "pixi.js";
import type { Texture } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { INK } from "../skin.tsx";
import { noise, vec3 } from "./ink.ts";
import type { Light } from "./light.ts";
import type { Outline, Outlines } from "./outline.ts";
import { COLS, topAt } from "./outline.ts";
import type { Going, Load, Standing } from "./parts.ts";
import { pool, seed } from "./smoke.ts";
import type { SmokeAtlas } from "./smoke-atlas.ts";

/** How long a carriage takes to catch, and to go from its first fire to its last. */
const CATCH_MS = 420;
const WORSE_MS = 700;
/** How long a carriage's going lasts: the burst, the pieces in the air, and the smoke after them. */
const GUST_MS = 300;
const FLY_MS = 700;
const WRECK_MS = 1150;
/** How long the eye takes to find the night again once the last fire is gone. */
const DARK_MS = 1500;
/** The most of the sparks one carriage throws. */
const SPARKS = 11;
/** The clock a fire at rest is drawn at. */
const STILL = 2600;

const clamp = (n: number): number => (n < 0 ? 0 : n > 1 ? 1 : n);
const smooth = (u: number): number => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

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
  float full = mix(-0.2, 0.1, uFire.w);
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

function strip(left: number, long: number, line: (u: number) => number, root: number): Geometry {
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
type Beds = { readonly over: Geometry; readonly deck: Geometry; readonly sheet: Geometry };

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
class Kit {
  readonly noise: Texture = noise();
  readonly flame = GlProgram.from({ vertex: VERTEX, fragment: FLAME, name: "train-flame" });
  readonly scorch = GlProgram.from({ vertex: SHEET, fragment: SCORCH, name: "train-scorch" });
  private readonly beds = new Map<Outline, Beds>();

  bed(o: Outline): Beds {
    let b = this.beds.get(o);
    if (b === undefined) this.beds.set(o, (b = bedsOf(o)));
    return b;
  }

  destroy(): void {
    for (const b of this.beds.values()) for (const g of [b.over, b.deck, b.sheet]) g.destroy(true);
    this.noise.destroy(true);
  }
}

/** One strip of flames, wherever it is laid. */
class Flames {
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
  on(parent: Container, bed: Geometry): void {
    if (this.mesh === null || this.mesh.destroyed) this.mesh = new Mesh({ geometry: bed, shader: this.shader });
    if (this.mesh.geometry !== bed) this.mesh.geometry = bed;
    if (this.mesh.parent !== parent) parent.addChild(this.mesh);
  }

  set(t: number, own: number, on: number, hot: number, high: number, lean: number, many: number, bare: number, sinks: number, blown = 0): void {
    this.fire.set([t, own, on, hot]);
    this.shape.set([high, lean, 0, 0]);
    this.tongues.set([many, bare, sinks, blown]);
    this.group.update();
  }

  destroy(): void {
    if (this.mesh !== null && !this.mesh.destroyed) this.mesh.destroy();
    this.shader.destroy();
  }
}

/** A carriage's own drawing, lit and blackened by its fire. */
class Scorch {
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

  on(parent: Container, bed: Geometry, car: Texture): void {
    if (this.car !== car) {
      this.car = car;
      this.shader.resources["uCar"] = car.source;
    }
    if (this.mesh === null || this.mesh.destroyed) this.mesh = new Mesh({ geometry: bed, shader: this.shader });
    if (this.mesh.geometry !== bed) this.mesh.geometry = bed;
    if (this.mesh.parent !== parent) parent.addChildAt(this.mesh, 0);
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

/** Where a carriage is drawn: its middle on the rail, its turn, and px of the stage to one of its drawing's. */
type Place = { x: number; y: number; turn: number; k: number };

type Fire = {
  readonly card: number;
  who: FigureId;
  left: number;
  readonly own: number;
  /** When it caught on the motion's clock, and when it was last seen to have one turn end left. */
  readonly since: number;
  hot: number;
  art: string;
  readonly place: Place;
  readonly behind: Container;
  /** On the carriage's own drawing: its figure takes it down with it, and it is made again on the next. */
  before: Container;
  readonly over: Flames;
  readonly deck: Flames;
  scorch: Scorch | null;
};

/** A carriage's load cut in pieces that fly apart: one mesh, its points moved each frame. */
class Wreck {
  readonly root = new Container();
  private readonly at: Float32Array;
  private readonly rest: Float32Array;
  private readonly bits: readonly { readonly x: number; readonly y: number; readonly vx: number; readonly vy: number; readonly spin: number }[];
  private readonly geometry: Geometry;
  private readonly scorch: Scorch;
  private readonly fire: Flames;
  private readonly bed: Beds;
  readonly o: Outline;
  readonly place: Place;
  readonly since: number;
  readonly own: number;
  /** How far the land has gone by since it went. */
  way = 0;

  constructor(kit: Kit, o: Outline, place: Place, since: number, own: number) {
    this.o = o;
    this.place = { ...place };
    this.since = since;
    this.own = own;
    this.bed = kit.bed(o);
    const { width: w, height: h, feetX, bottom } = o.art;
    const high = Math.max(...o.tops);
    const cols = 5;
    const rows = high > 2.4 * o.deck ? 3 : 2;
    const foot = 0.62 * o.deck;
    // A net over all it carries, its knots pulled about, so no two pieces are cut alike.
    const knot = (c: number, r: number): readonly [number, number] => {
      const s = own * 997 + c * 31 + r * 7;
      const inner = c > 0 && c < cols ? 0.62 : 0;
      const within = r > 0 && r < rows ? 0.55 : 0;
      return [o.left + (o.long * (c + inner * (seed(s) - 0.5))) / cols, foot + ((high * 1.02 - foot) * (r + within * (seed(s + 5) - 0.5))) / rows];
    };
    const rest: number[] = [];
    const uv: number[] = [];
    const index: number[] = [];
    const bits: { x: number; y: number; vx: number; vy: number; spin: number }[] = [];
    for (let c = 0; c < cols; c++)
      for (let r = 0; r < rows; r++) {
        const q = [knot(c, r), knot(c + 1, r), knot(c + 1, r + 1), knot(c, r + 1)];
        if (topAt(o, (c + 0.5) / cols) < Math.min(q[0]![1], q[1]![1]) + 2) continue;
        const mx = q.reduce((n, p) => n + p[0], 0) / 4;
        const my = q.reduce((n, p) => n + p[1], 0) / 4;
        const s = bits.length * 13 + own * 301;
        const from = mx / o.long;
        bits.push({
          x: mx,
          y: -my,
          vx: o.long * (1.5 + 2.6 * seed(s) + 2.4 * from + 0.8 * (r / rows)),
          vy: -o.long * (1.35 + 2.3 * seed(s + 1) + 1.1 * (r / rows)),
          spin: (seed(s + 2) - 0.35) * 17,
        });
        const a = rest.length / 2;
        for (const [x, y] of q) {
          rest.push(x - mx, -(y - my));
          uv.push((x + feetX) / w, (bottom - y) / h);
        }
        index.push(a, a + 1, a + 2, a, a + 2, a + 3);
      }
    this.bits = bits;
    this.rest = Float32Array.from(rest);
    this.at = new Float32Array(rest.length);
    this.geometry = new Geometry({ attributes: { aPosition: { buffer: this.at, format: "float32x2" }, aUV: { buffer: Float32Array.from(uv), format: "float32x2" } }, indexBuffer: new Uint16Array(index) });
    this.scorch = new Scorch(kit, o.art.texture);
    this.scorch.on(this.root, this.geometry, o.art.texture);
    this.fire = new Flames(kit);
    this.fire.on(this.root, this.bed.over);
  }

  draw(t: number, rush: number): void {
    const { place: p, o } = this;
    this.root.position.set(p.x, p.y);
    this.root.rotation = p.turn;
    this.root.scale.set(p.k);
    const u = t / 1000;
    const life = t / FLY_MS;
    const flies = life < 1;
    this.scorch.mesh!.visible = flies;
    if (flies) {
      const shrink = 1 - 0.45 * life;
      const fall = 5.6 * o.long;
      for (let i = 0; i < this.bits.length; i++) {
        const b = this.bits[i]!;
        const x = b.x + b.vx * (1 + 0.4 * rush) * u * (1 - 0.18 * u);
        const y = b.y + b.vy * u + 0.5 * fall * u * u;
        const c = Math.cos(b.spin * u) * shrink;
        const s = Math.sin(b.spin * u) * shrink;
        for (let j = i * 8; j < i * 8 + 8; j += 2) {
          const dx = this.rest[j]!;
          const dy = this.rest[j + 1]!;
          this.at[j] = x + dx * c - dy * s;
          this.at[j + 1] = y + dx * s + dy * c;
        }
      }
      this.geometry.getBuffer("aPosition").update();
      this.scorch.set(o, 1.2 * (1 - smooth(life * 2.4)), 0.72 + 0.3 * smooth(life * 1.6), smooth((life - 0.45) / 0.55) * 0.95, this.own, 1);
    }
    // The fire it had goes up all at once, and is blown off the deck and back.
    const blown = t / GUST_MS;
    this.fire.mesh!.visible = blown < 1;
    if (blown < 1) this.fire.set(u * 1.5 + this.own * 31, this.own, 1.25, 1, o.long * (0.36 + 0.5 * smooth(blown * 3.4)), 0.8 + 1.7 * blown, 1.1, 0.13, 0, 1.15 * smooth((blown - 0.2) / 0.8) ** 1.3);
  }

  /** How many pieces it went in. */
  get pieces(): number {
    return this.bits.length;
  }

  /** Where piece `i` is `t` ms on, and which way it goes, for the fire it trails. */
  bit(i: number, t: number, rush: number): { readonly x: number; readonly y: number; readonly way: number } {
    const b = this.bits[i]!;
    const u = t / 1000;
    const { place: p, o } = this;
    const vx = b.vx * (1 + 0.4 * rush);
    return { x: p.x + p.k * (b.x + vx * u * (1 - 0.18 * u)), y: p.y + p.k * (b.y + b.vy * u + 2.8 * o.long * u * u), way: Math.atan2(b.vy + 5.6 * o.long * u, vx * (1 - 0.36 * u)) };
  }

  destroy(): void {
    this.fire.destroy();
    this.scorch.destroy();
    this.geometry.destroy(true);
    this.root.destroy({ children: true });
  }
}

export class Fires {
  /** Behind the train, and over it: what has left its carriage. */
  readonly back = new Container();
  readonly front = new Container();
  private readonly outlines: Outlines;
  private readonly atlas: SmokeAtlas;
  private readonly kit = new Kit();
  private readonly fires = new Map<number, Fire>();
  private readonly wrecks: Wreck[] = [];
  private readonly strips = new Container();
  private readonly rolls;
  private readonly sparks;
  private clock = 0;
  /** The fires' own time, in seconds: they burn quicker as the train does. */
  private time = 0;
  /** When the last carriage went, for the dark after it; how deep the night is now. */
  private wentAt = Number.NEGATIVE_INFINITY;
  private night = 0;

  constructor(outlines: Outlines, atlas: SmokeAtlas) {
    this.outlines = outlines;
    this.atlas = atlas;
    this.rolls = pool(150, atlas.soot);
    this.sparks = pool(190, atlas.spark);
    this.back.addChild(this.rolls.layer, this.strips);
    this.front.addChild(this.sparks.layer);
  }

  /** The carriages alight now. `now`: as they stand, with no moment of catching (a page opened on a fight, motion off). */
  place(loads: readonly Load[], clock: number, now: boolean): void {
    const alight = new Map(loads.filter((l) => l.alight > 0).map((l) => [l.card, l]));
    for (const f of [...this.fires.values()]) {
      const l = alight.get(f.card);
      // A carriage that leaves takes its fire with it.
      if (l === undefined) this.out(f);
      else {
        f.who = l.who;
        f.left = l.alight;
      }
    }
    for (const l of alight.values()) {
      const f = this.fires.get(l.card);
      if (f === undefined) this.fires.set(l.card, this.catches(l, now ? Number.NEGATIVE_INFINITY : clock));
      else if (now) f.hot = f.left <= 1 ? 1 : 0;
    }
  }

  private catches(l: Load, since: number): Fire {
    const behind = new Container();
    this.strips.addChild(behind);
    return { card: l.card, who: l.who, left: l.alight, own: seed(l.card * 53 + 7), since, hot: l.alight <= 1 ? 1 : 0, art: "", place: { x: 0, y: 0, turn: 0, k: 0 }, behind, before: new Container(), over: new Flames(this.kit), deck: new Flames(this.kit), scorch: null };
  }

  private out(f: Fire): void {
    this.fires.delete(f.card);
    f.over.destroy();
    f.deck.destroy();
    f.scorch?.destroy();
    if (!f.behind.destroyed) f.behind.destroy({ children: true });
    if (!f.before.destroyed) f.before.destroy({ children: true });
  }

  /** A carriage's time is up: it goes, as it stands now. Told before the train without it is placed. */
  burnUp(who: FigureId, clock: number): void {
    const f = [...this.fires.values()].find((x) => x.who === who);
    this.wentAt = clock;
    if (f === undefined || f.place.k === 0) return;
    const o = this.outlines.of(f.art);
    if (o !== null) {
      const w = new Wreck(this.kit, o, f.place, clock, f.own);
      this.wrecks.push(w);
      this.front.addChildAt(w.root, 0);
    }
    this.out(f);
  }

  /** How many carriages are alight. */
  get count(): number {
    return this.fires.size;
  }

  /** How far gone a card's fire is: 0 with none, a half while it has turns left, 1 on its last. */
  hotOf(card: number): number {
    const f = this.fires.get(card);
    return f === undefined ? 0 : 0.5 + 0.5 * f.hot;
  }

  /** What burns on `who`'s own drawing, in its figure's layer: `layer` is laid over the drawing, in its px, its foot at `foot`. */
  dress(who: FigureId, art: string, pose: string, layer: Container, foot: { readonly x: number; readonly y: number }): void {
    for (const f of this.fires.values()) {
      if (f.who !== who || f.place.k === 0) continue;
      const o = this.outlines.of(art);
      const shown = this.outlines.of(art, pose);
      if (o === null || shown === null) return;
      if (f.before.destroyed) f.before = new Container();
      if (f.before.parent !== layer) layer.addChild(f.before);
      f.before.position.set(foot.x, foot.y);
      f.scorch ??= new Scorch(this.kit, shown.art.texture);
      f.scorch.on(f.before, this.kit.bed(shown).sheet, shown.art.texture);
      f.deck.on(f.before, this.kit.bed(o).deck);
      return;
    }
  }

  draw(g: Going, light: Light): number {
    this.clock = g.clock;
    if (g.moving) this.time += (g.dt / 1000) * (1 + 0.5 * g.rush);
    const t = g.moving ? this.time : STILL / 1000;
    let lit = 0;
    for (const f of this.fires.values()) {
      const s = g.standing.find((x) => x.id === f.who);
      const o = s === undefined ? null : this.outlines.of(s.art);
      f.behind.visible = o !== null;
      if (s === undefined || o === null) {
        f.place.k = 0;
        continue;
      }
      if (g.moving) f.hot += ((f.left <= 1 ? 1 : 0) - f.hot) * (1 - Math.exp((-3.4 * g.dt) / WORSE_MS));
      else f.hot = f.left <= 1 ? 1 : 0;
      this.burns(f, s, o, g, t, light);
      lit++;
    }
    for (let i = this.wrecks.length - 1; i >= 0; i--) {
      const w = this.wrecks[i]!;
      const age = g.clock - w.since;
      if (!g.moving || age > WRECK_MS) {
        w.destroy();
        this.wrecks.splice(i, 1);
        continue;
      }
      w.way += g.speed * g.dt;
      w.draw(age, g.rush);
      this.wrecked(w, age, g, light);
    }
    this.rolls.end();
    this.sparks.end();
    // The night is deeper round a fire; as the last one goes the eye is still full of it, and then finds the land again.
    const since = g.clock - this.wentAt;
    if (!g.moving) this.night = lit > 0 ? 0.3 + 0.026 * lit : 0;
    else if (lit > 0) {
      const goal = Math.max(0.3 + 0.026 * lit, since < 900 ? this.night : 0);
      this.night += (goal - this.night) * (1 - Math.exp(-g.dt / 180));
    } else {
      const goal = 0.68 * (1 - smooth((since - 700) / DARK_MS));
      this.night += (goal - this.night) * (1 - Math.exp(-g.dt / (goal > this.night ? 90 : 160)));
    }
    return this.night;
  }

  private burns(f: Fire, s: Standing, o: Outline, g: Going, t: number, light: Light): void {
    const k = s.h / (o.art.bottom - o.art.top);
    f.art = s.art;
    f.place.x = s.x;
    f.place.y = s.y;
    f.place.turn = s.turn;
    f.place.k = k;
    f.behind.position.set(s.x, s.y);
    f.behind.rotation = s.turn;
    f.behind.scale.set(k);
    const age = g.moving ? g.clock - f.since : Number.POSITIVE_INFINITY;
    // It catches with a gasp: up past its height, and back to it.
    const c = clamp(age / CATCH_MS);
    const gasp = c < 1 ? Math.sin(c * Math.PI) * 0.7 : 0;
    const on = smooth(c * 1.7) + gasp * 0.35;
    const { long } = o;
    const { hot, own } = f;
    const flicker = 0.86 + 0.1 * Math.sin(t * 11 + own * 40) + 0.07 * Math.sin(t * 23.7 + own * 9);
    const lean = 1.15 + 1.15 * g.rush;
    const low = 1 - 0.22 * g.rush;
    f.over.on(f.behind, this.kit.bed(o).over);
    f.over.set(t + own * 31, own, on, hot, long * (0.2 + 0.12 * hot + 0.16 * gasp) * low, lean, 1.5, 0.08, 0);
    f.deck.set(t * 1.13 + own * 17 + 4, own + 0.43, on, hot, long * (0.1 + 0.06 * hot) * low, lean * 1.1, 1.9, 0.05, 0.9);
    f.scorch?.set(o, (0.5 + 0.32 * hot + 0.9 * gasp) * smooth(c * 2), hot * 0.98, 0, own, flicker);
    const w = long * k;
    light.shine(s.x + 0.12 * w, 0.3 * w, (0.62 + 0.36 * hot + 0.8 * gasp) * on * flicker, 0.62 * w);
    const top = s.y - k * (Math.max(...o.tops) * 0.8);
    this.trail(f, g, t, s.x, top, w, on, hot);
  }

  /** The sparks a fire throws back past the carriages behind, and its smoke. */
  private trail(f: Fire, g: Going, t: number, x: number, y: number, w: number, on: number, hot: number): void {
    const wind = 1 + 0.9 * g.rush;
    const size = 0.35 + 0.65 * Math.min(1, w / 230);
    const many = Math.round(SPARKS * (0.55 + 0.45 * hot));
    for (let j = 0; j < many; j++) {
      const cycle = t * (0.62 + 0.09 * (j % 4)) * (1 + 0.5 * g.rush) + seed(j * 17 + f.card);
      const n = Math.floor(cycle);
      const u = cycle - n;
      const a = seed(n * 7 + j * 101 + f.card);
      const b = seed(n * 13 + j * 57 + f.card + 5);
      const far = w * (0.9 + 1.9 * a) * wind;
      const high = w * (0.16 + 0.3 * b) * (1 - 0.4 * g.rush);
      const sway = Math.sin(u * 7 + a * 20) * 0.025 * w;
      const dx = far * (0.25 * u + 0.75 * u * u);
      const dy = high * (1 - (1 - u) ** 2.4) + sway;
      const slope = Math.atan2(-high * 2.4 * (1 - u) ** 1.4, far * (0.25 + 1.5 * u));
      const p = on * (1 - u ** 3) * (0.75 + 0.25 * Math.sin(t * 31 + j * 5));
      this.sparks.put(this.atlas.spark, x + (a - 0.45) * 0.8 * w + dx, y - dy + 0.1 * w, (9 + 9 * b) * size * (1 + 0.6 * g.rush), (3.4 + 2.4 * a) * size, p, slope);
    }
    // Smoke comes off a carriage only once it is far gone.
    if (hot < 0.05) return;
    for (let j = 0; j < 6; j++) {
      const cycle = t * 0.5 * (1 + 0.6 * g.rush) + j / 6 + f.own;
      const n = Math.floor(cycle);
      const u = cycle - n;
      const a = seed(n * 11 + j * 71 + f.card);
      const puff = w * (0.16 + 0.42 * u);
      this.rolls.put(this.atlas.soot, x + w * ((a - 0.5) * 0.6 + 0.35 * u + 1.15 * u * u * wind), y - w * (0.14 + 0.42 * u * (1 - 0.4 * g.rush)), puff, puff * 0.68, 0.62 * hot * on * clamp(u * 5) * (1 - u) ** 1.3, -0.3 + 0.5 * a);
    }
  }

  /** What a carriage leaves as it goes: the light of it, its smoke, and the sparks its pieces trail. */
  private wrecked(w: Wreck, age: number, g: Going, light: Light): void {
    const { x, y, k } = w.place;
    const long = w.o.long * k;
    const flash = 1 - smooth((age - 40) / 320);
    light.shine(x, 0.4 * long, 2.6 * flash, long * (1.1 + 0.9 * flash));
    const size = 0.4 + 0.6 * Math.min(1, long / 230);
    // Every piece burns as it goes: a tail of fire behind it, and a spark it drops.
    for (let i = 0; i < w.pieces; i++) {
      const life = age / FLY_MS;
      if (life >= 1) break;
      const at = w.bit(i, age, g.rush);
      const tail = (30 + 46 * seed(i * 7 + 2)) * size * (1 - 0.7 * life);
      const c = Math.cos(at.way);
      const s = Math.sin(at.way);
      this.sparks.put(this.atlas.spark, at.x - c * tail * 0.45, at.y - s * tail * 0.45, tail, 13 * size * (1 - 0.6 * life), 1 - life ** 3, at.way + Math.PI);
      const then = w.bit(i, age * 0.7, g.rush);
      this.sparks.put(this.atlas.spark, then.x, then.y + 40 * size * life * life, 11 * size, 4 * size, 1 - life, at.way);
    }
    for (let j = 0; j < 9; j++) {
      const u = (age - 30 - j * 13) / (WRECK_MS - 150);
      if (u <= 0 || u >= 1) continue;
      const a = seed(j * 19 + w.own * 771);
      const out = 1 - (1 - u) ** 3;
      const puff = long * (0.22 + 0.5 * out) * (0.7 + 0.5 * a);
      const dx = w.way * g.scale * 0.55 + long * ((a - 0.5) * 0.95 * out);
      const dy = long * (0.16 + (0.16 + 0.5 * seed(j * 7 + 3)) * out);
      const dark = j % 3 !== 1 ? this.atlas.soot : this.atlas.smoke[g.act][j % 3]!;
      this.rolls.put(dark, x + dx, y - dy, puff, puff * 0.7, 0.9 * (1 - u) ** 1.3 * clamp(u * 9), -0.4 + 0.6 * a);
    }
  }

  /** Every fire is out and every wreck is gone, now: the fight is over, or the page was skipped on. */
  clear(): void {
    for (const f of [...this.fires.values()]) this.out(f);
    this.settle();
  }

  /** What was in the air is gone; what burns burns on. */
  settle(): void {
    for (const w of this.wrecks.splice(0)) w.destroy();
    this.wentAt = Number.NEGATIVE_INFINITY;
  }

  destroy(): void {
    this.clear();
    this.back.destroy({ children: true });
    this.front.destroy({ children: true });
    this.kit.destroy();
  }
}
