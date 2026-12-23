// The cove of the first act: a strip of sand under an old sail hung up for a roof, open to the sea. The bed is made up in
// a boat drawn up out of the water.

import * as THREE from "three";
import type { Cove, Making } from "./cove.ts";
import { Heap, PI, abs, exp, makeStuff, mix, ramp, sin, times } from "./cove-stuff.ts";
import type { Stuff, V3 } from "./cove-stuff.ts";
import { smoke } from "./cove-air.ts";
import { FLAME_DOWN, HULL, THINGS, barrel, bedding, boat, lantern, lanternGlass, pillow, quilt, scissors, spool, stove, wingPicture, wingsMesh } from "./cove-things.ts";

/** Where the sea ends on the sand, along it. */
const edgeAt = (x: number): number => -2.75 + 0.35 * sin(x * 0.55 + 0.4) + 0.12 * sin(x * 1.7);
const EDGE = "(-2.75 + .35 * sin(x * .55 + .4) + .12 * sin(x * 1.7))";
/** The sand's height over the water. */
export function sandAt(x: number, z: number): number {
  const up = z - edgeAt(x), rise = up < 0 ? up * 0.24 : 0.16 * (1 - exp(-up * 1.3)) + 0.012 * up;
  return rise + (up > 0 ? 0.02 * sin(x * 1.3 + z * 0.9) * ramp(up, 0, 1) + 0.012 * sin(x * 3.1 - z * 2.3) * ramp(up, 0.3, 1.2) : 0);
}
const SAND = /* glsl */ `
  float x = fine.x, z = fine.y, up = z - ${EDGE};
  float broad = fibre(vec3(fine.xy * 1.1, 2.)), grit = mix(.5, knit(vec3(fine.xy * 55., 1.)), SEEN(55.)), fleck = step(.93, knit(vec3(fine.xy * 31., 5.))) * SEEN(31.);
  // Long low ripples the wind has laid, bent round one another.
  float laid = sin((z + .16 * sin(x * 1.1 + 2.) + .10 * sin(x * 2.9) + .9 * broad) * 30.) * .5 + .5; laid = mix(.5, pow(laid, 1.6), SEEN(18.)) * smoothstep(.62, .30, knit(vec3(fine.xy * vec2(.55, .8), 9.)));
  height = broad * .07 + laid * .006 + grit * .0040 * smoothstep(2.2, .4, z);
  diffuseColor.rgb = mix(lower, diffuseColor.rgb, .30 + .5 * broad + .25 * laid) * (.86 + .28 * grit);
  // Under the sail's roof the ground falls away into the dark toward us and to both sides.
  diffuseColor.rgb *= mix(1., .2, smoothstep(.0, 2.2, z)) * mix(1., .5, smoothstep(2.2, 5.2, abs(x)));
  diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.10, .08, .07), vec3(.85, .8, .7), step(.965, knit(vec3(fine.xy * 31., 5.)))), fleck * .6);
  // Where she was hauled up out of the water, and the small prints of whoever hauled.
  float way = mix(-.15, -1.35, smoothstep(-2.7, -.9, z)) + .05 * sin(z * 3.), off = x - way;
  if (z < -.7) { float g = exp(-off * off * 130.) * 1.0 - .55 * exp(-pow((abs(off) - .17) * 13., 2.)); height -= g * .035; diffuseColor.rgb *= 1. - .22 * max(0., g); }
  for (int i = 0; i < 13; i++) { float k = float(i); vec2 at = vec2(mix(.75, 1.75, k / 12.) + .06 * (mod(k, 2.) * 2. - 1.) + .16 * sin(k * .7), mix(-2.45, -.55, k / 12.)); vec2 o = (fine.xy - at) / vec2(.045, .075); float d = dot(o, o); height -= .020 * exp(-d * d) - .007 * exp(-pow(sqrt(d) - 1.45, 2.) * 7.); diffuseColor.rgb *= 1. - .30 * exp(-d * d); }
  // The sea comes up it a little way and goes down again, and what it reached is dark and shines.
  float lap = .16 + .13 * sin(clock * .62 + x * .4) + .05 * sin(clock * 1.31 + x * 1.7) + .05 * knit(vec3(x * 3.1, clock * .2, 0.)), damp = smoothstep(.95, .28, up + .22 * broad);
  diffuseColor.rgb *= 1. - .52 * damp; height *= 1. - .75 * damp; wet = damp * .85;
  float film = smoothstep(lap, lap - .10, up); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012, .045, .058), film * .9); wet = max(wet, film);
  float lace = knit(vec3(fine.xy * vec2(9., 15.) + vec2(0., clock * .3), clock * .25)), foam = smoothstep(.075, .0, abs(up - lap + .03 * lace)) * (.45 + .9 * lace) + .5 * smoothstep(.10, .0, abs(up - lap * .45 + .05 * lace)) * smoothstep(.45, .8, lace);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .74, .76), clamp(foam, 0., 1.) * .85); wet *= 1. - clamp(foam, 0., 1.);
`;

