// The tar SCP-106 stands in (figures/foes/a2_scp_106.glb). His pool lies on the floor (`face-pool`) and the foot of the
// pillar he is stands in it (`face-foot`): both go where the pool goes, and never lean with him. Whatever of him is lower
// than the pool's skin is laid flat under it, corner by corner, so he sinks into it and comes up out of it, with no hole
// in the floor and nothing under it. Behind one of the Beast's cards his near arm goes into a hole that stands in the air
// (`face-hole`). The builder (big/scp_106.ts) says how much of each; own-bones.ts has it asked once a frame.
import * as THREE from "three";
import type { Stands } from "../../../../../packages/shell/src/cinema/figure/limbs.ts";
import type { OwnBones, Wearing } from "./own-bones.ts";
import { meshesOf } from "../../../../../packages/shell/src/cinema/figure/read.ts";

const V = THREE.Vector3, Q = THREE.Quaternion;
const { max, min, sin } = Math;
/** `sunk`: how far he is down in it, 0 to 1; `across`: how far the pool is from his place, in hundredths of his height; `wide`: how large it is; `wall`: how far his near arm is in the hole; `level`: what turns the ways of his own floor back to the room's, for the stage turns and tips whoever it takes across, and the pool always lies as it was painted. */
export type Own = { time: number; sunk: number; across: number; wide: number; wall: number; readonly level: THREE.Quaternion; /** How far the stage has lifted him off the floor for his blow: his pool stays on it. */ lift: number };
const SAYS = new WeakMap<object, Own>();
export const TAR = (him: object): Own => { const own: Own = { time: 0, sunk: 0, across: 0, wide: 1, wall: 0, level: new Q(), lift: 0 }; SAYS.set(him, own); return own; };

/** How wide the pool is and how far it leans to us, as painted, and how far under its skin what has gone down lies: hundredths of his height. */
const POOL = { wide: 39.5, leans: Math.atan(.158), under: .75 } as const;
/** What of him is gone into the hole: his hand, and what drips from it. */
const GOES_IN = /^(fist-1|curl\da-1|curl\db-1|thumbb?-1|hang-(ring|little)-1)$/;
const ACROSS = new V(1, 0, 0), LOOKS = new V(.62, 0, .785).normalize(), INTO = new V();
const soft = (k: number): number => { const t = min(1, max(0, k)); return t * t * (3 - 2 * t); };

