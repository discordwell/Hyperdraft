import * as THREE from 'three';
import { Piece, coat } from './kit.ts';
import { LINK, limb, linkShape, slab } from './scp_2317.ts';
import { coatOf, forged } from './big/forge.ts';
import { IRON, LIMB, NAIL, STONE } from './big/scp_2317.ts';
import type { Trophy } from './trophies.ts';

// What holds SCP-2317 in the open cage, where it stands fixed to the cage and so over its bars (2026-12-24, after the
// painter's pictures; ../chained.tsx puts each in its place): a lock on the rail for every chain, shut, the next one to
// go, or sprung; the links of the slack under them; and its fingers round the two front posts. Each is a small picture out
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

/** Three of its fingers round a post, from the side `from` it comes round: rock with cracks in it, a joint each, a blunt nail of grey stone. */
const grip = (from: -1 | 1) => (p: Piece): void => {
  const { material } = coatOf('scp_2317', STONE), all: THREE.BufferGeometry[] = [], on = (g: THREE.BufferGeometry, kind: number): void => { forged(g, kind).getAttribute('shade').array.fill(kind === LIMB ? 176 : 235); all.push(g); };
  for (const [k, y] of [24, 0, -24].entries()) {
    const s = [.94, 1, .9][k]!, turned = [.05, 0, -.06][k]!;
    on(limb(false, [from * 21, y, -9, 10.5 * s], [from * 15, y + .6, 2, 12.4 * s], [from * 5, y, 5, 10.9 * s], [-from * 5, y - .5, 4.6, 11.6 * s], [-from * 14, y - .6, -2, 10 * s]).rotateZ(from * turned), LIMB);
    on(slab().scale(.74, .74, .7).rotateY(-from * .5).rotateZ(from * turned).translate(-from * 11.8, y - .4, 12.6 * s), NAIL);
  }
  // As high as the page has room for them (../chained.tsx `PICTURES`), their middle at 0.
  const whole = all.reduce((box, g) => { g.computeBoundingBox(); return box.union(g.boundingBox!); }, new THREE.Box3()), size = 73.2 / (whole.max.y - whole.min.y), up = (whole.max.y + whole.min.y) / 2;
  for (const g of all) p.add(new THREE.Mesh(g.translate(0, -up, 0).scale(size, size, size), material));
};

export const CAGE_THINGS = {
  'chain/lock': [padlock(iron, bow, false), 0, 0],
  'chain/next': [padlock(pink, bow, false), 0, 0],
  'chain/open': [padlock(loose, loose, true), 0, 0],
  'chain/loop': [loop, 0, 0],
  'chain/left': [grip(-1), 0, 0],
  'chain/right': [grip(1), 0, 0],
} as const satisfies Readonly<Record<string, Trophy>>;