const wood: Stuff = { color: "#8a6040", under: "#472a1b", of: "wood", rough: 0.7 }, drift: Stuff = { color: "#a88e72", under: "#5d4636", of: "wood", rough: 0.78 };

function sand({ near, light }: Making): void {
  const heap = new Heap();
  heap.sheet({ color: "#8f7d58", under: "#3f382f", of: "sand", rough: 0.96 }, 130, 90, (u, v): V3 => { const x = mix(-9, 9, u), z = mix(-3.9, 4.6, v ** 0.8); return [x, sandAt(x, z), z]; }, (x, _y, z) => [x, z, 0]);
  near.add(heap.mesh(makeStuff(light, { ground: SAND }), false));
}

/** What the sea has left on the sand, and what has blown there. */
function wrack({ near, light, roll }: Making): void {
  const heap = new Heap(), stone = ["#6b6f78", "#8b8378", "#4d525e", "#a39a8a"];
  times(46, (i) => { const x = mix(-5.2, 5.2, roll()), z = roll() < 0.4 ? edgeAt(x) + mix(0.3, 0.9, roll()) : mix(-1.6, 1.4, roll()), r = 0.018 + 0.05 * roll() ** 3; heap.stone({ color: stone[i % 4]!, of: "stone", rough: 0.6 }, [x, sandAt(x, z) + r * 0.25, z], r * 1.25, r * 0.7, r, i + 1, 1); });
  // Larger ones at the feet of the sail.
  for (const [x, z, r] of [[-4.55, 0.5, 0.3], [-4.05, 0.85, 0.16], [4.5, 0.45, 0.32], [4.05, 0.8, 0.15], [4.9, 0.1, 0.26]] as const) heap.stone({ color: "#4f5563", under: "#2b303c", of: "stone", rough: 0.85 }, [x, sandAt(x, z) + r * 0.2, z], r * 1.2, r * 0.75, r, x * 3 + 2, 3);
  // A shell in ribs, a sea star, a stick the sea has whitened.
  const shell = (x: number, z: number, k: number, turn: number, color: string) => heap.within([x, sandAt(x, z) + 0.012, z], [-0.5, turn, 0], k).sheet({ color, rough: 0.45 }, 36, 8, (u, v): V3 => { const a = mix(-1.25, 1.25, u), r = v * (1 + 0.06 * abs(sin(u * PI * 7))); return [r * sin(a), 0.34 * sin(v * PI * 0.62) * Math.cos(a * 0.9) + 0.03 * abs(sin(u * PI * 7)) * v, -r * Math.cos(a) * 0.95]; });
  shell(0.92, 0.32, 0.085, 0.5, "#e9b69a"); shell(-0.72, 0.52, 0.06, -0.7, "#f0ddc4"); shell(3.75, 0.35, 0.075, 1.9, "#d99a86");
  heap.within([1.18, sandAt(1.18, 0.12) + 0.02, 0.12], [0, 0.4, 0]);
  times(5, (i) => { const a = (i / 5) * PI * 2; heap.limb({ color: "#c96b45", under: "#8e3f2a", of: "stone", rough: 0.7 }, [[0, 0.012, 0], [0.05 * sin(a), 0.014, 0.05 * Math.cos(a)], [0.105 * sin(a + 0.12), 0.002, 0.105 * Math.cos(a + 0.12)]], (t) => 0.024 - 0.018 * t, 6, 7); });
  heap.within([0, 0, 0]);
  heap.limb(drift, [[2.3, 0.2, 0.62], [2.75, 0.24, 0.5], [3.2, 0.2, 0.55], [3.5, 0.24, 0.42]], (t) => 0.05 - 0.028 * t, 24, 9, 0.12).limb(drift, [[2.9, 0.22, 0.52], [3.05, 0.31, 0.62], [3.24, 0.33, 0.66]], (t) => 0.026 - 0.016 * t, 8, 7, 0.1);
  near.add(heap.mesh(makeStuff(light)));
}

