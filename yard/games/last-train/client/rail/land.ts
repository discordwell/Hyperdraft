// The land going by. All distances are measured back from the train's way.
import { Color, Container, GlProgram, ImageSource, Mesh, MeshGeometry, Rectangle, Shader, Sprite, Texture } from "pixi.js";
import { again } from "../../../../packages/shell/src/art/again.ts";
import { inTurn } from "../../../../packages/shell/src/art/coming.ts";
import type { ArtTable } from "../../../../packages/shell/src/game.ts";
import type { Going, Land } from "./parts.ts";
import { SHOVED } from "./parts.ts";
import { BAND } from "../layout.tsx";
import { onRails } from "./ride.ts";
import type { LandId } from "../lands.ts";
import { HOME, landNamed } from "../lands.ts";
import { CUTS } from "./land-cuts.ts";
import LANDS from "./lands.json" with { type: "json" };
import { FROM, SKY, airAt, farAt, nearAt } from "./lies.ts";

const urls = import.meta.glob<string>("../../../../../art-runs/yard-last-train/final/night-line/land/*.webp", { eager: true, query: "?url", import: "default" });
type Act = Going["act"];
type Images = Record<string, HTMLImageElement>;
type Points = readonly (readonly [number, number, number])[];
type Cuts = {
  torches: Points;
  stacks: Points;
  fires: readonly (readonly [number, number])[];
  strips: Readonly<Record<string, readonly (readonly [number, number])[]>>;
  frames: Readonly<Record<string, readonly [number, number, number, number]>>;
};
const table: Record<Act, Cuts> = CUTS;
type Strips = Cuts["strips"];
/**
 * A stretch past the first of its act, or a boss's own land (art/lands.py cuts them and writes lands.json): its sky, its far and
 * near country, its ground and what lies about on that. The track, the poles, the smoke and what stands by the line are its act's.
 */
type Own = {
  readonly act: Act;
  readonly strips: Strips;
  readonly frames: Cuts["frames"];
  /** Whose track it has: plain on the ground, or the third act's timber trestle over its gap. */
  readonly track: Act;
  /** Moons that stand still in its sky: from the page's middle, over the rail, and how large, px of the sky's picture. */
  readonly moons?: Points;
  /** Fires on its near country, by that strip's px: along, over the rail, and how large. */
  readonly flames?: Points;
  /** Something as tall as the sky goes by in its haze now and then. */
  readonly giant?: boolean;
  /** Its act's mist lies before the far country. */
  readonly mist?: boolean;
  /** Snow falls. */
  readonly snow?: boolean;
  /** Its near country reaches the top of the window, however high that is: a roof stands on it. */
  readonly tall?: boolean;
  /** No poles and no signs stand by the line. */
  readonly bare?: boolean;
};
const own = LANDS as unknown as Partial<Record<LandId, Own>>;
/** The act whose night a land lies in. */
const actOf = (land: LandId): Act => own[land]?.act ?? (Number(Object.entries(HOME).find(([, id]) => id === land)?.[0] ?? 1) as Act);

/**
 * A land's pictures by the name each is cut under, or null where the build has not every picture of
 * it. Regression (2026-12-22): a checkout that leaves the art out builds with none, and its page asked for a picture named
 * "undefined"; there its painted place stands alone, as it does while the land is on its way.
 */
function landFiles(land: LandId, from: Readonly<Record<string, string>> = urls): Readonly<Record<string, string>> | null {
  const mine = own[land], act = actOf(land), base = table[act].strips;
  const names: Readonly<Record<string, string>> = mine === undefined
    ? Object.fromEntries([...Object.keys(base), "sheet"].map((key) => [key, `${act}-${key}`]))
    : {
        ...Object.fromEntries([...Object.keys(mine.strips), "things"].map((key) => [key, `${land}-${key}`])),
        track: `${mine.track}-track`,
        ...Object.fromEntries(["side-track", "line", "sheet", ...(mine.mist === true ? ["mist"] : [])].map((key) => [key, `${act}-${key}`])),
        ...(mine.track === 3 ? { gorge: "3-gorge", rim: "3-rim" } : {}),
      };
  const out: Record<string, string> = {};
  for (const [key, name] of Object.entries(names)) {
    const url = Object.entries(from).find(([path]) => path.endsWith(`/land/${name}.webp`))?.[1];
    if (url === undefined) return null;
    out[key] = url;
  }
  return out;
}
/** The picture of what a fight has in its name. */
const namedUrl = (name: string): string | undefined => Object.entries(urls).find(([path]) => path.endsWith(`/land/place-${name}.webp`))?.[1];
/** Every file a land is drawn from, for what is fetched ahead (next.ts). */
export const landUrls = (land: LandId): readonly string[] => Object.values(landFiles(land) ?? {});

/** What the land is seen through once the dark is all there: plum, and little of the green. */
const DUSK = [0.5, 0.42, 0.66] as const;

const vertex = `
  attribute vec2 aPosition;
  uniform mat3 uProjectionMatrix, uWorldTransformMatrix, uTransformMatrix;
  varying vec2 vUV;
  void main() {
    gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix *
                        uTransformMatrix * vec3(aPosition, 1.)).xy, 0., 1.);
    vUV = aPosition;
  }
`;

