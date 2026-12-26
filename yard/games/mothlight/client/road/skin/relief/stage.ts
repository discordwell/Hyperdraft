// The chart as a sea seen from high up (ground.ts, land.ts, water.ts, things.ts). One stage of it is kept, on a canvas of its
// own that goes from one chart to the next: a new act or a new run is a new coast on it.

import * as THREE from "three";
import type { Point } from "../chart.ts";
import { landOf, landRolls } from "../chart.ts";
import type { Model } from "../../../skin/foes/kit.ts";
import { DEEP, LOOK, MOON, TALL, groundOf } from "./ground.ts";
import type { Land } from "./land.ts";
import { makeLand, onGround } from "./land.ts";
import { farTower } from "../../../skin/shores.ts";
import { modelOf, thingOf } from "./things.ts";
import type { Shared } from "./water.ts";
import { LAMPS, SEA, groundMap, makeGlows, makeNight, makeWater, sheet } from "./water.ts";

/** What stays as it is through an act: the page's size in its own px, the points its land keeps clear of, and its beacon. */
export type Coast = { readonly key: string; readonly act: number; readonly seed: number; readonly w: number; readonly h: number; readonly keep: readonly Point[]; readonly beacon: Point; /** How high the beacon stands on the page. */ readonly tall: number; /** The beacons lit in the acts before. */ readonly far: readonly Point[] };
/** A stop: `gone`, its lamp burns; `off`, nobody sails there any more. `size`: a mark's, in px. `up`: pointed at. */
export type StopSeen = { readonly id: string; readonly kind: string; readonly at: Point; readonly size: number; readonly is: "gone" | "on" | "off"; /** It can be sailed to now. */ readonly next: boolean; readonly up: boolean };
/** What changes on it. `sweep`: how far the beam of the beacon just lit has gone round, 0 to 1; null for a dark one. */
export type Seen = { readonly stops: readonly StopSeen[]; readonly pip: Point; readonly lit: boolean; readonly reach: number; readonly pool: number; readonly sweep: number | null };

/** From where to where the beam goes round, clockwise on the page from the right: from under it, over all the chart, to over it. */
const BEAM = { from: (62 * Math.PI) / 180, over: (214 * Math.PI) / 180 } as const;
const WARM = new THREE.Color("#ffb45a"), LAMP = new THREE.Color("#ffd58a");
/** How far from every stop and course what stands along the shores keeps: `keep` has a point every so often on them. */
const clearOf = (keep: readonly Point[]) => (p: Point, by: number): boolean => keep.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > by);

