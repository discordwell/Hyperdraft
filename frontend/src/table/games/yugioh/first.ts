import { pic } from '../../kit/face';
import type { First } from '../../first';
import type { Page } from '../../types';
import type { DuelBoard } from './types';

/** How wide a card's painting is asked for: in the hand and on the court the same file, so that it is there when it is put down. */
export const artWidth = (phone: boolean) => (phone ? 110 : 186);

/** Your hand and what lies face-up on the court; and both leaders, who fall into the stones. */
export const first = ({ decks }: Page, { cards, you, foe }: DuelBoard): First => [
  ...[...you.hand, ...[you, foe].flatMap((side) => [...side.monsters, ...side.backs])].flatMap((id): First => { const art = id && cards[id]?.art; return art ? [[art, artWidth(innerWidth < 700)]] : []; }),
  ...[decks.you, decks.foe].flatMap(({ art }) => (art ? [pic(art, 640)] : [])),
];