// The floor recedes towards the rail. The same k scales the stones and their travel. At a highball strokes of light and
// shade run along it: each lies in a row of its own that goes by whole, so it is drawn out along the way and never slants.
const fragment = `
  varying vec2 vUV;
  uniform sampler2D uPaint;
  uniform vec4 uColor, uSpan, uCuts;
  uniform float uBlend, uGround, uRush;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(41.31, 289.17))) * 43758.5453);
  }

  // One set of strokes: rows deep, a stroke to each cell of the way in each row, fat of its row high.
  float strokes(float rows, float cell, float fat, float seed) {
    float deep = log(1. + uSpan.z);
    float v = log(1. + vUV.y * uSpan.z) / deep * rows;
    float row = floor(v);
    float k = exp((row + .5) / rows * deep);
    float u = ((vUV.x - .5) * uSpan.x / k + uSpan.w) * cell + hash(vec2(row, seed)) * 7.;
    float at = floor(u);
    float here = hash(vec2(at, row * 3.7 + seed));
    float there = smoothstep(here * .8, here * .8 + .2, uRush);
    float size = (.45 + .5 * hash(vec2(at + 9., row + seed))) * (.35 + .65 * uRush);
    float along = (u - at - .5 * (1. - size)) / size;
    if (along <= 0. || along >= 1. || there <= 0.) return 0.;
    // It comes to a point behind it, and is blunter ahead.
    float body = pow(along, .55) * pow(1. - along, 1.1) * 2.05;
    float off = (hash(vec2(at + 4., row + seed * 2.)) - .5) * (1. - fat);
    float across = abs(v - row - .5 - off) / (.5 * fat * body + .0001);
    return there * body * (1. - smoothstep(.35, 1., across));
  }

  void main() {
    float k = 1. + vUV.y * uSpan.z;
    float x = fract((vUV.x - .5) * uSpan.x / k + uSpan.y);
    vec4 a = texture2D(uPaint, vec2(uCuts.x + uCuts.y * x, vUV.y));
    if (uBlend > 0.) {
      a = mix(a, texture2D(uPaint, vec2(uCuts.z + uCuts.w * x, vUV.y)), uBlend);
    }
    if (uGround > 0.5) {
      float turn = x * 6.2831853;
      a.rgb *= 1. + .03 * (sin(turn * 3. + vUV.y * 4.4) + sin(turn - vUV.y * 6.));
      if (uRush > 0.) {
        // Quiet under the health plates at the rail, and under the buttons at the lower right.
        float calm = smoothstep(.1, .3, vUV.y) * (1. - .55 * smoothstep(.8, 1., vUV.y) * smoothstep(.5, 1., vUV.x));
        float light = max(strokes(15., 3.1, .5, 3.), strokes(27., 4.3, .42, 11.));
        float shade = max(strokes(12., 2.3, .62, 23.), strokes(22., 3.7, .5, 31.));
        a.rgb *= 1. + calm * (.2 * light - .19 * shade);
      }
    }
    gl_FragColor = uColor * a;
  }
`;

function strip(program: GlProgram, image: HTMLImageElement, levels: Cuts["strips"][string]) {
  const span = new Float32Array(4);
  const cuts = new Float32Array(4);
  const paint = new ImageSource({ resource: image });

  const shader = new Shader({
    glProgram: program,
    resources: {
      uPaint: paint,
      travel: {
        uSpan: { value: span, type: "vec4<f32>" },
        uCuts: { value: cuts, type: "vec4<f32>" },
        uBlend: { value: 0, type: "f32" },
        uGround: { value: 0, type: "f32" },
        uRush: { value: 0, type: "f32" },
      },
    },
  });
  const uniforms = shader.resources["travel"].uniforms;
  const geometry = new MeshGeometry({});
  const mesh = new Mesh({ geometry, shader });
  const width = levels[0]![1];
  return {
    mesh, width, height: image.height,
    draw(g: Going, top: number, h: number, scale: number, shift: number, blur = 0, depth = 0, ground = false, unlaid = 0) {
      const whole = g.view.right - g.view.left + 2 * SHOVED;
      // What is not laid yet is left out at the left, and the rest lies where it lies in the whole.
      const w = whole * (1 - unlaid);
      mesh.position.set(g.view.right + SHOVED - w, top);
      mesh.scale.set(w, h);
      span[0] = w / (scale * width);
      span[1] = ((shift + (0.5 * (whole - w)) / scale) / width) % 1;
      span[2] = depth;
      // The strokes' own way, that comes round only after many of the ground's.
      span[3] = (shift / width) % 64;
      const lo = Math.floor(blur);
      const a = levels[lo]!;
      const b = levels[lo + 1] ?? a;
      cuts[0] = a[0] / paint.width;
      cuts[1] = a[1] / paint.width;
      cuts[2] = b[0] / paint.width;
      cuts[3] = b[1] / paint.width;
      uniforms.uBlend = blur - lo;
      uniforms.uGround = ground ? 1 : 0;
      uniforms.uRush = ground ? Math.max(0, Math.min(1, g.rush)) : 0;
    },
    destroy() {
      mesh.destroy();
      geometry.destroy();
      shader.destroy();
      paint.destroy();
    },
  };
}

const smooth = (u: number): number => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

