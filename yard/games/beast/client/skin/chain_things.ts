import * as THREE from 'three';
import { Piece, coat } from './kit.ts';
import { LINK, linkShape } from './scp_2317.ts';
import { coatOf, forged } from './big/forge.ts';
import { IRON, STONE } from './big/scp_2317.ts';
import type { Trophy } from './trophies.ts';

// What holds SCP-2317 in the open cage, where it stands fixed to the cage and so over its bars (2026-12-24, after the
// painter's pictures; ../chained.tsx puts each in its place): a lock on the rail for every chain, shut, the next one to
// go, or sprung; and the links of the slack under them. Each is a small picture out
// of the same shapes and the same light as the stage's figures (trophies.ts).

const iron = coat(0x5d5450, .5, .03), loose = coat(0xd9cbc0, .3, .16), hole = coat(0x1a1110, 0, 0), pink = coat(0xff38ad, .06, .42), bow = coat(0x9b8a86, .55, .04);

/** A lock with no keyhole, a seam across its front, its body's middle at 0: `body` its colour, and its shackle home or sprung out of one side. */
const padlock = (body: number, shackle: number, sprung: boolean) => (p: Piece): void => {
  p.box(body, 0, 0, 0, 44, 38, 17);
  p.box(hole, 0, 1, 8.6, 27, 5, 1.6);
  for (const x of [-16, 16]) p.ball(hole, x, -12, 8.6, 2, 2, 1.2);
  const up = sprung ? 15 : 0;
  p.cord(shackle, 4.4, [-12.5, 14, 0], [-12.5, 27 + up, 0], [-9, 36 + up, 0], [0, 40 + up, 0], [9, 36 + up, 0], [12.5, 27 + up, 0], [12.5, (sprung ? 24 : 14) + up * .3, 0]);
  if (sprung) p.ball(shackle, 12.5, 24 + up * .3, 0, 4.4);
};

/** What is slack of a chain: a loop of it, a hundred down from the lock both its ends are in (its measures are the figure's own chain's). */
const loop = (p: Piece): void => {
  const { material } = coatOf('scp_2317', STONE);
  const half = 7.5, deep = 100 - half, way = new THREE.CurvePath<THREE.Vector3>();
  way.add(new THREE.LineCurve3(new THREE.Vector3(-half, 50, 0), new THREE.Vector3(-half, 50 - deep, 0)));
  way.add(new THREE.CubicBezierCurve3(new THREE.Vector3(-half, 50 - deep, 0), new THREE.Vector3(-half, 50 - deep - half * 1.33, 0), new THREE.Vector3(half, 50 - deep - half * 1.33, 0), new THREE.Vector3(half, 50 - deep, 0)));
  way.add(new THREE.LineCurve3(new THREE.Vector3(half, 50 - deep, 0), new THREE.Vector3(half, 50, 0)));
  const many = Math.round(way.getLength() / LINK.apart);
  for (let k = 0; k < many; k++) {
    const at = way.getPointAt((k + .5) / many), to = way.getTangentAt((k + .5) / many);
    p.add(new THREE.Mesh(forged(linkShape().rotateY(k % 2 ? 1.25 : .28).rotateZ(Math.atan2(to.y, to.x) - Math.PI / 2).translate(at.x, at.y, at.z), IRON), material));
  }
};

export const CAGE_THINGS = {
  'chain/lock': [padlock(iron, bow, false), 0, 0],
  'chain/next': [padlock(pink, bow, false), 0, 0],
  'chain/open': [padlock(loose, loose, true), 0, 0],
  'chain/loop': [loop, 0, 0],
} as const satisfies Readonly<Record<string, Trophy>>;
