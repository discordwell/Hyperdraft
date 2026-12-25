import * as THREE from 'three';
import type { Kit } from '../kit.ts';
import { coated, painted } from '../fodder/coats.ts';
import { Cut, type V3, along, mix, step } from './flesh.ts';

// Black oil that runs (2026-12-24; the Doorman Unlocked): a hill of it whose strands flow down it without an end, and the
// eyes in it, each with a rim of oil for its lids.
const { sin, cos, max, min, abs, sqrt, exp, PI } = Math;
const TAU = 2 * PI;

/** How far the hill is from its middle at a height, over a hundred of them: his shoulders on top of it, its foot on the floor. */
export const HILL = [[0, 42.5], [2.5, 44.5], [7, 43.4], [16, 40.2], [32, 34], [48, 26.6], [62, 19.2], [73, 14.2], [80, 11.6], [84, 8], [87, 4.4]] as const;
/** How deep it is, of how wide. */
export const DEEP = .74;
const here: number[] = [];
/** A place on it: `turn` round it (0 at the lens, a quarter turn to the right), how high, and how far out of it. */
export function onHill(turn: number, up: number, off = 0): V3 {
  along(HILL, up, here);
  // Its foot runs out over the floor in tongues.
  const foot = (1 - step(0, 13, up)) * (2.6 * sin(turn * 5 + 1.1) + 1.8 * sin(turn * 9 + 4) + 1.2 * sin(turn * 14)), r = here[0]! + off + foot;
  return [sin(turn) * r, up, cos(turn) * r * DEEP];
}
/** Where it is under a place of the picture, `x` across it. */
export function hillAt(x: number, up: number, off = 0): { readonly at: V3; readonly turn: number } {
  along(HILL, up, here);
  const turn = Math.asin(max(-.96, min(.96, x / here[0]!)));
  return { at: onHill(turn, up, off), turn };
}

/** How high a strand stands at a place of a picture that has no edges: ropes of oil that run down, and wind round one another. */
function strands(u: number, v: number): number {
  const p = u + .070 * sin(TAU * (v + u)) + .040 * sin(TAU * (2 * v - u) + 1.3) + .012 * sin(TAU * (4 * v + 3 * u) + 4);
  const one = .5 + .5 * cos(TAU * 5 * p + 1.5 * sin(TAU * (v + 2 * u))), two = .5 + .5 * cos(TAU * 9 * p + 1.8 * sin(TAU * (2 * v - u)) + 2), three = .5 + .5 * cos(TAU * 17 * p + 1.4 * sin(TAU * (2 * v + u)) + 5);
  // Ropes: round on top, a narrow cleft between one and the next.
  return .60 * sqrt(one) + .32 * two * (.45 + .55 * one) + .04 * three * two;
}
let flows: { readonly high: THREE.DataTexture; readonly bent: THREE.DataTexture } | null = null;
/** The oil's two pictures: how high it stands, and which way it looks at each place. */
function flow() {
  if (flows !== null) return flows;
  const n = 192, rise = new Float32Array(n * n), high = new Uint8Array(n * n * 4), bent = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) rise[y * n + x] = strands(x / n, y / n);
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i += 4) {
    const h = rise[y * n + x]!, a = (rise[y * n + (x + 1) % n]! - rise[y * n + (x + n - 1) % n]!) * 5.3, b = (rise[((y + 1) % n) * n + x]! - rise[((y + n - 1) % n) * n + x]!) * 5.3, l = 1 / sqrt(a * a + b * b + 1);
    high[i] = high[i + 1] = high[i + 2] = 255 * h; high[i + 3] = 255;
    bent[i] = 127.5 - 127.5 * a * l; bent[i + 1] = 127.5 - 127.5 * b * l; bent[i + 2] = 127.5 + 127.5 * l; bent[i + 3] = 255;
  }
  const map = (data: Uint8Array): THREE.DataTexture => { const m = new THREE.DataTexture(data, n, n); m.wrapS = m.wrapT = THREE.RepeatWrapping; m.magFilter = THREE.LinearFilter; m.minFilter = THREE.LinearMipmapLinearFilter; m.generateMipmaps = true; m.anisotropy = 4; m.needsUpdate = true; return m; };
  return (flows = { high: map(high), bent: map(bent) });
}

/**
 * The oil's coat: black, and all one sees of it is what lies on it: down the left flank of a fold the long light of a warm lamp, down its right one a colder
 * one, here and there a fold with neither. Nothing of the room's own light is on it. Regression (judged, 2026-12-25): that made it grey, a bag of foil.
 */
