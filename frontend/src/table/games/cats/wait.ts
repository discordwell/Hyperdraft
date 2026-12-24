/** Two cats and the moment before they fight. Nobody but they know whom they have to answer yours with, so whatever is drawn of
 *  it, and for how long, hangs only on what both sides know: that they are asked. */
import type { Table } from '../../useTable';
import type { CatsBoard, Who } from './types';

/** `wait`: one cat is on the sill and the other side chooses who comes to meet it. `meets`: that one comes, and both go for the middle. `bout`: they fight. */
export type Stage = 'wait' | 'meets' | 'bout';

/** Null: nobody waits for anybody but the person, or the trick is over. A cat of theirs that waits for yours sits as it sat: you have all the time you want. */
export function stageOf({ phase, trick }: Pick<CatsBoard, 'phase' | 'trick'>, { beat, lookingBack, over, page }: Pick<Table<CatsBoard>, 'beat' | 'lookingBack' | 'over' | 'page'>): Stage | null {
  if (!trick || lookingBack || over) return null;
  if (beat?.kind === 'meets' || beat?.kind === 'bout') return beat.kind;
  return phase === 'answer' && !beat && !trick.answer && (trick.by === 'you' || !!page?.watch) ? 'wait' : null;
}

/** The last trick has its answer: no cat of the hand is played any more, and nothing it is worth changes. */
export const isLast = ({ phase, trick, turn, rounds }: Pick<CatsBoard, 'phase' | 'trick' | 'turn' | 'rounds'>): boolean => phase === 'over' || (turn >= rounds && !!trick?.answer);

/** How long from one growl to the next, as a part of the pace: closer and closer. After the last of them it is quiet: somebody takes their time. */
const ROUNDS = [0.42, 0.34, 0.28, 0.24, 0.24];
/** When each growl comes, ms after the cat is down. */
export const growlsAt = (pace: number): number[] => ROUNDS.reduce((all, part) => [...all, all[all.length - 1] + part * pace], [60]);

/** Where the one that waits has got to on its way to the middle: so much of it, and it is there after so many ms. */
export const STALKS = { part: 0.62, ms: 1500 };
export const other = (who: Who): Who => (who === 'you' ? 'foe' : 'you');
