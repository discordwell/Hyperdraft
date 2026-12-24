// Pip on the trading boat: he flies over to her as she comes alongside, and sits on her rail by the hold, his lantern
// beside him, and looks at what is pointed at. He is the body the fights are fought with (pip.ts).

import * as THREE from "three";
import { takesUp } from "../held.ts";
import { makePip } from "../pip.ts";
import type { Making } from "./shop.ts";
import { lampsIn } from "./shop.ts";
import type { V3 } from "./cove-stuff.ts";
import { PI, abs, clamp, edged, exp, max, mix, ramp, sin } from "./cove-stuff.ts";
import { SEAT, behind, on, windowNow } from "./shop-plan.ts";

const from = new THREE.Vector3(), to = new THREE.Vector3();
/** Turns a limb that was built along `rest` to point `way`. */
const aim = (o: THREE.Object3D, rest: V3, way: V3): void => { o.quaternion.setFromUnitVectors(from.set(...rest).normalize(), to.set(...way).normalize()); };

export function pipAboard({ she, light, lamps, onFrame }: Making): void {
  const pip = makePip(), { joints: j, root } = pip, turn = 0.42;
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.receiveShadow = true;
    o.castShadow = false;
    edged(o.material as THREE.Material, light, j.wings.some((w) => w.children[0] === o) ? 0.5 : 0);
    if (o.material instanceof THREE.MeshStandardMaterial) lampsIn(o.material, lamps);
  });
  const looks = takesUp(pip, () => {});
  root.position.set(...on(SEAT.x, SEAT.y, SEAT.z));
  root.rotation.y = turn;
  root.scale.setScalar(SEAT.size);
  she.add(root);
  const now = { yaw: 0, nod: 0, last: -9 }, home = root.position.clone(), way = new THREE.Vector3();
  onFrame(({ time, guest, doing, gaze, keen, keeper: { tips, shakes } }) => {
    root.visible = guest !== null && guest.shown > 0.01;
    looks();
    if (guest === null) return;
    const dt = abs(time - now.last), eased = dt > 0.5 ? 1 : 1 - exp(-8 * dt), breath = sin(time * 1.6), low = guest.worn * 0.16, air = 1 - ramp(doing.comes, 0.72, 1), hop = max(0, sin(tips * PI)), up = max(hop, air), beat = sin(time * 24) * up;
    now.last = time;
    // On his way he is where the stage has him, and not yet on her.
    root.position.copy(home);
    root.position.y += 0.12 * hop;
    if (air > 0) root.position.lerp(way.set(...behind(guest.x, guest.y, SEAT.z)).sub(she.position), air);
    root.scale.setScalar(mix(SEAT.size, guest.size / windowNow().k, air) * guest.shown);
    root.rotation.set(0, turn * (1 - 0.5 * air), -0.16 * air);
    way.copy(gaze).sub(root.position);
    now.yaw = mix(now.yaw, clamp(Math.atan2(way.x, max(0.5, way.z + 1.4)) - turn, -1.1, 0.85), eased);
    now.nod = mix(now.nod, clamp(-Math.atan2(way.y - 0.2, Math.hypot(way.x, way.z + 1.4)), -0.45, 0.3), eased);
    pip.worn(guest.worn);
    pip.animate(time * 0.5, 0, 0);
    j.flight.rotation.set(0, 0, 0);
    j.flight.position.y = 0;
    j.body.rotation.set(0, 0.15 * now.yaw, 0);
    j.head.rotation.set(now.nod + 0.02 * breath + low * 0.5 + 0.12 * abs(shakes), now.yaw, 0.03 + 0.015 * breath - 0.05 * keen);
    j.wings.forEach((w, i) => { const side = i === 0 ? -1 : 1; w.rotation.set(0, side * (0.74 + 0.04 * breath + 0.45 * beat - 0.2 * up), side * (0.02 + 0.015 * breath - low + 0.3 * up), "ZYX"); });
    // His legs hang over her side, and one of them swings.
    j.feet.forEach((leg, i) => leg.rotation.set(mix(-0.85 - 0.12 * i + (0.1 + 0.12 * keen) * sin(time * 1.9 + i * 1.8), 0.35, air), 0, (i === 0 ? -1 : 1) * 0.16));
    // An arm goes up a little toward what he would have.
    aim(j.arm, [0.203, 0, 0.081], [0.86, mix(-0.42, 0.2, 0.5 * keen + 0.5 * hop), 0.46]);
    aim(j.hand, [-0.107, -0.135, 0.074], [-0.35, mix(-0.62, 0.1, 0.4 * keen), 0.7]);
    j.lantern.quaternion.copy(j.arm.quaternion).invert();
    pip.light(0.75);
  });
}
