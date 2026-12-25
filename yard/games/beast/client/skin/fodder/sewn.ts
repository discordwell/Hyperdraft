import * as THREE from 'three';
import type { Kit } from '../kit.ts';
import { Piece } from '../kit.ts';

// Many small parts drawn in one go (2026-12-24): a squad of five men, their car and their wall are a hundred joints. Each is
// a piece as any other of the cast, to be shaped and moved so; but what is shaped on all of them is one mesh, and its parts
// are the bones of it. What one kind is made of lies on the graphics card once, however many of it stand in the room.

const SHAPED = new Map<string, THREE.BufferGeometry>();
const NOTHING = new THREE.MeshBasicMaterial();

/** One part of it: a piece whose shapes go to the whole. */
class Part extends Piece {
  private readonly whole: Sewn;
  constructor(whole: Sewn) { super(); this.whole = whole; }
  override shape(color: number, geometry: THREE.BufferGeometry, left: number, up: number, depth: number, tilt = 0): void { this.whole.take(this, color, geometry, left, up, depth, tilt); }
  override finish(): void {}
}

export class Sewn {
  readonly body: Piece;
  private readonly parts: Part[] = [];
  private readonly all = new Piece();
  private readonly on: number[] = [];
  private readonly name: string;
  constructor(kit: Kit, name: string) {
    this.name = name;
    const stage = kit.joint(kit.body);
    this.body = this.joint(stage);
    stage.finish = material => {
      let geometry = SHAPED.get(name);
      if (geometry === undefined) {
        this.all.finish(NOTHING);
        geometry = (this.all.children[0] as THREE.Mesh).geometry;
        const index = new Uint16Array(this.on.length * 4), share = new Float32Array(this.on.length * 4);
        this.on.forEach((n, i) => { index[i * 4] = n; share[i * 4] = 1; });
        geometry.setAttribute('skinIndex', new THREE.BufferAttribute(index, 4));
        geometry.setAttribute('skinWeight', new THREE.BufferAttribute(share, 4));
        SHAPED.set(name, geometry);
      }
      const mesh = new THREE.SkinnedMesh(geometry, material);
      mesh.frustumCulled = false;
      stage.add(mesh);
      // Every shape is in the measure of its own part, so nothing is to be taken back from where the parts stood.
      mesh.bind(new THREE.Skeleton(this.parts as unknown as THREE.Bone[], this.parts.map(() => new THREE.Matrix4())), new THREE.Matrix4());
    };
  }
  /** A new part hung from another at a point. */
  joint(parent: THREE.Group = this.body, left = 0, up = 0, depth = 0): Piece {
    const part = new Part(this);
    parent.add(part);
    part.position.set(left, up, depth);
    this.parts.push(part);
    return part;
  }
  take(part: Part, color: number, geometry: THREE.BufferGeometry, left: number, up: number, depth: number, tilt: number): void {
    if (SHAPED.has(this.name)) { geometry.dispose(); return; }
    const n = this.parts.indexOf(part);
    if (geometry.index === null) geometry.setIndex(Array.from({ length: geometry.getAttribute('position').count }, (_, k) => k));
    for (let i = geometry.getAttribute('position').count; i > 0; i--) this.on.push(n);
    this.all.shape(color, geometry, left, up, depth, tilt);
  }
}
