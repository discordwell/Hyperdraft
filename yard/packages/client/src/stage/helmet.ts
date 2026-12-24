// The diver's helmet a whole fight is had in, under the lake (Air, `StageScene.air`): brass over his head and hat, his
// face behind the front glass, a hose up out of the picture, and his breath going up in bubbles. The fewer breaths are
// left the fewer bubbles, and at the last two the glass fogs. It is on his head joint, so it goes where his head does.

import * as THREE from "three";
import type { Body } from "./body.ts";
import { JOINTS } from "./body-file.ts";

const BRASS = 0xc99038, DARK_BRASS = 0x7d5320, RUBBER = 0xa5462c, WATER = 0x10323c;
const HEAD = JOINTS.indexOf("head");
/** Up out of the picture, whose top is at 2.5 in the scene's units. */
const TOP = 3.1;

/** The windows: which way each looks, for one who faces right (radians round from the viewer, and up), and how wide it is. */
const FRONT = { round: 0.5, up: -0.12, wide: 0.6 } as const;
const SIDES = [{ round: -0.72, up: -0.02, wide: 0.33 }, { round: 1.62, up: -0.02, wide: 0.33 }] as const;

/** From this many breaths the glass fogs, and how much of his face is gone at the last. */
const FOGS = 2;
const FOG = 0.88;
/** Breaths on their way up at once, the most bubbles in one, and the seconds one takes to the top. */
const BREATHS = 5, IN_ONE = 6, RISES = 9;

const heads = new WeakMap<THREE.BufferGeometry, { readonly at: THREE.Vector3; readonly r: number }>();
/** The middle of a body's head and hat and how far round them the helmet goes, in the painting's pixels. */
function headIn(body: Body): { readonly at: THREE.Vector3; readonly r: number } {
  let h = heads.get(body.geometry);
  if (h === undefined) {
    const [p, bone, weight] = ["position", "bone", "weight"].map((n) => body.geometry.getAttribute(n)) as [THREE.BufferAttribute, THREE.BufferAttribute, THREE.BufferAttribute];
    const box = new THREE.Box3();
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) if (bone.getX(i) === HEAD && weight.getX(i) > 0.8) box.expandByPoint(v.fromBufferAttribute(p, i));
    const size = box.getSize(v);
    h = { r: 0.56 * Math.max(size.x, size.y), at: box.getCenter(new THREE.Vector3()) };
    heads.set(body.geometry, h);
  }
  return h;
}

const looks = (w: { readonly round: number; readonly up: number }): THREE.Vector3 => new THREE.Vector3(Math.sin(w.round) * Math.cos(w.up), Math.sin(w.up), Math.cos(w.round) * Math.cos(w.up));

/** The shell, a ball with its windows left out. */
function shell(): THREE.BufferGeometry {
  const ball = new THREE.SphereGeometry(1, 72, 48).toNonIndexed();
  const p = ball.getAttribute("position");
  const holes = [FRONT, ...SIDES].map((w) => ({ to: looks(w), cos: Math.cos(w.wide) }));
  const keep: number[] = [];
  const mid = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    mid.set(0, 0, 0);
    for (let k = 0; k < 3; k++) mid.add(new THREE.Vector3(p.getX(i + k), p.getY(i + k), p.getZ(i + k)));
    mid.normalize();
    if (holes.every((h) => mid.dot(h.to) < h.cos)) keep.push(i, i + 1, i + 2);
  }
  ball.setIndex(keep);
  return ball;
}

