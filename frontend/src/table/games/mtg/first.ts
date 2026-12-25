import type { First } from '../../first';
import { drawn, type MagicBoard } from '../../magic/shape';
import type { Page } from '../../types';

/** The paintings of your hand, as wide as a strip of cloth shows them (Face.tsx). */
export const first = (_: Page, { cards, you }: MagicBoard): First => you.hand.flatMap((id): First => { const art = cards[id]?.art; return art ? [[drawn(art), 320]] : []; });