export function slick({ him, model, bones, rest, now, tall }: Wearing): OwnBones | null {
  const own = SAYS.get(him);
  if (own === undefined || !["face-pool", "face-foot", "face-hole"].every((n) => bones.has(n))) return null;
  const u = tall / 100, R = (n: string): Stands => rest.get(n)!, N = (n: string): Stands => now.get(n)!, names = [...bones.keys()].filter((n) => GOES_IN.test(n));
  // Where the pool's skin is, and which way it looks.
  const at = { value: new V() }, up = { value: new V(0, Math.cos(POOL.leans), Math.sin(POOL.leans)) }, wide = { value: POOL.wide * u }, under = { value: POOL.under * u }, pool = { value: -1 };
  /** The same in a picture made without a graphics card (the workshop's). */
  const lays = (p: THREE.Vector3, bone: number): void => {
    if (bone === pool.value) return;
    const q = p.clone().sub(at.value), h = q.dot(up.value);
    if (h >= -under.value) return;
    q.addScaledVector(up.value, -h).clampLength(0, wide.value * .92);
    p.copy(at.value).add(q).addScaledVector(up.value, -under.value);
  };
  for (const mesh of meshesOf(model)) if (mesh instanceof THREE.SkinnedMesh) { pool.value = mesh.skeleton.bones.findIndex((b) => b.name === "face-pool"); mesh.userData["lays"] = lays; }
  for (const material of new Set(meshesOf(model).flatMap((mesh) => mesh.material))) {
    const before = material.onBeforeCompile, key = material.customProgramCacheKey();
    material.onBeforeCompile = (shader, renderer) => {
      before.call(material, shader, renderer);
      Object.assign(shader.uniforms, { tarAt: at, tarUp: up, tarWide: wide, tarUnder: under, tarPool: pool });
      shader.vertexShader = `uniform vec3 tarAt, tarUp; uniform float tarWide, tarUnder, tarPool;\n${shader.vertexShader.replace("#include <skinning_vertex>", `#include <skinning_vertex>
  #ifdef USE_SKINNING
  if (abs(skinIndex.x - tarPool) > .5) {
    vec3 tarQ = transformed - tarAt; float tarH = dot(tarQ, tarUp);
    if (tarH < -tarUnder) { tarQ -= tarUp * tarH; float tarR = length(tarQ); if (tarR > tarWide * .92) tarQ *= tarWide * .92 / tarR; transformed = tarAt + tarQ - tarUp * tarUnder; }
  }
  #endif`)}`;
      // The cool light along everybody's edge (worn.ts `skins`) is for dark cloth before a dark wall. On tar it lay like milk.
      shader.fragmentShader = shader.fragmentShader.replace("(.26 + .22 * normal.y)", "(.26 + .22 * normal.y) * smoothstep(.012, .10, dot(diffuseColor.rgb, vec3(.3, .6, .1)))");
    };
    material.customProgramCacheKey = () => `${key} tar`;
  }
  const back = new Q(), turn = new Q(), first = R("face-foot").at.clone().sub(R("face-pool").at);
  let size = 1, shrinks = 1, grown = 0;
  return {
    moves: () => {
      const t = own.time, breath = 1 + .012 * sin(t * 1.1);
      size = max(.02, own.wide * breath);
      const p = N("face-pool"), f = N("face-foot"), spin = turn.setFromAxisAngle(up.value, .07 * sin(t * .37));
      back.copy(own.level);
      p.at.copy(R("face-pool").at); p.at.x += own.across * u; p.at.y -= own.lift * u;
      p.at.applyQuaternion(back); p.turn.copy(R("face-pool").turn).premultiply(spin).premultiply(back);
      f.at.copy(R("face-pool").at).add(first); f.at.x += own.across * u; f.at.y -= own.lift * u + 24 * u * soft((own.sunk - .38) / .5);
      f.at.applyQuaternion(back); f.turn.copy(R("face-foot").turn).premultiply(back);
      // He has no feet. The bones the man under him has for them wear nothing, and stay by his pool however deep he goes.
      for (const n of ["shoe-1", "shoe1"]) N(n).at.copy(p.at).setY(p.at.y + 2.4 * u);
      at.value.copy(p.at); up.value.set(0, Math.cos(POOL.leans), Math.sin(POOL.leans)).applyQuaternion(back); wide.value = POOL.wide * u * size;
      // ---- his near arm, in the wall
      const k = soft(own.wall), hole = N("face-hole");
      grown = soft((own.wall - .05) / .5);
      const wrist = N("fist-1").at.clone();
      // It looks between him and us, so that one sees it is a hole, and lies a little behind his wrist.
      hole.at.copy(wrist).add(INTO.copy(LOOKS).multiplyScalar(-1.2 * u).applyQuaternion(back)); hole.turn.copy(R("face-hole").turn).premultiply(turn.setFromUnitVectors(ACROSS, LOOKS)).premultiply(back);
      shrinks = 1;
      if (k > 0) { shrinks = max(.02, 1 - k); for (const n of names) { const s = N(n); s.at.sub(wrist).multiplyScalar(shrinks).add(wrist).lerp(hole.at, k); } }
    },
    sizes: function* () {
      yield ["face-pool", size]; yield ["face-hole", max(.001, 1.12 * grown * (1 + .03 * sin(own.time * 2.3)))];
      for (const n of names) yield [n, shrinks];
    },
  };
}
