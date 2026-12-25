// The open half of the Doorman's coat (figures/foes/a3_gate_one.glb): a sheet between the edge that hangs on him and the edge
// in his hand, on five bones of its own. `hang-leaf0` is the hinge down his front from the waist, 1 and 3 the line under his elbow (above and
// below), 2 and 4 the edge under his hand. They hang straight down whatever the arm does, turn only about the upright, each
// the way the cloth runs there, and what is below comes after late. His hand moved before him lays the sheet over his bent
// arm with its red outside to us: so it is shut. Inside it runs a corridor of doors, and as many of them stand open, with light
// out of them, as cards are at work (mechanics/cage/ring.ts). own-bones.ts has it asked once a frame, when all other bones stand.
import * as THREE from "three";
import type { Stands } from "../../../../../packages/shell/src/cinema/figure/limbs.ts";
import { meshesOf } from "../../../../../packages/shell/src/cinema/figure/read.ts";
import type { OwnBones, Wearing } from "./own-bones.ts";

const V = THREE.Vector3, Q = THREE.Quaternion, UP = new V(0, 1, 0);
/** What the builder says beyond a pose, 0 to 1 each. */
export type Own = {
  /** The cap jumps, as the blow does. */
  cap: number;
  /** The sheet's foot is swung out. */
  wide: number;
  /** The lines of light in the corridor go out one after the other, from its end to us; its eyes stay. */
  out: number;
  /** How far each door of the corridor stands open, the nearest first. */
  readonly doors: number[];
};
const DOORS = 7;
const SAYS = new WeakMap<object, Own>();
export const BIG_COAT = (him: object): Own => { const own: Own = { cap: 0, wide: 0, out: 0, doors: Array.from({ length: DOORS }, () => 0) }; SAYS.set(him, own); return own; };

/** Each door as it was painted, left and right by turns: at its top and at its foot, how far across its hinge is and the line of light it stands ajar by, and at the hinge and at the line how high; points of the painting, which is `POINT` of the file's metres each, its floor at 1482 and his middle at 600. */
const PAINTED: readonly (readonly [top: readonly [number, number, number, number], foot: readonly [number, number, number, number]])[] = [
  [[86, 462, 149, 522], [50, 986, 122, 944]], [[586, 440, 540, 502], [576, 1022, 521, 980]], [[172, 548, 213, 586], [153, 906, 198, 872]], [[519, 528, 478, 580], [508, 936, 462, 896]],
  [[222, 598, 248, 622], [210, 858, 235, 836]], [[463, 594, 441, 622], [455, 880, 428, 851]], [[255, 632, 270, 648], [244, 832, 259, 816]],
];
const vec4s = (n: 0 | 1): string => `vec4[${DOORS}](${PAINTED.map((d) => `vec4(${d[n].map((x) => x.toFixed(1)).join(", ")})`).join(", ")})`;
/** GLSL: `leafRest` is a place of him as he rests, in the file's metres, and `leafLooks` which way it looks there; the corridor's middle is .341 to his right, its nearest line of light .248 from there. Its eyes are over the end of the corridor. */
const CORRIDOR = `
  // His eyes are lamps in every light a room has.
  if (leafRest.y > 1.42) totalEmissiveRadiance *= 1. + 1.1 * smoothstep(.30, .55, max(totalEmissiveRadiance.g, totalEmissiveRadiance.b));
  if (leafLooks > 0. && leafRest.x < -.03 && leafRest.y < 1.33 && leafRest.z > -.015) {
    vec2 at = vec2(leafRest.x * 810. + 600., 1482. - leafRest.y * 810.);
    const vec4 tops[${DOORS}] = ${vec4s(0)}, feet[${DOORS}] = ${vec4s(1)};
    const vec3 cold = vec3(.80, .92, 1.);
    // Where the lights are out by now the doors are shut again.
    float far = abs(leafRest.x + .341) / .248, on = leafOut > 0. && leafRest.y < 1.21 ? smoothstep(leafOut * 1.2 - .05, leafOut * 1.2, far) : 1.;
    for (int n = 0; n < ${DOORS}; n++) if (leafDoors[n] > 0.) {
      vec4 a = tops[n], b = feet[n];
      float hinge = mix(a.x, b.x, (at.y - a.y) / (b.y - a.y)), line = mix(a.z, b.z, (at.y - a.w) / (b.w - a.w)), in_ = (at.x - hinge) / (line - hinge), high = mix(a.y, a.w, in_), low = mix(b.y, b.w, in_), soft = .05 + 1.5 / abs(line - hinge);
      // The door has swung in: light fills its frame but for the leaf at the hinge, and lies on the floor before it.
      float lit = smoothstep(1. - .80 * leafDoors[n] - soft, 1. - .80 * leafDoors[n] + soft, in_) * smoothstep(1.12, 1.02, in_) * smoothstep(-2., 2., at.y - high) * smoothstep(-2., 2., low - at.y) * on;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.), lit);
      totalEmissiveRadiance = mix(totalEmissiveRadiance, cold * (.72 + .26 * in_), lit);
      vec2 foot = vec2((at.x - b.z) * sign(b.z - b.x), at.y - b.w) / (b.w - a.w) * vec2(4.2, 15.) - vec2(.35, .45);
      totalEmissiveRadiance += cold * .42 * leafDoors[n] * exp(-dot(foot, foot)) * step(low, at.y);
    }
    if (!(far < .20 && leafRest.y > .925)) totalEmissiveRadiance *= on;
  }`;