function hash(n: number): number {
  let x = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

/** How much faster and larger the ground's foot goes by than the rail. */
export const DEPTH = 1.3;
/** How many px what lies on the ground at the row `y` goes by for one of the train's way. */
export const goesBy = (y: number, g: { readonly rail: number; readonly height: number; readonly scale: number }): number => g.scale * (1 + (DEPTH * (y - g.rail)) / Math.max(1, g.height - g.rail));
/** Whether the title stands on it. */
const moonlit = (g: Going): boolean => g.page === "title";
const middle = (g: Going) => (g.view.left + g.view.right) * .5;
const railed = new Map<string, boolean>();

/** `onRails`, kept: it is asked of every foe every frame. */
function railUnder(art: string): boolean {
  let on = railed.get(art);
  if (on === undefined) railed.set(art, (on = onRails(art)));
  return on;
}

function stones(layer: Container, frames: Record<string, Texture>) {
  const count = Object.keys(frames).filter((key) => key.startsWith("stone")).length;
  const rocks = Array.from({ length: count }, (_, i) => frames[`stone${i}`]!);
  if (count === 0) return () => {};
  const density = count === 4 ? 1.34 : count === 3 ? .86 : 1;
  const pool = Array.from({ length: 48 }, () => {
    const s = layer.addChild(new Sprite(rocks[0]));
    s.anchor.set(.5, .8);
    return s;
  });
  return (g: Going) => {
    let used = 0;
    const mid = middle(g);
    const range = (mid - g.view.left) / g.scale + 160;
    const step = 306;
    const end = Math.ceil((range - g.way) / step);
    for (let i = Math.floor((-range - g.way) / step); i < end && used < pool.length; ++i) {
      const row = .16 + .66 * hash(i + 221);
      const k = g.scale * (1 + row * DEPTH);
      const x = mid + (g.way + (i + hash(i + 64) * .93) * step) * k;
      if (x < g.view.left - 130 * k || x > g.view.right + 130 * k) continue;
      const s = pool[used++]!;
      s.texture = rocks[Math.floor(hash(i + 378) * count)]!;
      s.position.set(x, g.rail + row * (g.view.height - g.rail));
      const size = density * (.35 + hash(i + 728) * .27) * k;
      s.scale.set((i & 1 ? -1 : 1) * size * (1 + g.rush * (1.8 + row * 1.8)), size);
      s.alpha = .86 - .54 * g.rush;
      s.visible = true;
    }
    for (; used < pool.length; ++used) pool[used]!.visible = false;
  };
}

/** The big things on the open ground (art/props.py): one every few seconds, never one twice running. */
function landmarks(layer: Container, frames: Record<string, Texture>) {
  const things = Object.keys(frames).filter((key) => key.startsWith("big")).map((key) => frames[key]!);
  if (things.length === 0) return () => {};
  const pool = Array.from({ length: 5 }, () => {
    const s = layer.addChild(new Sprite(things[0]));
    s.anchor.set(.5, .97);
    s.visible = false;
    return s;
  });
  // Which stands at place `i`: the draw before it left out.
  const pick = (i: number): number => Math.floor(hash(i + 912) * things.length);
  const at = (i: number): number => (things.length > 1 && pick(i) === pick(i - 1) ? (pick(i) + 1 + (i & 1)) % things.length : pick(i));
  // Left out where buildings stand or the foes' track lies, till it has gone by: half of an old wheel looked out from behind a station's shed, and
  // it is not to come out of nothing as the station goes.
  const out = new Set<number>();
  return (g: Going, side: number) => {
    let used = 0;
    if (!g.built && !g.moving) out.clear();
    const mid = middle(g);
    const foot = g.view.height - (g.page === "fight" ? BAND : 0);
    const step = 1560;
    const span = (mid - g.view.left) / g.scale + 700;
    const last = Math.ceil((span - g.way) / step);
    // Where the ground is a strip, nothing this big has room.
    const first = Math.floor((-span - g.way) / step);
    for (const i of out) if (i < first || i > last) out.delete(i);
    for (let i = first; foot - g.rail > 200 && i <= last && used < pool.length; i++) {
      if (g.built) out.add(i);
      if (out.has(i) || hash(i + 661) < .2) continue;
      const texture = things[at(i)]!;
      // Behind the foes and off the second track, if one is there; further up the ground the smaller.
      const row = .34 + .3 * hash(i + 773);
      const y = g.rail + row * (g.view.height - g.rail);
      const k = g.scale * (1 + row * DEPTH);
      const size = k * (.34 + hash(i + 1017) * .1);
      const x = mid + (g.way + (i + hash(i + 804) * .8) * step) * k;
      const half = texture.width * size * (1 + g.rush) * .5;
      if (x < g.view.left - half || x > g.view.right + half) continue;
      // Regression (a film of a run lost, 2026-12-23): a rock came out of nothing where she stood, as the foes' track went.
      if (side > 0 && y > side - 24) {
        out.add(i);
        continue;
      }
      const s = pool[used++]!;
      s.texture = texture;
      s.position.set(x, y);
      s.scale.set((i & 1 ? -1 : 1) * size * (1 + g.rush * .5), size);
      s.alpha = 1 - .62 * g.rush;
      s.visible = true;
    }
    for (; used < pool.length; ++used) pool[used]!.visible = false;
  };
}

/** Where the sky starts under the page's bar. */
const SKY_TOP = 54;
/** How often something enormous goes by in the haze, how long it is there, and how thick it stands at most. */
const GIANT = { every: 41000, first: 12000, lasts: 16000, alpha: .68 } as const;

/** Which giant is out now, and how far on its way (0 to 1; 0 while there is none). */
function looming(g: Going): { readonly lap: number; readonly u: number } {
  const lap = Math.floor(g.clock / GIANT.every);
  const u = (g.clock - lap * GIANT.every - GIANT.first - hash(lap + 71) * 9000) / GIANT.lasts;
  return { lap, u: g.moving && u < 1 && g.rail - SKY_TOP > 180 ? Math.max(0, u) : 0 };
}
/** It comes out of the haze and goes back into it. */
const thickness = (u: number): number => smooth(Math.min(u, 1 - u) * 3.4);

/** Enormous silhouettes moving through the smoke (the owner's pitch, BRIEF 5.37; built 2026-12-21): the drover, the hoist, the rider. */
function giants(layer: Container, art: Sheet, act: Act) {
  const pool = cutouts(layer, 2);
  const body = act === 3 ? art["rider0"]! : art["giant"]!;
  const load = art["load"];
  return (g: Going, haze: number) => {
    const { lap, u } = looming(g);
    // As tall as the sky under the page's bar, its foot behind the country; none over the map's strip of land.
    const { view, rail } = g;
    const tall = rail - SKY_TOP;
    if (u > 0) {
      const w = view.right - view.left;
      // It comes out of the haze over the cars, is passed slowly, and is gone.
      const x = view.left + w * (.42 + .14 * hash(lap + 5) + .2 * u);
      const thick = GIANT.alpha * haze * thickness(u);
      const k = tall / (body.height * (act === 3 ? 1.08 : .9));
      const step = act === 2 ? 0 : Math.sin(g.clock / 420);
      const y = SKY_TOP + body.height * k * .5 + 4 * step * k;
      pool.put(body, x, y, k, k, thick, act === 2 ? 0 : .008 * Math.cos(g.clock / 420));
      if (load) {
        const swing = .05 * Math.sin(g.clock / 1300);
        const reach = load.height * k * .5;
        pool.put(load, x + 170 * k - reach * Math.sin(swing), y - 236 * k + reach * Math.cos(swing), k, k, thick, swing);
      }
    }
    pool.end();
  };
}

// A group of moving cutouts, drawn in a single batch.
function cutouts(layer: Container, capacity: number) {
  const pool = Array.from({ length: capacity }, () => {
    const s = layer.addChild(new Sprite());
    s.anchor.set(.5);
    s.visible = false;
    return s;
  });
  let used = 0;
  let last = 0;
  return {
    put(texture: Texture, x: number, y: number, sx: number, sy = sx, alpha = 1, turn = 0) {
      if (used === capacity) return;
      const s = pool[used++]!;
      s.texture = texture;
      s.position.set(x, y);
      s.scale.set(sx, sy);
      s.alpha = alpha;
      s.rotation = turn;
      s.visible = true;
    },
    end() {
      for (let i = used; i < last; i++) pool[i]!.visible = false;
      last = used;
      used = 0;
    },
  };
}

type Add = (key: string) => ReturnType<typeof strip>;
type Sheet = Record<string, Texture>;
function chimneys(g: Going, pool: ReturnType<typeof cutouts>, puffs: Texture[],
                  points: Points, scale: number, period: number, shift: number, far: boolean) {
  const start = middle(g) - (shift % period) * scale;
  const count = far ? 10 : 17;
  for (let base = start - 3 * period * scale; base < g.view.right + 90; base += period * scale) {
    for (let i = 0; i < points.length; ++i) {
      const chimney = points[i]!;
      const x = base + chimney[0] * scale;
      const y = g.rail + chimney[1] * scale;
      const s = scale * chimney[2];
      if (x < g.view.left - 450 * s || x > g.view.right + 70 * s) continue;
      const t = g.clock / (far ? 7400 : 4250) + hash(i + 12);
      const run = 264 + 103 * hash(i + 23);
      const rise = 173 + 82 * hash(i + 63);
      pool.put(puffs[2]!, x, y - 7 * s, s * .41, s * .65, far ? .63 : .94, -.48);
      for (let n = 0; n < count; ++n) {
        const u = (t + n / count) % 1;
        const dx = run * u ** 1.32 + (5 + 12 * u) * Math.sin(15 * u + i);
        const dy = rise * u ** .87 + 8 * Math.cos(19 * u + i * 4) * u;
        const r = s * (.34 + u * 1.25);
        const alpha = Math.min(1, u * 22) * (1 - u * u) * (far ? .61 : .91);
        pool.put(puffs[(n + i) % 3]!, x + s * dx, y - s * dy,
          r * (1 + g.rush * .45), r, alpha, n + u * 1.35);
      }
    }
  }
  pool.end();
}

/** A painted fire of the third act, `s` its scale: two of its flames, one before the other, that lean and leap. */
function burns(pool: ReturnType<typeof cutouts>, tex: Texture, x: number, y: number, s: number, clock: number, i: number): void {
  const phase = clock * .01 + i * 8;
  const tilt = .085 + .082 * Math.sin(phase);
  const h = s * (1.29 + .16 * Math.cos(phase * 1.28) + .09 * Math.sin(phase * 2.6));
  const dy = tex.height * h * .5;
  pool.put(tex, x + dy * tilt, y - dy + s, s * 1.25, h, .95, tilt);
  pool.put(tex, x, y - dy * .65, -s * 1.11, h * .68, .72, -.035);
}

/** How many flakes fall at once, and how long one takes from the sky to the ground, ms. */
const SNOW = { flakes: 90, ms: 7200 } as const;

/** A stretch's sky and country: calm, in three depths, with what moves in it. */
function stretch(land: Own, back: Container, art: Sheet, add: Add, aloft: Container) {
  const sky = add("sky");
  back.addChild(aloft);
  const moons = cutouts(back, 6);
  const far = add("far");
  const giant = land.giant === true ? giants(back, art, land.act) : null;
  const mist = land.mist === true ? add("mist") : null;
  const near = add("near");
  const { flames = [], moons: lit = [], snow = false, tall = false } = land;
  const fires = cutouts(back, 6 * flames.length);
  const flakes = cutouts(back, snow ? SNOW.flakes : 0);
  const blazes = Object.keys(art).filter((key) => key.startsWith("blaze")).map((key) => art[key]!);
  return (g: Going) => {
    const { rail, clock, way, view, rush, scale } = g;
    const mid = middle(g);
    const air = airAt(rail, scale);
    sky.draw(g, rail - SKY.h * air, SKY.h * air, air, FROM - .019 * way);
    for (const [x, up, size] of lit) moons.put(art["moon"]!, mid + x * air, rail - up * air, size * air);
    moons.end();
    const farScale = farAt(scale);
    far.draw(g, rail - far.height * farScale, far.height * farScale, farScale, FROM - .119 * way, rush);
    giant?.(g, 1 - .6 * rush);
    mist?.draw(g, rail - 1.06 * mist.height * air, mist.height * air, air, 540 - .05 * way);
    const k = tall ? Math.max(nearAt(scale), (rail - 30) / near.height) : nearAt(scale);
    const shift = FROM - .534 * way;
    near.draw(g, rail - near.height * k, near.height * k, k, shift, rush);
    for (let base = mid - (shift % near.width) * k - 2 * near.width * k; flames.length > 0 && base < view.right + 60; base += near.width * k) {
      for (const [i, [x, up, size]] of flames.entries()) {
        const at = base + x * k;
        if (at > view.left - 90 && at < view.right + 90) burns(fires, blazes[i % blazes.length]!, at, rail - up * k, size * k, clock, i);
      }
    }
    fires.end();
    const wide = view.right - view.left + 80;
    for (let i = 0; snow && i < SNOW.flakes; i++) {
      const near = .4 + .6 * hash(i + 5), u = (clock / SNOW.ms * near + hash(i + 31)) % 1;
      const x = ((hash(i + 77) * wide * 3 + way * near * .7 + 14 * Math.sin(clock / 900 + i)) % wide + wide) % wide;
      flakes.put(art["flake"]!, view.left - 40 + x, SKY_TOP - 10 + u * (rail - SKY_TOP + 8), near * .5 * (1 + 2 * rush), near * .5, .5 + .4 * near);
    }
    flakes.end();
  };
}

function horizon(act: Act, back: Container, art: Sheet, add: Add, aloft: Container) {
  const sky = add("sky");
  back.addChild(aloft);
  const ghosts = cutouts(back, 20);
  const mist = act !== 2 ? add("mist") : null;
  const distant = cutouts(back, act === 2 ? 260 : 0);
  const far = add("far");
  const giant = giants(back, art, act);
  const bridge = cutouts(back, act === 3 ? 64 : 0);
  const plumes = cutouts(back, act === 2 ? 180 : 0);
  const near = add("near");
  const lights = cutouts(back, 30);
  const { torches, stacks, fires } = table[act];
  const flames = fires.map((_, i) => art[`blaze${i}`]!);
  const puffs = [art["puff0"]!,art["puff1"]!,art["puff2"]!];

  return (g: Going) => {
    const { rail, clock, way, view, rush, scale } = g;
    const mid = middle(g);
    // Under the moon of the title (heaven.ts) the sky is clear: no riders in its clouds, no lamp behind them.
    const clear = moonlit(g);
    const air = airAt(rail, scale);
    const top = rail - SKY.h * air;
    sky.draw(g, top, rail - top, air, FROM - .019 * way);
    if (act === 2) ghosts.put(art["light"]!, mid, rail - 157 * air, air);
    const period = 1770;
    const start = mid + ((way * .034) % period - 836) * air;
    // The riders in the clouds give way to one who comes nearer.
    const thin = 1 - .85 * thickness(looming(g).u);
    for (let base = start - period * air * 3; act !== 2 && !clear && base < view.right; base += period * air) {
      if (base < view.left - period * air) continue;
      for (let i = 0; i < 3; ++i) {
        const phase = clock * .0025 + i * 12.1;
        const k = air * (i === 0 ? (act === 3 ? .93 : 1) : i === 1 ? (act === 3 ? .53 : 1.09) : .39);
        const x = base + (i === 0 ? (act === 3 ? 797 : 589) : i === 1 ? 1420 : 159) * air;
        const y = top + (i === 0 ? (act === 3 ? 174 : 157) : i === 1 ? 163 : 202) * air;
        ghosts.put(art[i === 1 && act === 1 ? "rider1" : "rider0"]!, x, y + 3 * k * Math.sin(phase),
          k, k, (i === 0 ? 1 : i === 1 ? .83 : .58) * thin, .012 * Math.cos(phase));
      }
    }
    if (act === 1 && !clear) ghosts.put(art["light"]!, mid + (view.right - view.left) * .16, rail - 190 * air, air);
    ghosts.end();
    if (mist) mist.mesh.visible = !clear;
    mist?.draw(g, rail - 242 * air, mist.height * air, air, 540 - .05 * way);
    const farScale = farAt(scale);
    const farShift = FROM - .119 * way;
    if (act === 2) chimneys(g, distant, puffs, stacks, farScale, far.width, farShift, true);
    far.draw(g, rail - far.height * farScale, far.height * farScale, farScale, farShift, rush);
    if (!clear) giant(g, 1 - .6 * rush);
    if (act === 3) {
      const s = farScale;
      const start = mid - (farShift % far.width) * s;
      for (let base = start - 3 * far.width * s; base < view.right; base += far.width * s) {
        const x = base + 1294 * s;
        const y = rail - 91 * s;
        if (x < view.left - 355 || x > view.right + 212) continue;
        const pulse = .06 * Math.cos(clock * .009) + .073 * Math.sin(clock * .0035);
        bridge.put(art["halo"]!, x, y - 22 * s, 3.35 * s, 2.2 * s, .61 + pulse);
        for (let i = 0; i < 4; i++) {
          const t = (clock / 5100 + i / 4) % 1;
          bridge.put(art["fume"]!, x + (77 + 232 * t) * s, y - (121 + 125 * t) * s,
            (1 + t) * s, (1 + t) * s, .6 * Math.sin(t * Math.PI));
        }
        for (let i = 0; i < flames.length; ++i) {
          burns(bridge, flames[i]!, base + fires[i]![0] * s, rail + fires[i]![1] * s, s, clock, i);
        }
      }
      bridge.end();
    }
    const k = nearAt(scale);
    const shift = FROM - .534 * way;
    if (act === 2) chimneys(g, plumes, puffs, torches, k, near.width, shift, false);
    near.draw(g, rail - near.height * k, near.height * k, k, shift, rush);
    const first = mid - (shift % near.width) * k;
    for (let base = first - 2 * near.width * k; base < view.right + 60; base += near.width * k) {
      for (let i = 0; act === 2 && i < fires.length; ++i) {
        const fire = fires[i]!;
        const x = base + fire[0] * k;
        if (x < view.left - 80 || x > view.right + 80) continue;
        const glow = .43 + .08 * Math.sin(clock * .006 + i) + .045 * Math.cos(clock * .015);
        lights.put(art["halo"]!, x, rail + fire[1] * k, k * (1 + rush), k, glow);
      }
      for (let i = 0; act === 1 && i < torches.length; ++i) {
        const torch = torches[i]!;
        const x = base + torch[0] * k;
        if (x < view.left - 60 || x > view.right + 60) continue;
        const phase = clock * .009 + i * 23;
        const flicker = .12 * Math.sin(phase) + .056 * Math.sin(phase * 2.73);
        const s = torch[2] * k;
        lights.put(art["halo"]!, x, rail + torch[1] * k - 11 * s, s * .69, s * .8, .62 + flicker);
        lights.put(art["flame"]!, x, rail + torch[1] * k - (26 + 28 * flicker) * s,
          s * (1 - flicker + rush), s * (1 + flicker), .94 - .58 * rush, .06 * Math.sin(phase * 1.4));
      }
    }
    lights.end();
  };
}

const STOPS = {
  1: ["signal", "skull", "tower", "mile"],
  2: ["vent", "tower", "signal", "mile"],
  3: ["marker", "signal", "skull", "mile"],
} as const;

function wayside(act: Act, bare: boolean, back: Container, front: Container, art: Sheet, add: Add) {
  const line = add("line");
  const signs = cutouts(back, 32);
  const grass = cutouts(front, 10);
  const stops = STOPS[act].map(key => ({ still: art[key]!, fast: art[key + "Fast"]!, vent: key === "vent" }));
  return (g: Going) => {
    const { rail, scale, way, rush, view } = g;
    const mid = middle(g);
    const shift = 673 - way;
    const reach = (mid - view.left) / scale + 180;
    // The poles and what stands by the line would go by before the letters: the title's line has none.
    if (bare || moonlit(g)) {
      line.mesh.visible = false;
      signs.end();
      grass.end();
      return;
    }
    line.mesh.visible = true;
    line.mesh.alpha = act === 2 ? .72 : .77;
    line.draw(g, rail - line.height * scale, line.height * scale, scale, shift, rush);
    // One landmark between every two or three pairs of poles.
    const end = Math.ceil((shift + reach) / line.width);
    for (let i = Math.floor((shift - reach) / line.width); i < end; ++i) {
      if (i % 2 === 0 || hash(i + 18) < .17) continue;
      const x = mid + ((i + .21 + .58 * hash(i + 924)) * line.width - shift) * scale;
      const item = stops[Math.floor(stops.length * hash(i + 26))]!;
      const y = rail - item.still.height * .5 * scale;
      const haze = .86;
      signs.put(item.still, x, y, scale, scale, haze * (1 - rush));
      if (rush) signs.put(item.fast, x, y, scale, scale, haze * rush);
      if (item.vent) {
        const glow = .4 + .08 * Math.sin(.007 * g.clock + i);
        signs.put(art["halo"]!, x, y + 15 * scale, scale * (1 + rush), scale, glow);
      }
    }
    signs.end();
    if (g.page !== "run") {
      const foot = view.height - (g.page === "fight" ? BAND : 0);
      const k = scale * (1 + DEPTH * (foot - rail) / (view.height - rail));
      const start = (view.left - mid) / k - 180;
      const stop = -start;
      for (let i = Math.floor((start - way) / 1220); i * 1220 + way < stop; i++) {
        const u = (i + hash(i + 38) * .82) * 1220 + way;
        grass.put(art["grass"]!, mid + u * k, foot + 3, k * (.46 + .8 * rush),
          k * .41, .43 - .25 * rush);
      }
    }
    grass.end();
  };
}

/** The row of the track that those who roll beside the train run on, infinity where nobody does. It lies on the ground, whatever lifts one of them off it. */
const trackUnder = (g: Pick<Going, "standing" | "rail">): number =>
  Math.min(...g.standing.flatMap((f) => {
    return f.row === undefined || f.row <= g.rail + 40 || !railUnder(f.art) ? [] : [f.row];
  }));

/** A track of its own under those who roll beside the train; `lay` answers the row it lies on, 0 while there is none. */
function sideTrack(track: ReturnType<typeof strip>) {
  let alpha = 0;
  let y = 0;
  /** The land's way as somebody last rolled on it. */
  let left: number | null = null;
  return (g: Going): number => {
    const under = trackUnder(g);
    const rolls = Number.isFinite(under);
    // It lies still under wheels that dip at its joints.
    if (rolls && (alpha < .02 || Math.abs(under - y) > 5)) y = under;
    left = rolls ? g.way : g.page === "fight" ? left : null;
    const k = g.scale * (1 + DEPTH * (y - g.rail) / (g.view.height - g.rail));
    // It is there as long as the last one's empty trolley is on the page (handcar.ts), and goes on by as it fades after that.
    // Regression (a film with the motion off, 2026-12-24): it was gone in one frame from under a boss's wreck.
    const wanted = rolls || (g.page === "fight" && (g.falls || (g.moving && left !== null && (g.way - left) * k < g.view.right - g.view.left)));
    // Laid under a car as it comes, it is there where it lies.
    alpha += ((wanted ? .9 : 0) - alpha) * (g.moving && g.unlaid === 0 ? Math.min(1, g.dt / 180) : 1);
    track.mesh.alpha = alpha;
    track.mesh.visible = alpha > .004;
    if (!track.mesh.visible) return 0;
    const blur = Math.min(3.2, 1.2 * g.rush + Math.log2(1 + g.speed * Math.max(16.67, g.dt) / 7));
    track.draw(g, y - k, track.height * k, k, middle(g) / k - g.way, blur, 0, false, g.unlaid);
    return y;
  };
}

/** How far one gate is from the next, px of the near country, and where the first stands from the page's middle as the fight opens. */
const NAMED = { every: 3100, first: -60, comes: 420 } as const;
/** What the fight has in its name: it goes by with the near country, and comes again. */
type Named = { readonly texture: Texture; readonly from: number; come: number };

function country(id: LandId, images: Images, program: GlProgram, aloft: Container) {
  const back = new Container();
  const front = new Container();
  const mine = own[id], act = actOf(id);
  const { strips, frames } = table[act];
  const sheets: ImageSource[] = [];
  const art: Record<string, Texture> = {};
  const cut = (of: string, from: Cuts["frames"], some: (key: string) => boolean = () => true): void => {
    const sheet = new ImageSource({ resource: images[of]! });
    sheets.push(sheet);
    for (const [key, rect] of Object.entries(from)) if (some(key)) art[key] = new Texture({ source: sheet, frame: new Rectangle(...rect) });
  };
  // What lies about on the ground is the stretch's own.
  cut("sheet", frames, (key) => mine === undefined || !/^(?:stone|big)/.test(key));
  if (mine !== undefined) cut("things", mine.frames);
  const levels = (key: string): Strips[string] => (mine === undefined ? strips[key]! : (mine.strips[key] ?? (key === "track" ? table[mine.track].strips[key]! : (strips[key] ?? table[3].strips[key]!))));
  const layers: ReturnType<typeof strip>[] = [];
  const add = (key: string) => {
    const layer = strip(program, images[key]!, levels(key));
    layers.push(layer);
    back.addChild(layer.mesh);
    return layer;
  };
  const landscape = mine === undefined ? horizon(act, back, art, add, aloft) : stretch(mine, back, art, add, aloft);
  const placed = cutouts(back, 4);
  const passing = wayside(act, mine?.bare === true, back, front, art, add);
  const floor = add("floor");
  const ground = stones(back, art);
  const big = landmarks(back, art);
  const gap = (mine?.track ?? act) === 3;
  const gorge = gap ? add("gorge") : null;
  const track = add("track");
  const side = strip(program, images["side-track"]!, strips["side-track"]!);
  layers.push(side);
  back.addChild(side.mesh);
  const beside = sideTrack(side);
  const rim = gap ? add("rim") : null;
  let dark = 0;
  return {
    id, back, front,
    draw(g: Going, named: Named | null) {
      const { scale, rail, view, way, rush } = g;
      if (g.dark !== dark) {
        dark = g.dark;
        const seen = new Color(DUSK.map((c) => 1 - (1 - c) * dark)).toNumber();
        for (const c of [...back.children, ...front.children]) if (c !== aloft) c.tint = seen;
      }
      landscape(g);
      if (named !== null) {
        named.come = g.moving ? Math.min(1, named.come + g.dt / NAMED.comes) : 1;
        // As high as the sky lets it, with a little of that left over it.
        const k = Math.min(nearAt(scale), (rail - SKY_TOP + 10) / named.texture.height);
        const x = middle(g) + (NAMED.first + .534 * (way - named.from)) * nearAt(scale);
        const step = NAMED.every * nearAt(scale), wide = named.texture.width * k * .5;
        for (let at = x - Math.floor((x - view.left + wide) / step) * step; at - wide < view.right; at += step) placed.put(named.texture, at, rail - named.texture.height * k * .5, k * (1 + .5 * rush), k, named.come);
      }
      placed.end();
      passing(g);
      floor.draw(g, rail, view.height - rail, scale, FROM - way, rush, DEPTH, true);
      ground(g);
      big(g, g.shore > 0 ? g.shore : beside(g));
      if (gorge) gorge.draw(g, rail, gorge.height * scale, nearAt(scale), FROM - .534 * way, rush);
      const travel = g.speed * Math.max(16.67, g.dt);
      const blur = Math.min(4, Math.max(4 * rush, Math.log2(1 + travel / 7.8)));
      track.draw(g, rail, scale * track.height, scale, middle(g) / scale - way, blur);
      if (rim) rim.draw(g, rail, rim.height * scale, nearAt(scale), FROM - .534 * way, rush);
    },
    destroy() {
      for (const l of layers) l.destroy();
      // The next country has taken it, or its owner destroys it.
      if (aloft.parent === back) back.removeChild(aloft);
      back.destroy({ children: true });
      front.destroy({ children: true });
      for (const t of Object.values(art)) t.destroy();
      for (const sheet of sheets) sheet.destroy();
    },
  };
}

/**
 * How long the land takes to come over the painting that stood in for it, ms, where that has been looked at for `seen` ms:
 * before that it is there at once. `turn`: as a page opens, which shows more of the same strip, the painting's own fence
 * and track under it, lower than the land's. They are gone before the hole in the page that goes is wide enough to show them.
 */
const COMES = { ms: 550, turn: 150, seen: 250 } as const;
/** How long one stretch takes to give way to the next while she rolls out of the one and into the other, ms. */
const CHANGES_MS = 1100;

/** `aloft`: what stands in its sky, before the clouds and behind the country (heaven.ts). */
export function makeLand(_art: ArtTable, aloft: Container): Land {
  const back = new Container();
  const front = new Container();
  const program = new GlProgram({ vertex, fragment, preferredFragmentPrecision: "highp" });
  let showing: ReturnType<typeof country> | null = null;
  let wanted: LandId | null = null;
  /** The stretch she has just left, under the one she comes into, and how much of that has come, of 1. */
  let left: ReturnType<typeof country> | null = null;
  let into = 1;
  /** What stands in the land by the fight's name, and which was asked for last. */
  let named: Named | null = null;
  let naming: string | undefined;
  let way = 0;
  const names = (name: string | undefined): Promise<void> | null => {
    if (name === naming) return null;
    naming = name;
    named?.texture.destroy(true);
    named = null;
    const url = name === undefined ? undefined : namedUrl(name);
    if (url === undefined) return null;
    const image = new Image();
    image.src = url;
    return image.decode().then(
      () => {
        if (naming === name) named = { texture: Texture.from(image), from: way, come: 0 };
      },
      () => {},
    );
  };
  const leaves = (): void => {
    left?.destroy();
    left = null;
    into = 1;
  };
  let loaded = false;
  let pending: Promise<void>[] = [];
  let asks = 0;
  /** The page it was last drawn on, and for how long, ms. */
  let page: Going["page"] | null = null;
  let here = 0;
  /** How long the painting has stood in its place, ms, on whatever page, for the strip over the chart is the fight's own, and how much of the land has come over that, of 1. */
  let bare = 0;
  let come = 1;
  /** Gives up what is asked for again. */
  let stops: readonly (() => void)[] = [];
  const land: Land = {
    back, front,
    place(id, name) {
      const act = landNamed(id);
      const its = names(name);
      if (its !== null) return [its, ...land.place(id, name)];
      if (wanted === act && (loaded || pending.length > 0)) return pending;
      wanted = act;
      for (const stop of stops) stop();
      stops = [];
      if (act === showing?.id) {
        loaded = true;
        pending = [];
        return pending;
      }
      loaded = false;
      const files = landFiles(act);
      if (files === null) return pending = [];
      const images: Images = {};
      const ask = ++asks;
      // Each in its turn (next.ts). Regression (a film at 80 KB a second, 2026-12-23): 600 KB of it, asked for at once as
      // the line under a chart began to move, came with the painting of the stop she had gone to and made it wait.
      const loads = Object.entries(files).map(async ([key, url]) => {
        await new Promise<void>((go) => void inTurn(url, go));
        if (ask !== asks) return null;
        const img = new Image();
        images[key] = img;
        img.src = url;
        return img.decode().then(() => null, () => url);
      });
      pending = [Promise.all(loads).then((all) => {
        if (ask !== asks || act !== wanted || showing?.id === act) return;
        const refused = all.filter((url) => url !== null);
        if (refused.length > 0) {
          pending = [];
          let left = refused.length;
          stops = refused.map((url) => again(url, () => void (--left === 0 && act === wanted && land.place(act, naming))));
          return;
        }
        const next = country(act, images, program, aloft);
        leaves();
        // Between two pages with the train under way the one gives way to the other; the page that stands has it at once.
        [left, into] = showing === null ? [null, 1] : [showing, 0];
        showing = next;
        back.addChild(next.back);
        front.addChild(next.front);
        // Regression (a first visit filmed on the owner's line, 2026-12-24): the whole country changed in one picture, in the middle of the first fight.
        come = bare > COMES.seen ? 0 : 1;
        bare = 0;
        loaded = true;
        pending = [];
      }).catch(() => {
        if (act === wanted) {
          loaded = false;
          pending = [];
        }
      })];
      return pending;
    },
    // The stretch she comes from stands until the next one's pictures are here.
    ready: () => showing !== null && come === 1,
    draw(g) {
      if (g.page !== page) [page, here] = [g.page, 0];
      here += g.dt;
      if (showing === null) bare += g.dt;
      else come = g.moving ? Math.min(1, come + g.dt / (here > COMES.seen ? COMES.ms : COMES.turn)) : 1;
      back.alpha = front.alpha = come * come * (3 - 2 * come);
      if (left !== null) {
        into = g.moving ? into + g.dt / CHANGES_MS : 1;
        if (into >= 1) leaves();
        else left.draw(g, null);
      }
      if (showing !== null) showing.back.alpha = showing.front.alpha = smooth(into);
      way = g.way;
      showing?.draw(g, named);
    },
    destroy() {
      wanted = null;
      for (const stop of stops) stop();
      // Its own maker's to destroy.
      aloft.removeFromParent();
      leaves();
      names(undefined);
      showing?.destroy();
      showing = null;
      loaded = false;
      program.destroy();
      back.destroy();
      front.destroy();
    },
  };
  return land;
}
