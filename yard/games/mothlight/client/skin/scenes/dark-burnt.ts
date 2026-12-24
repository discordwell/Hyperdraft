// The Burnt Boat: from down in her hull, that is black ribs and what is left of her planks, with the moon standing behind
// her stem. Her floor still glows and is what all of it is lit by; the strongbox stands in it, whole, and Pip sits over
// it on the stump of a beam with his lantern let down.

import * as THREE from "three";
import { LIGHT } from "../night.ts";
import type { Pose, V3 } from "../poses.ts";
import { smoke } from "./cove-air.ts";
import { Heap, PI, TAU, abs, clamp, cos, exp, floor, max, min, mix, ramp, sin, times } from "./cove-stuff.ts";
import type { Stuff } from "./cove-stuff.ts";
import { town } from "./dark-moths.ts";
import type { Making, Now, Scene } from "./scene.ts";

/** Half as wide as she is at the rail, and how high that is, from the bow (z -4.6) back to us. */
const BOW = -4.6, NEAR = 4.3;
const wide = (z: number): number => { const k = clamp((0.4 - z) / (0.4 - BOW)); return 2.12 * max(0.02, 1 - k ** 2.3) ** 0.72; };
const high = (z: number): number => { const k = clamp((0.4 - z) / (0.4 - BOW)); return 2.0 + 0.75 * k ** 2; };
/** A place on her side: `t` from the keel, 0, to the rail, 1; `way` which side; `in_` from her planks inward. */
const on = (z: number, t: number, way: number, in_ = 0): V3 => { const u = 1 - max(0, 1 - t) ** 2.15, slope = 1 - 0.75 * ramp(t, 0.1, 0.8); return [way * max(0, wide(z) * u - in_ * (1 - slope * 0.6)), 0.06 + high(z) * t ** 1.9 + in_ * slope, z]; };

/**
 * What is burnt. The third measure of its grain says how hot it is there, and four times COAL or WOOD over that, which of
 * the three it is: the bed, ash broken over embers that glow through and breathe; a coal, black and plain; or a timber,
 * its fibres still to be seen, checked across.
 */
const CHARRED = /* glsl */ `
  float sort_ = floor((fine.z + .5) * .25), heat = fine.z - sort_ * 4., breath = .76 + .24 * sin(clock * .8 + 9. * knit(vec3(fine.xy * 1.1, clock * .16))), much = heat * breath;
  if (sort_ < .5) {
    float lump = fibre(vec3(fine.xy * 9., 2.)), patch_ = smoothstep(.28, .66, fibre(vec3(fine.xy * 2.1, 9.))), flake = fibre(vec3(fine.xy * 17., 4.));
    diffuseColor.rgb = mix(vec3(.010, .008, .010), vec3(.034, .028, .032), smoothstep(.35, .75, flake));
    much *= (.25 + .95 * patch_) * (.55 + .9 * lump) * (1.25 - .75 * smoothstep(.45, .7, flake)); height = flake * .012;
  } else if (sort_ < 1.5) {
    diffuseColor.rgb = mix(vec3(.009, .008, .012), vec3(.024, .021, .030), fibre(vec3(fine.xy * 2., 2.)));
  } else {
    float line = knit(vec3(fine.x * 3., fine.y * 46., 1.)) * .6 + knit(vec3(fine.x * 1.4, fine.y * 15., 5.)) * .4, along = fine.x * 7. + 1.6 * knit(vec3(fine.y * 9., fine.x * .7, 3.)), lane = floor(fine.y * 9.), at_ = abs(fract(along + .37 * lane) - .5) * 2.;
    float check = smoothstep(.93, 1., at_) * SEEN(14.) * step(.3, hash3(vec3(floor(along + .37 * lane), lane, 1.)));
    diffuseColor.rgb = mix(vec3(.006, .004, .006), vec3(.034, .021, .019), line) * (1. - .7 * check) * (.7 + .6 * knit(vec3(fine.xy * 1.2, 8.)));
    much = much * (.7 + .6 * line) + check * min(heat * 1.4, .5) * breath; height = line * .003;
  }
  diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.42, .018, .005), mix(vec3(1., .17, .02), vec3(1., .56, .16), smoothstep(.70, 1.2, much)), smoothstep(.30, .85, much)), smoothstep(.20, .46, much));
`;
const COAL = 4, WOOD = 8;
const char: Stuff = { color: "#000000", of: "ground", rough: 1, glow: 1.25 };
/** How hot it is by where it lies: the bed is hottest round the box and behind it. */
const heatAt = (x: number, z: number): number => (1 - 0.6 * ramp(x, 1.1, 2)) * (1.05 * exp(-((x / 0.95) ** 2)) * exp(-(((z - 0.2) / 1.7) ** 2)) + 0.52 * exp(-((x / 1.25) ** 2) - ((z - 2.3) / 0.8) ** 2));

