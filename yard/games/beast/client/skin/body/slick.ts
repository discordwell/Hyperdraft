// The tar SCP-106 stands in (figures/foes/a2_scp_106.glb). His pool lies on the floor (`face-pool`) and the foot of the
// pillar he is stands in it (`face-foot`): both go where the pool goes, and never lean with him. Whatever of him is lower
// than the pool's skin is laid flat under it, corner by corner, so he sinks into it and comes up out of it, with no hole
// in the floor and nothing under it. Behind one of the Beast's cards a hole stands
// before him, black, upright and as tall as a card, with the torn wet rim of the one in his wall, and his fingers come round its edge (`gash`). The builder (big/scp_106.ts) says how much of each; own-bones.ts has it asked once a frame.
import * as THREE from "three";
import type { Stands } from "../../../../../packages/shell/src/cinema/figure/limbs.ts";
import type { OwnBones, Wearing } from "./own-bones.ts";
import { meshesOf } from "../../../../../packages/shell/src/cinema/figure/read.ts";

const V = THREE.Vector3, Q = THREE.Quaternion;
const { max, min, sin } = Math;
/** `sunk`: how far he is down in it, 0 to 1; `across`: how far the pool is from his place, in hundredths of his height; `wide`: how large it is; `wall`: how far the hole before him is open; `level`: what turns the ways of his own floor back to the room's, for the stage turns and tips whoever it takes across, and the pool always lies as it was painted. */
export type Own = { time: number; sunk: number; across: number; wide: number; wall: number; readonly level: THREE.Quaternion; /** How far the stage has lifted him off the floor for his blow: his pool stays on it. */ lift: number };
const SAYS = new WeakMap<object, Own>();
export const TAR = (him: object): Own => { const own: Own = { time: 0, sunk: 0, across: 0, wide: 1, wall: 0, level: new Q(), lift: 0 }; SAYS.set(him, own); return own; };

/** How wide the pool is and how far it leans to us, as painted, and how far under its skin what has gone down lies: hundredths of his height. */
const POOL = { wide: 39.5, leans: Math.atan(.158), under: .75 } as const;
/** The hole: half as wide and half as high as it is, where the middle of its near edge is from his wrist, and how far it is turned from us to him; hundredths of his height and radians. */
const GASH = { wide: 15.5, high: 30, at: [-4.5, -13, 3.4], turned: .42 } as const;
const UPWARD = new V(0, 1, 0), EDGE = new V();
const soft = (k: number): number => { const t = min(1, max(0, k)); return t * t * (3 - 2 * t); };

