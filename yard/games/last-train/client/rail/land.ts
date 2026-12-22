// The land going by. All distances are measured back from the train's way.
import { Container, GlProgram, ImageSource, Mesh, MeshGeometry, Rectangle, Shader, Sprite, Texture } from "pixi.js";
import type { ArtTable } from "../../../../packages/shell/src/game.ts";
import type { Going, Land } from "./parts.ts";
import { BAND } from "../layout.tsx";
import { gaitOf } from "./ride.ts";
import { CUTS } from "./land-cuts.ts";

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
const table: Partial<Record<Act, Cuts>> = CUTS;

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
    draw(g: Going, top: number, h: number, scale: number, shift: number, blur = 0, depth = 0, ground = false) {
      const w = g.view.right - g.view.left;
      mesh.position.set(g.view.left, top);
      mesh.scale.set(w, h);
      span[0] = w / (scale * width);
      span[1] = (shift / width) % 1;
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

function hash(n: number): number {
  let x = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

const DEPTH = 1.3;
const middle = (g: Going) => (g.view.left + g.view.right) * .5;
const gaitCache = new Map<string, ReturnType<typeof gaitOf>>();

function cachedGait(art: string): ReturnType<typeof gaitOf> {
  const cached = gaitCache.get(art);
  if (cached !== undefined) return cached;
  const gait = gaitOf(art);
  gaitCache.set(art, gait);
  return gait;
}

function stones(layer: Container, frames: Record<string, Texture>) {
  const count = Object.keys(frames).filter((key) => key.startsWith("stone")).length;
  const rocks = Array.from({ length: count }, (_, i) => frames[`stone${i}`]!);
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

function landmarks(layer: Container, frames: Record<string, Texture>) {
  const names = Object.keys(frames).filter((key) => key.startsWith("big"));
  const pool = Array.from({ length: 8 }, () => {
    const s = layer.addChild(new Sprite(frames[names[0]!]));
    s.anchor.set(.5, .86);
    s.visible = false;
    return s;
  });
  return (g: Going) => {
    let used = 0;
    const mid = middle(g);
    const rowMax = g.page === "fight" ? Math.max(g.rail + 40, g.view.height - BAND - 5) : g.view.height - 5;
    const step = 1730;
    const span = (mid - g.view.left) / Math.max(.25, g.scale) + 260;
    const first = Math.floor((-span - g.way) / step);
    const last = Math.ceil((span - g.way) / step);
    for (let i = first; i <= last && used < pool.length; i++) {
      if (hash(i + 661) < .26) continue;
      const row = .48 + .4 * hash(i + 773);
      const k = g.scale * (1 + row * DEPTH);
      const x = mid + (g.way + (i + hash(i + 804)) * step) * k;
      const y = Math.min(rowMax, g.rail + row * (g.view.height - g.rail));
      if (x < g.view.left - 260 * k || x > g.view.right + 260 * k) continue;
      const s = pool[used++]!;
      s.texture = frames[names[Math.floor(hash(i + 912) * names.length)]!]!;
      const size = k * (.75 + hash(i + 1017) * .55);
      s.position.set(x, y);
      s.scale.set((i & 1 ? -1 : 1) * size * (1 + g.rush * .55), size);
      s.alpha = .66 - .54 * g.rush;
      s.visible = true;
    }
    for (; used < pool.length; ++used) pool[used]!.visible = false;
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

function horizon(act: Act, back: Container, art: Sheet, add: Add) {
  const sky = add("sky");
  const ghosts = cutouts(back, 20);
  const mist = act !== 2 ? add("mist") : null;
  const distant = cutouts(back, act === 2 ? 260 : 0);
  const far = add("far");
  const bridge = cutouts(back, act === 3 ? 64 : 0);
  const plumes = cutouts(back, act === 2 ? 180 : 0);
  const near = add("near");
  const lights = cutouts(back, 30);
  const giants = cutouts(back, 2);
  const { torches, stacks, fires } = table[act]!;
  const flames = fires.map((_, i) => art[`blaze${i}`]!);
  const puffs = [art["puff0"]!,art["puff1"]!,art["puff2"]!];

  return (g: Going) => {
    const { rail, clock, way, view, rush, scale } = g;
    const mid = middle(g);
    const air = Math.max(rail / sky.height, .52 + .26 * scale);
    const top = rail - 366 * air;
    sky.draw(g, top, rail - top, air, 836 - .019 * way);
    if (act === 2) ghosts.put(art["light"]!, mid, rail - 157 * air, air);
    const period = 1770;
    const start = mid + ((way * .034) % period - 836) * air;
    for (let base = start - period * air * 3; act !== 2 && base < view.right; base += period * air) {
      if (base < view.left - period * air) continue;
      for (let i = 0; i < 3; ++i) {
        const phase = clock * .0025 + i * 12.1;
        const k = air * (i === 0 ? (act === 3 ? .93 : 1) : i === 1 ? (act === 3 ? .53 : 1.09) : .39);
        const x = base + (i === 0 ? (act === 3 ? 797 : 589) : i === 1 ? 1420 : 159) * air;
        const y = top + (i === 0 ? (act === 3 ? 174 : 157) : i === 1 ? 163 : 202) * air;
        ghosts.put(art[i === 1 && act === 1 ? "rider1" : "rider0"]!, x, y + 3 * k * Math.sin(phase),
          k, k, i === 0 ? 1 : i === 1 ? .83 : .58, .012 * Math.cos(phase));
      }
    }
    if (act === 1) ghosts.put(art["light"]!, mid + (view.right - view.left) * .16, rail - 190 * air, air);
    ghosts.end();
    const giantArt = art["giant"] ?? art["rider0"];
    const giantPhase = g.clock % 30000;
    if (g.moving && giantArt !== undefined && giantPhase > 23500 && giantPhase < 29500) {
      const u = (giantPhase - 23500) / 6000;
      const travel = view.right - view.left + giantArt.width * 1.4;
      const x = act === 1
        ? view.right + giantArt.width * .7 - u * travel
        : view.left - giantArt.width * .7 + u * travel;
      const s = act === 2 ? 1.45 * air : 1.25 * air;
      giants.put(giantArt, x, rail - giantArt.height * s * .82, s, s, .12 + .12 * Math.sin(u * Math.PI));
    }
    giants.end();
    mist?.draw(g, rail - 242 * air, mist.height * air, air, 540 - .05 * way);
    const farScale = .81 + .19 * scale;
    const farShift = 836 - .119 * way;
    if (act === 2) chimneys(g, distant, puffs, stacks, farScale, far.width, farShift, true);
    far.draw(g, rail - far.height * farScale, far.height * farScale, farScale, farShift, rush);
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
          const f = fires[i]!;
          const tex = flames[i]!;
          const phase = clock * .01 + i * 8;
          const tilt = .085 + .082 * Math.sin(phase);
          const h = s * (1.29 + .16 * Math.cos(phase * 1.28) + .09 * Math.sin(phase * 2.6));
          const dy = tex.height * h * .5;
          const cx = base + f[0] * s;
          const cy = rail + f[1] * s;
          bridge.put(tex, cx + dy * tilt, cy - dy + s, s * 1.25, h, .95, tilt);
          bridge.put(tex, cx, cy - dy * .65, -s * 1.11, h * .68, .72, -.035);
        }
      }
      bridge.end();
    }
    const k = .43 + .57 * scale;
    const shift = 836 - .534 * way;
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

function wayside(act: Act, back: Container, front: Container, art: Sheet, add: Add) {
  const line = add("line");
  const signs = cutouts(back, 32);
  const grass = cutouts(front, 10);
  const stops = STOPS[act].map(key => ({ still: art[key]!, fast: art[key + "Fast"]!, vent: key === "vent" }));
  return (g: Going) => {
    const { rail, scale, way, rush, view } = g;
    const mid = middle(g);
    const shift = 673 - way;
    const reach = (mid - view.left) / scale + 180;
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

function sideTrack(g: Going, track: ReturnType<typeof strip>, foes: readonly import("./parts.ts").Standing[], mid: number, alpha: number): number {
  let y = Number.POSITIVE_INFINITY;
  for (const f of foes) {
    const gait = cachedGait(f.art);
    const wheels = f.art === "enemy/hangman" || f.art === "enemy/hook_car";
    if (f.id !== g.engine.id && (gait === "trolley" || (gait === "wheels" && wheels)) && f.y > g.rail + 40) y = Math.min(y, f.y);
  }
  const target = Number.isFinite(y) ? .9 : 0;
  const step = g.moving ? Math.min(1, Math.max(0, g.dt) / 180) : 1;
  alpha += (target - alpha) * step;
  track.mesh.alpha = alpha;
  track.mesh.visible = alpha > .004;
  if (!Number.isFinite(y)) return alpha;
  const row = Math.max(0, Math.min(1, (y - g.rail) / Math.max(1, g.view.height - g.rail)));
  const k = g.scale * (1 + row * DEPTH);
  const blur = Math.min(3.2, Math.max(0, 1.2 * g.rush + Math.log2(1 + g.speed * Math.max(16.67, g.dt) / 7)));
  track.draw(g, y - 1 * k, track.height * k, k, mid / k - g.way, blur);
  return alpha;
}

function country(act: Act, images: Images, program: GlProgram) {
  const back = new Container();
  const front = new Container();
  const { strips, frames } = table[act]!;
  const sheet = new ImageSource({ resource: images["sheet"]! });
  const art: Record<string, Texture> = {};
  for (const [key, rect] of Object.entries(frames)) art[key] = new Texture({ source: sheet, frame: new Rectangle(...rect) });
  const layers: ReturnType<typeof strip>[] = [];
  const add = (key: string) => {
    const layer = strip(program, images[key]!, strips[key]!);
    layers.push(layer);
    back.addChild(layer.mesh);
    return layer;
  };
  const landscape = horizon(act, back, art, add);
  const passing = wayside(act, back, front, art, add);
  const floor = add("floor");
  const ground = stones(back, art);
  const big = landmarks(back, art);
  const gorge = act === 3 ? add("gorge") : null;
  const track = add("track");
  const side = strip(program, images["side-track"]!, strips["side-track"]!);
  layers.push(side);
  back.addChild(side.mesh);
  let sideAlpha = 0;
  const rim = act === 3 ? add("rim") : null;
  return {
    act, back, front,
    draw(g: Going) {
      const { scale, rail, view, way, rush } = g;
      landscape(g);
      passing(g);
      floor.draw(g, rail, view.height - rail, scale, 836 - way, rush, DEPTH, true);
      ground(g);
      big(g);
      if (gorge) gorge.draw(g, rail, gorge.height * scale, .43 + .57 * scale, 836 - .534 * way, rush);
      const travel = g.speed * Math.max(16.67, g.dt);
      const blur = Math.min(4, Math.max(4 * rush, Math.log2(1 + travel / 7.8)));
      track.draw(g, rail, scale * track.height, scale, middle(g) / scale - way, blur);
      sideAlpha = sideTrack(g, side, g.standing, middle(g), sideAlpha);
      if (rim) rim.draw(g, rail, rim.height * scale, .43 + .57 * scale, 836 - .534 * way, rush);
    },
    destroy() {
      for (const l of layers) l.destroy();
      back.destroy({ children: true });
      front.destroy({ children: true });
      for (const t of Object.values(art)) t.destroy();
      sheet.destroy();
    },
  };
}

export function makeLand(_art: ArtTable): Land {
  const back = new Container();
  const front = new Container();
  const program = new GlProgram({ vertex, fragment, preferredFragmentPrecision: "highp" });
  let showing: ReturnType<typeof country> | null = null;
  let wanted: Act | null = null;
  let loaded = false;
  let pending: Promise<void>[] = [];
  return {
    back, front,
    place(act) {
      if (wanted === act && (loaded || pending.length > 0)) return pending;
      wanted = act;
      const cuts = table[act];
      if (act === showing?.act) {
        loaded = true;
        pending = [];
        return pending;
      }
      loaded = false;
      if (!cuts) return pending = [];
      const images: Images = {};
      const loads = [...Object.keys(cuts.strips), "sheet"].map((key) => {
        const img = new Image();
        images[key] = img;
        img.src = urls[`../../../../../art-runs/yard-last-train/final/night-line/land/${act}-${key}.webp`]!;
        return img.decode();
      });
      pending = [Promise.all(loads).then(() => {
        if (act !== wanted || showing?.act === act) return;
        const next = country(act, images, program);
        showing?.destroy();
        showing = next;
        back.addChild(next.back);
        front.addChild(next.front);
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
    ready: () => showing !== null && loaded,
    draw(g) { showing?.draw(g); },
    destroy() {
      wanted = null;
      showing?.destroy();
      showing = null;
      loaded = false;
      program.destroy();
      back.destroy();
      front.destroy();
    },
  };
}
