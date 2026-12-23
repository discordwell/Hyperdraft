// Where she lies in a fight, and so at a dock and at the quiet stops too: whoever comes out of a fight finds her where she was.
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import type { Stand } from '../client/her-layer.tsx';
import type { Spot } from '../client/fight/arms-types.ts';
import { FLANK, SITS } from './flank.ts';

/** So much of a page is asked for here. */
type Page = Pick<DesignBox, 'size' | 'form'>;
export const lies = ({ form, size: { w, h } }: Page): Stand => ({ x: w * 0.5, y: h * (form === 'phone' ? 0.54 : 0.57), w: w * 0.8 });
/** In a fight on a desk she is as large as the words beside her allow: her blood on the left, and on the right what comes next turn, which stands under her jaw. Over her is room for her arms, and then come the ships (asked for so, 2026-12-23). */
export const fights = (box: DesignBox): Stand => { const { w, h } = box.size; return box.form === 'phone' ? lies(box) : { x: w * 0.473, y: h * 0.53, w: w * 0.87 }; };
/** Where her hands stand up in a row she lies a little lower and is a little smaller: they need the room over her. */
export const standsOf = (box: Page): Stand => { const at = lies(box), { w, h } = box.size; return { ...at, y: h * 0.605, w: w * (box.form === 'phone' ? 0.7 : 0.74) }; };
/** Where the uprights are that her arms stand on, from the stern on, as she lies there, in the page's own pixels: by the table of her body. None in the body that has none. */
export const uprightsAt = ({ x, y, w }: Stand): readonly Spot[] => (FLANK.bays?.roots.above ?? []).map((r) => ({ x: x + (SITS.x + r.x / FLANK.w - 0.5) * w, y: y + (SITS.y + (r.y - FLANK.h / 2) / FLANK.w) * w }));
