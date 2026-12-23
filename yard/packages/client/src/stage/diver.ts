// What the water does round the detective in his diving dress (Air, `StageScene.air`), whose helmet and hose are painted on
// him: the hose goes on from where the painting ends up out of the picture, and his breath goes up in bubbles. The fewer
// breaths are left the fewer bubbles, and at the last two the glass before his face fogs.

import * as THREE from "three";
import type { Body } from "./body.ts";
import { JOINTS } from "./body-file.ts";

const RUBBER = 0x4a3a38, MIST = 0xcfe6e2;
const [CHEST, HEAD] = [JOINTS.indexOf("chest"), JOINTS.indexOf("head")];
/** Up out of the picture, whose top is at 2.5 in the scene's units. */
const TOP = 3.1;

/** From this many breaths the glass fogs, and how much of his face is gone at the last. */
const FOGS = 2;
const FOG = 0.88;
/** Breaths on their way up at once, the most bubbles in one, and the seconds one takes to the top. */
const BREATHS = 5, IN_ONE = 6, RISES = 9;

type Point = readonly [number, number];
/**
 * On each of his paintings, in its pixels, right and up: the middle of the front glass from his neck joint and how far it
 * goes to each side of it, and the painted hose's upper end from his chest joint and which way it points there.
 */
const PAINTED: Readonly<Record<string, { readonly glass: Point; readonly wide: Point; readonly hose: Point; readonly way: Point }>> = {
  idle: { glass: [43, 65], wide: [37, 44], hose: [-50, 312], way: [0, 1] },
  attack: { glass: [52, 56], wide: [36, 42], hose: [-31, 314], way: [0, 1] },
  hurt: { glass: [26, 73], wide: [41, 43], hose: [-171, 296], way: [0.24, 1] },
};
/** The painted hose is this thick, in the same pixels. */
const HOSE = { long: 40, round: 8, thick: 9.5 } as const;

