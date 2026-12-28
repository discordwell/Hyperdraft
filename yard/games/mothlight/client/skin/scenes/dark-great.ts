// The jellyfish of the net (dark-jelly.ts), grown: the same bell in finer pieces and at a slower beat, more arms and more
// threads, and one arm she can hold out, with a piece of the net still wound about it.

import * as THREE from "three";
import { LIGHT } from "../night.ts";
import { Heap, TAU, clamp, cos, mix, ramp, sin, times } from "./cove-stuff.ts";
import type { V3 } from "./cove-stuff.ts";
import { jelly } from "./dark-jelly.ts";
import type { Jelly } from "./dark-jelly.ts";
import { HEMP, cord, knot } from "./dark-net.ts";
import { OVER_IT } from "./dark-under.ts";
import type { Making, Now } from "./scene.ts";

const grid = (all: readonly number[], index: readonly number[], n: number): THREE.BufferGeometry => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array((all.length / n) * 3), 3)); g.setAttribute("of", new THREE.Float32BufferAttribute(all, n)); g.setIndex([...index]); return g; };
/** The skins of the bell, 0 its outer and 1 its inner one, in the measure dark-jelly.ts bends them by. */
function skins(which: readonly number[]): THREE.BufferGeometry {
  const v: number[] = [], ix: number[] = [], A = 160, S = 26;
  for (const k of which) { const from = v.length / 3; times(S + 1, (j) => times(A + 1, (i) => v.push((i / A) * TAU, (j / S) ** 0.9, k))); times(S, (j) => times(A, (i) => { const a = from + j * (A + 1) + i, b = a + A + 1; if (k === 0) ix.push(a, a + 1, b, a + 1, b + 1, b); else ix.push(a, b, a + 1, a + 1, b, b + 1); })); }
  return grid(v, ix, 3);
}
function strips(n: number, rows: number, wide: (i: number) => number): THREE.BufferGeometry {
  const v: number[] = [], ix: number[] = [];
  times(n, (i) => { const from = v.length / 4; times(rows + 1, (j) => { for (const s of [-1, 1]) v.push(((i + 0.5) / n) * TAU, j / rows, s, wide(i)); }); times(rows, (j) => { const a = from + j * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }); });
  return grid(v, ix, 4);
}

/** Where she is, how large, how she leans; how bright, and how white with her sting. */
export type Is = { readonly at: V3; readonly lean: V3; readonly much: number; readonly flash: number; readonly beat: number };

/** She herself, but for the arm she holds out. `size`: from her middle to her margin. */
export const great = (size: number, is: (now: Now) => Is) => ({ near, light, onFrame }: Making): void => {
  const clock = { value: 0 }, one: Jelly = jelly({ ...light, clock }, 0.4, 40, 2.3), shapes = [skins([0]), strips(7, 54, () => 1), strips(44, 40, (i) => 0.35 + ((i * 0.618) % 1) * 0.75), skins([0, 1])];
  one.root.children.forEach((c, i) => {
    const m = c as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
    m.geometry = shapes[i]!;
    // As large as she is now her margin has more scallops, and there are more canals to it.
    for (const at of ["vertexShader", "fragmentShader"] as const) m.material[at] = m.material[at].replaceAll("cos(a * 16. + id)", ".55 * cos(a * 40. + id)").replaceAll("a * 16.", "a * 40.").replaceAll("a * 32.", "a * 80.")
      .replace("shine * 1.1", "shine * .3").replace("+ shine +", "+ shine * .3 +").replace("loop * 1.25 + full * 1.3", "loop * 2.3 + full * 2.2").replace("clamp(.34 +", "clamp(.22 +");
  });
  one.root.scale.setScalar(size);
  near.add(one.root);
  const l = new THREE.PointLight("#49b2ff", 1, 0, 2), low = new THREE.PointLight("#2f7fe0", 1, 0, 2);
  near.add(l, low);
  let was = 0, own = 0;
  onFrame((now) => {
    const { at, lean, much, flash, beat } = is(now);
    // Her beat goes on where it is, however much quicker it gets.
    own += clamp(now.time - was, 0, 0.1) * beat; was = now.time;
    clock.value = now.time * 0.5 + own;
    one.root.position.set(...at);
    one.root.rotation.set(...lean);
    one.much.value = much;
    one.flash.value = flash;
    l.position.set(at[0] - 0.5, at[1] + 0.86 * size, at[2] + 1.6); low.position.set(at[0] - 1.1, at[1] + 0.1 * size, at[2] + 2.2);
    l.intensity = (3.6 + 14 * flash) * much; low.intensity = (4.5 + 10 * flash) * much;
  });
};

