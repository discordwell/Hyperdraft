import type * as THREE from 'three';
import { opening } from './big/five.ts';
import type { Build } from './kit.ts';
import { computer } from './computer.ts';
import { enterKey } from './enter_key.ts';
import { room } from './fodder/coats.ts';
import { ruth, ruthThere } from './ruth.ts';

// What stands in the room of SCP-3125 beside it: the gap it comes through, the computer, Ruth, and her finger on ENTER. It itself is big/scp_3125.ts and big/limb.ts.

/**
 * What the limbs come through is the gap in the wall and the ceiling (containment.ts): on the stage it has a place in the fight and
 * nothing of its own to see. In a small picture of it (the Site's book) there is a piece of that wall, open, and what looks out of it.
 */
const gap: Build = ({ body, joint, move }) => {
  room(joint(body), [-34, -48, 0], [34, 57, 0]);
  const piece = joint(body, 0, 4), hole = joint(piece, 0, 0, 1), red = opening(hole, 25, 12);
  for (let k = 0; k < 15; k++) {
    const a = (k * 2 * Math.PI) / 15, far = 33 + 5 * Math.sin(k * 7), size = 13 + 4 * Math.sin(k * 5);
    piece.box(k % 3 === 0 ? 0x526383 : 0x3b4c66, Math.sin(a) * far * .82, Math.cos(a) * far * 1.12, 2 + 2 * Math.sin(k * 3), size, size * .9, 6, .5 * Math.sin(k * 11));
  }
  move((t) => {
    let on: THREE.Object3D | null = body;
    while (on !== null && on.userData['hangs'] !== true) on = on.parent;
    piece.visible = on === null;
    if (on === null) red.at(1, 1, .14, t * .2);
  });
};

export const SCP_3125_FIGURES: Readonly<Record<string, Build>> = { a3_portal: gap, a3_terminal: computer, a3_ruth: ruthThere, ruth, a3_enter: enterKey };
