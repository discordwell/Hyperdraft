// Where she lies in a fight, and so at a dock and at the quiet stops too: whoever comes out of a fight finds her where she was.
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import type { Stand } from '../client/her-layer.tsx';

export const lies = ({ form, size: { w, h } }: DesignBox): Stand => ({ x: w * 0.5, y: h * (form === 'phone' ? 0.54 : 0.57), w: w * 0.8 });
/** In a fight on a desk her arms stand up over her back like cranes: she lies lower by so much, and the ships hang where they hung. Until every page draws them so, the others keep `lies` (asked for so, 2026-12-23). */
export const fights = (box: DesignBox): Stand => { const at = lies(box); return box.form === 'phone' ? at : { ...at, y: at.y + 0.028 * at.w }; };
/** Where her hands stand up in a row she lies a little lower and is a little smaller: they need the room over her. */
export const standsOf = (box: DesignBox): Stand => { const at = lies(box), { w, h } = box.size; return { ...at, y: h * 0.605, w: w * (box.form === 'phone' ? 0.7 : 0.74) }; };
