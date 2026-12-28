// Whoever Pip helped, at the cove with him (client/company.ts): each built once it is first said to be there, in a place of
// its own (cove-plan.ts), and answering a touch. The cat and the crab have files of their own.

import * as THREE from "three";
import type { Friend } from "../../../content/road.ts";
import { companyNow } from "../../company.ts";
import { LIGHT } from "../night.ts";
import { crab } from "./company-crab.ts";
import { cat } from "./company-cat.ts";
import type { Making, Now } from "./cove.ts";
import { sitsAcross, sitsAt, waterOf } from "./cove-plan.ts";
import type { Light, V3 } from "./cove-stuff.ts";
import { Heap, PI, TAU, abs, between, cos, exp, makeStuff, max, mix, ramp, sin } from "./cove-stuff.ts";
import { slowly } from "./dark-clay.ts";
import { jelly } from "./dark-jelly.ts";
import { HERS, REST, bottle } from "./dark-letter.ts";
import { alight, oneMoth, swarm } from "./dark-moth.ts";

/** What it does each frame; `ms`: how long ago it was touched, at the plain speed, or very long if it never was. */
type Move = (now: Now, ms: number) => void;
/** Puts one of them together in `into`, its feet on 0, in a measure of its own; a frame's work at a time. */
export type Comes = (it: Pick<Making, "light" | "near" | "roll"> & { onFrame(move: Move): void }, into: THREE.Group, act: 1 | 2 | 3) => Generator<void, void>;

