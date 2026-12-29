import type { Play } from '../../kit';
import { SIDES, type Card, type DuelBoard, type Side } from './types';

/** Whether a card that is played is held up, large, to be read and seen at work: what they play, and a trap of yours that answers them. Whatever
 *  else you play you know: it lies where you put it, and works there. */
export const isHeld = (card: Pick<Card, 'kind'> | undefined, by: Side, { active }: Pick<DuelBoard, 'active'>): boolean => by === 'foe' || (card?.kind === 'trap' && active === 'foe');

/** Whether a card of the chain is up there now. One that somebody's answer is aimed at lies in its hollow: there it is struck, and it is seen once. */
export const isUp = (board: DuelBoard, { card, by }: DuelBoard['chain'][number]): boolean =>
  isHeld(board.cards[card], by, board) && !(board.chain.some((l) => l.targets.includes(card)) && SIDES.some((s) => board[s].backs.includes(card) || board[s].grave.includes(card)));

/** While a card is pointed out for what you hold or are asked, nothing is held up: it would lie over some of them, and lies on its own place too. */
export const pointsOut = ({ hold, sent, board, table }: Pick<Play<DuelBoard>, 'hold' | 'sent' | 'board' | 'table'>): boolean =>
  !sent && table.yours && table.moves.some((m) => m.why_not === null && m.targets.length > 0 && (hold?.source ? m.source === hold.source : board.asks?.asked === 'you'));

/** Whether it is still there to work: in the chain, or on the court, where one lies that has asked something first. */
export const isThere = (board: DuelBoard, id: string): boolean => board.chain.some((l) => l.card === id) || SIDES.some((s) => board[s].backs.includes(id) || board[s].field === id);

/** The cards that are at work now where they lie. */
export const worksThere = (board: DuelBoard, id: string): boolean => board.chain.some((l) => l.card === id && !isUp(board, l));