/** She lies with her bow up the sand and heeled over to us, so that what is in her is seen. */
const LIES = { at: [0.16, 0.35, -0.34], turn: [0.24, 0.22, 0.02] } as const;
function hull({ bed, light }: Making): void {
  const heap = new Heap(), all = new THREE.Group();
  boat(heap, "#3d7f82");
  bedding(heap);
  all.position.set(...LIES.at);
  all.rotation.set(...LIES.turn, "YXZ");
  all.scale.setScalar(0.9);
  all.add(heap.mesh(makeStuff(light)));
  all.name = "boat";
  bed.add(all);
}
/** Puts one of Pip's seats where he takes it. */
export function seated(seat: THREE.Object3D, parent: THREE.Object3D, at: V3, turn: V3, size: number): void {
  parent.add(seat);
  seat.position.set(...at);
  seat.rotation.set(...turn, "YXZ");
  seat.scale.setScalar(size);
}
function bedclothes({ bed, light, onFrame, seats }: Making): void {
  const all = bed.getObjectByName("boat")!;
  // On his back, his head on the pillow and his face turned to us a little.
  seats.sleeps.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0.09, 0.42, -0.9).normalize(), new THREE.Vector3(-0.96, 0.27, 0).normalize(), new THREE.Vector3(0.25, 0.87, 0.42).normalize()));
  seats.sleeps.position.set(-0.7, 0.58, 0.06);
  seats.sleeps.scale.setScalar(1.16);
  all.add(seats.sleeps);
  const stuff = makeStuff(light), made = [0, 1].map((under) => { const heap = new Heap(); quilt(heap, under === 1 ? -0.62 : -0.42, 1.36, under, 8, 6); pillow(heap, [-0.86, 0.45 - 0.05 * under, 0.02], [0.16, 0.1, 0.16], 0.31, 0.43, 0.15 - 0.035 * under); const m = heap.mesh(stuff); all.add(m); return m; });
  const head = new Heap();
  // Her painter, coiled on the bow deck and over the side.
  head.rope(THINGS.rope, Array.from({ length: 40 }, (_, i): V3 => { const a = i * 0.52, r = 0.1 - 0.0008 * i; return [-1.42 + r * Math.cos(a), 0.66 + 0.0026 * i, 0.0 + r * sin(a)]; }), 0.018, 240);
  head.rope(THINGS.rope, [[-1.34, 0.74, 0.06], [-1.4, 0.73, 0.2], [-1.44, 0.6, 0.3], [-1.42, 0.2, 0.36], [-1.36, -0.12, 0.44], [-1.1, -0.2, 0.7], [-0.7, -0.24, 0.8]], 0.018);
  all.add(head.mesh(stuff));
  onFrame(({ doing }) => { made[0]!.visible = doing.sleeps < 0.45; made[1]!.visible = !made[0]!.visible; });
  void HULL;
}