/** Light that something in the water gives the water over it, in rings the ripples break. */
function pool(l: Light, tint: string, bright: THREE.IUniform<number>): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), new THREE.ShaderMaterial({
    uniforms: { clock: l.clock, bright, tint: { value: new THREE.Color(tint) } }, ...LIGHT,
    vertexShader: "varying vec2 at; void main() { at = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `uniform float clock, bright; uniform vec3 tint; varying vec2 at; void main() { float r = length(at), broken = .62 + .38 * sin(at.y * 26. + 2.2 * sin(at.x * 5. + clock * .8) - clock * 1.4) * sin(at.x * 9. + clock * .6 + 3. * at.y);
      gl_FragColor = vec4(tint * bright * max(0., 1. - r) * (.9 * exp(-r * r * 5.) * broken + .35 * exp(-r * r * 16.)), 1.);
      #include <colorspace_fragment>
    }`,
  }));
  m.renderOrder = 11;
  return m;
}

/** The one he cut loose from the net, larger from act to act. She floats with her crown out of the water, and lights it. */
const drifts: Comes = function* ({ light, onFrame }, into, act) {
  const clock = { value: 0 }, one = jelly({ ...light, clock }, 0.4, 12, act === 3 ? 2 : 1.5, undefined, undefined, waterOf(act)), bright = { value: 1 }, glow = pool(light, "#1f8fe0", bright), body = new THREE.Color("#1f86c4"), edge = new THREE.Color("#a9e6ff");
  const own = (one.root.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>).material.uniforms;
  glow.position.y = 0.02;
  glow.scale.set(3, 1, 3.6);
  into.add(glow, one.root);
  let was = 0, beat = 0;
  onFrame((now, ms) => {
    const lit = ramp(ms, 0, 160) * (1 - ramp(ms, 420, 1900)), up = between(ms, 60, 420, 700, 1900);
    beat += Math.min(0.1, max(0, now.time - was)) * (1 + 3.2 * lit);
    was = now.time;
    clock.value = beat;
    (own["tint"]!.value as THREE.Color).copy(body).multiplyScalar(1.25 + 1.9 * lit);
    (own["rimmed"]!.value as THREE.Color).copy(edge).multiplyScalar(1 + 0.9 * lit);
    one.much.value = 1 - 0.8 * now.dark;
    bright.value = (0.75 + 0.1 * sin(now.time * 1.1) + 1.5 * lit) * (1 - now.dark);
    one.root.position.y = 0.02 + 0.05 * sin(now.time * 0.8) + 0.22 * up;
    one.root.rotation.set(0.12 + 0.03 * sin(now.time * 0.6), 0, 0.05 * sin(now.time * 0.5) - 0.1);
  });
};

/** The one out of the jar: she sits on the lantern itself now, and nothing is between her and the light. */
const sitsByLight: Comes = function* (it, into) {
  const burns = { value: 1 }, moth = oneMoth(alight(burns), it.roll, 0.6), flame = new THREE.Vector3(), rest = new THREE.Vector3(-0.12, 0.03, 0.14), at = new THREE.Vector3();
  const dim = { value: 0.3 };
  // Her wings let the light through, and she herself does not.
  (moth.root.children[2] as THREE.Mesh).material = alight(dim);
  moth.root.traverse((m) => { m.castShadow = false; m.renderOrder = 62; });
  into.add(moth.root);
  it.onFrame((now, ms) => {
    const u = ramp(ms, 60, 2700), flies = between(ms, 40, 240, 2450, 2850), size = into.scale.x;
    // Her place on the glass goes to and fro with the lantern.
    flame.copy(now.flame).sub(it.near.position).sub(into.position).divideScalar(size);
    const a = Math.atan2(rest.x, rest.z) - TAU * u, r = mix(Math.hypot(rest.x, rest.z), 0.42, sin(PI * u) ** 0.7);
    at.set(sin(a) * r * 1.25, rest.y + 0.16 * sin(u * TAU) * (1 - u) + 0.07 * sin(PI * u), cos(a) * r).divideScalar(size);
    moth.root.position.copy(flame).add(at);
    const way = flies * -Math.cos(a);
    moth.root.rotation.set(-0.5 * flies, 0, mix(0.42, -1.1 * way, flies) + 0.02 * sin(now.time * 0.9));
    const idle = 0.26 + 0.16 * sin(now.time * 0.9) + 0.5 * max(0, sin(now.time * 0.37)) ** 24 * abs(sin(now.time * 9));
    moth.wings(mix(idle, 0.75 + 0.7 * sin(now.time * 34), flies));
    burns.value = (0.95 + 0.05 * sin(now.time * 5)) * mix(0.55, 1, now.burn) * (1 - 0.9 * now.dark);
    dim.value = 0.3 * burns.value;
  });
};

/** The little ones, each with the light it has of him, in a row on the edge of the board his wings are stretched on. */
const ROW: readonly (readonly [x: number, y: number, size: number, turn: number])[] = [[-0.94, 0.02, 0.19, 0.3], [-0.5, 0, 0.215, -0.2], [0.02, 0.01, 0.195, 0.12], [0.47, 0, 0.22, -0.35], [0.95, 0.02, 0.19, 0.2]];
const row: Comes = function* ({ light, onFrame }, into) {
  const clock = { value: 0 }, all = swarm({ ...light, clock }, ROW.length, 0.34, 0.95), at = new THREE.Vector3(), lamp = new THREE.Vector3();
  const halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: { warmth: light.warm, burns: { value: 1 } }, ...LIGHT,
    vertexShader: "varying vec2 at; void main() { at = uv * 2. - 1.; vec4 p = modelViewMatrix * instanceMatrix * vec4(0., 0., 0., 1.); p.xy += position.xy * length(modelMatrix[0].xyz) * .62; gl_Position = projectionMatrix * p; }",
    fragmentShader: "uniform vec3 warmth; uniform float burns; varying vec2 at; void main() { float r = length(at); gl_FragColor = vec4(warmth * burns * max(0., 1. - r) * (.55 * exp(-r * r * 26.) + .30 * exp(-r * r * 5.)), 1.);\n#include <colorspace_fragment>\n }",
  }), ROW.length), m4 = new THREE.Matrix4();
  halos.frustumCulled = false;
  halos.renderOrder = 59;
  into.add(all.moths, all.lamps, halos);
  let was = 0, beat = 0;
  onFrame((now, ms) => {
    const flies = between(ms, 0, 200, 2500, 3100);
    // At rest their wings go slowly, and in the air as fast as they can.
    beat += Math.min(0.1, max(0, now.time - was)) * mix(0.07, 1.5, flies);
    was = now.time;
    clock.value = beat;
    (halos.material as THREE.ShaderMaterial).uniforms["burns"]!.value = (0.9 + 0.08 * sin(now.time * 7)) * (1 - now.dark);
    ROW.forEach(([x, y, size, turn], i) => {
      const own = between(ms, 70 * i, 70 * i + 500, 2050 + 110 * i, 2650 + 110 * i), a = now.time * (1.9 + 0.3 * (i % 3)) + i * 1.9;
      at.set(x * mix(1, 0.8, own) + own * 0.26 * cos(a), y + size * 0.36 + own * (0.34 + 0.1 * (i % 2) + 0.12 * sin(a * 1.3)), 0.05 + own * (0.2 + 0.2 * sin(a)));
      const swings = 0.05 * sin(now.time * 1.3 + i * 2) + 0.3 * own * sin(now.time * 4 + i);
      lamp.set(at.x + size * swings, at.y - size * 1.2, at.z + 0.06);
      all.set(i, at, size, turn + own * 0.7 * cos(a), 0.12 * sin(i * 2.3) - own * 0.5 * sin(a), lamp);
      halos.setMatrixAt(i, m4.makeTranslation(lamp.x, lamp.y, lamp.z));
    });
    all.done();
    halos.instanceMatrix.needsUpdate = true;
  });
};

/** Her letter in its bottle: it stands where he works, and is not opened again. */
const stands: Comes = function* ({ light, onFrame }, into) {
  const b = bottle({ light, stuff: (how) => makeStuff(light, how) }, 0, 0.6), paper = new Heap(), rolled = new THREE.Group(), flash = { value: 0 };
  yield;
  paper.sheet({ color: "#f4e6c6", under: "#b99a62", of: "cloth", rough: 0.9, thin: 0.8, glow: 0.14 }, 30, 4, (u, v): V3 => { const a = u * TAU * 1.6, r = 0.066 - 0.018 * u; return [(v - 0.5) * 0.42, r * sin(a), r * cos(a)]; }, (_x, _y, _z, u, v) => [u, v, 0]);
  for (const x of [-0.014, 0.014]) paper.add(new THREE.TorusGeometry(0.071, 0.01, 6, 20).rotateY(PI / 2).translate(x, 0, 0), { color: HERS.wing, of: "wool", rough: 0.8, glow: 0.12 });
  rolled.add(paper.mesh(makeStuff(light), false));
  rolled.position.set(...REST.at);
  rolled.quaternion.copy(REST.turn);
  b.within.add(rolled);
  const star = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: { flash }, ...LIGHT, depthTest: false,
    vertexShader: "varying vec2 at; void main() { at = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "uniform float flash; varying vec2 at; void main() { vec2 q = abs(at); float r = length(at), ray = exp(-q.x * 34.) * exp(-q.y * 4.) + exp(-q.y * 34.) * exp(-q.x * 5.); gl_FragColor = vec4(vec3(1., .86, .52) * flash * max(0., 1. - r) * (ray + .5 * exp(-r * r * 22.)), 1.);\n#include <colorspace_fragment>\n }",
  }));
  star.position.set(0, 0.63, 0.24);
  star.renderOrder = 62;
  into.add(b.root, star);
  onFrame((now, ms) => {
    const rocks = ms < 1900 ? sin(ms / 105) * exp(-ms / 520) * ramp(ms, 0, 60) : 0;
    b.dark.value = now.dark;
    b.root.rotation.set(0, 0.35 + 0.5 * rocks, 0.13 * rocks);
    rolled.rotation.x = 0;
    rolled.position.y = REST.at[1] + 0.05 * between(ms, 0, 160, 300, 900);
    flash.value = 1.25 * between(ms, 60, 300, 420, 1300);
    star.scale.setScalar(0.9 + 0.7 * ramp(ms, 60, 500));
    star.visible = flash.value > 0.01;
  });
};

const COMES: Readonly<Record<Friend, Comes>> = { cat, jelly: drifts, moth: sitsByLight, moths: row, crab, letter: stands };

export type Company = { /** Puts a piece of one who is not there yet together; false: they all are. */ grow(): boolean; lacks(): boolean; set(now: Now): void };
export function makeCompany(act: 1 | 2 | 3, it: Making): Company {
  const all = new Map<Friend, { readonly into: THREE.Group; readonly moves: Move[]; readonly step: (it: Making) => void | boolean; whole: boolean }>();
  const missing = (): Friend | undefined => companyNow().find((who) => all.get(who)?.whole !== true);
  return {
    lacks: () => missing() !== undefined,
    grow() {
      const who = missing();
      if (who === undefined) return false;
      let one = all.get(who);
      if (one === undefined) {
        const into = new THREE.Group();
        into.visible = false;
        it.near.add(into);
        all.set(who, (one = { into, moves: [], step: slowly<Making>((own) => COMES[who]({ ...own, onFrame: (move) => { one!.moves.push(move); } }, into, act)), whole: false }));
      }
      if (one.step(it) !== true) one.whole = true;
      return missing() !== undefined;
    },
    set(now) {
      const here = companyNow();
      for (const [who, { into, moves, whole }] of all) {
        into.visible = whole && here.includes(who);
        if (!into.visible) continue;
        const { at, turn, size, turned } = sitsAt(act, who);
        into.position.set(sitsAcross(act, now.half, who), at[1], at[2]);
        into.rotation.y = turn;
        into.scale.set(turned === true ? -size : size, size, size);
        for (const move of moves) move(now, now.doing.touched?.[who] ?? 1e9);
      }
    },
  };
}
