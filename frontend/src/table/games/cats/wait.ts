/** Two cats and the moment before they fight. Nobody but they know whom they have to answer yours with, so whatever is drawn of
 *  it, and for how long, hangs only on what both sides know: that they are asked. */
import type { Table } from '../../useTable';
import type { CatsBoard, Who } from './types';

/** `wait`: one cat is on the sill and the other side chooses who comes to meet it. `meets`: that one comes, and both go for the middle. `bout`: they fight. */
export type Stage = 'wait' | 'meets' | 'bout';

/** Null: nobody waits for anybody but the person, or the trick is over. A cat of theirs that waits for yours sits as it sat: you have all the time you want. */
export function stageOf({ phase, trick }: CatsBoard, { beat, lookingBack, over, page }: Pick<Table<CatsBoard>, 'beat' | 'lookingBack' | 'over' | 'page'>): Stage | null {
  if (!trick || lookingBack || over) return null;
  if (beat?.kind === 'meets' || beat?.kind === 'bout') return beat.kind;
  return phase === 'answer' && !beat && !trick.answer && (trick.by === 'you' || !!page?.watch) ? 'wait' : null;
}

/** Nobody has seen this cat of theirs in this match yet, or only over the hedge: what it does stands beside it once. `hand`: those of their hand you know. */
export const isNew = (id: string | null | undefined, { cards, foe, you }: Pick<CatsBoard, 'cards' | 'foe' | 'you'>): boolean => !!id && (!(id in cards) || (foe.hand.includes(id) && you.head.key === 'gary'));

/** How long from one stir to the next, as a part of the pace: closer and closer. After the last of them it is quiet: somebody takes their time. */
const ROUNDS = [0.42, 0.34, 0.28, 0.24, 0.24];
export const roundsMs = (pace: number): number[] => ROUNDS.map((part) => part * pace);

/** Where the one that waits has got to on its way to the middle: so much of it, and it is there after so many ms. */
export const STALKS = { part: 0.62, ms: 1500 };
export const other = (who: Who): Who => (who === 'you' ? 'foe' : 'you');
