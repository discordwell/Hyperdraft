import * as THREE from 'three';
import { V, step, type Vec } from '../big/forge.ts';

const { sin, cos, max, min } = Math;
const MANY = 48;

// Once free of the perforations, each drop has its own arc. The next
// stroke can begin while the last few are still in flight.
export function sprinkles(body: THREE.Group) {
  const water = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6),
    new THREE.MeshStandardMaterial({ color: 0xb0effc, roughness: .12, emissive: 0x396b96 }), MANY);
  water.frustumCulled = false;
  body.add(water);
  const drops = Array.from({ length: MANY }, () => ({ start: -1, life: 0, size: 0, drip: false, p: V(), v: V() }));
  const at = V(), local = V(), matrix = new THREE.Matrix4(), scale = V(), up = V(0, 1, 0), q = new THREE.Quaternion();
  let next = 0, cast = false, spilled = false, last = 0;
  const letGo = (when: number, start: Vec, size: number, life: number, x: number, y: number, z: number, drip = false) => {
    const drop = drops[next]!;
    next = (next + 1) % MANY;
    drop.p.copy(start); drop.v.set(x, y, z);
    drop.start = when; drop.life = life; drop.size = size; drop.drip = drip;
  };
  return (time: number, ball: Vec, can: THREE.Bone, blow: number, flick: number, hurt: number, lap: number, idle: number) => {
    if (time === 0) {
      for (let k = 0; k < MANY; k++) drops[k]!.life = 0;
      cast = spilled = false;
    }
    if (max(blow, flick) < .38) cast = false;
    if (!cast && max(blow, flick) >= .72) {
      const far = blow > flick, count = far ? 15 : 6;
      for (let k = 0; k < count; k++) {
        const u = k / count, y = sin(k * 4.1), x = (far ? 144 : 65) * (.65 + u);
        at.copy(ball);
        at.x -= 3.4 + u * (far ? 19 : 5); at.y += y * (2.7 + u * 4); at.z += 2 + 3 * cos(k);
        letGo(time, at, .69 + .28 * sin(5.6 * k), far ? .29 : .41, -x, y * 56 + 13, x * .55);
      }
      cast = true;
    }
    if (hurt < .22) spilled = false;
    if (hurt > .6 && !spilled) {
      for (let k = 0; k < 12; k++) {
        const a = k * .157;
        at.set(-8 * cos(a), .92, 8 * sin(a)).applyQuaternion(can.quaternion).add(can.position);
        letGo(time - .025, at, .79 + .36 * sin(k * 2.8), .35 + .09 * sin(k), -43 * cos(a), 58 + 25 * sin(k * 3.6), 43 * sin(a));
      }
      spilled = true;
    }
    for (let k = 0; k < 4; k++) {
      const when = 3.95 + .23 * k;
      if (time > 0 && idle > .9 && lap >= when && lap - when < .22 && last < when) {
        at.copy(ball); at.x += sin(4 * k); at.y -= 3.6;
        letGo(time, at, .82 - .08 * k, .46, -6, -8, 1, true);
      }
    }
    last = lap;
    water.count = 0;
    for (let k = 0; k < MANY; k++) {
      const drop = drops[k]!, { start, life, p, v, size } = drop, t = time - start;
      if (t < 0 || t >= life) continue;
      at.copy(p).addScaledVector(v, t); at.y -= 206 * t * t;
      if (at.y < 0) continue;
      if (drop.drip) {
        local.copy(at).sub(can.position).applyQuaternion(q.copy(can.quaternion).invert());
        if (local.y < -1 && local.x ** 2 + local.z ** 2 < 64) {
          drop.life = 0;
          continue;
        }
      }
      const r = size * (1 - step(life * .59, life, t));
      scale.set(v.x, v.y - 412 * t, v.z);
      const long = min(3.46, 1.25 + scale.length() * .011);
      q.setFromUnitVectors(up, scale.normalize());
      matrix.compose(at, q, scale.set(r, long * r, r));
      water.setMatrixAt(water.count++, matrix);
    }
    water.visible = water.count > 0;
    water.instanceMatrix.needsUpdate = true;
  };
}