/** Her floor: embers under ash, and over them the coals. */
function bed({ put, stuff }: Making): void {
  const heap = new Heap();
  heap.sheet(char, 40, 40, (u, v): V3 => { const z = mix(-3.4, 4.2, v), k = mix(-1, 1, u), t = abs(k) * 0.44, [x, y] = on(z, t, Math.sign(k) || 1); return [x, y + 0.05 + 0.10 * (1 - k * k) + 0.028 * sin(x * 7 + z * 3) * sin(z * 6 - x * 2), z]; }, (x, _y, z) => [x, z, 1.35 * heatAt(x, z)]);
  put(heap, { near: true, casts: false, of: stuff({ ground: CHARRED }) });
}
const coals = (few: number, n: number) => ({ put, stuff, roll }: Making): void => {
  const heap = new Heap();
  times(n, (i) => {
    const near = i < few, z = near ? mix(1.85, 3.5, roll()) : mix(-3.0, 1.9, roll() ** 0.8), k = (roll() * 2 - 1) * (near ? 0.8 : 1), t = abs(k) * 0.42, [x, y] = on(z, t, Math.sign(k) || 1), r = 0.045 + (near ? 0.095 : 0.075) * roll() ** 1.4;
    // None in the box.
    if (abs(x) < 0.62 && z > 0.72 && z < 1.72) return;
    const g = new THREE.IcosahedronGeometry(1, 0), p = g.getAttribute("position"), h = heatAt(x, z) * (0.55 + 0.7 * roll());
    times(p.count, (n) => { const a = p.getX(n), b = p.getY(n), c = p.getZ(n), f = 1 + 0.22 * sin(a * 5 + i) + 0.18 * sin(b * 7 + i * 1.7) + 0.16 * sin(c * 6 + i * 2.3); p.setXYZ(n, a * f, b * f * 0.78, c * f); });
    g.rotateX(roll() * 3).rotateY(roll() * 6).computeVertexNormals();
    // Red under it, where it lies on the rest, and grey above.
    heap.within([x, y + 0.13 + 0.10 * (1 - k * k) + r * 0.3, z], [0, 0, 0], r).add(g, char, (a, b, c) => [a * 0.3 + i, c * 0.3 + b * 0.2, COAL + 1.2 * h * ramp(b, 0.25, -0.65)]);
  });
  put(heap, { near: true, casts: false, of: stuff({ ground: CHARRED }) });
};

