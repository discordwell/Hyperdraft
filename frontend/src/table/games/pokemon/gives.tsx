/**
 * Adrena-Brain takes damage counters from one of yours and puts them on one of theirs. While it is taken up they stand ready on whoever may give
 * them, the most there can be, and go over with the press on whom they are for. The minus leaves one where it is, the plus takes it along again.
 */
import { usePlay } from '../../kit';
import type { Hold } from '../../kit/acting';
import type { Move } from '../../types';
import type { PokemonBoard } from './types';

/** Part of what one press gives is given: Undo takes back all of it. */
export const between = ({ ask }: PokemonBoard): boolean => ask?.source === 'Adrena-Brain' || !!ask?.lay?.got;

/** One of several that are hurt is chosen first, and its counters go with that. */
export const brings = (move: Move, board: PokemonBoard, fewer: ReadonlyMap<string, number>): string[] => {
  if (move.pulled && board.ask?.source === 'Energy Switch') return move.targets.map((on) => `pick|${on}`); // `switched` in index.tsx
  const gives = move.kind === 'ability' ? board.cards[move.source!.split(':')[0]]?.gives : board.ask?.gives;
  if (!gives) return [];
  const [id, ...more] = move.kind === 'ability' ? Object.keys(gives) : move.targets;
  return more.length || !(gives[id] > 1) ? [] : [`pick|${gives[id] - (fewer.get(id) ?? 0)}`];
};

/** Who may give, and how many: of the question that is open, or of the Ability that is held. The Active that is held itself goes to the Bench. */
function ready(board: PokemonBoard, hold: Hold | null): Record<string, number> | null | undefined {
  if (board.ask) return board.ask.gives;
  const [id, own] = hold?.source?.split(':') ?? [];
  return id && (own || id !== board.you.active) ? board.cards[id]?.gives : null;
}

export function Gives({ id, name }: { id: string; name: string }) {
  const { board, hold, fewer, takeFewer, sent, table } = usePlay<PokemonBoard>();
  const most = table.lookingBack ? undefined : ready(board, hold)?.[id];
  if (!most) return null;
  const less = fewer.get(id) ?? 0, n = most - less;
  return (
    <>
      <span key={n} className="pk-laid pk-gives" data-say={`${10 * n} damage goes over from here with your press.`}><b className="pk-counter">{10 * n}</b></span>
      {!sent && n > 1 && <button type="button" className="pk-less" aria-label={`Leave one damage counter on ${name}`} onClick={() => takeFewer(id, less + 1)}><i aria-hidden>−</i></button>}
      {!sent && less > 0 && <button type="button" className="pk-less pk-more" aria-label={`Take one damage counter more from ${name}`} onClick={() => takeFewer(id, less - 1)}><i aria-hidden>+</i></button>}
    </>
  );
}