/** Its torn edge, all the way round: a card's outline, eaten at. `k` 0 to 1 round it, from its right. */
function edgeAt(k: number): readonly [number, number] {
  const a = k * 2 * Math.PI, c = Math.cos(a), d = sin(a), square = (Math.abs(c) ** 5 + Math.abs(d) ** 5) ** -.2;
  const torn = 1 + .05 * sin(5 * a + 1) + .045 * sin(11 * a + 2.3) * sin(3 * a + .4) + .025 * sin(19 * a + .7);
  return [GASH.wide * c * square * torn, GASH.high * d * square * (1 + (torn - 1) * .6)];
}
let made: { readonly void_: THREE.BufferGeometry; readonly rim: THREE.BufferGeometry } | null = null;
/** Shaped once: the black of it, and its rim with the tar that runs down from it. */
function gashShapes(): NonNullable<typeof made> {
  if (made !== null) return made;
  const many = 150, at = Array.from({ length: many }, (_, i) => edgeAt(i / many)), points: number[] = [], index: number[] = [];
  // The rim: a wet bead of uneven thickness, torn to points outward.
  const round = 7;
  at.forEach(([x, y], i) => {
    const [x0, y0] = at[(i + many - 1) % many]!, [x1, y1] = at[(i + 1) % many]!, l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = (y1 - y0) / l, ny = -(x1 - x0) / l, a = i / many * 2 * Math.PI;
    const thick = 1.1 + .55 * sin(7 * a + .5) * sin(3 * a) + .35 * max(0, sin(13 * a)), spike = 4.2 * max(0, sin(13 * a + 2.1 * sin(4 * a))) ** 9 * (.5 + .5 * sin(5 * a + 1.7));
    for (let k = 0; k < round; k++) { const b = k / round * 2 * Math.PI, out = Math.cos(b) * thick + (Math.cos(b) > .5 ? spike : 0); points.push(x + nx * out, y + ny * out, sin(b) * thick * .8); }
    for (let k = 0; k < round; k++) { const j = (i + 1) % many, q = (k + 1) % round; index.push(i * round + k, j * round + k, i * round + q, i * round + q, j * round + k, j * round + q); }
  });
  // What drips from its foot, and from its upper edge into it.
  const drips = [[-12.5, -29, 9, .8], [-8.6, -30.5, 15, 1], [-4.4, -30, 6, .7], [.6, -30.4, 11, .95], [5.4, -30, 18, .85], [9.4, -30.4, 7, .8], [13, -28.6, 12, .7], [-9.6, 28.6, 13, .8], [-3, 29, 7, .7], [4.6, 29, 17, .8], [10.4, 28.4, 9, .7]] as const;
  for (const [x, y, long, thick] of drips) {
    const first = points.length / 3, rows = 9;
    for (let r = 0; r <= rows; r++) { const t = r / rows, w = thick * (t < .12 ? 1.9 - 7 * t : t > .72 ? .62 + .75 * sin((t - .72) / .28 * Math.PI) : 1.06 - .6 * t) * (r === rows ? .05 : 1); for (let k = 0; k < 6; k++) { const b = k / 6 * 2 * Math.PI; points.push(x + Math.cos(b) * w, y - long * t, .3 + sin(b) * w); } }
    for (let r = 0; r < rows; r++) for (let k = 0; k < 6; k++) { const a = first + r * 6 + k, b = first + r * 6 + (k + 1) % 6; index.push(a, b, a + 6, b, b + 6, a + 6); }
  }
  const rim = new THREE.BufferGeometry();
  rim.setIndex(index); rim.setAttribute("position", new THREE.Float32BufferAttribute(points, 3)); rim.computeVertexNormals();
  const void_ = new THREE.ShapeGeometry(new THREE.Shape(at.map(([x, y]) => new THREE.Vector2(x, y))));
  made = { void_, rim };
  return made;
}
/** Out of the picture, and no larger than a point for whatever measures him. */
const shuts = (hole: THREE.Object3D): void => { hole.visible = false; hole.scale.setScalar(1e-5); hole.position.set(0, 0, 0); };
/** It stands on its own middle, its near edge to him, sized 0 until it opens. */
function gash(): THREE.Group {
  const { void_, rim } = gashShapes(), all = new THREE.Group();
  const black = new THREE.Mesh(void_, new THREE.MeshBasicMaterial({ color: 0x010102, side: THREE.DoubleSide })), wet = new THREE.Mesh(rim, new THREE.MeshStandardMaterial({ color: 0x0b0c10, roughness: .18, metalness: .1, side: THREE.DoubleSide }));
  all.add(black, wet);
  shuts(all);
  return all;
}