const NAMES = ["hang-leaf0", "hang-leaf1", "hang-leaf2", "hang-leaf3", "hang-leaf4"] as const;
/** How far a line has turned about the upright since the rest, never the short way through his body: from -100 to 260 degrees, over his front. */
const swung = (from: THREE.Vector3, to: THREE.Vector3): number => { const a = Math.atan2(from.z * to.x - from.x * to.z, from.x * to.x + from.z * to.z); return a < -1.75 ? a + 2 * Math.PI : a; };

export function leaf({ him, model, rest, now, tall }: Wearing): OwnBones | null {
  const own = SAYS.get(him);
  if (own === undefined || !NAMES.every((n) => rest.has(n))) return null;
  const dark = { value: 0 }, doors = { value: own.doors };
  for (const material of new Set(meshesOf(model).flatMap((mesh) => mesh.material))) {
    const before = material.onBeforeCompile, key = material.customProgramCacheKey();
    material.onBeforeCompile = (shader, renderer) => {
      before.call(material, shader, renderer);
      Object.assign(shader.uniforms, { leafOut: dark, leafDoors: doors });
      shader.vertexShader = `varying vec3 leafRest; varying float leafLooks;\n${shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n\tleafRest = (bindMatrix * vec4(position, 1.)).xyz; leafLooks = (bindMatrix * vec4(normal, 0.)).z;")}`;
      shader.fragmentShader = `varying vec3 leafRest; varying float leafLooks; uniform float leafOut, leafDoors[${DOORS}];\n${shader.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>${CORRIDOR}`)
        // The cool light along everybody's edge (worn.ts `skins`) lay over the whole sheet as it is pulled round him, for one sees it aslant then: grey, where his coat is red.
        .replace("(.26 + .22 * normal.y)", "(.26 + .22 * normal.y) * (leafRest.x < -.03 && leafRest.y < 1.3 ? .15 : 1.)")}`;
    };
    material.customProgramCacheKey = () => `${key} corridor`;
  }
  const R = (n: string): Stands => rest.get(n)!, N = (n: string): Stands => now.get(n)!;
  /** A place that is stiff on a bone. */
  const on = (n: string, p: THREE.Vector3): THREE.Vector3 => p.clone().sub(R(n).at).applyQuaternion(N(n).turn.clone().multiply(R(n).turn.clone().invert())).add(N(n).at);
  const flat = (a: THREE.Vector3, b: THREE.Vector3): THREE.Vector3 => b.clone().sub(a).setY(0), [h, e, w, e2, w2] = NAMES.map((n) => R(n).at) as [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3];
  const r1 = flat(h, e), r2 = flat(e, w), under = e.clone().sub(R("fore-1").at), low = [e2.clone().sub(e), w2.clone().sub(w)] as const, hinge = h.clone().setY(R("hips").at.y * .42);
  // the low bones come after: a weight on a string at each
  const lag = [new V(), new V()] as const, fast = [new V(), new V()] as const, was = [new V(), new V()] as const; let last = -1;
  const set = (n: string, at: THREE.Vector3, yaw: number, lean?: THREE.Quaternion): void => { N(n).at.copy(at); N(n).turn.copy(R(n).turn).premultiply(new Q().setFromAxisAngle(UP, yaw)); if (lean) N(n).turn.premultiply(lean); };
  const follows = (time: number): void => {
    dark.value = own.out;
    const H = on("body", h), W = on("fist-1", w), elbow = N("fore-1").at, a0 = swung(r1, flat(H, elbow)), E = elbow.clone().add(under.clone().applyAxisAngle(UP, a0 * .5));
    const y1 = swung(r1, flat(H, E)), y2 = swung(r2, flat(E, W)), dt = last < 0 || time <= last ? 0 : Math.min(.05, time - last); last = time;
    const ways = [(y1 + y2) / 2, y2] as const, tops = [E, W] as const;
    // the hinge runs down his front from his waist and hangs straight below his hips, however he bows
    const hips = N("hips"), turned = hips.turn.clone().multiply(R("hips").turn.clone().invert()), ahead = new V(0, 0, 1).applyQuaternion(turned), foot = hinge.clone().sub(R("hips").at).applyAxisAngle(UP, Math.atan2(ahead.x, ahead.z)).add(hips.at), knees = Math.max(...["shin-1", "shin1"].map((n) => N(n).at.clone().sub(foot).dot(ahead))) + .036 * tall;
    // never behind his knees
    if (knees > 0) foot.addScaledVector(ahead, knees);
    const down = foot.clone().sub(H).normalize(); set("hang-leaf0", H, y1 * .8, new Q().setFromUnitVectors(hinge.clone().sub(h).normalize(), down));
    for (const k of [0, 1] as const) {
      const spot = tops[k]; if (dt > 0) { const v = spot.clone().sub(was[k]).divideScalar(dt); fast[k].addScaledVector(lag[k], -120 * dt).addScaledVector(v, -4.4 * dt).multiplyScalar(Math.exp(-8 * dt)); lag[k].addScaledVector(fast[k], dt).clampLength(0, .11 * tall); } was[k].copy(spot);
      const drop = low[k].clone().applyAxisAngle(UP, ways[k]), out = flat(H, W).normalize().multiplyScalar(own.wide * .05 * tall * (k + 1)), hung = drop.clone().add(lag[k]).add(out).setLength(drop.length()), lean = new Q().setFromUnitVectors(drop.clone().normalize(), hung.clone().normalize());
      set(k === 0 ? "hang-leaf1" : "hang-leaf2", spot, ways[k], lean); set(k === 0 ? "hang-leaf3" : "hang-leaf4", spot.clone().add(hung), ways[k], lean.clone().multiply(lean));
    }
    // His cap sits on his head and does not swing; struck, it jumps and comes down again.
    if (rest.has("hang-cap")) {
      const cap = N("hang-cap"), jumps = Math.min(1, Math.max(0, own.cap));
      cap.at.copy(on("crown", R("hang-cap").at)).addScaledVector(UP, Math.sin(jumps * 2.6) * .05 * tall);
      cap.turn.copy(R("hang-cap").turn).premultiply(N("crown").turn.clone().multiply(R("crown").turn.clone().invert())).premultiply(new Q().setFromAxisAngle(new V(0, 0, 1), -.22 * jumps));
    }
  };
  return { follows };
}