function post({ lamp, light, hang }: Making): void {
  const heap = new Heap(), foot = sandAt(0.5, -1.15) - 0.12;
  // Driftwood, set in the sand with stones about its foot. It stands behind its lantern, and reaches over us to hold it.
  heap.limb(drift, [[0.62, foot, -1.2], [0.55, 0.55, -1.16], [0.6, 1.15, -1.1], [0.52, 1.75, -1.0], [0.34, 2.12, -0.74], [0.1, 2.26, -0.4], [-0.12, 2.2, -0.12]], (t) => 0.095 - 0.058 * t, 60, 12, 0.13);
  heap.limb(drift, [[0.55, 1.62, -1.04], [0.72, 1.92, -1.06], [0.86, 2.1, -1.12], [0.88, 2.3, -1.12]], (t) => 0.056 - 0.036 * t, 18, 9, 0.12);
  heap.limb(drift, [[0.58, 0.9, -1.12], [0.44, 1.04, -1.0], [0.4, 1.12, -0.96]], (t) => 0.036 - 0.022 * t, 8, 8, 0.1);
  times(6, (i) => { const a = i * 1.05 + 0.3; heap.stone({ color: ["#6c6a70", "#8a7f74", "#565a66"][i % 3]!, of: "stone", rough: 0.8 }, [0.62 + 0.19 * Math.cos(a), sandAt(0.6, -1.15) + 0.03, -1.17 + 0.16 * sin(a)], 0.1, 0.08, 0.085, i * 2 + 3, 2); });
  // Rope round the crook of it.
  times(4, (i) => heap.add(new THREE.TorusGeometry(0.05, 0.012, 6, 18).rotateY(PI / 2 + 0.6).translate(0.02 + i * 0.024, 2.258, -0.29 - i * 0.028), THINGS.rope));
  lamp.add(heap.mesh(makeStuff(light)));
  const cage = new Heap(), all = new THREE.Group();
  lantern(cage);
  // What the flame stands in throws no shadow: it would be all of the light's.
  all.add(cage.mesh(makeStuff(light), false), lanternGlass(light.power, light.clock));
  hang([-0.12, 2.19, -0.12], FLAME_DOWN, all);
}
/** A keg by the lantern to sit on. */
function seat({ lamp, light, seats }: Making): void {
  const heap = new Heap();
  seated(seats.sits, lamp, [-0.17, 0.74, -0.46], [0, 0.1, 0], 1.24);
  heap.limb(drift, [[-0.72, 0.25, -0.62], [-0.3, 0.27, -0.6], [0.16, 0.25, -0.66]], (t) => 0.115 - 0.01 * t, 20, 14, 0.07);
  heap.limb(drift, [[-0.1, 0.33, -0.62], [-0.04, 0.45, -0.68]], (t) => 0.035 - 0.02 * t, 5, 8);
  lamp.add(heap.mesh(makeStuff(light)));
}