/** Her frames: where each stands, and how far up it is left on each side. */
const FRAMES: readonly (readonly [z: number, left: number, right: number])[] = [[-3.9, 1.0, 0.92], [-3.1, 1.08, 0.8], [-2.25, 0.86, 1.04], [-1.35, 1.1, 0.7], [-0.45, 0.94, 1.06], [0.55, 1.1, 0.78], [1.6, 0.8, 0.98], [2.75, 1.0, 0.9]];
const ribs = (from: number, to: number) => ({ put, stuff }: Making): void => {
  const heap = new Heap();
  FRAMES.slice(from, to).forEach(([z, left, right], n) => { for (const [way, top] of [[-1, left], [1, right]] as const) {
    const i = n + from, rows = 30, seed = i * 2.7 + way, r = 0.088;
    heap.sheet(char, 12, rows, (u, v): V3 => {
      const t = mix(0.05, top, v), a = u * TAU, [x, y] = on(z, t, way, 0.12), [x1, y1] = on(z, t + 0.02, way, 0.12), d = Math.hypot(x1 - x, y1 - y) || 1, nx = -(y1 - y) / d, ny = (x1 - x) / d;
      // Four sided, its corners worn, and burnt to a point that is no longer in the middle of it.
      const c = cos(a), s = sin(a), box = 1 / max(abs(c), abs(s)) ** 0.75, end = ramp(v, 0.8, 1), k = r * (1.15 - 0.4 * v) * (1 - 0.95 * end ** 1.5) * (1 + 0.09 * sin(v * 37 + a * 2 + seed) + 0.07 * sin(v * 19 + seed * 3)), jag = 0.014 * end * sin(a * 3 + seed);
      return [x + nx * c * k * box + jag * nx, y + ny * c * k * box + 0.13 * end * abs(sin(a * 1.5 + seed)), z + s * k * box * 1.25];
    }, (x, y, zz, u, v) => { const inner = max(0, cos(u * TAU) * -way); return [v * 2.6 + i, u * 0.7, WOOD + 0.95 * exp(-(((1 - v) / 0.06) ** 2)) * (top < 1.02 ? 1 : 0.4) + 0.62 * heatAt(x * 0.75, zz) * exp(-max(0, y - 0.35) * 1.9) * (0.45 + 0.55 * inner)]; }, true);
  } });
  put(heap, { near: true, of: stuff({ ground: CHARRED }) });
};
/** The stem they all run to, dark before the moon; and the beam Pip has, broken off and still red at its end. */
const PERCH: V3 = [-1.06, 1.42, 0.86];
function timbers({ put, stuff }: Making): void {
  const heap = new Heap();
  const bar = (points: readonly V3[], r: number, flat: number, heat: (t: number) => number, seed: number) => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), rows = 26, f = curve.computeFrenetFrames(rows), at = Array.from({ length: rows + 1 }, (_, i) => curve.getPointAt(i / rows));
    heap.sheet(char, 12, rows, (u, v): V3 => { const i = Math.round(v * rows), a = u * TAU, c = cos(a), s = sin(a), box = 1 / max(abs(c), abs(s)) ** 0.75, end = ramp(v, 0.86, 1), k = r * box * (1 - 0.7 * end) * (1 + 0.08 * sin(v * 31 + a * 2 + seed)), n = f.normals[i]!, b = f.binormals[i]!, m = at[i]!; return [m.x + k * (c * n.x + flat * s * b.x), m.y + k * (c * n.y + flat * s * b.y), m.z + k * (c * n.z + flat * s * b.z)]; }, (_x, _y, _z, u, v) => [v * 2 + seed, u * 0.6, WOOD + heat(v)], true);
  };
  bar([[0, 0.3, BOW + 0.35], [0.0, 1.3, BOW - 0.05], [0.01, 2.6, BOW - 0.3], [-0.03, 3.9, BOW - 0.36], [0.02, 4.5, BOW - 0.3]], 0.13, 1.3, (t) => 0.7 * exp(-(((1 - t) / 0.03) ** 2)), 3);
  bar([[-2.3, PERCH[1] - 0.16, PERCH[2] - 0.05], [-1.6, PERCH[1] - 0.12, PERCH[2]], [PERCH[0], PERCH[1] - 0.085, PERCH[2] + 0.02], [PERCH[0] + 0.15, PERCH[1] - 0.1, PERCH[2] + 0.02]], 0.085, 1.5, (t) => 0.8 * exp(-(((1 - t) / 0.05) ** 2)), 8);
  put(heap, { near: true, of: stuff({ ground: CHARRED }) });
}
/** Her planks, burnt down to a ragged line that still glows, and here and there one left higher. */
function planks({ put, stuff, roll }: Making): void {
  const heap = new Heap(), stops = [BOW + 0.25, ...FRAMES.map(([z]) => z), NEAR];
  for (let i = 0; i + 1 < stops.length; i++) for (const way of [-1, 1]) {
    const z0 = stops[i]!, z1 = stops[i + 1]!, tops = 5 + floor(roll() * 2.6), side = way < 0 ? 1 : 2, held = i > 0 && i < 8 ? min(FRAMES[i - 1]![side], FRAMES[i]![side]) : 0, spare = roll() < 0.7 && 0.24 + tops * 0.092 < held ? tops + 1 : -1;
    for (let j = 1; j < 10; j++) {
      if (j >= tops && j !== spare) continue;
      const last = j >= tops - 1, t0 = 0.12 + j * 0.092, t1 = t0 + 0.088, seed = roll() * 9;
      heap.sheet(char, last ? floor(30 * (z1 - z0)) : 6, 3, (u, v): V3 => { const z = mix(z0, z1, u), jag = last ? 0.042 * abs(sin(u * 5 + seed)) + 0.022 * abs(sin(u * 17 + seed * 2)) + 0.012 * sin(u * 41 + seed) : 0; return on(z, mix(t1 - jag, t0, v), way, -0.02 + 0.012 * v); }, (x, y, z, u, v) => [z * 0.9 + j * 3.1, v * 0.13 + j, WOOD + (last ? 1.0 * exp(-((v / 0.3) ** 2)) : 0) + 0.55 * heatAt(x * 0.7, z) * exp(-max(0, y - 0.3) * 2.2)]);
    }
  }
  put(heap, { near: true, casts: false, of: stuff({ ground: CHARRED }) });
}