/** The arm: a line of points it lies along, from under her bell to its tip. */
export type Line = readonly V3[];
export const arm = (lies: (now: Now) => Line, is: (now: Now) => Pick<Is, "much" | "flash">) => (it: Making): void => {
  const { near, light, maps, stuff, onFrame } = it, ROWS = 64, LAYERS = 3, at = new Float32Array(LAYERS * (ROWS + 1) * 6), next = new Float32Array(at.length), of: number[] = [], index: number[] = [], g = new THREE.BufferGeometry();
  times(LAYERS, (k) => { const from = of.length / 3; times(ROWS + 1, (j) => { for (const s of [-1, 1]) of.push(j / ROWS, s, k); }); times(ROWS, (j) => { const a = from + j * 2; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }); });
  g.setAttribute("position", new THREE.BufferAttribute(at, 3)); g.setAttribute("next", new THREE.BufferAttribute(next, 3)); g.setAttribute("of", new THREE.Float32BufferAttribute(of, 3)); g.setIndex(index);
  const u = { clock: light.clock, lampAt: light.lamp, warmth: light.warm, power: light.power, much: { value: 1 }, flash: { value: 0 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: u, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    // Three ribbons on one line: its flesh, and two frills that wave to either side of it.
    vertexShader: `attribute vec3 next, of; uniform float clock; varying vec3 q, p; void main() { q = of; vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; vec4 a = viewMatrix * w, b = modelViewMatrix * vec4(next, 1.); vec2 way = normalize(b.xy / -b.z - a.xy / -a.z + 1e-5), side = vec2(-way.y, way.x);
      float t = of.x, frill = step(.5, of.z), turn = of.z * 3.14159, wave = sin(t * 34. - clock * 1.1 + turn), wide = mix(.046 * (1.15 - .8 * t), (.15 * sin(3.14159 * min(1., t * .82 + .16)) + .02) * (.72 + .34 * wave * of.y), frill);
      a.xy += side * (of.y * wide + frill * .035 * sin(t * 21. - clock * .8 + turn)); a.z += frill * .02 * wave; gl_Position = projectionMatrix * a; }`,
    fragmentShader: `uniform vec3 lampAt, warmth; uniform float clock, power, much, flash; varying vec3 q, p; void main() { float t = q.x, x = abs(q.y), run = pow(.5 + .5 * sin(t * 11. - clock * 2.), 4.), f = flash * (.6 + .4 * sin(clock * 53. + t * 30.)); vec3 to = lampAt - p; float lamp = power * 1.4 / (.6 + dot(to, to) * 2.), ends = smoothstep(.04, .34, t) * smoothstep(1., .96, t), alpha; vec3 c;
      if (q.z < .5) { float round_ = sqrt(max(0., 1. - x * x)); c = mix(vec3(.05, .28, .60), vec3(.50, .78, 1.), .10 + .35 * round_ + .5 * run); alpha = (.28 + .34 * round_) * ends; }
      else { float fold = .5 + .5 * sin(t * 88. + q.z * 5. + 6. * x); c = mix(vec3(.12, .36, .70), vec3(.72, .70, 1.), .45) * (.32 + .75 * fold * x + .35 * smoothstep(.86, 1., x)); alpha = (.13 + .36 * fold * smoothstep(.3, 1., x) + .30 * smoothstep(.88, 1., x)) * ends; }
      c += warmth * lamp * .35 + vec3(.7, .93, 1.) * f; alpha = min(.95, alpha * (1. + f)) * much; gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
      gl_FragColor = vec4(gl_FragColor.rgb * alpha, alpha * .8); }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 44;
  near.add(m);
  // The piece of the net: wound twice about the arm, and the rest of it hanging, torn, with a cork on it.
  const OLD = { ...HEMP, color: "#a39673", glow: 0.05 }, heap = new Heap(), net = new THREE.Group(), wide = 0.2, high = 0.23, on = (a: number, b: number): V3 => [a * wide * 0.5 * mix(0.3, 1, ramp(b, 0, 3.5)) + 0.012 * sin(b * 2 + a), -b * high * 0.5 - 0.02 * cos(a * 1.4), 0.05 * sin(a * 0.9 + b * 0.5)];
  times(3, (i) => cord(heap, (t) => { const a = t * TAU; return [0.092 * cos(a), 0.03 * i - 0.02 + 0.05 * sin(a), 0.092 * sin(a)]; }, 0.58, 0.015, 0.03, OLD));
  const has = (a: number, b: number): boolean => b >= 0 && (b < 4 ? Math.abs(a) <= 3 : b < 6 ? a > -3 && a <= 2 : b < 8 ? a > -2 && a < 2 : a === 0 && b < 10);
  for (let b = 0; b < 10; b++) for (let a = -3; a <= 3; a++) if ((a + b) % 2 === 0 && has(a, b)) {
    if (b > 0) knot(heap, on(a, b), a * 1.3 + b);
    for (const s of [-1, 1]) {
      const to = on(a + s, b + 1), from = on(a, b), whole = has(a + s, b + 1), k = whole ? 1 : 0.45 + 0.2 * sin(a * 5 + b * 3);
      cord(heap.within([0, 0, 0]), (t) => [mix(from[0], to[0], t * k), mix(from[1], to[1], t * k) - (whole ? 0 : 0.05 * t * t), mix(from[2], to[2], t * k) + (whole ? 0 : 0.03 * t)], 0.15 * k, 0.0135, 0.03, OLD);
    }
  }
  heap.within([0, 0, 0]).ball({ color: "#a8703f", under: "#5d3a22", of: "wood", rough: 0.9 }, [on(2, 4)[0] + 0.03, on(2, 4)[1] - 0.05, 0.05], 0.062, 0.078, 0.062, 14);
  const rope = heap.mesh(stuff({ rim: 0.5 }), false);
  rope.renderOrder = OVER_IT + 1;
  rope.scale.setScalar(1.15);
  net.add(rope);
  near.add(net);
  // Where she touches him.
  const spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: maps.dot, color: "#cfeaff", fog: false, opacity: 0, ...LIGHT })), tip = new THREE.PointLight("#bfe4ff", 0, 0, 2);
  spark.renderOrder = 62;
  near.add(spark, tip);
  const p = new THREE.Vector3(), way = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), round = new THREE.Quaternion();
  onFrame((now) => {
    const curve = new THREE.CatmullRomCurve3(lies(now).map((x) => new THREE.Vector3(...x))), { much, flash } = is(now), { time } = now;
    const put = (t: number, into: THREE.Vector3) => { curve.getPoint(clamp(t), into); const k = ramp(t, 0.1, 1); into.x += 0.06 * k * sin(time * 0.9 - t * 5); into.y += 0.04 * k * sin(time * 0.7 - t * 4 + 1); into.z += 0.06 * k * sin(time * 0.8 - t * 4.4); return into; };
    times(ROWS + 1, (j) => { put(j / ROWS, p); put(j / ROWS + 0.012 * (j === ROWS ? -1 : 1), way); if (j === ROWS) way.sub(p).negate().add(p); for (let k = 0; k < LAYERS; k++) for (const s of [0, 1]) { const o = (k * (ROWS + 1) + j) * 6 + s * 3; p.toArray(at, o); way.toArray(next, o); } });
    g.getAttribute("position").needsUpdate = g.getAttribute("next").needsUpdate = true;
    u.much.value = much; u.flash.value = flash;
    put(1, spark.position); tip.position.copy(spark.position).z += 0.3;
    spark.scale.setScalar(0.5 + 1.5 * flash); spark.material.opacity = flash * (0.7 + 0.3 * sin(time * 61)); tip.intensity = 7 * flash;
    put(0.8, p);
    net.position.copy(p);
    // It hangs straight, and swings a little as the water moves.
    round.setFromUnitVectors(up, way.set(0.12 * sin(time * 0.6), 1, 0.1 * sin(time * 0.47)).normalize());
    net.quaternion.copy(round);
    rope.rotation.y = 0.25 * sin(time * 0.31);
    rope.visible = much > 0.02;
  });
};
