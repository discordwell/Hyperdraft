// Where she lies in a fight, and so at a dock and at the quiet stops too: whoever comes out of a fight finds her where she was.
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import type { Stand } from '../client/her-layer.tsx';

export const lies = ({ form, size: { w, h } }: DesignBox): Stand => ({ x: w * 0.5, y: h * (form === 'phone' ? 0.54 : 0.57), w: w * 0.8 });