const TOP = 0.86;
function bench({ bench: at, light }: Making): void {
  const heap = new Heap();
  barrel(heap, -0.98, sandAt(1.7, -0.75) - 0.04, -0.78, 0.31, 0.68, 0.2);
  barrel(heap, 0.98, sandAt(3.6, -0.75) - 0.04, -0.78, 0.31, 0.68, 0.9);
  for (const [z, seed] of [[-0.94, 2], [-0.6, 7]] as const) heap.within([seed === 2 ? 0.03 : -0.02, TOP - 0.035, z], [-PI / 2, 0, 0]).board({ ...wood, color: seed === 2 ? "#96683f" : "#a27247" }, 2.92, 0.33, 0.07, seed);
  // The board the wings are stretched on: three planks and what holds them, leant back against its own leg.
  times(3, (i) => heap.within([0.06, TOP + 0.24 + i * 0.41, -0.99 - i * 0.07], [-0.17, -0.03, 0.006 * (i - 1)]).board({ color: ["#6a4a3d", "#5f4338", "#6f4e3f"][i]!, under: "#35221d", of: "wood", rough: 0.8 }, 2.2, 0.4, 0.045, i + 3));
  for (const x of [-0.92, 1.04]) heap.within([x, TOP + 0.65, -0.985], [-0.17, -0.03, PI / 2]).board({ ...wood, color: "#8a6040" }, 1.28, 0.075, 0.03, x * 3 + 9);
  heap.within([0, 0, 0]);
  at.add(heap.mesh(makeStuff(light)));
}
function wings({ bench: at, light, onFrame, seats }: Making): void {
  seated(seats.works, at, [-1.12, TOP + 0.62, -0.42], [0.05, 0.95, 0], 1.1);
  const silk = wingsMesh(wingPicture(["#1d2f7a", "#3f78cf", "#bfe2ff"], "#f59a2c"), 1.98, 0.2, light), all = new THREE.Group(), heap = new Heap();
  all.position.set(0.06, TOP + 0.67, -0.985);
  all.rotation.set(-0.17, -0.03, 0, "YXZ");
  silk.position.z = 0.03;
  // Pins with round heads, and the thread drawn from one to the next to hold him flat.
  const pins: readonly (readonly [number, number])[] = [[-0.94, 0.52], [-0.99, 0.2], [-0.72, -0.08], [-0.72, -0.44], [-0.34, -0.52], [0.34, -0.52], [0.72, -0.44], [0.72, -0.08], [0.99, 0.2], [0.94, 0.52], [0.3, 0.42], [-0.3, 0.42]];
  for (const [x, y] of pins) { heap.limb({ color: "#dfe6ee", rough: 0.25, metal: 0.9 }, [[x, y, 0.02], [x, y, 0.1]], 0.004, 2, 5); heap.ball({ color: "#e2553c", rough: 0.3 }, [x, y, 0.105], 0.017, 0.017, 0.017, 10); }
  times(pins.length, (i) => { const [a, b] = pins[i]!, [c, d] = pins[(i + 1) % pins.length]!; heap.limb({ color: "#f1dfb4", rough: 0.6 }, [[a, b, 0.086], [(a + c) / 2, (b + d) / 2 - 0.012, 0.08], [c, d, 0.086]], 0.0035, 6, 4); });
  // Where he had got to: a needle, and gold thread through a tear.
  times(5, (i) => heap.limb({ color: "#ffcf6a", rough: 0.4, glow: 0.25 }, [[0.5 + i * 0.03, 0.05 + i * 0.022, 0.075], [0.53 + i * 0.03, 0.03 + i * 0.022, 0.082]], 0.0045, 2, 4));
  heap.limb({ color: "#ffcf6a", rough: 0.4, glow: 0.2 }, [[0.65, 0.14, 0.08], [0.72, 0.05, 0.14], [0.76, -0.12, 0.16], [0.84, -0.2, 0.12]], 0.0035, 14, 4);
  heap.limb({ color: "#e8eef5", rough: 0.18, metal: 0.95 }, [[0.82, -0.18, 0.12], [0.93, -0.3, 0.1]], (t) => 0.0075 - 0.006 * t, 3, 6);
  all.add(silk, heap.mesh(makeStuff(light)));
  at.add(all);
  // They stir on their pins, as if they had air under them.
  onFrame(({ time }) => { silk.rotation.x = 0.006 * sin(time * 0.9); silk.scale.x = 1 + 0.005 * sin(time * 1.3); });
}
function tools({ bench: at, light }: Making): void {
  const heap = new Heap(), y = TOP + 0.002;
  spool(heap, [-1.24, y, -0.62], "#c9472f"); spool(heap, [-1.05, y, -0.72], "#4f7fc2", 0.92); spool(heap, [-1.2, y + 0.18, -0.68], "#e9dcc0", 0.8); spool(heap, [1.22, y, -0.66], "#dba63c", 1.05); spool(heap, [1.0, y + 0.06, -0.5], "#7d5aa8", 0.8, true);
  scissors(heap, [-0.72, y, -0.5], -0.16, 1.25);
  // A pincushion, a cut piece of silk that hangs over the edge, and a tin of pins.
  heap.ball({ color: "#b83a30", of: "cloth", rough: 0.85 }, [0.62, y + 0.05, -0.55], 0.1, 0.062, 0.1);
  times(9, (i) => { const a = i * 2.4, r = 0.02 + 0.007 * i, x = 0.62 + r * Math.cos(a), z = -0.55 + r * sin(a); heap.limb({ color: "#dfe6ee", rough: 0.25, metal: 0.9 }, [[x, y + 0.08, z], [x + 0.02 * Math.cos(a), y + 0.17, z + 0.02 * sin(a)]], 0.003, 2, 4); heap.ball({ color: ["#f0c25a", "#f4ead2", "#6fb0a8"][i % 3]!, rough: 0.3 }, [x + 0.02 * Math.cos(a), y + 0.172, z + 0.02 * sin(a)], 0.011, 0.011, 0.011, 8); });
  heap.sheet({ color: "#8fb6dc", under: "#5d84ad", of: "cloth", rough: 0.55, thin: 0.5 }, 16, 24, (u, v): V3 => { const over = v * 0.62, drop = Math.max(0, over - 0.26); return [0.12 + 0.3 * u + 0.03 * sin(v * 7), y + 0.012 + 0.012 * sin(u * 9 + v * 5) - drop * 0.96, -0.66 + Math.min(over, 0.26) + (drop > 0 ? 0.025 + 0.03 * sin(u * 12) * ramp(drop, 0, 0.2) : 0)]; }, (_x, _y, _z, u, v) => [u * 0.5, v, 0]);
  at.add(heap.mesh(makeStuff(light)));
}

