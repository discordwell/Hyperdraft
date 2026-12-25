import * as THREE from 'three';
import type { Kit } from '../kit.ts';
import { coated, painted } from '../fodder/coats.ts';
import { Cut, type V3, along, mix, step } from './flesh.ts';

// Black oil that runs (2026-12-24; the Doorman Unlocked): a hill of it whose strands flow down it without an end, and the
// eyes in it, each with a keyhole for a pupil and a rim of oil for its lids.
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
  return .46 * sqrt(one) + .38 * two ** .8 * (.45 + .55 * one) + .14 * three * two;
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
 * The oil's coat: black, and all one sees of it is what lies on it: down the left flank of every strand the thin line of a
 * long lamp, down its right one a colder and thinner one. The kit's cold rim would draw a line round each instead. What has no
 * strands (`ropes` false) has the lamps where it looks at them.
 */
function oily(kit: Kit, name: string, ropes: boolean): THREE.MeshStandardMaterial {
  const material = coated(kit, 'wet') as THREE.MeshStandardMaterial, base = material.onBeforeCompile;
  material.customProgramCacheKey = () => name;
  material.onBeforeCompile = (shader, renderer) => {
    base.call(material, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace('roughnessFactor = .12;', 'roughnessFactor = .42;')
      .replace('outgoingLight += seen * (.09 + .75 * pow(1.0 - facing, 4.0)) * 1.6;', `
        vec3 lies = normalize(normal);
        ${ropes ? `vec3 bows = lies - normalize(vNormal);
        float left = dot(bows, vec3(-.82, .30, .30)), right = dot(bows, vec3(.82, .22, .25)), lit = .25 + .75 * smoothstep(-.9, .6, dot(normalize(vNormal), normalize(vec3(-.5, .4, .75))));
        // The lamps lie on it here and there, and not all the way down.
        float here = smoothstep(.30, .95, .5 + .5 * sin(vNormalMapUv.y * 11. + 5. * sin(vNormalMapUv.x * 5.) + vNormalMapUv.x * 3.));
        outgoingLight += (vec3(.60,.65,.74) * exp(-pow((left - .27) / .045, 2.)) * (.06 + .94 * here) + vec3(.022,.028,.038) * smoothstep(.05, .5, left)) * lit;
        outgoingLight += vec3(.12,.24,.32) * exp(-pow((right - .36) / .035, 2.)) * (1.25 - lit) * (.25 + .75 * here);` : `
        outgoingLight += vec3(.30,.33,.38) * pow(smoothstep(.88, 1., dot(lies, normalize(vec3(-.60, .55, .58)))), 2.) + vec3(.05,.10,.13) * smoothstep(.85, 1., dot(lies, normalize(vec3(.75, .4, .5))));`}
        outgoingLight += vec3(.006,.010,.018) + vec3(.02,.05,.07) * pow(1.0 - facing, 3.0);`);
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
      stir = min(stir, 1 - .9 * inside); out += -3.4 * inside + 2.6 * sill;
    }
    // Round an eye no strand runs over it.
    if (z > 0) for (const [ex, eup, w] of sees) { const near = step(1.75, .95, sqrt(((x - ex) / w) ** 2 + ((y - eup) / (w * .75)) ** 2)); stir = min(stir, 1 - .85 * near); out -= .5 * near * (1 - step(.4, 0, stir)); }
    calm.set([stir, out], i * 2);
  }
  g.setAttribute('calm', new THREE.BufferAttribute(calm, 2));
  g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight');
  const material = oily(kit, 'oil hill', true), { high, bent } = flow(), pictures = [high.clone(), bent.clone()] as const, base = material.onBeforeCompile;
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
let iris: THREE.DataTexture | null = null;
/** White, with a grey ring in it and a keyhole in the ring. */
function eyeball(): THREE.DataTexture {
  return (iris ??= painted(64, 64, (u, v) => {
    const x = u * 2 - 1, y = v * 2 - 1, r = sqrt(x * x + y * y), hole = min(step(.19, .14, sqrt(x * x + (y - .10) ** 2)) + (y < .06 && y > -.30 ? step(.09 + .20 * max(0, .06 - y), .04 + .20 * max(0, .06 - y), abs(x)) : 0), 1);
    const ring = step(.47, .42, r), edge = step(.28, .43, r) * ring, ray = .05 * sin(Math.atan2(y, x) * 22) * ring, k = 1 - .62 * step(.42, 1, r) - .12 * step(-.1, .5, y);
    const c = (white: number, grey: number): number => mix(mix(white * k, grey - .30 * edge + ray, ring * .9), .01, hole);
    return [c(.86, .74), c(.92, .82), c(.98, .90), 1];
  }, false));
}
/** How wide open an eye's lids stand, of how wide the eye is. */
const OPEN = .47;
const almond = (a: number): readonly [number, number] => [cos(a), sin(a) * OPEN * (1 - .38 * abs(cos(a)) ** 3)];
/**
 * All the eyes of it, each a ball behind two lids. `at`, every frame, for each: how far it is open, 0 to 1, which way it
 * looks, across and up, -1 to 1, and how far it is pushed out.
 */
export function eyes(kit: Kit, on: THREE.Object3D, where: readonly Eye[]): { readonly at: (n: number, open: number, across: number, up: number, out: number) => void; readonly done: () => void } {
  const ball = new Cut(), lids = new Cut(), many = where.length;
  ball.sheet(5, 18, (u, v) => { const a = v * TAU, r = u; return [cos(a) * r, sin(a) * r * .64, .55 * (1 - r * r)]; }, [[0, 1]], { coat: [0, .62, -1] });
  const uv = ball.uvs; for (let i = 0; i < ball.points; i++) { uv[i * 2] = .5 + .5 * ball.at[i * 3]!; uv[i * 2 + 1] = .5 + .5 * ball.at[i * 3 + 1]!; }
  // The lids: from the edge of the opening up over a rim of oil and down into it again.
  lids.sheet(6, 22, (u, v) => { const [x, y] = almond(v * TAU), out = 1 + .55 * u, thick = .30 + .13 * sin(PI * min(1, u * 1.4)) - .80 * u ** 1.6; return [x * out, y * (1 + .95 * u), thick]; }, [[0, 1]], { tint: () => [.010, .010, .015], coat: [0, .02, -1] });
  const mesh = (cut: Cut, material: THREE.Material): THREE.InstancedMesh => { const g = cut.geometry(); g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); const m = new THREE.InstancedMesh(g, material, many); m.frustumCulled = false; on.add(m); return m; };
  const balls = mesh(ball, coated(kit, 'wet', { map: eyeball() })), rims = mesh(lids, oily(kit, 'oil lids', false));
  const stands = where.map(([x, up, wide]) => { const { at, turn } = hillAt(x, up, 1.25), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.22, turn * .72, x * .006, 'YXZ')); return { at: new THREE.Vector3(...at), q, wide, out: new THREE.Vector3(0, 0, 1).applyQuaternion(q) }; });
  const m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), e = new THREE.Euler();
  return {
    at(n, open, across, up, out) {
      const { at, q: turn, wide, out: way } = stands[n]!, k = max(.02, open);
      p.copy(at).addScaledVector(way, out * wide * .5);
      rims.setMatrixAt(n, m.compose(p, turn, s.set(wide, wide * (.10 + .90 * k), wide * .8)));
      q.copy(turn).multiply(TURN.setFromEuler(e.set(-up * .5, across * .6, 0)));
      p.addScaledVector(way, -.10 * wide);
      balls.setMatrixAt(n, m.compose(p, q, s.set(wide * .93, wide * .93 * min(1, .06 + .94 * k), wide * .6)));
    },
    done() { balls.instanceMatrix.needsUpdate = rims.instanceMatrix.needsUpdate = true; },
  };
}
const TURN = new THREE.Quaternion();
