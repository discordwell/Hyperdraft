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

/**
 * Whose counters go with an Ability where several of yours are hurt: one at a time, who can give the most until a press on another says so. Counters stood on
 * all of them, as if all would go, and the press on one took up its own Ability (2026-12-29). The others are those of whom all are left where they are.
 */
const giverOf = (gives: Readonly<Record<string, number>>, fewer: ReadonlyMap<string, number>): string | undefined =>
  Object.keys(gives).sort((a, b) => gives[b] - gives[a]).find((one) => (fewer.get(one) ?? 0) < gives[one]);

/** The answers that go with the move: whose counters, and how many. */
export const brings = (move: Move, board: PokemonBoard, fewer: ReadonlyMap<string, number>): string[] => {
  if (move.pulled && board.ask?.source === 'Energy Switch') return move.targets.map((on) => `pick|${on}`); // `switched` in index.tsx
  const gives = move.kind === 'ability' ? board.cards[move.source!.split(':')[0]]?.gives : board.ask?.gives;
  if (!gives) return [];
  if (move.kind !== 'ability') return move.targets.length === 1 && gives[move.targets[0]] > 1 ? [`pick|${gives[move.targets[0]] - (fewer.get(move.targets[0]) ?? 0)}`] : [];
  const id = giverOf(gives, fewer);
  return id === undefined ? [] : [...(Object.keys(gives).length > 1 ? [`pick|${id}`] : []), ...(gives[id] > 1 ? [`pick|${gives[id] - (fewer.get(id) ?? 0)}`] : [])];
};

/** Who may give, and how many: of the question that is open, or of the Ability that is held. The Active that is held itself goes to the Bench. */
function ready(board: PokemonBoard, hold: Hold | null): Record<string, number> | null | undefined {
  if (board.ask) return board.ask.gives;
  const [id, own] = hold?.source?.split(':') ?? [];
  return id && (own || id !== board.you.active) ? board.cards[id]?.gives : null;
}

export function Gives({ id, name }: { id: string; name: string }) {
  const { board, hold, fewer, takeFewer, sent, table } = usePlay<PokemonBoard>();
  const gives = table.lookingBack ? undefined : ready(board, hold), most = gives?.[id];
  if (!gives || !most) return null;
  if (!board.ask && giverOf(gives, fewer) !== id) {
    return sent ? null : <button type="button" className="pk-gives-from" aria-label={`Take them from ${name}`} data-say="Press here to take the damage from this one."
      onClick={() => Object.keys(gives).forEach((one) => takeFewer(one, one === id ? 0 : gives[one]))} />;
  }
  const less = fewer.get(id) ?? 0, n = most - less;
  return (
    <>
      <span key={n} className="pk-laid pk-gives" data-say={`${10 * n} damage goes over from here with your press.`}><b className="pk-counter">{10 * n}</b></span>
      {!sent && n > 1 && <button type="button" className="pk-less" aria-label={`Leave one damage counter on ${name}`} onClick={() => takeFewer(id, less + 1)}><i aria-hidden>−</i></button>}
      {!sent && less > 0 && <button type="button" className="pk-less pk-more" aria-label={`Take one damage counter more from ${name}`} onClick={() => takeFewer(id, less - 1)}><i aria-hidden>+</i></button>}
    </>
  );
}