/** The stove behind the head of the bed: cold, until a warm bed is asked for. */
function fire({ bed, light, onFrame }: Making): void {
  const heap = new Heap(), all = new THREE.Group();
  stove(heap);
  all.position.set(-1.28, sandAt(-3.9, -1.5) - 0.01, -1.55);
  all.rotation.y = 0.5;
  const embers = new THREE.Mesh(new THREE.CircleGeometry(0.112, 24).translate(0, 0.45, 0.238), new THREE.MeshBasicMaterial({ color: "#000000", fog: false }));
  all.add(heap.mesh(makeStuff(light)), embers);
  const much = { value: 0 };
  all.add(smoke(light, [-0.2, 1.98, -0.06], much, "#8fa4b8", 1.5, 0.3));
  bed.add(all);
  onFrame(({ doing, time }) => { much.value = doing.warm; embers.material.color.setRGB(1, 0.36, 0.08).multiplyScalar(0.012 + doing.warm * (0.95 + 0.12 * sin(time * 7.3) + 0.08 * sin(time * 12.1))); });
}

/** Tanned with bark, as sails were: its cloth, the shade of its weave, its seams and what it was mended with. */
const SAIL = ["#6e3d34", "#472527", "#4a2828", "#3f6480"] as const;
/** The sail, hung over a spar and tied back at both sides: near the eye and dark, but where the lantern comes through it. */
function sail({ near, light, onFrame }: Making): void {
  const stuff = makeStuff(light, { sways: true }), TIE = 0.52, sides = ([-1, 1] as const).map((side) => {
    const heap = new Heap(), at = (u: number, v: number): V3 => {
      // Wide over us, gathered where it is tied, and falling from there: the folds run from the tie up and down like rays.
      const over = ramp(v, 0.02, TIE), inner = v < TIE ? mix(4.4, 0.62, over ** 0.62) : mix(0.62, 0.5, ramp(v, TIE, 1.1)), gather = exp(-(((v - TIE) / 0.13) ** 2)), wide = mix(2.6, 1.1, gather);
      const w = u ** 1.15, x = 3.72 - inner + (inner + wide) * w, deep = (0.055 + 0.10 * (1 - gather)) * (0.35 + 0.65 * ramp(u, 0, 0.1));
      const folds = sin(u * 34 + 1.6 * sin(v * 2.1 + side)) * deep * (0.7 + 0.5 * sin(u * 9 + side)) + 0.35 * deep * sin(u * 79 + v * 3 + side);
      return [side * x, mix(4.3, sandAt(side * 3.6, 1.1) + 0.005, v) + 0.05 * gather * sin(u * 27), 1.05 + folds + 0.3 * u - 0.12 * gather * (1 - u)];
    };
    const held = (v: number): number => 0.85 * ramp(v, 0.02, 0.4) * (1 - exp(-(((v - TIE) / 0.1) ** 2))), canvas: Stuff = { color: SAIL[0], under: SAIL[1], of: "cloth", rough: 0.96, thin: 0.8 };
    heap.sheet(canvas, 130, 60, at, (_x, _y, _z, u, v) => [u * 4.6, v * 4.4, held(v)]);
    // Its cloths are sewn side by side, and where it tore there is a piece of another on it.
    const on = (u0: number, u1: number, v0: number, v1: number, s: Stuff, across: number, down: number) => heap.sheet(s, across, down, (u, v) => { const [x, y, z] = at(mix(u0, u1, u), mix(v0, v1, v)); return [x, y, z + 0.012]; }, (_x, _y, _z, u, v) => [mix(u0, u1, u) * 4.6 + u0, mix(v0, v1, v) * 4.4, held(mix(v0, v1, v))]);
    for (const u of [0.055, 0.2, 0.4]) on(u, u + 0.012, 0, 1, { ...canvas, color: SAIL[2], thin: 0.4 }, 1, 90);
    on(0.075, 0.15, side < 0 ? 0.68 : 0.3, side < 0 ? 0.78 : 0.38, { ...canvas, color: SAIL[3], under: SAIL[2], thin: 0.5 }, 12, 12);
    // The rope sewn into its edge, and the lashing it is tied back with.
    heap.rope(THINGS.rope, Array.from({ length: 60 }, (_, i): V3 => { const [x, y, z] = at(0, i / 59); return [x - side * 0.008, y, z + 0.012]; }), 0.02, 260);
    const y0 = mix(4.3, 0.2, TIE);
    for (const k of [-1, 0, 1]) heap.rope(THINGS.rope, Array.from({ length: 15 }, (_, i): V3 => { const p = at((i / 14) * 0.7, TIE); return [p[0] - side * 0.015, y0 + k * 0.05 + 0.03 * sin(i * 0.8 + k), p[2] + 0.09]; }), 0.026, 60);
    const [kx, , kz] = at(0.12, TIE);
    times(11, (i) => heap.limb(THINGS.rope, [[kx, y0, kz + 0.12], [kx + (i - 5) * 0.012, y0 - 0.22, kz + 0.13 + 0.01 * sin(i * 2)], [kx + (i - 5) * 0.021, y0 - 0.46 - 0.05 * sin(i * 3.1), kz + 0.12]], 0.008, 8, 4));
    heap.ball(THINGS.rope, [kx, y0 - 0.02, kz + 0.13], 0.06, 0.055, 0.05, 12);
    const g = new THREE.Group();
    g.add(heap.mesh(stuff, false));
    near.add(g);
    return { g, side };
  });
  // It is drawn aside as he comes in, from where the picture ends and not with what stands under it.
  onFrame(({ half, doing }) => { for (const { g, side } of sides) g.position.x = side * ((half - 4.625) * 0.8 + 2.4 * (1 - ramp(doing.comes, 0.25, 1))) - near.position.x; });
}

