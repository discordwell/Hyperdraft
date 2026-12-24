// What a foe's body is made with: shapes baked into one mesh a joint, enamel and brass over them, lamps in it that can be
// turned up one by one, and the numbers it moves by. A foe is a function that is handed a kit and puts itself together.

import * as THREE from "three";
import type { Act } from "../../../../../packages/shell/src/stage/director.ts";

/** A colour, how much a metal it is, how rough, how much light it gives of itself, and which of the body's lamps that light is (0: always on). */
export type Finish = readonly [color: string, metal: number, roughness: number, glow: number, lamp?: number];
/** One finish running into another along an axis, between two places on it. From one lamp to another, it is lit by both on the way. */
export type Fade = { readonly from: Finish; readonly to: Finish; readonly along: "x" | "y" | "z"; readonly start: number; readonly end: number };
export type Paint = Finish | Fade;
export type Knot = readonly [x: number, y: number, z: number, radius: number];
export type P3 = readonly [x: number, y: number, z: number];
export type P2 = readonly [x: number, y: number];

const { sin, cos, min, PI } = Math;
export const { max } = Math;
export const TAU = PI * 2;
export const sides = [-1, 1] as const;
export const clamp = (x: number, low = 0, high = 1): number => min(high, max(low, x));
export const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
/** 0 before `from`, 1 after `to`, smooth between. */
export const ramp = (x: number, from: number, to: number): number => { const u = clamp((x - from) / (to - from)); return u * u * (3 - 2 * u); };
export const times = (n: number, make: (i: number) => void): void => { for (let i = 0; i < n; i++) make(i); };
/** The same run of numbers for the same seed: a crack or a barnacle stays where it was. */
export const dice = (seed: number) => (): number => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
/** Shut for a blink's length now and then. */
export const blink = (time: number, seed = 0): number => max(0, sin(time * 1.48 + seed)) ** 180;
/** How far all that a part belongs to is thrown over: what lies in the sea beside a foe takes that back, and stays level. */
export const thrownOver = (part: THREE.Object3D): number => { let z = 0; for (let on = part.parent; on !== null; on = on.parent) z += on.rotation.z; return z; };

/** Which lamp of a body its eyes are: they go out as it falls and shut as it sleeps. */
export const EYES = 1;
export const LAMPS = 12;

export const ink: Finish = ["#0b0a21", 0.18, 0.34, 0];
export const gold: Finish = ["#ffbd60", 0.67, 0.28, 0.16];
export const bronze: Finish = ["#a15133", 0.55, 0.4, 0.06];
export const ivory: Finish = ["#fff3d4", 0.12, 0.35, 0.14];
export const bone: Finish = ["#e9e0cd", 0.08, 0.42, 0.1];
export const fire: Finish = ["#fff4ac", 0.08, 0.2, 1.35];
export const pearl: Finish = ["#392659", 0.58, 0.15, 0.04];
export const silver: Finish = ["#c3d2ea", 0.7, 0.24, 0.14];
export const red: Finish = ["#de5441", 0.28, 0.29, 0.08];
export const wine: Finish = ["#8c2b34", 0.24, 0.38, 0.05];
export const teal: Finish = ["#6ccdbf", 0.22, 0.32, 0.12];
export const blue: Finish = ["#338ec4", 0.28, 0.29, 0.08];
export const deep: Finish = ["#192d64", 0.32, 0.37, 0.05];
/** Moonlight, for eyes: it goes out with them. */
export const moon: Finish = ["#e6eeff", 0.1, 0.2, 1.1, EYES];
export const violet: Finish = ["#6a3ba6", 0.28, 0.29, 0.08];
export const dusk: Finish = ["#211639", 0.32, 0.37, 0.05];

/** Dark glass, till the lamp behind it is turned up: then gold. */
export const amber = (lamp: number): Finish => ["#50401e", 0.35, 0.09, 13, lamp];
/** The same finish, lit by a lamp of the body's own, `glow` strong when it is turned right up. */
export const lit = (f: Finish, lamp: number, glow = f[3]): Finish => [f[0], f[1], f[2], glow, lamp];
export const fade = (from: Finish, to: Finish, start: number, end: number, along: Fade["along"] = "y"): Fade => ({ from, to, start, end, along });

/** The four finishes an act's foes are dressed in. */
export function wardrobe(act: number) {
  const of = <T,>(...three: readonly [T, T, T]): T => three[act - 1] ?? three[0];
  return {
    shell: of<Finish>(red, blue, violet),
    dark: of<Finish>(["#15364a", 0.32, 0.37, 0.05], deep, dusk),
    light: [of("#4affdf", "#78eeff", "#ff75bc"), 0.08, 0.23, 1.05, EYES] as Finish,
    silk: [of("#6ccdbf", "#9bbdff", "#c291ef"), 0.22, 0.32, 0.12] as Finish,
  };
}