const depths = new WeakMap<THREE.BufferGeometry, number>();
/** How far toward the viewer a body's helmet comes at its glass. */
function glassAt(body: Body, x: number, y: number): number {
  let z = depths.get(body.geometry);
  if (z === undefined) {
    const p = body.geometry.getAttribute("position");
    z = 0;
    for (let i = 0; i < p.count; i++) if (Math.hypot(p.getX(i) - x, p.getY(i) - y) < 50) z = Math.max(z, p.getZ(i));
    depths.set(body.geometry, z);
  }
  return z;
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

export class Diver {
  readonly root = new THREE.Group();
  private readonly mist = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: MIST, transparent: true, depthWrite: false }));
  private readonly hose: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  private readonly bubbles: THREE.InstancedMesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private readonly much = new THREE.InstancedBufferAttribute(new Float32Array(BREATHS * IN_ONE), 1);

  constructor() {
    this.mist.matrixAutoUpdate = false;
    const tube = new THREE.BufferGeometry();
    tube.setAttribute("position", new THREE.BufferAttribute(new Float32Array((HOSE.long + 1) * HOSE.round * 3), 3));
    tube.setAttribute("normal", new THREE.BufferAttribute(new Float32Array((HOSE.long + 1) * HOSE.round * 3), 3));
    const index: number[] = [];
    for (let i = 0; i < HOSE.long; i++) for (let k = 0; k < HOSE.round; k++) {
      const [a, b] = [i * HOSE.round + k, i * HOSE.round + ((k + 1) % HOSE.round)];
      index.push(a, b, a + HOSE.round, b, b + HOSE.round, a + HOSE.round);
    }
    tube.setIndex(index);
    this.hose = new THREE.Mesh(tube, new THREE.MeshStandardMaterial({ color: RUBBER, roughness: 0.7, metalness: 0, transparent: true, side: THREE.DoubleSide, emissive: RUBBER, emissiveIntensity: 0.2 }));
    this.bubbles = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), bubbleMaterial(), BREATHS * IN_ONE);
    this.bubbles.geometry.setAttribute("much", this.much);
    for (const o of [this.mist, this.hose, this.bubbles]) o.frustumCulled = false;
    this.root.add(this.hose, this.mist, this.bubbles);
  }

  /**
   * Round `body` as he is posed in the painting `file`: `figure` is his place on the stage and `joints` his joints'. `air`
   * the breaths left, of `of`; `now` seconds on the idles' clock.
   */
  show(o: { readonly body: Body; readonly file: string; readonly figure: THREE.Matrix4; readonly joints: readonly THREE.Matrix4[]; readonly air: { readonly n: number; readonly of: number }; readonly now: number; readonly order: number; readonly alpha: number }): void {
    const on = PAINTED[o.file.split(".")[2] ?? ""] ?? PAINTED["idle"]!;
    const head = new THREE.Matrix4().multiplyMatrices(o.figure, o.joints[HEAD]!);
    const chest = new THREE.Matrix4().multiplyMatrices(o.figure, o.joints[CHEST]!);
    const neck = o.body.joints[HEAD]!;
    const [gx, gy] = [neck.x + on.glass[0], neck.y + on.glass[1]];
    const gz = glassAt(o.body, gx, gy);
    this.mist.matrix.copy(head).multiply(new THREE.Matrix4().makeTranslation(gx, gy, gz + 2)).multiply(new THREE.Matrix4().makeScale(on.wide[0], on.wide[1], 1));
    this.mist.matrixWorldNeedsUpdate = true;
    this.mist.visible = o.air.n <= FOGS;
    this.mist.material.opacity = o.alpha * FOG * (1 - (0.35 * o.air.n) / FOGS);
    this.hose.material.opacity = o.alpha;
    this.mist.renderOrder = o.order + 0.02;
    this.hose.renderOrder = o.order - 0.01;
    this.bubbles.renderOrder = o.order + 0.03;

    const at = o.body.joints[CHEST]!;
    const from = new THREE.Vector3(at.x + on.hose[0], at.y + on.hose[1], at.z).applyMatrix4(chest);
    this.lay(from, new THREE.Vector3(on.way[0], on.way[1], 0).transformDirection(chest), HOSE.thick * new THREE.Vector3().setFromMatrixColumn(o.figure, 0).length(), o.now);

    // A breath goes up every so often, from the valve in front of him, clear of the case's own panel: as many bubbles in it as he has breaths to spare.
    const valve = new THREE.Vector3(gx + 1.6 * on.wide[0], gy, gz).applyMatrix4(head);
    const each = Math.ceil(IN_ONE * Math.min(1, o.air.n / o.air.of));
    const m = new THREE.Matrix4();
    for (let i = 0; i < BREATHS * IN_ONE; i++) {
      const j = i % IN_ONE;
      const goes = o.now / RISES + (i - j) / IN_ONE / BREATHS - 0.022 * j;
      const up = goes - Math.floor(goes);
      const which = Math.floor(goes) * 31 + i;
      const size = (0.06 + 0.1 * chance(which)) * (0.7 + 0.5 * up);
      const wide = (chance(which + 0.5) - 0.5) * (0.12 + 0.45 * up) + 0.4 * Math.sqrt(up);
      m.makeScale(size, size * 0.92, 1).setPosition(valve.x + wide + 0.05 * Math.sin(o.now * 1.7 + which), valve.y + up * (TOP - valve.y), valve.z + 0.2);
      this.bubbles.setMatrixAt(i, m);
      this.much.setX(i, j < each ? o.alpha * Math.min(1, up * 14) : 0);
    }
    this.bubbles.instanceMatrix.needsUpdate = this.much.needsUpdate = true;
  }

  /** Lays the hose from where its painting ends up out of the picture; it sways as the water does. */
  private lay(from: THREE.Vector3, way: THREE.Vector3, thick: number, now: number): void {
    const sway = 0.09 * Math.sin(now * 0.6);
    const line = new THREE.CubicBezierCurve3(from, from.clone().addScaledVector(way, 0.45), new THREE.Vector3(from.x - 0.12 + sway, from.y + 0.9, from.z - 0.2), new THREE.Vector3(from.x + 0.1 + sway * 1.6, TOP, from.z - 0.2));
    const p = this.hose.geometry.getAttribute("position") as THREE.BufferAttribute;
    const n = this.hose.geometry.getAttribute("normal") as THREE.BufferAttribute;
    const at = new THREE.Vector3(), along = new THREE.Vector3();
    for (let i = 0; i <= HOSE.long; i++) {
      line.getPoint(i / HOSE.long, at);
      line.getTangent(i / HOSE.long, along);
      // Ringed, so it reads as a hose and not a rope.
      const r = i % 2 === 0 ? thick : 0.86 * thick;
      for (let k = 0; k < HOSE.round; k++) {
        const a = (k / HOSE.round) * Math.PI * 2;
        const [x, y, z] = [along.y * Math.cos(a), -along.x * Math.cos(a), Math.sin(a)];
        p.setXYZ(i * HOSE.round + k, at.x + x * r, at.y + y * r, at.z + z * r);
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
