import type { Build } from './kit.ts';
import { computer } from './computer.ts';
import { enterKey } from './enter_key.ts';
import { room } from './fodder/coats.ts';
import { ruth } from './ruth.ts';

// What stands in the room of SCP-3125 beside it: the gap it comes through, the computer, Ruth, and her finger on ENTER. It itself is big/scp_3125.ts and big/limb.ts.

// What the limbs come through is the gap in the wall and the ceiling (containment.ts): it has a place in the fight, and nothing of its own to see.
const gap: Build = ({ body, joint }) => { room(joint(body), [-34, -48, 0], [34, 57, 0]); };

export const SCP_3125_FIGURES: Readonly<Record<string, Build>> = { a3_portal: gap, a3_terminal: computer, a3_ruth: ruth, a3_enter: enterKey };
