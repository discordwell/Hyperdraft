// Where she lies in a fight, and so at a dock and at the quiet stops too: whoever comes out of a fight finds her where she was.
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import type { Stand } from '../client/her-layer.tsx';

/** So much larger than its height allows is everything on a phone: she fills its width there. */
export const PHONE = 1.42;
export const lies = ({ form, size: { w, h } }: DesignBox): Stand => ({ x: w * 0.5, y: h * (form === 'phone' ? 0.54 : 0.57), w: w * 0.8 });
/** In a fight on a phone she is as large as its width, and the lowest of her belly is cut off (asked for so, 2026-12-23). */
export const fights = (box: DesignBox): Stand => { const { form, size: { w, h } } = box, k = PHONE * Math.min(w / 1728, h / 934); return form === 'phone' ? { x: w * 0.5, y: h * 0.63, w: 1382 * k } : lies(box); };
