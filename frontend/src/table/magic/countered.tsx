/** A spell on its way that the move in the hand would undo. The frame's arrow over a card that leaves its place says "back", which is
 *  true of one that returns to a hand or a library and of no other: over a spell only such a one has it (`magic.css`). */
import type { Play } from '../here';
import { UNSEEN } from '../kit/compare';
import type { MagicBoard } from './shape';

/** What becomes of a spell or an ability on its way, as far as the arrow or the cross says it. */
export function comesToNothing({ preview }: Pick<Play<MagicBoard>, 'preview'>, id: string): 'back' | 'countered' | undefined {
  const fate = preview?.fate(id);
  if (!fate || fate.kind === 'comes') return undefined;
  if (fate.to && UNSEEN.test(fate.to)) return 'back';
  return preview!.move.targets.includes(id) ? 'countered' : undefined;
}

export const CROSS = 'M5.600 2.800 12 9.200l6.400-6.400 2.800 2.800L14.800 12l6.400 6.400-2.800 2.800L12 14.800l-6.400 6.400-2.800-2.800L9.200 12 2.800 5.600z';
export const Undone = () => <span className="mx-undone" role="img" aria-label="Countered" data-say="It does not happen."><svg viewBox="0 0 24 24" aria-hidden><path d={CROSS} fill="currentColor" /></svg></span>;