/** A soft bubble: a bright rim, a glint, and the water seen through it. */
const bubbleMaterial = (): THREE.ShaderMaterial =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: "attribute float much; varying float vMuch; varying vec2 vAt; void main() { vAt = uv * 2.0 - 1.0; vMuch = much; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying float vMuch; varying vec2 vAt;
      void main() {
        float d = length(vAt);
        float rim = smoothstep(0.62, 0.9, d) * (1.0 - smoothstep(0.93, 1.0, d));
        float glint = 1.0 - smoothstep(0.0, 0.28, length(vAt - vec2(-0.36, 0.4)));
        float a = (0.85 * rim + 0.14 * (1.0 - smoothstep(0.93, 1.0, d)) + 0.9 * glint) * vMuch;
        if (a < 0.01) discard;
        gl_FragColor = vec4(mix(vec3(0.62, 0.86, 0.86), vec3(1.0), glint), a);
      }`,
  });

/** The same number between 0 and 1 for the same bubble, whatever the clock. */
const chance = (n: number): number => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

/** The breastplate from the collar down over his shoulders, as far out and as far down; and its depth to its width. */
const PLATE: readonly (readonly [number, number])[] = [[0.74, -0.8], [1.12, -0.94], [1.46, -1.24], [1.58, -1.72]];
const PLATE_DEEP = 1.15;

const HOSE = { long: 40, round: 8 } as const;

export class Helmet {
  readonly root = new THREE.Group();
  /** What is on his head, in the helmet's own size: its radius is 1. */
  private readonly worn = new THREE.Group();
  private readonly glass = new THREE.MeshStandardMaterial({ color: 0xcfe6e2, roughness: 0.12, metalness: 0, transparent: true, opacity: 0.14, depthWrite: false });
  private readonly metals: THREE.MeshStandardMaterial[] = [];
  private readonly hose: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  private readonly bubbles: THREE.InstancedMesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private readonly much = new THREE.InstancedBufferAttribute(new Float32Array(BREATHS * IN_ONE), 1);

  constructor() {
    const metal = (color: number, roughness: number): THREE.MeshStandardMaterial => {
      const m = new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.25, transparent: true, side: THREE.DoubleSide, emissive: color, emissiveIntensity: 0.16 });
      this.metals.push(m);
      return m;
    };
    const brass = metal(BRASS, 0.34), rim = metal(0xe0ae54, 0.3), old = metal(DARK_BRASS, 0.5);
    const add = (g: THREE.BufferGeometry, m: THREE.Material, place?: (o: THREE.Mesh) => void): THREE.Mesh => {
      const o = new THREE.Mesh(g, m);
      place?.(o);
      this.worn.add(o);
      return o;
    };
    add(shell(), brass);
    // Dark inside, behind his head.
    add(new THREE.SphereGeometry(0.96, 48, 32), new THREE.MeshStandardMaterial({ color: WATER, roughness: 0.9, side: THREE.BackSide }));
    for (const w of [FRONT, ...SIDES]) {
      const to = looks(w);
      const face = (at: number) => (o: THREE.Mesh): void => {
        o.position.copy(to).multiplyScalar(at);
        o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), to);
      };
      const r = Math.sin(w.wide), out = Math.cos(w.wide);
      add(new THREE.TorusGeometry(r * 1.02, 0.075, 14, 48), rim, face(out + 0.015));
      if (w === FRONT) {
        // The screws round the glass he looks out of.
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + 0.2;
          add(new THREE.SphereGeometry(0.04, 10, 8), old, (o) => {
            face(out + 0.075)(o);
            o.position.add(new THREE.Vector3(Math.cos(a) * r * 1.02, Math.sin(a) * r * 1.02, 0).applyQuaternion(o.quaternion));
          });
        }
      } else {
        add(new THREE.CircleGeometry(r, 32), new THREE.MeshStandardMaterial({ color: WATER, roughness: 0.2 }), face(out - 0.02));
        for (const x of [-0.35, 0.35]) add(new THREE.CylinderGeometry(0.028, 0.028, r * 1.9, 8), rim, (o) => {
          face(out + 0.05)(o);
          o.position.add(new THREE.Vector3(x * r, 0, 0).applyQuaternion(o.quaternion));
        });
      }
    }
    const front = add(new THREE.CircleGeometry(Math.sin(FRONT.wide), 40), this.glass, (o) => {
      const to = looks(FRONT);
      o.position.copy(to).multiplyScalar(Math.cos(FRONT.wide) + 0.03);
      o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), to);
    });
    front.renderOrder = 0.2;
    // The collar it is screwed down on, and the breastplate over his shoulders.
    add(new THREE.TorusGeometry(0.74, 0.1, 12, 48), rim, (o) => { o.position.y = -0.78; o.rotation.x = Math.PI / 2; });
    const plate = PLATE.map(([x, y]) => new THREE.Vector2(x, y));
    add(new THREE.LatheGeometry(new THREE.SplineCurve(plate).getPoints(20), 56), brass, (o) => { o.scale.z = PLATE_DEEP; });
    const [hem, low] = PLATE.at(-1)!;
    add(new THREE.TorusGeometry(hem, 0.055, 10, 56), rim, (o) => { o.position.y = low; o.rotation.x = Math.PI / 2; o.scale.y = PLATE_DEEP; });
    for (let i = 0; i < 9; i++) {
      const a = (i / 8 - 0.5) * 2.5;
      add(new THREE.SphereGeometry(0.055, 10, 8), old, (o) => { o.position.set(Math.sin(a) * hem * 0.95, low + 0.14, Math.cos(a) * hem * 0.97 * PLATE_DEEP); });
    }
    // Where the hose goes in, high at the back.
    add(new THREE.CylinderGeometry(0.15, 0.19, 0.3, 16), old, (o) => { o.position.set(-0.52, 0.86, -0.1); o.rotation.z = 0.5; });
    this.worn.matrixAutoUpdate = false;

    const tube = new THREE.BufferGeometry();
    tube.setAttribute("position", new THREE.BufferAttribute(new Float32Array((HOSE.long + 1) * HOSE.round * 3), 3));
    tube.setAttribute("normal", new THREE.BufferAttribute(new Float32Array((HOSE.long + 1) * HOSE.round * 3), 3));
    const index: number[] = [];
    for (let i = 0; i < HOSE.long; i++) for (let k = 0; k < HOSE.round; k++) {
      const [a, b] = [i * HOSE.round + k, i * HOSE.round + ((k + 1) % HOSE.round)];
      index.push(a, b, a + HOSE.round, b, b + HOSE.round, a + HOSE.round);
    }
    tube.setIndex(index);
    this.hose = new THREE.Mesh(tube, metal(RUBBER, 0.7));
    this.bubbles = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), bubbleMaterial(), BREATHS * IN_ONE);
    this.bubbles.geometry.setAttribute("much", this.much);
    for (const o of [this.worn, this.hose, this.bubbles]) o.traverse((x) => { x.frustumCulled = false; });
    this.root.add(this.hose, this.worn, this.bubbles);
  }

  /**
   * On the head of `body` as he is posed: `figure` is his place on the stage and `head` his head joint's. `faces` right or
   * left; `air` the breaths left, of `of`; `now` seconds on the idles' clock.
   */
  show(o: { readonly body: Body; readonly figure: THREE.Matrix4; readonly head: THREE.Matrix4; readonly faces: 1 | -1; readonly air: { readonly n: number; readonly of: number }; readonly now: number; readonly order: number; readonly alpha: number }): void {
    const { at, r } = headIn(o.body);
    this.worn.matrix.copy(o.figure).multiply(o.head).multiply(new THREE.Matrix4().makeTranslation(at)).multiply(new THREE.Matrix4().makeScale(r * o.faces, r, r));
    this.worn.matrixWorldNeedsUpdate = true;
    this.glass.opacity = o.air.n > FOGS ? 0.14 : FOG * (1 - (0.35 * o.air.n) / FOGS);
    for (const m of this.metals) m.opacity = o.alpha;
    this.worn.traverse((x) => { if (x instanceof THREE.Mesh) x.renderOrder = o.order + (x.material === this.glass ? 0.02 : 0.01); });
    this.hose.renderOrder = o.order - 0.01;
    this.bubbles.renderOrder = o.order + 0.03;

    const from = new THREE.Vector3(-0.6, 0.98, -0.1).applyMatrix4(this.worn.matrix);
    this.lay(from, o.faces, o.now);

    // A breath goes up every so often, from the valve in front of him, clear of the case's own panel: as many bubbles in it as he has breaths to spare.
    const valve = new THREE.Vector3(0.95, 0.1, 0.4).applyMatrix4(this.worn.matrix);
    const each = Math.ceil(IN_ONE * Math.min(1, o.air.n / o.air.of));
    const m = new THREE.Matrix4();
    for (let i = 0; i < BREATHS * IN_ONE; i++) {
      const j = i % IN_ONE;
      const goes = o.now / RISES + (i - j) / IN_ONE / BREATHS - 0.022 * j;
      const up = goes - Math.floor(goes);
      const which = Math.floor(goes) * 31 + i;
      const size = (0.06 + 0.1 * chance(which)) * (0.7 + 0.5 * up);
      const wide = (chance(which + 0.5) - 0.5) * (0.12 + 0.45 * up) + o.faces * 0.4 * Math.sqrt(up);
      m.makeScale(size, size * 0.92, 1).setPosition(valve.x + wide + 0.05 * Math.sin(o.now * 1.7 + which), valve.y + up * (TOP - valve.y), valve.z + 0.2);
      this.bubbles.setMatrixAt(i, m);
      this.much.setX(i, j < each ? o.alpha * Math.min(1, up * 14) : 0);
    }
    this.bubbles.instanceMatrix.needsUpdate = this.much.needsUpdate = true;
  }

  /** Lays the hose from his helmet up out of the picture; it sways as the water does. */
  private lay(from: THREE.Vector3, faces: 1 | -1, now: number): void {
    const sway = 0.09 * Math.sin(now * 0.6);
    const line = new THREE.CubicBezierCurve3(from, new THREE.Vector3(from.x - 0.42 * faces, from.y + 0.5, from.z - 0.1), new THREE.Vector3(from.x - 0.5 * faces + sway, from.y + 0.9, from.z - 0.2), new THREE.Vector3(from.x - 0.05 * faces + sway * 1.6, TOP, from.z - 0.2));
    const p = this.hose.geometry.getAttribute("position") as THREE.BufferAttribute;
    const n = this.hose.geometry.getAttribute("normal") as THREE.BufferAttribute;
    const at = new THREE.Vector3(), along = new THREE.Vector3();
    for (let i = 0; i <= HOSE.long; i++) {
      line.getPoint(i / HOSE.long, at);
      line.getTangent(i / HOSE.long, along);
      // Ringed, so it reads as a hose and not a rope.
      const thick = i % 2 === 0 ? 0.036 : 0.03;
      for (let k = 0; k < HOSE.round; k++) {
        const a = (k / HOSE.round) * Math.PI * 2;
        const [x, y, z] = [along.y * Math.cos(a), -along.x * Math.cos(a), Math.sin(a)];
        p.setXYZ(i * HOSE.round + k, at.x + x * thick, at.y + y * thick, at.z + z * thick);
        n.setXYZ(i * HOSE.round + k, x, y, z);
      }
    }
    p.needsUpdate = n.needsUpdate = true;
  }

  destroy(): void {
    this.root.removeFromParent();
    this.root.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      (o.geometry as THREE.BufferGeometry).dispose();
      (o.material as THREE.Material).dispose();
    });
  }
}
