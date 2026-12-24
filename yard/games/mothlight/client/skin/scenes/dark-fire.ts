// The Beach Fire, from the sand right before it: driftwood burnt down to its coals, and over them Pip's face and both his
// hands, lit from below. The harbour behind him is too far off to be sharp.

import * as THREE from "three";
import { LIGHT } from "../night.ts";
import type { Pose } from "../poses.ts";
import { POSES } from "../poses.ts";
import { smoke } from "./cove-air.ts";
import { Heap, PI, cos, max, mix, ramp, sin, times } from "./cove-stuff.ts";
import type { Stuff, V3 } from "./cove-stuff.ts";
import { Embers, blaze, sparks } from "./dark-flame.ts";
import type { Making, Scene } from "./scene.ts";

/** The middle of the coals, and how far out and up they lie. */
const FIRE: V3 = [0.02, 0, 1.0], PILE = { wide: 0.92, deep: 0.5, high: 0.36 };
const lies = (x: number, z: number): number => PILE.high * max(0, 1 - ((x - FIRE[0]) / PILE.wide) ** 2 - ((z - FIRE[2]) / PILE.deep) ** 2) ** 0.75;

/** The sky, the harbour and the beach behind him, as an eye sees them that looks at a fire: soft, and every light a round. */
function behind({ far, light, roll, onFrame }: Making): void {
  const z = -7, sky = new THREE.ShaderMaterial({
    uniforms: { clock: light.clock, dark: { value: 0 } }, depthWrite: false,
    vertexShader: "varying vec2 at; void main() { at = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `uniform float clock, dark; varying vec2 at;
      float bump(float x, float c, float w, float h) { float u = (x - c) / w; return h * exp(-u * u); }
      void main() { float y = at.y; vec3 c = mix(vec3(.050, .165, .190), vec3(.012, .045, .100), smoothstep(.0, 1.4, y)); c = mix(c, vec3(.0025, .008, .026), smoothstep(1.0, 4.2, y)); c += vec3(.06, .11, .10) * exp(-y * y * 9.);
        float land = bump(at.x, -4.6, 1.5, .62) + bump(at.x, -2.6, .9, .36) + bump(at.x, 2.4, 2.4, .34) + bump(at.x, 6.5, 2.2, .5); c = mix(c, vec3(.007, .028, .046), smoothstep(.12, -.12, y - land) * .92);
        vec3 water = mix(vec3(.020, .070, .092), vec3(.006, .020, .040), smoothstep(0., -.9, y)); water += vec3(.05, .09, .09) * exp(-y * y * 60.); c = mix(c, water, smoothstep(.05, -.05, y));
        c = mix(c, vec3(.008, .007, .011), smoothstep(-.75, -1.3, y));
        gl_FragColor = vec4(c * .55 * (1. - .86 * dark), 1.);
        #include <colorspace_fragment>
      }`,
  }), m = new THREE.Mesh(new THREE.PlaneGeometry(40, 18).translate(0, 4, 0), sky);
  m.position.set(0, HORIZON, z);
  m.renderOrder = 21;
  far.add(m);
  // Stars over it, the town's lamps, and what the water has of them.
  const at: number[] = [], tint: number[] = [], size: number[] = [], cool = new THREE.Color("#bcdcec"), warm = new THREE.Color("#ffc06a"), sea = new THREE.Color("#7fc0c8");
  const round = (x: number, y: number, r: number, c: THREE.Color, a: number) => { at.push(x, y + HORIZON, z + 0.3 + roll() * 0.2); tint.push(c.r * a, c.g * a, c.b * a); size.push(r); };
  times(64, () => round(-6 + 18 * roll(), 0.9 + 4.6 * roll() ** 1.3, 0.05 + 0.055 * roll(), cool, 0.10 + 0.32 * roll() ** 2));
  times(20, (i) => round(-5.6 + 4.2 * roll(), 0.02 + 0.34 * roll(), 0.1 + 0.12 * roll(), i % 4 === 0 ? cool : warm, 0.22 + 0.4 * roll()));
  times(9, () => round(1.6 + 4 * roll(), 0.02 + 0.2 * roll(), 0.07 + 0.08 * roll(), warm, 0.2 + 0.3 * roll()));
  times(30, (i) => round(-6 + 10 * roll(), -0.08 - 0.5 * roll(), 0.07 + 0.1 * roll(), i % 3 === 0 ? warm : sea, 0.07 + 0.14 * roll()));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); g.setAttribute("tint", new THREE.Float32BufferAttribute(tint, 3)); g.setAttribute("r", new THREE.Float32BufferAttribute(size, 1));
  const discs = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { clock: light.clock, dark: sky.uniforms["dark"]!, high: { value: 1 } }, ...LIGHT,
    vertexShader: "attribute vec3 tint; attribute float r; uniform float clock, high; varying vec3 c; void main() { c = tint * (.8 + .2 * sin(clock * (.7 + fract(r * 91.)) + position.x * 7.)); vec4 e = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * e; gl_PointSize = high * r * projectionMatrix[1][1] / -e.z; }",
    fragmentShader: `uniform float dark; varying vec3 c; void main() { float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c * smoothstep(1., .86, d) * (.72 + .28 * smoothstep(.5, .9, d)) * (1. - dark), 1.);
      #include <colorspace_fragment>
    }`,
  }));
  discs.onBeforeRender = (renderer) => { discs.material.uniforms["high"]!.value = renderer.getDrawingBufferSize(new THREE.Vector2()).y; };
  discs.frustumCulled = false;
  discs.renderOrder = 22;
  far.add(discs);
  onFrame(({ dark }) => { sky.uniforms["dark"]!.value = dark; });
}
/** How high over the sand the sea's edge is seen. */
const HORIZON = 0.62;

/** The sand he stands on, and stones laid round the fire long ago. */
function sand({ put, roll, stuff }: Making): void {
  const heap = new Heap(), stones = new Heap();
  heap.sheet({ color: "#7a6350", under: "#4a382e", of: "stone", rough: 1 }, 60, 40, (u, v): V3 => { const x = mix(-3.4, 6, u), z = mix(-3.2, 1.9, v); return [x, 0.03 * sin(x * 3 + z * 2) * sin(z * 4 - x) + 0.02 * sin(x * 9 + z * 5) + 0.07 * Math.exp(-(((Math.hypot((x - FIRE[0]) / 1.12, (z - FIRE[2]) / 0.66) - 1) / 0.16) ** 2)) - 0.02, z]; }, (x, _y, z) => [x * 2, z * 2, 1]);
  put(heap, { of: stuff({ rim: 0.1 }) });
  times(13, (i) => { const a = PI * (0.98 + 1.04 * (i / 12)), r = 0.11 + 0.05 * roll(); stones.stone({ color: ["#5d5a63", "#6d6660", "#53545f"][i % 3]!, under: "#2a2930", of: "stone", rough: 0.9 }, [FIRE[0] + 1.06 * cos(a), 0.05, FIRE[2] + 0.62 * sin(a)], r * 1.2, r * 0.8, r, i + 3, 2); });
  put(stones);
}

/** The coals, those in the middle still hot, and three ends of driftwood that have burnt through between them. */
function coals({ near, far, light, roll, stuff, onFrame }: Making): void {
  const heap = new Embers(), much = { value: 1 }, hearth: V3 = [FIRE[0], 0.1, FIRE[2]];
  times(52, (i) => {
    const k = Math.sqrt((i + 0.5) / 52), a = i * 2.39996, x = FIRE[0] + PILE.wide * 0.94 * k * cos(a), z = FIRE[2] + PILE.deep * 0.94 * k * sin(a), r = 0.108 + 0.06 * roll();
    heap.lump([x, lies(x, z) + 0.01, z], r, max(0.04, (1 - k ** 1.7) * (0.75 + 0.45 * roll())), roll);
  });
  const wood = new Heap(), drift: Stuff = { color: "#8a7966", under: "#40342d", of: "wood", rough: 0.85 };
  const logs: readonly (readonly [end: V3, out: V3, r: number])[] = [[[-0.3, 0.27, 1.1], [-1.75, 0.2, 1.42], 0.085], [[0.34, 0.3, 1.02], [1.5, 0.42, 0.72], 0.075], [[-0.36, 0.27, 0.82], [-1.42, 0.34, 0.42], 0.06]];
  for (const [end, out, r] of logs) {
    const way = (t: number, by = 0): V3 => [mix(end[0], out[0], t), mix(end[1], out[1], t) + 0.05 * sin(t * 7 + r * 90) + by, mix(end[2], out[2], t) + 0.04 * sin(t * 5 + r * 50)], N = 30, M = 11;
    const skin = (from: number, to: number, thick = (_t: number) => 1) => (u: number, v: number): V3 => { const t = mix(from, to, v), a = u * PI * 2, [x, y, z] = way(t), k = r * thick(t) * (1 + 0.12 * sin(a * 3 + t * 9) + 0.06 * sin(a * 5 - t * 23)) * (t < 0.06 ? Math.sqrt(max(0.02, t / 0.06)) : 1); return [x + 0.25 * k * sin(a), y + k * cos(a), z + k * sin(a)]; };
    wood.sheet(drift, M, N, skin(0.3, 1.02), (_x, _y, _z, u, v) => [v * 1.4 + r * 40, u * 0.5, r * 30], true, (_u, v) => new THREE.Color("#8a7966").multiplyScalar(mix(0.12, 1, ramp(v, 0, 0.3))));
    const g = new Heap().sheet(drift, M, 20, skin(0, 0.42, (t) => mix(1.05, 0.9, ramp(t, 0.3, 0.42)))).mesh(new THREE.MeshBasicMaterial(), false).geometry;
    heap.shape(g, (x) => { const t = Math.abs(x - end[0]) / Math.abs(out[0] - end[0]); return 0.95 * (1 - ramp(t, 0.02, 0.36)); });
  }
  far.add(wood.mesh(stuff()));
  near.add(heap.mesh(light, much, hearth));
  onFrame(({ did, dark }) => { much.value = (1 + 0.75 * did("feed", 480, 640) * (1 - 0.6 * did("feed", 900, 2400)) - 0.18 * did("coals", 300, 700)) * (1 - 0.9 * dark); });
}

/** What still burns: a few low tongues between the coals, that leap up when they are fed. */
function burns({ near, light, onFrame }: Making): void {
  const low = { value: 1 }, high = { value: 0 }, flies = { value: 0.5 }, y = (x: number, z: number) => lies(x, z) + 0.02;
  near.add(blaze(light, ([[0.2, 0.92, 0.3, 0.075], [0.31, 0.98, 0.2, 0.06], [-0.12, 1.0, 0.17, 0.05], [0.05, 0.84, 0.22, 0.06], [-0.34, 0.92, 0.12, 0.04]] as const).map(([x, z, h, w]) => ({ at: [x, y(x, z), z] as V3, high: h, wide: w })), low));
  near.add(blaze(light, ([[0.0, 0.86, 0.62, 0.2], [-0.24, 0.9, 0.46, 0.15], [0.24, 0.88, 0.5, 0.16], [-0.42, 0.98, 0.28, 0.1], [0.44, 0.96, 0.3, 0.1]] as const).map(([x, z, h, w]) => ({ at: [x, y(x, z) - 0.04, z] as V3, high: h, wide: w })), high));
  near.add(sparks(light, [FIRE[0], 0.32, FIRE[2] - 0.1], 60, 2.3, 0.7, flies, 0.8));
  onFrame(({ did, dark }) => { const fed = did("feed", 500, 680) * (1 - 0.62 * did("feed", 1000, 2400)); low.value = (1 + 0.5 * did("cook", 300, 700)) * (1 - dark); high.value = fed * (1 - dark); flies.value = (0.42 + 0.58 * fed) * (1 - dark); });
}

/** The coal he takes with him, and what he cooks. */
function given({ near, light, onFrame, roll, stuff, far }: Making): void {
  const one = new Embers().lump([0, 0, 0], 0.12, 1, roll).lump([0.13, 0.02, 0.03], 0.075, 0.95, roll).mesh(light, { value: 1.25 }, [0, -0.1, 0], 1.3), rests: V3 = [0.02, 0.3, 0.96];
  near.add(one);
  onFrame(({ did, pip }) => { const up = did("coals", 330, 760); one.visible = up > 0; one.position.set(mix(rests[0], pip.x - 0.0, up), mix(rests[1], pip.y - 0.3, up) + 0.12 * sin(up * PI), mix(rests[2], pip.z + 0.52, up)); one.rotation.set(0.6 * up, 1.1 * up, 0.3 * up); });
  // A herring on a peeled stick, over the coals from his hand.
  const spit = new Heap(), all = new THREE.Group(), silver: Stuff = { color: "#dfe6e4", rough: 0.42 }, fin: Stuff = { color: "#8d7a68", rough: 0.6 }, steam = { value: 0 }, wide = (v: number) => 0.108 * sin(PI * (0.05 + 0.87 * v)) ** 0.85;
  spit.limb({ color: "#c79c66", under: "#7a5432", of: "wood", rough: 0.6 }, [[-0.78, 0.03, 0], [-0.2, 0, 0.01], [0.66, 0.02, 0]], (t) => 0.02 - 0.008 * t, 14, 7);
  const back = new THREE.Color("#51707c"), side = new THREE.Color("#dfe6e4"), seared = new THREE.Color("#9a5526"), one_ = new THREE.Color();
  spit.sheet(silver, 22, 30, (u, v): V3 => { const a = u * PI * 2, w = wide(v); return [mix(-0.36, 0.27, v), 1.2 * w * cos(a), 0.5 * w * sin(a)]; }, undefined, true, (u, v) => { const up = cos(u * PI * 2); return one_.copy(side).lerp(back, ramp(up, 0.1, 0.62)).lerp(seared, max(0.8 * ramp(-up, 0.45, 1), v > 0.24 ? 0.62 * ramp(sin(v * 44 + up * 1.2), 0.45, 0.8) * ramp(1 - Math.abs(up), 0.1, 0.5) : 0.7 * ramp(v, 0.2, 0.24))).clone(); });
  for (const up of [1, -1]) spit.sheet(fin, 5, 6, (u, v): V3 => [0.24 + 0.17 * v + 0.05 * v * Math.abs(u - 0.5), up * (0.004 + v * (0.02 + 0.13 * u)), 0.004 * sin(u * 9)]);
  spit.sheet(fin, 6, 4, (u, v): V3 => [-0.1 + 0.15 * u + 0.05 * v, 0.115 + 0.055 * v * sin(PI * (0.2 + 0.7 * u)), 0]).sheet(fin, 6, 4, (u, v): V3 => [-0.02 + 0.1 * u + 0.05 * v, -0.118 - 0.045 * v * sin(PI * (0.2 + 0.7 * u)), 0]);
  for (const z of [1, -1]) spit.ball({ color: "#f6efd8", rough: 0.3 }, [-0.285, 0.022, 0.036 * z], 0.021, 0.021, 0.01, 10).ball({ color: "#0c0d14" }, [-0.287, 0.022, 0.045 * z], 0.011, 0.011, 0.006, 8);
  all.add(spit.mesh(stuff()), smoke(light, [-0.2, 0.08, 0], steam, "#b9b3ad", 1.1, 0.22));
  far.add(all);
  onFrame(({ did, time }) => { const over = did("cook", 40, 420); all.visible = over > 0; steam.value = did("cook", 420, 1100); all.position.set(0.0, mix(0.1, 0.56, over), 0.5); all.rotation.set(2 * PI * did("cook", 420, 1300) + 0.05 * sin(time * 2), 0.12, 0.05 * (1 - over) + 0.02 * sin(time * 1.3)); });
}

/** How much of its light is in the air and comes back from all sides, against what comes straight out of the coals. */
const BURNS = 0.24;
/** Both hands held out to it. Fed, it makes him start back; what he carries off he has between his hands. */
const WARMS: Pose = { ...POSES.warms, arm: [0.62, 0.02, 0.8], hand: [-0.62, 0.02, 0.8], down: { at: [0.6, 0.37, -0.34], roll: 0 } };
const STARTS: Pose = { ...WARMS, arm: [0.8, 0.4, 0.45], hand: [-0.8, 0.4, 0.45], wings: [0.1, 0.1, 0.34], lean: [-0.16, 0] };
const HOLDS: Pose = { ...WARMS, arm: [0.12, -0.18, 0.95], hand: [-0.12, -0.18, 0.95], nod: 0.14 };
const COOKS: Pose = { ...WARMS, arm: [0.66, 0.1, 0.7], hand: [-0.72, 0.06, 0.66] };

export const fire = (): Scene => ({
  eye: { at: [0, 0.98, 3.05], to: [0, 0.97, 0], up: 0.1, near: 1.52, upright: true }, low: { near: 1.42 },
  moon: { way: [-0.5, 0.62, -0.6], color: "#a9cfea", shine: 1.5 },
  over: "#31507f", under: "#1a1016", dim: 0.4, bounce: 0.35,
  skies: { stars: 0 }, sea: false,
  fire: { at: [FIRE[0], 0.2, FIRE[2] - 0.42], color: "#ffa354", power: 2.9, burns: (did) => BURNS * (1 + 0.9 * did("feed", 500, 640) * (1 - 0.6 * did("feed", 900, 2200)) - 0.1 * did("coals", 400, 800)) }, bare: true,
  pip: { at: [-0.06, 0, 0.02], tall: 1.62, as: WARMS, look: [6, 8] },
  marks: { gives: [0.02, 0.34, 0.95], burns: [0.02, 0.36, 0.95], from: [0.02, 0.4, 0.95] },
  answers: {
    feed: [{ from: 460, ms: 240, to: { as: STARTS, at: [-0.08, 0.02, -0.14] } }, { from: 1100, ms: 800, to: { as: WARMS, at: [-0.06, 0, 0.02] } }],
    coals: [{ from: 0, ms: 330, to: { as: { ...HOLDS, arm: [0.2, -0.4, 0.9], hand: [-0.2, -0.4, 0.9] }, look: [4, -10] } }, { from: 400, ms: 360, to: { as: HOLDS, look: [2, -4] } }],
    cook: [{ from: 0, ms: 380, to: { as: COOKS, look: [4, 2] } }],
  },
  pieces: [behind, sand, coals, burns, given],
});
