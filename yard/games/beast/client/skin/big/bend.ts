import * as THREE from 'three';
import { V, type Vec } from './forge.ts';

// A limb of two bones laid from where it begins to where its end is to be (2026-12-24): the leg of SCP-079 with its foot on the
// floor, SCP-457's arm with the card in its hand. All three of its bones hang from the same parent, side by side.
const { min, max, sqrt } = Math;

/** Lays a limb from its hip to where its ankle is to be, its knee the way it bends as it stands; one that is asked further than it is long is drawn out. */
export class Bend {
  private readonly a: number; private readonly b: number; private readonly down: Vec; private readonly on: Vec; private readonly bows: Vec;
  private readonly h = V(); private readonly k = V(); private readonly d = V(); private readonly p = V(); private readonly q = new THREE.Quaternion();
  private readonly bones: readonly [THREE.Bone, THREE.Bone, THREE.Bone];
  constructor(bones: readonly [THREE.Bone, THREE.Bone, THREE.Bone], { hip, knee, ankle }: { readonly hip: Vec; readonly knee: Vec; readonly ankle: Vec }) {
    this.bones = bones;
    this.down = knee.clone().sub(hip); this.on = ankle.clone().sub(knee);
    this.a = this.down.length(); this.b = this.on.length();
    const way = ankle.clone().sub(hip).normalize();
    this.bows = this.down.clone().addScaledVector(way, -this.down.dot(way)).normalize();
    this.down.normalize(); this.on.normalize();
  }
  /** `lift`: how far the foot hangs from its leg, 0 flat as it stands; `out`: a way the knee leans besides. */
  lay(hip: Vec, ankle: Vec, lift: number, out: Vec | null = null): void {
    const { h, k, d, p, q, a, b } = this, [upper, lower, foot] = this.bones;
    d.copy(ankle).sub(hip); const far = d.length() || 1, long = max(1, far / (a + b) * 1.002), la = a * long, lb = b * long; d.divideScalar(far);
    p.copy(this.bows); if (out !== null) p.add(out);
    p.addScaledVector(d, -p.dot(d)).normalize();
    const along = min(la, max(-la, (la * la - lb * lb + far * far) / (2 * far))), high = sqrt(max(0, la * la - along * along));
    h.copy(hip); k.copy(hip).addScaledVector(d, along).addScaledVector(p, high);
    upper.position.copy(h); upper.quaternion.setFromUnitVectors(this.down, p.copy(k).sub(h).normalize());
    lower.position.copy(k); lower.quaternion.setFromUnitVectors(this.on, p.copy(ankle).sub(k).normalize());
    // Drawn out it is as thick as it was, or a little less.
    laid(upper, this.down, long); laid(lower, this.on, long);
    foot.position.copy(ankle); foot.quaternion.copy(q.identity().slerp(lower.quaternion, lift));
  }
}
const DRAWN = new THREE.Matrix4();
/** Has a bone stand where it was laid, drawn out along a way of its own that need be none of its axes. */
function laid(bone: THREE.Bone, { x, y, z }: Vec, long: number): void {
  const t = 1 / sqrt(long), k = long - t;
  bone.matrixAutoUpdate = false;
  bone.matrix.compose(bone.position, bone.quaternion, bone.scale);
  if (long > 1.001) bone.matrix.multiply(DRAWN.set(t + k * x * x, k * x * y, k * x * z, 0, k * x * y, t + k * y * y, k * y * z, 0, k * x * z, k * y * z, t + k * z * z, 0, 0, 0, 0, 1));
  bone.matrixWorldNeedsUpdate = true;
}

/**
 * What goes out to him and comes back. The stage tells a blow by a number that is at two thirds as the first of several sets out, at two
 * fifths as it lands, and under that till the next (packages/shell/src/cinema/stage.tsx; read off the page, 2026-12-24): whatever went by
 * that alone was home again as the hit was seen. So it is out from a third on, and stays out for a moment after.
 */
export class Thrust {
  /** Whether this blow is out or has been, till the next one draws back. */
  landed = false;
  /** Seconds since it set out: some 170 ms before it lands. */
  gone = 0;
  private since = 9;
  /** How far out it is, once a picture, `blow` what the stage says of it. */
  at(blow: number, dt: number): number {
    this.gone += dt;
    if (blow > .4) { if (!this.landed) this.gone = 0; this.landed = true; this.since = 0; } else this.since += dt;
    if (blow < .08) this.landed = false;
    const ease = (u: number): number => { const k = min(1, max(0, u)); return k * k * (3 - 2 * k); };
    return max(ease((blow - .12) / .38) * Number(blow > .4 || !this.landed), 1 - ease((this.since - .2) / .24));
  }
}