function oily(kit: Kit, name: string): THREE.MeshStandardMaterial {
  const material = coated(kit, 'wet') as THREE.MeshStandardMaterial, base = material.onBeforeCompile;
  material.customProgramCacheKey = () => name;
  material.onBeforeCompile = (shader, renderer) => {
    base.call(material, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace('roughnessFactor = .12;', 'roughnessFactor = .42;')
      .replace('outgoingLight += seen * (.09 + .75 * pow(1.0 - facing, 4.0)) * 1.6;', `
        vec3 lies = normalize(normal), still = normalize(vNormal), bows = lies - still;
        float left = dot(bows, vec3(-.90, .22, .20)), right = dot(bows, vec3(.90, .18, .20)), round_ = clamp(still.z * 1.15, 0., 1.);
        // Which folds a lamp lies on: long stretches of them, that move down with the oil.
        float a = vNormalMapUv.x * 6.2832, b = vNormalMapUv.y * 6.2832, one = smoothstep(.38, .86, .5 + .5 * sin(a * 2. + 1.6 * sin(b * .5) + b * .35)), two = smoothstep(.45, .9, .5 + .5 * sin(a * 3. + 2. + 1.3 * sin(b * .4 + 1.) - b * .3));
        // Where a fold turns over within one point of the picture there is no light to be seen, only a ragged line.
        float calm_ = 1. - smoothstep(.05, .22, max(fwidth(left), fwidth(right))), broad = exp(-pow((left - .30) / .085, 2.)) * calm_, cold = exp(-pow((right - .34) / .070, 2.)) * calm_;
        outgoingLight = vec3(.0035, .0040, .0055);
        outgoingLight += (vec3(.46, .40, .34) * pow(broad, 3.) + vec3(.060, .052, .050) * broad) * (.10 + .90 * one) * (.25 + .75 * round_);
        outgoingLight += (vec3(.28, .38, .50) * pow(cold, 3.) + vec3(.026, .038, .052) * cold) * (.10 + .90 * two) * (.30 + .70 * round_);
        // Along its own edge, against the dark behind it.
        outgoingLight += vec3(.030, .075, .100) * pow(1. - clamp(still.z, 0., 1.), 4.);`);
  };
  return material;
}
/** A place where the hill lies still, from side to side and from below up, for something to stand in it: it is out of its way there, and up over its sill. */
export type Bay = { readonly x: number; readonly up: number; readonly wide: number; readonly high: number };

/** The hill itself: every frame `runs` says how far its oil has run down, `swells` how high its strands stand. */
export function hill(kit: Kit, on: THREE.Object3D, bays: readonly Bay[], sees: readonly Eye[]): { readonly mesh: THREE.Mesh; readonly runs: (far: number, swells: number) => void } {
  const cut = new Cut();
  cut.sheet(60, 88, (u, v) => onHill(v * TAU, 87 * (1 - u) ** 1.12), [[0, 1]], { tint: () => [.0085, .0085, .0125], coat: [0, .02, -1], uv: [0, 0, 3, 1.4] });
  const g = cut.geometry(), calm = new Float32Array(cut.points * 2);
  for (let i = 0; i < cut.points; i++) {
    const [x, y, z] = [cut.at[i * 3]!, cut.at[i * 3 + 1]!, cut.at[i * 3 + 2]!];
    let [stir, out] = [1, 0];
    if (z > 0) for (const b of bays) {
      const across = abs(x - b.x) / (b.wide / 2), t = (y - b.up) / b.high, beside = step(1.45, 1.05, across), inside = beside * step(-.02, .08, t) * step(1.16, 1.02, t), sill = step(1.7, .9, across) * exp(-(((t + .06) / .07) ** 2));
      stir = min(stir, 1 - .97 * inside); out += -7.4 * inside + 2.6 * sill;
    }
    // Round an eye no strand runs over it.
    if (z > 0) for (const [ex, eup, w] of sees) { const near = step(1.75, .95, sqrt(((x - ex) / w) ** 2 + ((y - eup) / (w * .75)) ** 2)); stir = min(stir, 1 - .85 * near); out -= .5 * near * (1 - step(.4, 0, stir)); }
    calm.set([stir, out], i * 2);
  }
  g.setAttribute('calm', new THREE.BufferAttribute(calm, 2));
  g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight');
  const material = oily(kit, 'oil hill'), { high, bent } = flow(), pictures = [high.clone(), bent.clone()] as const, base = material.onBeforeCompile;
  material.displacementMap = pictures[0]; material.displacementScale = 5; material.displacementBias = -2.6;
  material.normalMap = pictures[1]; material.normalScale.set(1.05, 1.05);
  material.onBeforeCompile = (shader, renderer) => {
    base.call(material, shader, renderer);
    shader.vertexShader = `attribute vec2 calm;\n${shader.vertexShader}`.replace('#include <displacementmap_vertex>', 'transformed += normalize(objectNormal) * ((texture2D(displacementMap, vDisplacementMapUv).x * displacementScale + displacementBias) * calm.x + calm.y);');
  };
  const mesh = new THREE.Mesh(g, material);
  mesh.frustumCulled = false;
  on.add(mesh);
  return { mesh, runs(far, swells) { for (const p of pictures) { p.offset.y = -far; p.offset.x = .02 * sin(far * 3); } material.displacementScale = 5 * swells; } };
}

/** An eye of it, by where in the painting it is, across and up, and how wide. */
export type Eye = readonly [x: number, up: number, wide: number];
let shine: THREE.DataTexture | null = null;
/** Pale light with two sharp corners, brightest round the pupil and gone at its edge: it lies in the oil and has no lids (2026-12-25; they were a cartoon's, stuck on). */
function eyeshine(): THREE.DataTexture {
  return (shine ??= painted(96, 96, (u, v) => {
    const x = u * 2 - 1, y = v * 2 - 1, r = sqrt(x * x + y * y), high = .50 * max(0, 1 - abs(x) ** 1.7), edge = high < .01 ? 0 : step(1.0, .55, abs(y) / high), k = edge * (.20 + .95 * exp(-((r / .42) ** 2))) * (1 - .05 * sin(Math.atan2(y, x) * 18) * step(.7, .3, r)) * step(1, .8, abs(x));
    return [k * .80, k * .91, k, 1];
  }, false));
}
const SIZES = [1.9, 3.3, 5.8] as const;
/** All the eyes of it. `at`, every frame, for each: how far it is open, 0 to 1, which way it looks, across and up, -1 to 1, and how far it is pushed out. */
export function eyes(kit: Kit, on: THREE.Object3D, where: readonly Eye[]): { readonly at: (n: number, open: number, across: number, up: number, out: number) => void; readonly done: () => void } {
  const light = new Cut(), pupil = new Cut(), many = where.length;
  // It bends with the hill, a little way into it.
  light.sheet(6, 24, (u, v) => { const a = v * TAU; return [cos(a) * u * 1.1, sin(a) * u * .8, -.12 * u * u]; }, [[0, 1]]);
  const uv = light.uvs; for (let i = 0; i < light.points; i++) { uv[i * 2] = .5 + .5 * light.at[i * 3]!; uv[i * 2 + 1] = .5 + .5 * light.at[i * 3 + 1]!; }
  pupil.sheet(2, 20, (u, v) => { const a = v * TAU; return [cos(a) * u, sin(a) * u, 0]; }, [[0, 1]]);
  const mesh = (cut: Cut, material: THREE.Material, after: number): THREE.InstancedMesh => { const g = cut.geometry(); for (const x of ['skinIndex', 'skinWeight', 'color', 'coat']) g.deleteAttribute(x); const m = new THREE.InstancedMesh(g, material, many); m.frustumCulled = false; m.renderOrder = after; on.add(m); return m; };
  const flat = { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -40, depthWrite: false } as const;
  const lights = mesh(light, new THREE.MeshBasicMaterial({ map: eyeshine(), transparent: true, blending: THREE.AdditiveBlending, ...flat }), 1), pupils = mesh(pupil, new THREE.MeshBasicMaterial({ color: 0x020203, transparent: true, ...flat }), 2);
  // Three sizes of them.
  const stands = where.map(([x, up, wide]) => { const { at, turn } = hillAt(x, up, 1.5), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.22, turn * .72, x * .006, 'YXZ')); return { at: new THREE.Vector3(...at), q, wide: SIZES[wide < 2 ? 0 : wide < 3.6 ? 1 : 2]!, out: new THREE.Vector3(0, 0, 1).applyQuaternion(q), right: new THREE.Vector3(1, 0, 0).applyQuaternion(q), high: new THREE.Vector3(0, 1, 0).applyQuaternion(q) }; });
  const m = new THREE.Matrix4(), p = new THREE.Vector3(), s = new THREE.Vector3();
  return {
    at(n, open, across, up, out) {
      const { at, q: turn, wide, out: way, right, high } = stands[n]!, k = open < .03 ? .001 : open;
      p.copy(at).addScaledVector(way, out * wide * .3);
      lights.setMatrixAt(n, m.compose(p, turn, s.set(wide * (.9 + .1 * k), wide * k, wide)));
      p.addScaledVector(right, across * wide * .20).addScaledVector(high, up * wide * .08 * k).addScaledVector(way, .06 * wide);
      pupils.setMatrixAt(n, m.compose(p, turn, s.set(wide * .185, wide * .185 * min(1, k * 1.6), 1)));
    },
    done() { lights.instanceMatrix.needsUpdate = pupils.instanceMatrix.needsUpdate = true; },
  };
}
