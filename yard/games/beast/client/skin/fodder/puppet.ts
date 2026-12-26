import * as THREE from 'three';
import type { Kit, Point } from '../kit.ts';
import { Piece } from '../kit.ts';
import { join } from '../../../../../packages/shell/src/cinema/shared.ts';

// One creature as one skin over bones (2026-12-24): a house on hen's legs, a lizard, a gull. Several of a kind stand in one
// room, so what they are made of is shaped once and lies on the graphics card once, and each is drawn in a single go; only
// their bones are their own.

/** The bones a place of the skin hangs on, up to four, and how much on each. */
export type Hangs = readonly (readonly [bone: THREE.Bone, share: number])[];
/** Shapes a creature: `rigid` hangs a shape on one bone, in that bone's own measure; `soft` one that bends on several, in the whole creature's. */
export type Shapes = {
  readonly rigid: (bone: THREE.Bone, color: number, geometry: THREE.BufferGeometry, at?: Point, shade?: Shade) => void;
  readonly soft: (color: number, geometry: THREE.BufferGeometry, hangs: (x: number, y: number, z: number, n: number) => Hangs, shade?: Shade) => void;
};
/** The share of its colour a place has, from where it is and which way it faces, in the measure it is shaped in. */
export type Shade = (x: number, y: number, z: number, nx: number, ny: number, nz: number) => number | readonly [number, number, number];

/** What is shaped already, by the name of the creature and which one it is. */
const SHAPED = new Map<string, THREE.BufferGeometry>();

export class Puppet {
  /** Everything of it stands on this. */
  readonly root: THREE.Bone;
  private readonly bones: THREE.Bone[] = [];
  private readonly stage: Piece;
  private readonly scratch = new Piece();
  private readonly on: number[] = [];
  private readonly shares: number[] = [];

  constructor(kit: Kit) {
    this.stage = kit.joint(kit.body);
    this.root = this.bone([0, 0, 0], null);
  }

  /** A bone at a point of another one's, as it stands at rest. */
  bone(at: Point = [0, 0, 0], parent: THREE.Bone | null = this.root, [x, y, z]: Point = [0, 0, 0]): THREE.Bone {
    const bone = new THREE.Bone();
    bone.position.set(...at);
    bone.rotation.set(x, y, z);
    (parent ?? this.stage).add(bone);
    this.bones.push(bone);
    return bone;
  }

  /** Shapes it, once for all of its kind. Every bone is there before this. */
  skin(name: string, make: (put: Shapes) => void): void {
    this.root.updateMatrixWorld(true);
    const { bones, scratch, stage } = this, inverses = bones.map(bone => bone.matrixWorld.clone().invert());
    let geometry = SHAPED.get(name);
    if (geometry === undefined) {
      const hangsOn = (n: number, share: number): void => { this.on.push(n); this.shares.push(share); };
      make({
        rigid: (bone, color, shape, at = [0, 0, 0], shade) => {
          const n = bones.indexOf(bone);
          indexed(shape.translate(...at));
          if (shade !== undefined) tinted(shape, shade);
          for (let i = shape.getAttribute('position').count; i > 0; i--) for (let k = 0; k < 4; k++) hangsOn(k === 0 ? n : 0, k === 0 ? 1 : 0);
          place(shape, bone.matrixWorld);
          scratch.shape(color, shape, 0, 0, 0);
        },
        soft: (color, shape, hangs, shade) => {
          const p = indexed(shape).getAttribute('position');
          if (shade !== undefined) tinted(shape, shade);
          for (let i = 0; i < p.count; i++) {
            const all = hangs(p.getX(i), p.getY(i), p.getZ(i), i), sum = all.reduce((s, [, share]) => s + share, 0);
            for (let k = 0; k < 4; k++) hangsOn(all[k] === undefined ? 0 : bones.indexOf(all[k]![0]), all[k] === undefined ? 0 : all[k]![1] / sum);
          }
          scratch.shape(color, shape, 0, 0, 0);
        },
      });
      scratch.finish(NOTHING);
      geometry = (scratch.children[0] as THREE.Mesh).geometry;
      geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.on, 4));
      geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.shares, 4));
      SHAPED.set(name, geometry);
    }
    const whole = geometry;
    stage.finish = material => {
      const mesh = new THREE.SkinnedMesh(join(whole), material);
      // Its bones take it further than it was shaped.
      mesh.frustumCulled = false;
      stage.add(mesh);
      mesh.bind(new THREE.Skeleton(bones, inverses), new THREE.Matrix4());
    };
  }
}

const NOTHING = new THREE.MeshBasicMaterial();
const indexed = (shape: THREE.BufferGeometry): THREE.BufferGeometry => (shape.index === null ? shape.setIndex(Array.from({ length: shape.getAttribute('position').count }, (_, k) => k)) : shape);
function tinted(shape: THREE.BufferGeometry, shade: Shade): void {
  const p = shape.getAttribute('position'), n = shape.getAttribute('normal'), had = shape.getAttribute('color') as THREE.BufferAttribute | undefined, tint = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const s = shade(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i));
    for (let k = 0; k < 3; k++) tint[i * 3 + k] = (typeof s === 'number' ? s : s[k]!) * (had?.getComponent(i, k) ?? 1);
  }
  shape.setAttribute('color', new THREE.BufferAttribute(tint, 3));
}
/** Takes a shape to where a bone stands. */
function place(shape: THREE.BufferGeometry, to: THREE.Matrix4): void {
  const p = shape.getAttribute('position'), n = shape.getAttribute('normal'), turn = new THREE.Matrix3().getNormalMatrix(to), q = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    q.fromBufferAttribute(p, i).applyMatrix4(to);
    p.setXYZ(i, q.x, q.y, q.z);
    q.fromBufferAttribute(n, i).applyMatrix3(turn).normalize();
    n.setXYZ(i, q.x, q.y, q.z);
  }
}