/** What is painted with this lamp has the kit's `hole` cut through it. */
export const PIERCED = 11;

/** How much a clear skin hides of what is in it: `face` where it faces you, `edge` where you look along it. */
const CLEAR = { face: 0.1, edge: 0.97 } as const;

/** Enamel, brass and light. `ragged`: it can be worn through (`thin`), as cloth and dark are, and have a hole burned in it. */
function enamel(ragged: boolean, inside: boolean) {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, side: inside || ragged ? THREE.DoubleSide : THREE.FrontSide });
  const lamps = { value: Array.from({ length: LAMPS }, () => 1) }, flash = { value: 0 }, thin = { value: 0 }, clock = { value: 0 }, hole = { value: new THREE.Vector3() };
  // The water's face, for one that goes down through it: shown is what has x times its height over the scene's floor, and y, above 0.
  const line = { value: new THREE.Vector2(0, 1) };
  material.customProgramCacheKey = () => (ragged ? "foe-ragged" : "foe");
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { lamps, flash, thin, clock, hole, line });
    shader.vertexShader = `attribute vec4 finish; uniform float lamps[${LAMPS}]; varying vec3 coating; varying float high; ${ragged ? "varying vec4 weft;" : ""}\n${shader.vertexShader}`
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        int lamp = int(finish.w + .001); coating = vec3(finish.xy, finish.z * mix(lamps[lamp], lamps[min(lamp + 1, ${LAMPS - 1})], max(0., finish.w - float(lamp)))); high = (modelMatrix * vec4(position, 1.)).y;${ragged ? "weft = vec4(position, step(10.5, finish.w));" : ""}`);
    shader.fragmentShader = `varying vec3 coating; varying float high; uniform float flash; uniform vec2 line;
      ${ragged ? `varying vec4 weft; uniform float thin, clock; uniform vec3 hole;
      float knit(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec4 k = vec4(1., 57., 113., 0.); float n = dot(i, k.xyz);
        vec4 a = fract(sin(vec4(n, n + 1., n + 57., n + 58.)) * 43758.5453), b = fract(sin(vec4(n + 113., n + 114., n + 170., n + 171.)) * 43758.5453);
        vec4 c = mix(a, b, f.z); vec2 d = mix(c.xy, c.zw, f.y); return mix(d.x, d.y, f.x); }` : ""}\n${shader.fragmentShader}`
      .replace("#include <clipping_planes_fragment>", `if (high * line.x + line.y < 0.) discard;
        ${ragged ? `float worn = thin > .001 ? knit(weft.xyz * .11 + vec3(0., -clock * .5, 0.)) * .66 + knit(weft.xyz * .27) * .34 - thin : 1.;
        float burned = hole.z * weft.w > .01 ? length(weft.xy - hole.xy) / hole.z - .78 - .44 * knit(vec3(weft.xy * .22, clock * .7)) : 1.;
        if (min(worn, burned) < 0.) discard;` : ""}`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = coating.y;")
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor = coating.x;")
      .replace("#include <opaque_fragment>", `
        float rim = pow(1.0 - saturate(dot(normal, geometryViewDir)), 3.0);
        // A strong lamp behind glass is brightest at its heart.
        float heart = pow(saturate(dot(normal, geometryViewDir)), 2.);
        outgoingLight += vColor.rgb * (0.08 + coating.z * mix(1., .5 + .9 * heart, smoothstep(1.4, 3., coating.z)));
        outgoingLight += rim * vec3(0.18, 0.49, 0.85) * (0.56 + 0.44 * normal.y);
        // What polish there is mirrors the night: the sky over it, the moon high on the left, the dark water under.
        vec3 away = reflect(-geometryViewDir, normal);
        float shine = (1. - coating.y) * (1. - coating.y);
        vec3 night = mix(vec3(.012, .03, .06), vec3(.2, .36, .6), smoothstep(-.25, .95, away.y)) + vec3(1., .98, .9) * 1.5 * pow(max(dot(away, vec3(-.5, .75, .433)), 0.), 22.);
        outgoingLight += mix(vec3(.12), vColor.rgb * 1.5, coating.x) * night * shine;
        ${ragged ? "outgoingLight += vColor.rgb * 1.6 * thin * (1. - smoothstep(0., .07, worn)) + vec3(1., .72, .3) * 1.5 * pow(1. - smoothstep(0., .5, burned), 2.);" : ""}
        outgoingLight = mix(outgoingLight, vec3(1.9, 0.63, 0.45) + 0.32 * outgoingLight, flash);
        #include <opaque_fragment>`);
  };
  const paint = material.onBeforeCompile;
  let clear: THREE.MeshStandardMaterial | null = null;
  /** The same paint as a skin that what is in it is seen through, but for its edge and what shines on it. */
  function glass() {
    if (clear !== null) return clear;
    clear = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false });
    clear.customProgramCacheKey = () => "foe-clear";
    clear.onBeforeCompile = (shader, renderer) => {
      paint(shader, renderer);
      shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>", `
        float along = pow(1. - saturate(dot(normal, geometryViewDir)), 1.7), shines = smoothstep(.1, .7, coating.z);
        outgoingLight = outgoingLight * mix(.25, 1., max(along, shines)) + vColor.rgb * .6 * rim;
        diffuseColor.a = max(mix(${CLEAR.face}, ${CLEAR.edge}, along), shines);
        #include <opaque_fragment>`);
    };
    return clear;
  }
  return { material, glass, lamps: lamps.value, flash, thin, clock, hole: hole.value, line: line.value };
}