function makeBeam(w: number, h: number, shared: Shared, from: THREE.Vector2) {
  const angle = { value: 0 }, power = { value: 0 };
  const skin = new THREE.ShaderMaterial({
    uniforms: { ...shared, from: { value: from }, angle, power }, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 page; void main() { page = vec2(position.x, position.z * ${DEEP.toFixed(5)}); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: /* glsl */ `varying vec2 page; uniform vec2 from; uniform float angle, power;
      void main() {
        vec2 e = page - from; float far = length(e), off = mod(atan(e.y, e.x) - angle + 3.14159, 6.28318) - 3.14159;
        float beam = exp(-off * off / .0062) * (.34 + .66 * exp(-far / 620.)), trail = smoothstep(-.9, 0., off) * step(off, 0.) * .16 * exp(-far / 900.), heart = .5 * exp(-far * far / 900.) + .16 * exp(-far / 80.);
        gl_FragColor = vec4(vec3(1., .74, .38) * power * (beam * .8 + trail + heart), 1.);
        #include <colorspace_fragment>
      }`,
  });
  return { mesh: new THREE.Mesh(sheet(w, h), skin), angle, power };
}

type Made = {
  readonly coast: Coast; readonly land: Land; readonly over: THREE.Group; readonly under: THREE.Group; readonly water: ReturnType<typeof makeWater>; readonly night: THREE.Mesh; readonly beam: ReturnType<typeof makeBeam>; readonly lampAt: THREE.Vector3; readonly shared: Shared; readonly map: THREE.DataTexture;
};

function buildSet(coast: Coast, mirror: { value: THREE.Texture | null }): Made {
  const { act, seed, w, h, keep, beacon, tall, far } = coast, foot: Point = { x: beacon.x + 6, y: beacon.y + 30 }, high = tall / TALL;
  // The beacons lit before this one, far behind.
  const towers = far.map((p) => { const it = farTower(); it.scale.setScalar(tall / 19); it.position.copy(onGround(p)); return it; });
  const land = landOf(act, w, h, keep, beacon, seed, landRolls(act, seed));
  const ground = groundOf(act, seed, w, h, land, [{ at: foot, wide: high * 0.05, high, level: { r: high * 0.16, y: 15 } }]), map = groundMap(ground);
  const shared: Shared = { time: { value: 0 }, pip: { value: new THREE.Vector2() }, pool: { value: 200 }, reach: { value: 300 }, lit: { value: 0 }, dawn: { value: new THREE.Vector4(0, 0, 0, BEAM.from) } };
  const made = makeLand(act, seed, w, h, ground, { at: foot, high: high * 0.84 }, clearOf(keep)), lampAt = made.beacon.root.localToWorld(made.beacon.lamp.clone());
  made.beacon.root.updateMatrixWorld(true);
  lampAt.copy(made.beacon.lamp).applyMatrix4(made.beacon.root.matrixWorld);
  const on = new THREE.Vector2(lampAt.x, lampAt.z * DEEP - lampAt.y * TALL), over = new THREE.Group(), under = new THREE.Group();
  shared.dawn.value.set(on.x, on.y, 0, BEAM.from);
  over.add(made.root, ...towers);
  return { coast, land: made, over, under, water: makeWater(act, w, h, ground, map, shared, mirror), night: makeNight(act, w, h, shared), beam: makeBeam(w, h, shared, on), lampAt, shared, map };
}

/** Lets go of what was made for a coast nobody sails any more. */
function letGo(set: Made): void {
  set.map.dispose();
  for (const root of [set.over, set.water.mesh, set.night, set.beam.mesh]) root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.dispose();
    for (const m of [o.material].flat() as THREE.Material[]) m.dispose();
  });
}

type Piece = { readonly root: THREE.Object3D; readonly from: Model; readonly nodes: readonly (readonly [THREE.Object3D, THREE.Object3D])[]; /** How far it is up out of the water, 0 to 1, and how far pointed at. */ up: number; near: number; is: StopSeen["is"]; readonly kind: string };
/** A stop's own body: the kind's, moved as that is. */
function pieceOf(kind: string, is: StopSeen["is"]): Piece {
  const from = modelOf(is === "gone" ? "lamp" : kind, is === "off"), root = from.root.clone(true), a: THREE.Object3D[] = [], b: THREE.Object3D[] = [];
  from.root.traverse((o) => a.push(o));
  root.traverse((o) => b.push(o));
  return { root, from, nodes: a.map((o, i) => [o, b[i]!] as const).filter(([o]) => !(o instanceof THREE.Mesh)), up: 1, near: 0, is, kind };
}

export type ChartStage = {
  readonly canvas: HTMLCanvasElement;
  /** Makes a coast that is come to later; what is seen stays. */
  ready(coast: Coast): Promise<void>;
  /** This coast is the one seen from here on. */
  coast(coast: Coast): void;
  set(seen: Seen, still: boolean): void;
  /** Where Pip is, if he is under way. */
  goes(pip: Point): void;
  sweep(k: number): void;
  size(w: number, h: number, sharp: number): void;
  /** One picture, `ms` on its own clock. */
  draw(ms: number): void;
  /** A stop's thing by itself, `px` square, as a picture's address. */
  portrait(kind: string, px: number): string;
};