/** The strongbox: iron all over, scorched and shut; it opens as it is dug out. */
const BOX = { x: 0, y: 0.17, z: 1.26, w: 1.16, h: 0.56, d: 0.74 };
function strongbox({ near, stuff, onFrame, light }: Making): void {
  const plate: Stuff = { color: "#8490b0", rough: 0.5, metal: 0.45 }, band: Stuff = { color: "#bcc6dc", rough: 0.4, metal: 0.55 }, rivet: Stuff = { color: "#d6dcea", rough: 0.32, metal: 0.6 }, brass: Stuff = { color: "#d19a4c", rough: 0.3, metal: 0.75 };
  const { w, h, d } = BOX, base = new Heap(), top = new Heap(), all = new THREE.Group(), lid = new THREE.Group(), soot = (tint: string) => (_u: number, _v: number, _x: number, y: number) => new THREE.Color(tint).lerp(new THREE.Color("#1a1620"), 0.75 * ramp(y, -0.02, -h / 2) + 0.1 * sin(y * 40));
  const slab = (heap: Heap, s: Stuff, at: V3, [a, b, c]: V3) => { const g = new THREE.BoxGeometry(a, b, c, 4, 3, 1), p = g.getAttribute("position"), r = min(0.012, c * 0.3); times(p.count, (i) => { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (z > c / 2 - 1e-4 && (abs(x) > a / 2 - 1e-4 || abs(y) > b / 2 - 1e-4)) p.setXYZ(i, x - Math.sign(x) * (abs(x) > a / 2 - 1e-4 ? r : 0), y - Math.sign(y) * (abs(y) > b / 2 - 1e-4 ? r : 0), z); }); g.computeVertexNormals(); heap.add(g.translate(...at), s, undefined, soot(s.color as string)); };
  slab(base, plate, [0, 0, 0], [w, h, d]);
  const f = d / 2 + 0.012, xs = [-w / 2 + 0.06, -0.2, 0.2, w / 2 - 0.06];
  for (const x of xs) slab(base, band, [x, 0, f], [0.115, h + 0.012, 0.03]);
  for (const y of [h / 2 - 0.05, -h / 2 + 0.06]) slab(base, band, [0, y, f + 0.004], [w + 0.03, 0.10, 0.032]);
  for (const s of [-1, 1]) { base.within([s * (w / 2 + 0.012), 0, 0], [0, (s * PI) / 2, 0]); for (const z of [-0.26, 0.26]) slab(base, band, [z, 0, 0], [0.11, h + 0.012, 0.03]); base.within([s * (w / 2 + 0.05), 0.06, 0], [0, 0, 0]).add(new THREE.TorusGeometry(0.095, 0.016, 8, 22).rotateY(PI / 2).rotateZ(s * -0.2), band).within([0, 0, 0]); }
  for (const x of xs) for (const y of [h / 2 - 0.05, 0.05, -0.09, -h / 2 + 0.06]) base.ball(rivet, [x, y, f + 0.024], 0.019, 0.019, 0.012, 8);
  for (const x of [-0.41, -0.31, 0.31, 0.41]) for (const y of [h / 2 - 0.05, -h / 2 + 0.06]) base.ball(rivet, [x, y, f + 0.024], 0.016, 0.016, 0.01, 8);
  // The lid has a round to it, with the bands gone over it.
  const over = (x: number, a: number, out: number): V3 => [x, 0.17 * sin(a) + out * sin(a), d / 2 - ((d / 2 + out) * cos(a) + d / 2) * 1 + 0 * x];
  const shell = (x0: number, x1: number, out: number, s: Stuff) => top.sheet(s, 6, 18, (u, v) => { const a = PI * v, p = over(mix(x0, x1, u), a, out); return [p[0], p[1], -p[2]]; }, undefined, false, (_u, v) => new THREE.Color(s.color).lerp(new THREE.Color("#16131c"), 0.35 * abs(sin(v * 9)) * ramp(v, 0.2, 0.6)));
  shell(-w / 2, w / 2, 0, plate);
  for (const x of xs) shell(x - 0.058, x + 0.058, 0.022, band);
  for (const s of [-1, 1]) top.sheet(plate, 18, 1, (u, v) => { const p = over((s * w) / 2, PI * u, 0); return [p[0], p[1] * (1 - v), -p[2]]; });
  for (const x of xs) for (const a of [0.42, 0.95, 1.5]) { const p = over(x, a, 0.03); top.ball(rivet, [p[0], p[1], -p[2]], 0.018, 0.014, 0.018, 8); }
  slab(top, band, [0, 0.012, d + 0.016], [w + 0.03, 0.05, 0.036]);
  // The lock, a shield of brass that has gone blue and red with the heat, and the hasp from the lid down over it.
  const shield = new THREE.Shape();
  shield.moveTo(-0.115, 0.13); shield.quadraticCurveTo(0, 0.17, 0.115, 0.13); shield.lineTo(0.12, -0.02); shield.quadraticCurveTo(0.09, -0.13, 0, -0.175); shield.quadraticCurveTo(-0.09, -0.13, -0.12, -0.02);
  const key = new THREE.Path(); times(17, (i) => { const a = -0.9 + (i / 16) * (PI + 1.8); const p = [0.026 * cos(a), 0.03 + 0.026 * sin(a)] as const; if (i === 0) key.moveTo(...p); else key.lineTo(...p); }); key.lineTo(-0.03, -0.07); key.lineTo(0.03, -0.07); shield.holes.push(key);
  base.add(new THREE.ExtrudeGeometry(shield, { depth: 0.03, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, steps: 1, curveSegments: 14 }).translate(0, -0.04, f + 0.026), brass, undefined, (_u, _v, x, y) => new THREE.Color("#d9a252").lerp(new THREE.Color(sin(x * 30 + y * 22) > 0 ? "#8a5a86" : "#b5542e"), 0.42 * abs(sin(x * 17 + y * 13))));
  for (const [x, y] of [[-0.085, 0.09], [0.085, 0.09], [0, -0.17]] as const) base.ball({ ...brass, color: "#7a4e2c" }, [x, y - 0.03, f + 0.07], 0.013, 0.013, 0.008, 8);
  base.add(new THREE.PlaneGeometry(0.1, 0.14).translate(0, -0.05, f + 0.027), { color: "#ff7a26", glow: 0.7, rough: 1 });
  const mat = stuff({}), b = base.mesh(mat), l = top.mesh(mat), glow = { value: 0 };
  // What is in it shines, when it opens.
  const shine = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: { much: glow, clock: light.clock }, ...LIGHT, side: THREE.DoubleSide, vertexShader: "varying vec2 at; void main() { at = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "uniform float much, clock; varying vec2 at; void main() { float x = abs(at.x - .5) * 2., y = at.y, k = pow(1. - y, 1.7) * smoothstep(1., .2, x / (.62 + .38 * y)) * (.75 + .25 * sin(at.x * 26. + clock * 1.3) * sin(at.x * 11. - clock)); gl_FragColor = vec4(vec3(1., .74, .34) * k * much, 1.);\n#include <colorspace_fragment>\n}" }));
  shine.scale.set(1.5, 1.35, 1); shine.position.set(0, h / 2 + 0.62, 0.02); shine.renderOrder = 57; shine.frustumCulled = false;
  lid.add(l); lid.position.set(0, h / 2, -d / 2);
  all.add(b, lid, shine);
  near.add(all);
  onFrame((f_) => {
    const heaves = f_.did("dig", 180, 420), opens = f_.did("dig", 380, 800), shakes = heaves * (1 - f_.did("dig", 420, 700));
    all.position.set(BOX.x + 0.012 * sin(f_.time * 47) * shakes, BOX.y + h / 2 + 0.12 * heaves, BOX.z);
    all.rotation.set(-0.02 - 0.05 * heaves, -0.05, 0.035 + 0.03 * sin(f_.time * 39) * shakes);
    lid.rotation.x = -1.25 * opens;
    glow.value = 1.15 * opens * (1 - 0.8 * f_.dark);
  });
}

/** Flames: tongues that stand on the bed, a few small ones by themselves; `light` has them go up all round. */
function flames({ near, light, onFrame, maps }: Making): void {
  const all: readonly (readonly [x: number, z: number, high: number, big: number])[] = [[-0.92, 1.75, 0.34, 1.1], [0.86, 1.62, 0.36, 1.15], [0.35, -0.35, 0.42, 1.7], [-0.42, -0.8, 0.36, 1.9], [0.05, -1.5, 0.3, 1.8], [-0.95, 0.3, 0.0, 1.5], [0.98, 0.25, 0.0, 1.6], [0.6, 0.55, 0.0, 1.5], [-0.5, 0.45, 0.0, 1.45], [1.35, -0.9, 0.0, 1.5], [-1.35, -0.7, 0.0, 1.3], [0.3, 2.2, 0.0, 0.7]];
  const g = new THREE.BufferGeometry(), at: number[] = [], of: number[] = [], own: number[] = [], index: number[] = [];
  all.forEach(([x, z, h, big], i) => { for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 1]] as const) { at.push(x, on(z, 0.2 * abs(x), 1)[1] + 0.12, z); of.push(a, b); own.push(h, big, i * 0.37); } index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute("of", new THREE.Float32BufferAttribute(of, 2));
  g.setAttribute("own", new THREE.Float32BufferAttribute(own, 3));
  g.setIndex(index);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { clock: light.clock, up: { value: 0 }, live: { value: 1 }, clouds: { value: maps.clouds } }, ...LIGHT, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide,
    vertexShader: "attribute vec2 of; attribute vec3 own; uniform float up; varying vec2 q; varying float id, h; void main() { q = of; id = own.z; h = mix(own.x, own.y, up); vec4 e = modelViewMatrix * vec4(position, 1.); e.xy += vec2(of.x * (.16 + .30 * h), of.y * h * 1.25 - .02); e.z += .02; gl_Position = projectionMatrix * e; }",
    fragmentShader: `uniform sampler2D clouds; uniform float clock, live; varying vec2 q; varying float id, h; void main() { if (h < .02) discard; float t = clock * (.62 + .1 * fract(id * 7.)), y = q.y;
      float a = texture2D(clouds, vec2(q.x * .11 + id, y * .16 - t * .42)).r, b = texture2D(clouds, vec2(q.x * .24 - id, y * .3 - t * .8)).r, sway = (a - .5) * 1.5 * y + (b - .5) * .7 * y, x = q.x + sway;
      // Three tongues, the middle one highest, torn off at the top.
      float tongue = max(1. - pow(abs(x) * 2.1, 1.5) - y, max(.62 - pow(abs(x + .42) * 3., 1.5) - y, .55 - pow(abs(x - .40) * 3., 1.5) - y)) + (b - .5) * .8 * smoothstep(.05, .7, y) * (1. - smoothstep(.8, 1., y));
      float in_ = smoothstep(.0, .16, tongue), core = smoothstep(.16, .62, tongue); vec3 c = mix(vec3(1., .20, .03), vec3(1., .60, .16), core); c = mix(c, vec3(1., .92, .62), smoothstep(.45, .9, tongue));
      float on_ = in_ * live * smoothstep(0., .10, y); gl_FragColor = vec4(c * (.62 + .38 * core), 1.);
      #include <colorspace_fragment>
      gl_FragColor = vec4(gl_FragColor.rgb * on_, on_ * (.55 + .3 * core));
    }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 56;
  near.add(m);
  onFrame((f) => { const up = flares(f); m.material.uniforms["up"]!.value = up; m.material.uniforms["live"]!.value = 1 - 0.6 * f.dark; });
}
/** How far the fire is up again. */
const flares = (f: Now): number => f.did("light", 320, 760) * (1 - 0.35 * f.did("light", 1100, 2300));

/** Sparks that go up from the bed and out over her side; more when it is stirred. And its ash, as he goes through it. */
function sparks({ near, light, onFrame }: Making): void {
  const N = 170, g = new THREE.BufferGeometry(), seeds = new Float32Array(N * 3);
  times(N, (i) => seeds.set([(i * 0.618034) % 1, (i * 0.754878) % 1, (i * 0.56984) % 1], i * 3));
  g.setAttribute("position", new THREE.BufferAttribute(seeds, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { clock: light.clock, high: { value: 900 }, much: { value: 0.3 } }, ...LIGHT,
    vertexShader: "uniform float clock, high, much; varying float lit; void main() { vec3 s = position; float t = fract(clock * (.16 + .16 * s.y) + s.x * 11.), a = s.z * 40. + t * 5.; vec3 p = vec3((s.x * 2. - 1.) * 1.1 * (1. + .4 * t) + .16 * sin(a), .25 + (1.7 + 1.5 * s.y) * t * (.6 + .4 * t), mix(-1.6, 2.4, s.z) + .14 * cos(a * .8)); lit = smoothstep(0., .06, t) * pow(1. - t, 1.3) * step(s.y, much) * (.7 + .3 * sin(clock * 19. + s.x * 90.)); vec4 e = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * e; gl_PointSize = high * (.012 + .016 * fract(s.y * 17.)) / -e.z; }",
    fragmentShader: `varying float lit; void main() { float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(mix(vec3(1., .30, .05), vec3(1., .80, .42), exp(-r * r * 8.)) * lit * max(0., 1. - r) * 1.6, 1.);
      #include <colorspace_fragment>
    }`,
  }));
  m.onBeforeRender = (renderer) => { m.material.uniforms["high"]!.value = renderer.getDrawingBufferSize(new THREE.Vector2()).y; };
  m.frustumCulled = false;
  m.renderOrder = 58;
  const much = { value: 0.5 }, dust = { value: 0 };
  near.add(m, smoke(light, [0.5, 0.35, -1.2], much, "#5d5a78", 3.4, 0.5), smoke(light, [-0.75, 0.3, 2.0], dust, "#a79aa0", 0.9, 0.42));
  onFrame((f) => { m.material.uniforms["much"]!.value = (0.34 + 0.66 * max(flares(f), f.did("dig", 200, 480), 0.7 * f.did("sift", 300, 600))) * (1 - 0.6 * f.dark); dust.value = 1.3 * f.did("sift", 260, 600) * (1 - f.did("sift", 1300, 2300)); });
}

/** The red of the coals nearest to us, on what turns to us: the box, and his coat from below. */
function red({ near, onFrame }: Making): void {
  const m = new THREE.PointLight("#ff9c62", 0, 0, 2.0);
  m.position.set(0.1, 0.42, 2.5);
  near.add(m);
  onFrame((f) => { m.intensity = (3.1 + 5 * flares(f)) * (1 + 0.06 * sin(f.time * 7.7) + 0.05 * sin(f.time * 12.9)) * (1 - 0.7 * f.dark); });
}

/** On the end of the beam, bent over, and the lantern let down on a long arm to see. */
const PEERS: Pose = { edge: true, arm: [0.52, -0.72, 0.44], hand: [-0.72, -0.66, 0.2], wings: [0.34, 0.2, 0.26], legs: [[-0.5, 0.2], [-0.86, 0.26]], lean: [0.34, -0.08], nod: 0.1, scarf: -0.3 };
const DIGS: Pose = { arm: [0.86, 0.36, 0.36], hand: [0.3, -0.5, 0.84], wings: [0.3, 0.2, 0.4], legs: [[0.3, 0.16], [-0.3, 0.16]], lean: [0.3, 0.05], nod: 0.06 };

export const burnt = (): Scene => ({
  eye: { at: [0, 1.72, 5.0], to: [0, 1.32, 0], up: 0.22, upright: true },
  moon: { at: [0.3, 1.2, 0.42], shine: 0.7 },
  over: "#6076cc", under: "#2c1a26", dim: 0.75,
  skies: { stars: 0.6, swell: 0.04 },
  air: [7, 46],
  bounce: 0.5,
  fire: { at: [0.05, 0.62, -0.35], color: "#ff8438", power: 0.95 },
  pip: { at: PERCH, tall: 0.98, as: PEERS, look: [30, -16] },
  marks: { gives: [-0.86, 0.35, 1.95], from: [0, 0.75, 1.3] },
  answers: {
    dig: [{ from: 40, ms: 330, to: { at: [-0.78, 0.44, 1.5], as: DIGS, look: [40, -6], beats: 0.7 }, over: 0.12 }, { from: 420, ms: 420, to: { at: [-0.98, 0.72, 1.35], beats: 1, look: [36, -4] } }],
    light: [{ from: 40, ms: 260, to: { at: [-1.0, 1.0, 1.2], as: DIGS, beats: 1 }, over: 0.05 }, { from: 330, ms: 430, to: { at: [-1.22, 1.62, 0.95], as: "lifts", look: [26, 6], beats: 1 }, over: 0.1 }],
    sift: [{ from: 40, ms: 340, to: { at: [-0.86, 0.36, 1.98], as: "reaches", look: [48, -18] }, over: 0.12 }],
  },
  pieces: [bed, coals(260, 420), coals(0, 420), ribs(0, 4), ribs(4, 7), planks, timbers, strongbox, flames, sparks, red, town([[-3.3, -15, 0.5, 1.1, 2.1], [2.6, -21, 0.55, 1.2, 2.3], [6.4, -16, 0.7, 1.5, 2.8]]), ({ mist }) => { mist([0.3, 0.8, -5.6], 9, 1.6, "#5a6cb4", 0.4); }],
});
