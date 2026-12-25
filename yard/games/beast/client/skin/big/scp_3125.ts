import * as THREE from 'three';
import type { Build } from '../kit.ts';
import { type Kind, type Own, type Reach, reaching } from './limb.ts';

// “3125 is a vast spider-like extradimensional being, one you put part of it in a cage that's not the whole thing” (2026-12-21).
// What stands in the first fight is one of its hands, reaching in through the gap: five long fingers on the floor, a red wound
// with five sides in its back that looks at him, and an arm as thick as a tower that goes up out of the picture (2026-12-25).
const D = Math.PI / 180;
const KIND: Kind = { name: 'hand', fore: 150, thick: 1.2, wound: true, low: [-50, 0, 0], high: [46, 94, 0] };
const OWN: Own = { pace: .8, feels: 1, rest: [2, 68, 0, -14 * D, 1.2, .06, .12, 0, .2, 1.25, 1] };
/** Where on him it lands as it goes for him, right of his middle and up from his feet, in his heights. */
const SPOT = { right: .26, up: .86 };
/** How much further one finger comes than another as it lands, in the hand's own units, the thumb first: the hand goes so much less far for it. */
const LONGER = [-16, 3, 16, 16, 5] as const;

export const part: Build = (kit) => {
  const { mood } = kit, to = new THREE.Vector3();
  // Its blow is a reach (foe-acts.ts `GRASPS`): it goes over the cage from where it hangs, and for each of five another finger lands.
  reaching(kit, KIND, OWN, (rig): Reach | null => {
    if (mood.grasps === null) return null;
    const { arms, to: { across, up, tall } } = mood.grasps;
    to.set((across + SPOT.right * tall - rig.position.x) / rig.scale.x, (up + SPOT.up * tall - .5 - rig.position.y) / rig.scale.y, 0);
    const most = Math.max(...arms), least = Math.min(...arms);
    to.x += arms.reduce((sum, a, k) => sum + Math.max(0, a) * (LONGER[k] ?? 0), 0);
    return { to, out: most > 0 ? most : least, fingers: arms.map((a) => Math.max(0, a)) };
  });
};