export function slick({ him, model, bones, rest, now, tall }: Wearing): OwnBones | null {
  const own = SAYS.get(him);
  if (own === undefined || !["face-pool", "face-foot", "face-hole"].every((n) => bones.has(n))) return null;
  const hole = gash();
  model.add(hole);
  const u = tall / 100, R = (n: string): Stands => rest.get(n)!, N = (n: string): Stands => now.get(n)!;
  // Where the pool's skin is, and which way it looks.
  const at = { value: new V() }, up = { value: new V(0, Math.cos(POOL.leans), Math.sin(POOL.leans)) }, wide = { value: POOL.wide * u }, under = { value: POOL.under * u }, pool = { value: -1 }, ticks = { value: 0 };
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
      Object.assign(shader.uniforms, { tarAt: at, tarUp: up, tarWide: wide, tarUnder: under, tarPool: pool, tarTime: ticks });
      shader.vertexShader = `uniform vec3 tarAt, tarUp; uniform float tarWide, tarUnder, tarPool; varying vec3 tarOn;\n${shader.vertexShader.replace("#include <skinning_vertex>", `#include <skinning_vertex>
  #ifdef USE_SKINNING
  if (abs(skinIndex.x - tarPool) > .5) {
    vec3 tarQ = transformed - tarAt; float tarH = dot(tarQ, tarUp);
    if (tarH < -tarUnder) { tarQ -= tarUp * tarH; float tarR = length(tarQ); if (tarR > tarWide * .92) tarQ *= tarWide * .92 / tarR; transformed = tarAt + tarQ - tarUp * tarUnder; }
  }
  tarOn = vec3(0.); if (abs(skinIndex.x - tarPool) < .5) { vec3 tarQ = (transformed - tarAt) / tarWide; tarOn = vec3(tarQ.x, tarQ.z + tarQ.y * .16, 1.); }
  #endif`)}`;
      // The cool light along everybody's edge (worn.ts `skins`) is for dark cloth before a dark wall. On tar it lay like milk.
      shader.fragmentShader = shader.fragmentShader.replace("(.26 + .22 * normal.y)", "(.26 + .22 * normal.y) * smoothstep(.012, .10, dot(diffuseColor.rgb, vec3(.3, .6, .1)))")
        // His pool is a black mirror: a ragged edge, one slow ring from where he rises, and the cold light of the room on the far side of it.
        .replace("void main() {", "varying vec3 tarOn; uniform float tarTime;\nvoid main() {\n  float tarR = length(tarOn.xy), tarA = atan(tarOn.y, tarOn.x);\n  if (tarOn.z > .5 && tarR > .90 + .045 * sin(tarA * 5. + 1.) + .035 * sin(tarA * 13. + 2.) + .02 * sin(tarA * 29.)) discard;")
        .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\n  if (tarOn.z > .5) { diffuseColor.rgb = vec3(.004, .005, .007); roughnessFactor = .10; metalnessFactor = 0.; }")
        .replace("#include <normal_fragment_maps>", "vec3 tarSkin = normal;\n  #include <normal_fragment_maps>\n  if (tarOn.z > .5) normal = tarSkin;")
        .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
  if (tarOn.z > .5) {
    float tarGoes = fract(tarTime * .16), tarRing = exp(-pow((tarR - .24 - .62 * tarGoes) / .018, 2.)) * (1. - tarGoes) * smoothstep(0., .12, tarGoes);
    float tarSheen = smoothstep(-.1, .8, -tarOn.y + .22 * sin(tarOn.x * 3. + 1.)) * smoothstep(.98, .55, tarR) * (.55 + .45 * sin(tarOn.x * 17. + 3. * sin(tarOn.y * 9.)));
    totalEmissiveRadiance = vec3(.20, .25, .31) * tarSheen + vec3(.42, .50, .58) * tarRing;
  }`);
    };
    material.customProgramCacheKey = () => `${key} tar`;
  }
  const back = new Q(), turn = new Q(), first = R("face-foot").at.clone().sub(R("face-pool").at);
  let size = 1;
  return {
    moves: () => {
      const t = own.time, breath = 1 + .012 * sin(t * 1.1);
      ticks.value = t;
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
      // ---- the hole: a slit first, then as wide as a card. It looks between him and us.
      const tall_ = soft((own.wall - .02) / .5), wide_ = soft((own.wall - .28) / .6);
      if (own.wall <= .03) { shuts(hole); return; }
      hole.visible = true;
      hole.quaternion.copy(back).multiply(turn.setFromAxisAngle(UPWARD, GASH.turned));
      hole.scale.set(u * max(.04, wide_), u * max(.05, tall_) * (1 + .008 * sin(t * 1.7)), u);
      hole.position.set(-GASH.wide * wide_, 0, 0).applyAxisAngle(UPWARD, GASH.turned).add(EDGE.set(...GASH.at)).multiplyScalar(u).applyQuaternion(back).add(N("fist-1").at);
    },
    // The file's own hole is a plate with a rusty rim: it is out of the picture.
    sizes: function* () { yield ["face-pool", size]; yield ["face-hole", .001]; },
  };
}