/** Floats of the harbour's glass, washed up and kept: one hung from the bench's end, two in the sand. */
function floats({ near, bench: at, lamp, light, onFrame }: Making): void {
  void near;
  const skin = new THREE.ShaderMaterial({
    uniforms: { lampAt: light.lamp, power: light.power, warmth: light.warm }, transparent: true,
    vertexShader: "varying vec3 n, p; void main() { vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; n = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: /* glsl */ `varying vec3 n, p; uniform vec3 lampAt, warmth; uniform float power;
      void main() {
        vec3 a = normalize(n), v = normalize(cameraPosition - p), l = normalize(lampAt - p); float edge = pow(1. - max(dot(a, v), 0.), 2.2), d = length(lampAt - p);
        float near = power * 2.2 / (1. + d * d * .5), shine = pow(max(dot(reflect(-l, a), v), 0.), 60.), focus = pow(max(dot(-a, l), 0.), 5.) * (.4 + .6 * max(dot(a, v), 0.));
        vec3 c = vec3(.012, .10, .095) + vec3(.10, .42, .38) * edge * (.35 + near * .5) + vec3(.35, .75, .42) * focus * near * 1.1 + warmth * (shine * near * 2.4 + pow(max(dot(a, l), 0.), 3.) * near * .10);
        gl_FragColor = vec4(c, clamp(.5 + edge * .5 + shine + focus * .5, 0., 1.));
        #include <colorspace_fragment>
      }`,
  });
  const cords = new Heap(), ball = new THREE.SphereGeometry(1, 28, 20), hung = new THREE.Group();
  const net = (h: Heap, at_: V3, r: number) => { times(4, (i) => h.add(new THREE.TorusGeometry(r * 1.02, r * 0.045, 5, 36).rotateY((i * PI) / 4).translate(...at_), THINGS.rope)); h.add(new THREE.TorusGeometry(r * 1.02, r * 0.045, 5, 36).rotateX(PI / 2).translate(...at_), THINGS.rope); };
  const glass = (parent: THREE.Object3D, at_: V3, r: number) => { const m = new THREE.Mesh(ball, skin); m.position.set(...at_); m.scale.setScalar(r); parent.add(m); };
  const y = sandAt(-0.6, 0.15);
  net(cords, [-0.95, y + 0.13, 0.2], 0.15); glass(lamp, [-0.95, y + 0.13, 0.2], 0.15); glass(lamp, [-0.74, y + 0.075, 0.36], 0.09);
  lamp.add(cords.mesh(makeStuff(light)));
  const own = new Heap();
  net(own, [0, -0.42, 0], 0.15); own.rope(THINGS.rope, [[0, 0, 0], [0, -0.26, 0]], 0.014);
  hung.position.set(1.36, TOP - 0.05, -0.56);
  hung.add(own.mesh(makeStuff(light))); glass(hung, [0, -0.42, 0], 0.15);
  at.add(hung);
  onFrame(({ time }) => { hung.rotation.z = 0.05 * sin(time * 1.21 + 2); hung.rotation.x = 0.03 * sin(time * 0.93); });
}

/** Land far off over the water, and on it the act's own beacon, not lit yet. */
function hills({ far, light, roll }: Making): void {
  const heap = new Heap();
  const ridge = (z: number, high: number, color: string, from: number, to: number) => {
    const N = 60, tops = Array.from({ length: N + 1 }, (_, i) => { const u = i / N; return high * sin(PI * u) ** 0.6 * (0.45 + 0.35 * sin(u * 9 + z) + 0.2 * roll()); });
    heap.sheet({ color, of: "stone", rough: 1 }, N, 3, (u, v): V3 => [mix(from, to, u), tops[Math.round(u * N)]! * (1 - v) - 0.4 * v, z + 5 * v], undefined);
  };
  ridge(-64, 4.4, "#2d5663", -66, 6); ridge(-74, 5.6, "#2a5060", -14, 70); ridge(-46, 1.9, "#1c3c4a", -44, -12);
  far.add(heap.mesh(makeStuff(light), false));
}

export const beach = (): Cove => ({
  skies: { zenith: "#050b1e", upper: "#0f2a48", haze: "#2f7580", moon: "#f3f4dd", at: [1.22, 1.5], size: 0.36, shine: 0.95, deep: "#03101c", swell: 0.05, stars: 0.75, band: 0, cloud: [0.52, 0.86], fog: 0.45, shore: [0.02, 1] },
  water: -1.24,
  moon: { color: "#a9cdf0", way: [0.42, 0.62, -0.72], shine: 0.42 }, over: "#3f6da8", under: "#0c1226", dim: 0.24,
  pieces: [sand, wrack, hull, bedclothes, post, seat, bench, wings, tools, fire, sail, floats, hills],
});
