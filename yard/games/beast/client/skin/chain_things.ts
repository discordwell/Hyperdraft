import * as THREE from 'three';
import { Piece, coat } from './kit.ts';
import { LINK, linkShape } from './scp_2317.ts';
import type { Trophy } from './trophies.ts';

// What holds SCP-2317 in the open cage, where it stands fixed to the cage and so over its bars (2026-12-24, after the
// painter's pictures; ../chained.tsx puts each in its place): a lock on the rail for every chain, shut, the next one to
// go, or sprung; the links of the slack under them; and its fingers round the two front posts. Each is a small picture out
// of the same shapes and the same light as the stage's figures (trophies.ts).

const iron = coat(0x8d7770, .42, .04), dull = coat(0x5a4a47, .36, .02), hole = coat(0x1a1110, 0, 0), pink = coat(0xff38ad, .06, .42), bow = coat(0x9b8a86, .55, .04);
const rock = coat(0xc85441, 0, .03), nail = coat(0xf3dfd0, 0, .14), crease = coat(0x7e2c20, 0, .01);

/** A padlock, its body's middle at 0: `body` its colour, and its shackle home or sprung out of one side. The next one has a number where its keyhole is. */
const padlock = (body: number, shackle: number, sprung: boolean, says = false) => (p: Piece): void => {
  p.box(body, 0, 0, 0, 44, 38, 17);
  if (!says) { p.ball(hole, 0, 3, 8.6, 5.2, 5.2, 1.4); p.box(hole, 0, -5, 8.6, 4.4, 13, 2.2); }
  const up = sprung ? 15 : 0;
  p.cord(shackle, 4.4, [-12.5, 14, 0], [-12.5, 27 + up, 0], [-9, 36 + up, 0], [0, 40 + up, 0], [9, 36 + up, 0], [12.5, 27 + up, 0], [12.5, (sprung ? 24 : 14) + up * .3, 0]);
  if (sprung) p.ball(shackle, 12.5, 24 + up * .3, 0, 4.4);
};

/** What is slack of a chain: a loop of it, a hundred down from the lock both its ends are in (its measures are the figure's own chain's). */
const loop = (p: Piece): void => {
  const half = 7.5, deep = 100 - half, way = new THREE.CurvePath<THREE.Vector3>();
  way.add(new THREE.LineCurve3(new THREE.Vector3(-half, 50, 0), new THREE.Vector3(-half, 50 - deep, 0)));
  way.add(new THREE.CubicBezierCurve3(new THREE.Vector3(-half, 50 - deep, 0), new THREE.Vector3(-half, 50 - deep - half * 1.33, 0), new THREE.Vector3(half, 50 - deep - half * 1.33, 0), new THREE.Vector3(half, 50 - deep, 0)));
  way.add(new THREE.LineCurve3(new THREE.Vector3(half, 50 - deep, 0), new THREE.Vector3(half, 50, 0)));
  const many = Math.round(way.getLength() / LINK.apart);
  for (let k = 0; k < many; k++) {
    const at = way.getPointAt((k + .5) / many), to = way.getTangentAt((k + .5) / many);
    p.shape(bow, linkShape().rotateY(k % 2 ? 1.25 : .28).rotateZ(Math.atan2(to.y, to.x) - Math.PI / 2), at.x, at.y, at.z);
  }
};

/** Three of its fingers round a post, from the side `from` it comes round. */
const grip = (from: -1 | 1) => (p: Piece): void => {
  for (const [k, y] of [24, 0, -24].entries()) {
    const long = [17, 19, 17][k]!;
    p.ball(rock, from * 2, y, 0, long, 12.6, 14);
    p.ball(rock, from * 9, y, -2, 12, 12.2, 14);
    p.ball(rock, -from * 7, y, 1, 12.4, 11.8, 13);
    p.ball(nail, -from * 11.5, y + .4, 10.8, 6.2, 6.8, 3.4);
    if (k > 0) p.cord(crease, .9, [-from * 12, y + 12, 9.4], [0, y + 12, 12], [from * 12, y + 12, 10]);
  }
};

export const CAGE_THINGS = {
  'chain/lock': [padlock(iron, bow, false), 0, 0],
  'chain/next': [padlock(pink, bow, false, true), 0, 0],
  'chain/open': [padlock(dull, dull, true), 0, 0],
  'chain/loop': [loop, 0, 0],
  'chain/left': [grip(-1), 0, 0],
  'chain/right': [grip(1), 0, 0],
} as const satisfies Readonly<Record<string, Trophy>>;