const parsed = new Map<string, THREE.Color>();
const colorOf = (hex: string): THREE.Color => {
  let c = parsed.get(hex);
  if (c === undefined) parsed.set(hex, (c = new THREE.Color(hex)));
  return c;
};

/** A joint of a body: shapes are laid down in it, then baked into one mesh. */
export class Part extends THREE.Group {
  /** Its shapes are a clear skin: what is in it is seen through them. */
  glassy = false;
  private positions: number[] = [];
  private normals: number[] = [];
  private colors: number[] = [];
  private finishes: number[] = [];
  private indices: number[] = [];

  /** `tones`: how far each point is from a fade's one finish to its other, where that goes by the shape and not along an axis. */
  shape(shape: THREE.BufferGeometry, paint: Paint, tones?: readonly number[]) {
    const position = shape.getAttribute("position"), normal = shape.getAttribute("normal"), offset = this.positions.length / 3;
    const [from, to] = "from" in paint ? [paint.from, paint.to] : [paint, paint];
    const a = colorOf(from[0]), b = colorOf(to[0]);
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
      const k = tones?.[i] ?? ("from" in paint ? ramp({ x, y, z }[paint.along], paint.start, paint.end) : 0);
      this.positions.push(x, y, z);
      this.normals.push(normal.getX(i), normal.getY(i), normal.getZ(i));
      this.colors.push(mix(a.r, b.r, k), mix(a.g, b.g, k), mix(a.b, b.b, k));
      this.finishes.push(mix(from[1], to[1], k), mix(from[2], to[2], k), mix(from[3], to[3], k), mix(from[4] ?? to[4] ?? 0, to[4] ?? from[4] ?? 0, k));
    }
    if (shape.index !== null) for (const i of shape.index.array) this.indices.push(offset + i);
    else for (let i = 0; i < position.count; i++) this.indices.push(offset + i);
    shape.dispose();
  }

  bake(material: THREE.Material) {
    if (this.positions.length === 0) return;
    const geometry = new THREE.BufferGeometry();
    geometry.setIndex(this.indices);
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute("normal", new THREE.Float32BufferAttribute(this.normals, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.setAttribute("finish", new THREE.Float32BufferAttribute(this.finishes, 4));
    this.add(new THREE.Mesh(geometry, material));
    this.indices = []; this.positions = []; this.normals = []; this.colors = []; this.finishes = [];
  }

  oval(paint: Paint, x: number, y: number, z: number, wide: number, high = wide, thick = wide, tilt = 0, lean = 0) {
    const steps = wide > 12 ? 32 : wide > 3 ? 18 : 10;
    this.shape(new THREE.SphereGeometry(1, steps, steps / 2 + 1).scale(wide, high, thick).rotateX(lean).rotateZ(tilt).translate(x, y, z), paint);
  }

  ring(paint: Paint, x: number, y: number, z: number, radius: number, wire: number, flat = false, tilt = 0) {
    this.shape(new THREE.TorusGeometry(radius, wire, 8, radius > 12 ? 56 : 24).rotateX(flat ? PI / 2 : 0).rotateZ(tilt).translate(x, y, z), paint);
  }

  /** Turned on a lathe, from [radius, height] points, bottom to top. */
  vessel(paint: Paint, x: number, y: number, z: number, profile: readonly P2[], round = 40) {
    this.shape(new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), round).translate(x, y, z), paint);
  }

  /** A smooth limb through its knots; `thickness` is its depth as a share of its width. */
  plume(paint: Paint, thickness: number, ...knots: readonly Knot[]) {
    const path = new THREE.CatmullRomCurve3(knots.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const points: THREE.Vector3[] = [], indices: number[] = [];
    const steps = (knots.length - 1) * 5, facets = 10;
    for (let row = 0; row <= steps; row++) {
      const along = row / steps, center = path.getPoint(along), tangent = path.getTangent(along);
      const across = new THREE.Vector3(-tangent.y, tangent.x, 0).normalize(), front = tangent.cross(across);
      const span = min(knots.length - 2, Math.floor(row / 5));
      const radius = max(0.035, mix(knots[span]![3], knots[span + 1]![3], row / 5 - span));
      for (let step = 0; step < facets; step++) {
        const angle = (step * TAU) / facets, here = points.length, next = step === facets - 1 ? here - step : here + 1;
        points.push(center.clone().addScaledVector(across, radius * cos(angle)).addScaledVector(front, thickness * radius * sin(angle)));
        if (row > 0) indices.push(here - facets, next - facets, here, here, next - facets, next);
      }
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    this.shape(geometry, paint);
  }

  star(x: number, y: number, z: number, size: number, paint: Paint = fire) {
    this.oval(paint, x, y, z, size * 0.28);
    for (const side of sides) {
      this.plume(paint, 0.5, [x, y, z, size * 0.24], [x, y + size * side, z, 0]);
      this.plume(paint, 0.5, [x, y, z, size * 0.2], [x + size * 0.72 * side, y, z, 0]);
    }
  }

  /** The same star seen from in front and no more: for a sky of them. */
  glint(x: number, y: number, z: number, size: number, paint: Paint = fire) {
    const points: number[] = [x, y, z + size * 0.1];
    times(8, (i) => { const a = (i * PI) / 4, r = i % 4 === 0 ? size : i % 2 === 0 ? size * 0.72 : size * 0.16; points.push(x + r * sin(a), y + r * cos(a), z); });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    geometry.setIndex(Array.from({ length: 8 }, (_, i) => [0, ((i + 1) % 8) + 1, i + 1]).flat());
    geometry.computeVertexNormals();
    this.shape(geometry, paint);
  }

  /** A waning moon, `full` 0 to 1, its horns turned by `turn` from pointing left. */
  crescent(paint: Paint, x: number, y: number, z: number, radius: number, full = 0.4, turn = 0, thick = radius * 0.4) {
    const N = 26, bow = (1 - 2 * full) * radius, at = (k: number, w: number): P2 => { const a = PI / 2 - (k / N) * PI, px = w * cos(a), py = radius * sin(a); return [x + px * cos(turn) - py * sin(turn), y + px * sin(turn) + py * cos(turn)]; };
    const rim: P2[] = [];
    for (let k = 0; k <= N; k++) rim.push(at(k, radius));
    for (let k = N - 1; k > 0; k--) rim.push(at(k, bow));
    this.slab(paint, rim.reverse(), z + thick / 2, thick, thick * 0.3);
  }

  /** A surface by its own rule: `at` gives the point for `u` across and `v` down, each 0 to 1. `round`: its two sides meet. */
  skin(paint: Paint, across: number, down: number, at: (u: number, v: number) => P3, round = false, tone?: (u: number, v: number) => number) {
    const points: number[] = [], tones: number[] = [], indices: number[] = [], columns = round ? across : across + 1;
    for (let row = 0; row <= down; row++) for (let i = 0; i < columns; i++) {
      points.push(...at(i / across, row / down));
      if (tone !== undefined) tones.push(clamp(tone(i / across, row / down)));
    }
    for (let row = 0; row < down; row++) for (let i = 0; i < across; i++) {
      const a = row * columns + i, b = row * columns + ((i + 1) % columns);
      indices.push(a, a + columns, b, b, a + columns, b + columns);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    this.shape(geometry, paint, tone === undefined ? undefined : tones);
  }

  /** A limb by its own rule: where its middle runs, and how thick it is at `t` along and `angle` round. */
  tube(paint: Paint, rows: number, facets: number, path: (t: number) => P3, radius: (t: number, angle: number) => number, flat = 1, tone?: (t: number, angle: number) => number) {
    const middle = Array.from({ length: rows + 1 }, (_, i) => new THREE.Vector3(...path(i / rows)));
    const frames = middle.map((p, i) => {
      const along = (middle[i + 1] ?? p).clone().sub(middle[i - 1] ?? p).normalize();
      const over = new THREE.Vector3(-along.y, along.x, 0);
      if (over.lengthSq() < 1e-4) over.set(1, 0, 0);
      over.normalize();
      return [p, over, along.cross(over)] as const;
    });
    this.skin(paint, facets, rows, (u, v) => {
      const [p, over, front] = frames[Math.round(v * rows)]!, a = -u * TAU, r = radius(v, a);
      const q = p.clone().addScaledVector(over, r * cos(a)).addScaledVector(front, flat * r * sin(a));
      return [q.x, q.y, q.z];
    }, true, tone === undefined ? undefined : (u, v) => tone(v, -u * TAU));
  }

  /** Rope laid along a path: strands twisted together, dark where they meet (the fade's `from`). */
  rope(paint: Fade, path: (t: number) => P3, thick: number, length: number, rows = Math.round(length / 1.3)) {
    const strand = (t: number, a: number) => Math.abs(cos(1.5 * a + (t * length * 1.15) / thick)) ** 0.7;
    this.tube(paint, rows, 12, path, (t, a) => thick * (0.84 + 0.18 * strand(t, a)), 1, strand);
  }

  /** A flat shape cut from a plate, its face at `z`, its edge bevelled. */
  slab(paint: Paint, outline: readonly P2[], z: number, thick: number, bevel = 0.8, holes: readonly (readonly P2[])[] = []) {
    const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
    for (const h of holes) shape.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
    this.shape(new THREE.ExtrudeGeometry(shape, { depth: max(0.01, thick - 2 * bevel), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 1, curveSegments: 6 }).translate(0, 0, z - thick + bevel), paint);
  }

  /** Hewn stone: a lump with flat faces, the same for the same seed. */
  rock(paint: Paint, x: number, y: number, z: number, wide: number, high: number, thick: number, seed: number, rough = 0.16, fine = 1, turn = 0) {
    const roll = dice(seed), moved = new Map<string, number>();
    const geometry = new THREE.IcosahedronGeometry(1, fine), at = geometry.getAttribute("position");
    for (let i = 0; i < at.count; i++) {
      const key = [at.getX(i), at.getY(i), at.getZ(i)].map((n) => n.toFixed(2)).join();
      let k = moved.get(key);
      if (k === undefined) moved.set(key, (k = 1 + (roll() - 0.5) * 2 * rough));
      at.setXYZ(i, at.getX(i) * k, at.getY(i) * k, at.getZ(i) * k);
    }
    geometry.scale(wide, high, thick).rotateZ(turn).translate(x, y, z);
    geometry.computeVertexNormals();
    this.shape(geometry, paint);
  }

  /** A block with bevelled edges. */
  block(paint: Paint, x: number, y: number, z: number, wide: number, high: number, thick: number, bevel = 1.2, turn = 0) {
    const w = wide / 2, h = high / 2;
    const shape = new THREE.Shape([new THREE.Vector2(-w, -h), new THREE.Vector2(w, -h), new THREE.Vector2(w, h), new THREE.Vector2(-w, h)]);
    this.shape(new THREE.ExtrudeGeometry(shape, { depth: thick - 2 * bevel, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 1 }).translate(0, 0, bevel - thick / 2).rotateZ(turn).translate(x, y, z), paint);
  }

  /** A path of short straight strokes, standing out a little from what it lies on: a crack, a seam. */
  crack(paint: Paint, wide: number, ...points: readonly P3[]) {
    points.slice(1).forEach((b, i) => {
      const a = points[i]!, taper = (k: number) => wide * (1 - 0.65 * (k / (points.length - 1)));
      this.plume(paint, 0.6, [...a, taper(i)], [...b, taper(i + 1)]);
    });
  }
}

/** What a foe's body can be told of the fight (tells.ts), each number eased on its way: its own rule's, and a few that are any foe's. */
type Said =
  | "guard" | "crust" | "hide" | "shut" | "swells" | "echoes" | "spines" | "heavy" | "flinches" | "counts" | "drinks" | "fears" | "dims" | "twin" | "rights" | "arms" | "splits" | "shoal" | "joins" | "learns" | "locks" | "calls" | "hushed" | "withdraws" | "drawn" | "swallows" | "belly" | "caged"
  | "wave" | "tide" | "hatches" | "wing" | "aloft"
  | "asleep" | "thief" | "mourns" | "leads" | "new" | "rising" | "down"
  /** What it burns of itself each move; how many cards it has buried; it draws the tide. */
  | "burns" | "buries" | "pulls"
  /** The Block it stands behind. */
  | "block"
  /** Energy you hold now; its health and its Flame; how many others stand with it, and how many of its kind stand before it. */
  | "light" | "health" | "flame" | "company" | "nth"
  /** It has lost its move; it has just fed; its mouth is open; it has just gained Block; it has just got up; it is going down; how far under the water it still is on its way up. */
  | "stops" | "fed" | "gapes" | "braced" | "fresh" | "fallen" | "under"
  /** A blow of its lands at this moment (`flareAt`). */
  | "flares"
  /** Pip's own: how worn it is by what it has lost (tells.ts `wornBy`). */
  | "worn";
/** The move it shows: one of these at 1. */
type Shown = `next${number}`;
export type Tell = Said | Shown;
export type Tells = Readonly<Partial<Record<Said, number>>> & { readonly [move: Shown]: number };

/** One moment of a foe. */
export type Now = {
  readonly time: number;
  /** 0 to 1 each: it draws back; its blow lands; it is struck. */
  readonly wind: number; readonly strike: number; readonly hit: number;
  /** 0 to 1: the lights of its body as the blow lands, gone again in a tenth of a second. `strike` lasts all the way out and home. */
  readonly flares: number;
  /** Which of its moves it is in the middle of, or -1; and which of that move's blows, from 0. */
  readonly move: number; readonly blow: number;
  /** Where the one it goes for stands, from its own place, in its own units: for a body that leaves its seat to strike. */
  readonly to: P2;
  /** 0 to 1: it comes open, for an egg. */
  readonly hatch: number;
  readonly tell: (name: Tell) => number;
};
export type Motion = (now: Now) => void;

export type Kit = ReturnType<typeof makeKit>;
export type Build = (kit: Kit) => void;

/** Half of a chain two foes share: drawn from its joint 100 long, to the right or the left (`way`), down by SAG at its end. `hold`: how fast the other has its half. */
export type Tie = { readonly part: THREE.Object3D; readonly way: 1 | -1; hold: number };
export const SAG = 15;

export type Model = {
  readonly root: THREE.Group;
  animate(time: number, attack: number, hit: number, act?: Act | null, tells?: Tells): void;
  plays(name: string): boolean;
  /** How far up each of its lamps is turned, by number. */
  readonly lamps: readonly number[];
  /** Where the water cuts it off (`enamel`). three's own clipping planes would do, but a body is then never compiled ahead as it is drawn. */
  readonly line: THREE.Vector2;
  /** It stands in the water, so that is always. */
  readonly wades: boolean;
  /** How many of its brightest spots have a halo. */
  readonly halos: number;
  readonly tie: Tie | null;
  /** How far over its place it holds itself now, in its own heights: its shadow stays on the water, and what strikes it goes up to it. */
  readonly lifted: () => number;
};

/** Has the two halves meet midway between the two, level there, whichever way each of them leans or lunges. */
export function join(a: Tie, b: Tie): void {
  const [p, q] = [a, b].map(({ part }) => part.parent!.localToWorld(part.position.clone())) as [THREE.Vector3, THREE.Vector3];
  const k = a.part.parent!.getWorldScale(new THREE.Vector3()).y, y = min(p.y, q.y) - SAG * k;
  for (const [{ part, way, hold }, from, to] of [[a, p, q], [b, q, p]] as const) {
    const held = new THREE.Matrix4().makeScale((to.x - from.x) / 200 / way, (from.y - y) / SAG, k).setPosition(from).premultiply(part.parent!.matrixWorld.clone().invert());
    part.updateMatrix();
    part.matrix.elements = part.matrix.elements.map((x, i) => mix(x, held.elements[i]!, hold)) as THREE.Matrix4Tuple;
    part.matrixAutoUpdate = false;
    part.updateWorldMatrix(false, true);
  }
}

function makeKit(act: number, options: { readonly ragged: boolean; readonly inside: boolean }) {
  const skin = enamel(options.ragged, options.inside);
  const body = new Part(), parts = [body], loose = new Set<Part>();
  const motions: Motion[] = [];
  const kit = {
    act, body, three: THREE, ...wardrobe(act),
    lamps: skin.lamps,
    /** How far it is worn through, for a body made `ragged`: 0 whole, 1 gone. */
    thin: skin.thin,
    /** And the hole in it: where, and how wide. */
    hole: skin.hole,
    /** How tall it stands, as a share of its place; how wide it may be, and how far over the water it floats, in its own heights. */
    tall: 1, wide: 1.34, float: 0,
    /** How much of a blow's flash it takes: little, for one a blow does little to. */
    tough: 1,
    /** Made to fill its place both ways: the wide ones are drawn in, not made smaller. */
    fills: false,
    /** What it is told where the fight says nothing: how it looks as its place is measured, and in a picture of it alone. */
    rest: { health: 1, next0: 1 } as Tells,
    tie: null as Tie | null,
    /** How far over its place it holds itself, for one that leaves the water; its stance says it. */
    lift: 0,
    wades: false, halos: 4,
    /** Which way it stands, a quarter turned to Pip, and how it sways. */
    stance: ((now: Now) => {
      const { time, strike, hit } = now;
      body.rotation.set(0.055 * sin(time * 1.7) - 0.16 * strike, -0.31 + 0.045 * sin(time * 1.4) - 0.16 * strike, 0.025 * sin(time * 2) - hit * 0.16);
    }) as Motion,
    joint(parent: Part, x: number, y: number, z: number): Part {
      const part = new Part();
      parts.push(part);
      part.position.set(x, y, z);
      parent.add(part);
      return part;
    },
    /** A joint whose shapes are a clear skin, over what lies in it. */
    glass(parent: Part, x: number, y: number, z: number): Part {
      const part = kit.joint(parent, x, y, z);
      part.glassy = true;
      return part;
    },
    /** A joint left out when its place is measured: a chain that runs off to another. */
    reach(parent: Part, x: number, y: number, z: number): Part {
      const part = kit.joint(parent, x, y, z);
      loose.add(part);
      return part;
    },
    moves(motion: Motion): void { motions.push(motion); },
    /** Two slit eyes on ink, a brass brow over each; `brow` tips the brows: 1 angry, -1 afraid. */
    gaze(parent: Part, y: number, z: number, gap: number, size: number, more: { readonly brow?: number; readonly x?: number; readonly light?: Finish; readonly lid?: Finish; readonly shut?: (now: Now) => number } = {}): Part {
      const { brow = 1, x = 0, light = kit.light, lid = gold } = more, eyes = kit.joint(parent, x, y, z);
      for (const side of sides) {
        const left = side * gap, tilt = side * 0.32 * brow;
        parent.oval(ink, x + left, y, z, size * 1.48, size * 0.93, 2.4, tilt);
        eyes.oval(light, left, 0, 2, size, size * 0.56, 1.5, tilt);
        eyes.oval(ink, left - size * 0.22, 0, 3.45, size * 0.19, size * 0.49, 0.65);
        eyes.oval(lit(fire, EYES), left - size * 0.32, size * 0.23, 4.1, size * 0.1);
        parent.oval(lid, x + left, y + size * 0.74, z + 2, size * 1.44, size * 0.11 + 0.1, 1, side * 0.36 * brow);
      }
      motions.push((now) => {
        const open = (1 - 0.89 * blink(now.time, gap) * (1 - now.strike)) * (1 - 0.92 * clamp(now.hit * 1.3)) + 0.22 * now.strike;
        eyes.scale.y = max(0.06, open * (1 - (more.shut?.(now) ?? 0)) * (1 - 0.9 * now.tell("fallen")));
      });
      return eyes;
    },
    /** One round eye that looks about: the lit iris, its pupil and its lids. */
    orb(parent: Part, x: number, y: number, z: number, size: number, more: { readonly light?: Finish; readonly slit?: number; readonly shut?: (now: Now) => number } = {}): Part {
      const { light = kit.light, slit = 0.34 } = more, eye = kit.joint(parent, x, y, z), pupil = kit.joint(eye, 0, 0, size * 0.42);
      parent.oval(ink, x, y, z, size * 1.3, size * 1.3, size * 0.4);
      eye.oval(light, 0, 0, size * 0.2, size, size, size * 0.36);
      pupil.oval(ink, 0, 0, size * 0.08, size * slit, size * 0.72, size * 0.14);
      pupil.oval(lit(fire, EYES), -size * 0.3, size * 0.34, size * 0.14, size * 0.14);
      motions.push((now) => {
        const { time, strike, hit } = now;
        eye.scale.y = max(0.06, (1 - 0.92 * blink(time, x) * (1 - strike)) * (1 - 0.88 * clamp(hit * 1.3)) * (1 - (more.shut?.(now) ?? 0)) * (1 - 0.9 * now.tell("fallen")));
        pupil.position.x = -size * (0.16 + 0.1 * sin(time * 0.9) + 0.12 * strike);
        pupil.scale.x = 1 - 0.35 * strike;
      });
      return eye;
    },
    /** A small brass bell. */
    chime(parent: Part, x: number, y: number, z: number, size: number): void {
      parent.vessel(gold, x, y, z, ([[0, -0.45], [1, -0.45], [0.98, -0.26], [0.74, -0.06], [0.6, 0.68], [0.4, 0.92], [0, 1]] as const).map(([r, h]) => [r * size, h * size] as const), 20);
      parent.oval(kit.light, x, y - size * 0.63, z, size * 0.34);
      parent.ring(bronze, x, y - size * 0.18, z, size * 0.86, size * 0.08, true);
    },
    /** A chain's links along a path, every other one turned on its edge. */
    chain(parent: Part, paint: Paint, path: (t: number) => P3, links: number, size: number, wire = size * 0.26): void {
      times(links, (i) => {
        const [x, y, z] = path((i + 0.5) / links), [ax, ay] = path(i / links), [bx, by] = path((i + 1) / links);
        parent.shape(new THREE.TorusGeometry(size * 0.62, wire, 6, 14).scale(1.45, 1, 1).rotateX(i % 2 ? PI / 2.4 : 0).rotateZ(Math.atan2(by - ay, bx - ax)).translate(x, y, z), paint);
      });
    },
  };
  return Object.assign(kit, { skin, parts, motions, loose });
}

const REST: Tells = {};

/**
 * How brightly a foe's lights flare, `ms` after a blow of its landed: a flash of 120 ms at the hit and no more. They
 * burned all the way out and home, and hid every face that struck behind a white glare (filmed 2026-12-23).
 */
export const flareAt = (ms: number): number => (ms < 0 || ms >= FLARE_MS ? 0 : min(1, 0.4 + ms / 34) * (1 - ramp(ms, 40, FLARE_MS)));
export const FLARE_MS = 120;

/** How far into its move a foe is: back, then the blow, held up a little between two of them, then home. */
function phase(act: Act | null | undefined): Pick<Now, "wind" | "strike" | "blow"> {
  if (act == null) return { wind: 0, strike: 0, blow: 0 };
  const { at, blows: { landed, of, next } } = act;
  const between = landed > 0 && landed < of ? 0.32 + 0.68 * Math.abs(cos(PI * next)) : 1;
  return { wind: ramp(at, 0, 0.26) * (1 - ramp(at, 0.32, 0.48)), strike: ramp(at, 0.32, 0.5) * (1 - ramp(at, 0.56, 0.92)) * between, blow: landed < of && next >= 0.5 ? landed : max(0, landed - 1) };
}

/** `ragged`: a body that can be worn through; `inside`: one whose shapes are seen from within as well. */
export function assemble(key: string, act: number, build: Build, options: { readonly ragged?: boolean; readonly inside?: boolean } = {}): Model {
  const kit = makeKit(act, { ragged: options.ragged ?? false, inside: options.inside ?? false });
  const { body, skin, parts, motions, loose } = kit;
  const root = new THREE.Group(), rig = new THREE.Group(), slump = new THREE.Group();
  let foot = 0;
  root.name = key;
  root.add(rig);
  rig.add(slump);
  slump.add(body);
  build(kit);
  for (const part of parts) part.bake(part.glassy ? skin.glass() : skin.material);
  const animate: Model["animate"] = (time, attack, hit, move, tells = REST) => {
    // A fight tells every body its health, and leaves out a rule that is over.
    const { wind, strike, blow } = phase(move), rest = tells.health === undefined ? kit.rest : REST, tell = (name: Tell) => tells[name] ?? rest[name] ?? 0;
    const now: Now = { time, wind, strike: max(attack, strike), flares: tell("flares"), blow, hit, move: move == null ? -1 : Number(/_(\d+)$/.exec(move.name)?.[1] ?? -1), to: [(move?.to?.across ?? -1.6) / rig.scale.x, (move?.to?.up ?? 0) / rig.scale.x], hatch: move?.name.endsWith("_opens") === true ? move.at : 0, tell };
    skin.lamps[0] = 1 + 0.15 * sin(time * 3) + now.flares * 1.6;
    skin.lamps[EYES] = (1 + 0.15 * sin(time * 3) + now.flares * 1.2) * (1 - tell("fallen"));
    skin.flash.value = hit * 0.86 * kit.tough;
    skin.clock.value = time;
    kit.stance(now);
    for (const motion of motions) motion(now);
    // Felled with its last move still to make: it is on its knees, its eyes nearly out, until it rises to make it.
    const down = tell("down") * (1 - 0.7 * max(wind, now.strike)), low = 1 - 0.36 * down;
    // One just out of its egg is as small as the egg was, and as high up.
    const born = move?.name.endsWith("_hatches") === true ? max(0.02, ramp(move.at, 0.12, 0.62)) : 1;
    slump.scale.set((1 + 0.06 * down) * born, low * born, born);
    slump.position.y = foot * (1 - low * born) + 26 * (1 - born);
    slump.rotation.z = -0.13 * down;
    skin.lamps[EYES]! *= 1 - 0.75 * down;
  };
  animate(0, 0, 0);
  for (const part of loose) part.visible = false;
  const box = new THREE.Box3(), one = new THREE.Box3();
  body.updateWorldMatrix(true, true);
  body.traverse((node) => {
    if (!(node instanceof THREE.Mesh) || [...loose].some((l) => { let n: THREE.Object3D | null = node; while (n !== null && n !== l) n = n.parent; return n === l; })) return;
    box.union(one.setFromObject(node, true));
  });
  for (const part of loose) part.visible = true;
  const size = box.getSize(new THREE.Vector3()), k = min(kit.tall / size.y, kit.wide / size.x);
  if (kit.fills) rig.scale.set(k, kit.tall / size.y, kit.tall / size.y);
  else rig.scale.setScalar(k);
  box.getCenter(rig.position).multiply(rig.scale).negate();
  // It stands on the water, or floats over it, however small it is.
  rig.position.y = -0.5 + kit.float - box.min.y * rig.scale.y;
  foot = box.min.y;
  return { root, animate, plays: (name) => name.startsWith(`${key}_`), lamps: skin.lamps, line: skin.line, wades: kit.wades, halos: kit.halos, tie: kit.tie, lifted: () => kit.lift * rig.scale.y };
}
