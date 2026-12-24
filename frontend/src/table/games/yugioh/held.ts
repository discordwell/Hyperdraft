import { SIDES, type Card, type DuelBoard, type Side } from './types';

/** Whether a card that is played is held up, large, to be read and seen at work: what they play, and a trap of yours that answers them. Whatever
 *  else you play you know: it lies where you put it, and works there. */
export const isHeld = (card: Pick<Card, 'kind'> | undefined, by: Side, { active }: Pick<DuelBoard, 'active'>): boolean => by === 'foe' || (card?.kind === 'trap' && active === 'foe');

/** Whether it is still there to work: in the chain, or on the court, where one lies that has asked something first. */
export const isThere = (board: DuelBoard, id: string): boolean => board.chain.some((l) => l.card === id) || SIDES.some((s) => board[s].backs.includes(id) || board[s].field === id);

/** The cards that are at work now where they lie. */
export const worksThere = (board: DuelBoard, id: string): boolean => board.chain.some((l) => l.card === id && !isHeld(board.cards[id], l.by, board));