export function makeChartStage(): ChartStage {
  const canvas = document.createElement("canvas");
  // The page that comes takes a copy of what it shows (turning.ts, `copyOf`).
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  renderer.autoClear = false;
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 6000), world = new THREE.Scene(), stops = new THREE.Scene(), air = new THREE.Scene(), veil = new THREE.Scene();
  const below = new THREE.WebGLRenderTarget(2, 2, { samples: 0 }), mirror: { value: THREE.Texture | null } = { value: below.texture };
  const lights = (to: THREE.Scene, moon: number, sky: number) => {
    const m = new THREE.DirectionalLight("#dfeaff", moon), s = new THREE.HemisphereLight("#a9c8ff", "#16243c", sky), front = new THREE.DirectionalLight("#b9d4ff", 0.5), l = new THREE.PointLight(WARM.clone(), 0, 0, 0);
    m.position.set(MOON.x, MOON.up, MOON.y / DEEP);
    front.position.set(0.1, DEEP, TALL);
    to.add(m, s, front, l);
    return { m, s, front, l };
  };
  const onLand = lights(world, 3.4, 1.1), onStops = lights(stops, 2.6, 1.15), glows = makeGlows(96);
  air.add(glows.mesh);
  const sets = new Map<string, Made>(), pieces = new Map<string, Piece>();
  let now: Made | null = null, seen: Seen | null = null, last = 0, sweeps: number | null = null;
  const pip = new THREE.Vector2();
  const ink = new THREE.Color();

  function place(piece: Piece, stop: StopSeen, time: number, i: number): void {
    const { size, lean } = { size: thingOf(piece.is === "gone" ? "lamp" : piece.kind).size, lean: 0 }, k = (stop.size * size * (1 + 0.16 * piece.near)) / 0.86, { root } = piece;
    const bob = 1.6 * Math.sin(time * 1.15 + i * 1.9), sunk = piece.is === "off" ? 0.3 : 0;
    root.scale.setScalar(k);
    // Its middle stands over the stop's own point, as the mark did.
    root.position.copy(onGround({ x: stop.at.x, y: stop.at.y + stop.size * 0.36 }, k * (0.5 - sunk - (1 - piece.up) * 1.1) + bob + piece.near * 5));
    root.rotation.set(0, 0, lean + 0.03 * Math.sin(time * 0.9 + i * 2.7));
    for (const [a, b] of piece.nodes) if (b !== root) { b.position.copy(a.position); b.quaternion.copy(a.quaternion); b.scale.copy(a.scale); b.visible = a.visible; }
  }

  function light(time: number, set: Made, at: Seen): void {
    const { water, land, lampAt } = set, all: { x: number; y: number; reach: number; power: number; r: number; g: number; b: number }[] = [];
    glows.clear();
    const burns = (p: THREE.Vector3, reach: number, power: number, color: THREE.Color, seed: number, air_ = 1): void => {
      const f = power * (0.93 + 0.07 * Math.sin(time * 7.3 + seed * 3.1) * Math.sin(time * 3.7 + seed));
      glows.add(p, reach * 0.62, color, f * 0.62 * air_);
      all.push({ x: p.x, y: p.z * DEEP, reach, power: f, r: color.r, g: color.g, b: color.b });
    };
    for (const s of at.stops) {
      const piece = pieces.get(s.id)!, glow = thingOf(s.is === "gone" ? "lamp" : s.kind).glow;
      if (s.is === "off" || glow === undefined) continue;
      const k = (s.size / 54) * (1 + 0.3 * piece.near);
      burns(piece.root.position.clone().add(new THREE.Vector3(0, glow.up * s.size, 4)), glow.reach * k, glow.power * piece.up * (1 + 0.4 * piece.near), ink.set(glow.ink).clone(), s.at.x);
    }
    for (const p of set.coast.far) burns(onGround(p, (3.4 * set.coast.tall) / 19), 74, 0.8, LAMP, p.y);
    const lit = sweeps === null ? 0 : Math.min(1, sweeps * 8);
    if (lit > 0) burns(lampAt, 210, 0.62 * lit, LAMP, 2, 0.8);
    land.lamps.forEach((l, i) => burns(l.at, l.reach, l.power, l.color, i * 5.3, 0.8));
    glows.done();
    const n = Math.min(LAMPS, all.length);
    for (let i = 0; i < n; i++) { const l = all[i]!; water.uniforms.lampAt.value[i]!.set(l.x, l.y, l.reach, l.power); water.uniforms.lampInk.value[i]!.set(l.r, l.g, l.b); }
    water.uniforms.lamps.value = n;
    const next = at.stops.filter((s) => s.next);
    water.uniforms.rings.value.forEach((r, i) => { const s = next[i]; if (s === undefined) r.w = 0; else r.set(s.at.x, s.at.y + s.size * 0.4, s.size * (0.86 + 0.1 * pieces.get(s.id)!.near), 0.75 + 0.45 * pieces.get(s.id)!.near + 0.12 * Math.sin(time * 2.4)); });
  }

  const flips = (by: 1 | -1, set: Made): void => {
    set.over.scale.y = by;
    for (const { root } of pieces.values()) { root.scale.y = by * Math.abs(root.scale.y); root.position.y *= -1; root.rotation.z *= -1; }
    for (const { m, s, front, l } of [onLand, onStops]) for (const o of [m, s, front, l]) o.position.y *= -1;
  };

  function made(coast: Coast): Made {
    let set = sets.get(coast.key);
    if (set !== undefined) return set;
    sets.set(coast.key, (set = buildSet(coast, mirror)));
    // The chart that is seen and the one that is next; more are of runs that are over.
    if (sets.size > 2) { const [key, old] = [...sets].find(([, s]) => s !== now && s !== set)!; sets.delete(key); letGo(old); }
    return set;
  }

  function portrait(kind: string, px: number): string {
    const target = new THREE.WebGLRenderTarget(px, px, { samples: 4 }), alone = new THREE.Scene(), eye = new THREE.OrthographicCamera(-0.62, 0.62, 0.62, -0.62, 0.1, 20), it = modelOf(kind, false), raw = new Uint8Array(px * px * 4);
    lights(alone, 2.6, 1.3);
    it.animate(0, 0, 0);
    alone.add(it.root.clone(true));
    eye.position.set(0, 10 * DEEP, 10 * TALL);
    eye.lookAt(0, 0.02, 0);
    renderer.setRenderTarget(target);
    renderer.setClearAlpha(0);
    renderer.clear();
    renderer.render(alone, eye);
    renderer.readRenderTargetPixels(target, 0, 0, px, px, raw);
    renderer.setRenderTarget(null);
    renderer.setClearAlpha(1);
    target.dispose();
    // It is read back at once, so it is painted in the page's own memory: on the graphics card the page would wait for all the card has to do.
    const out = document.createElement("canvas"), pen = out.getContext("2d", { willReadFrequently: true })!, image = new ImageData(px, px), seen = (n: number): number => 255 * (n <= 0.0031308 ? 12.92 * n : 1.055 * n ** (1 / 2.4) - 0.055);
    out.width = out.height = px;
    // The card's rows run upwards, its colours are light itself, and they are thinned at an edge.
    for (let i = 0; i < px * px; i++) {
      const from = ((px - 1 - Math.floor(i / px)) * px + (i % px)) * 4, a = raw[from + 3]!;
      if (a > 0) { for (let c = 0; c < 3; c++) image.data[i * 4 + c] = seen(Math.min(1, raw[from + c]! / a)); image.data[i * 4 + 3] = a; }
    }
    pen.putImageData(image, 0, 0);
    return out.toDataURL();
  }

  return {
    canvas,
    portrait,
    async ready(coast) {
      if (sets.has(coast.key)) return;
      const set = made(coast), bodies = new THREE.Group();
      for (const kind of ["fight", "hard", "cove", "shop", "dark", "lamp"]) { await new Promise((then) => setTimeout(then, 30)); bodies.add(modelOf(kind, false).root); }
      // Their paint is mixed on the graphics card's own time.
      await Promise.all([renderer.compileAsync(set.over, camera, world), renderer.compileAsync(set.water.mesh, camera, world), renderer.compileAsync(new THREE.Group().add(set.night.clone(), set.beam.mesh.clone()), camera, veil), renderer.compileAsync(bodies, camera, stops), renderer.compileAsync(air, camera)]);
    },
    coast(coast) {
      if (now?.coast.key === coast.key) return;
      const set = made(coast);
      if (now !== null) { world.remove(now.over, now.water.mesh); veil.remove(now.night, now.beam.mesh); }
      now = set;
      world.add(set.over, set.water.mesh);
      veil.add(set.night, set.beam.mesh);
      const { w, h, act } = coast, at = onGround({ x: w / 2, y: h / 2 });
      Object.assign(camera, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 });
      camera.position.set(at.x, Math.sin(LOOK) * 2600, at.z + Math.cos(LOOK) * 2600);
      camera.lookAt(at);
      camera.updateProjectionMatrix();
      onLand.m.color.set(SEA[act]!.moon);
      // The choir's stone and the sound's iron are dark: more of the sky's own light falls on their near side.
      onLand.front.intensity = [0.5, 1.5, 0.9][act - 1]!;
      renderer.setClearColor(SEA[act]!.deep, 1);
      for (const p of pieces.values()) stops.remove(p.root);
      pieces.clear();
    },
    set(next, still) {
      const first = pieces.size === 0;
      for (const [id, p] of pieces) if (!next.stops.some((s) => s.id === id)) { stops.remove(p.root); pieces.delete(id); }
      for (const s of next.stops) {
        const was = pieces.get(s.id);
        if (was !== undefined && was.is === s.is && was.kind === s.kind) continue;
        if (was !== undefined) stops.remove(was.root);
        const it = pieceOf(s.kind, s.is);
        // One that has just become another comes up out of the water.
        if (!first && !still) it.up = 0;
        pieces.set(s.id, it);
        stops.add(it.root);
      }
      seen = next;
      sweeps = next.sweep;
      pip.set(next.pip.x, next.pip.y);
    },
    goes(p) { pip.set(p.x, p.y); },
    sweep(k) { sweeps = k; },
    size(w, h, sharp) {
      renderer.setPixelRatio(sharp);
      renderer.setSize(w, h, false);
      below.setSize(Math.max(2, Math.round((w * sharp) / 2)), Math.max(2, Math.round((h * sharp) / 2)));
      now?.water.uniforms.size.value.set(w * sharp, h * sharp);
    },
    draw(ms) {
      if (now === null || seen === null) return;
      const time = ms / 1000, dt = Math.min(0.1, Math.max(0, time - last)), set = now, { shared, water } = set;
      last = time;
      water.uniforms.size.value.set(canvas.width, canvas.height);
      const near = (from: number, to: number, by: number): number => (dt === 0 ? to : from + (to - from) * (1 - Math.exp(-dt * by)));
      shared.time.value = time;
      shared.pip.value.copy(pip);
      shared.lit.value = near(shared.lit.value, seen.lit ? 1 : 0, 6);
      shared.pool.value = seen.pool;
      shared.reach.value = seen.reach;
      const turned = sweeps === null ? 0 : sweeps * sweeps * (3 - 2 * sweeps) * BEAM.over;
      shared.dawn.value.z = turned;
      set.beam.mesh.visible = sweeps !== null;
      set.beam.angle.value = BEAM.from + turned;
      set.beam.power.value = sweeps === null ? 0 : Math.min(1, sweeps * 7);
      set.land.beacon.light(sweeps === null ? 0 : 0.55 * Math.min(1, sweeps * 8), sweeps === null ? 0 : Math.min(1, sweeps * 3), 1);
      set.land.beacon.bob(time);
      for (const { it, seed, by } of set.land.bobs) { it.position.y = by * Math.sin(time * 1.2 + seed); it.rotation.z = 0.06 * Math.sin(time * 0.9 + seed * 2); }
      for (const l of [onLand.l, onStops.l]) { l.position.copy(onGround({ x: pip.x, y: pip.y + 10 }, 60)); l.distance = seen.pool * 1.5; l.decay = 1; l.intensity = shared.lit.value * 260; }
      const kinds = new Set<Model>();
      seen.stops.forEach((s, i) => {
        const p = pieces.get(s.id)!;
        p.up = near(p.up, 1, 7);
        p.near = near(p.near, s.up ? 1 : 0, 12);
        if (!kinds.has(p.from)) { kinds.add(p.from); p.from.animate(time, 0, 0); }
        place(p, s, time, i);
      });
      light(time, set, seen);
      // What stands over the water, upside down under it.
      flips(-1, set);
      water.mesh.visible = false;
      renderer.setRenderTarget(below);
      renderer.setClearAlpha(0);
      renderer.clear();
      renderer.render(world, camera);
      renderer.render(stops, camera);
      renderer.setRenderTarget(null);
      renderer.setClearAlpha(1);
      flips(1, set);
      water.mesh.visible = true;
      renderer.clear();
      renderer.render(world, camera);
      renderer.render(veil, camera);
      renderer.clearDepth();
      renderer.render(stops, camera);
      renderer.render(air, camera);
    },
  };
}
