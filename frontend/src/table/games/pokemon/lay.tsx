/**
 * Damage counters and Energy that a card lets you put down one by one: they lie ready, a press on a Pokémon puts one there,
 * and the big button makes it all. What stands on the Pokémon meanwhile is a plain sum: nothing adds to a counter or takes from it.
 */
import { usePlay } from '../../kit';
import type { Laying } from '../../module';
import { Bead } from './signs';
import type { PokemonBoard, Type } from './types';

type Laid = ReadonlyMap<string, number>;

/** Theirs that have no HP left once the counters laid out lie there. */
export function fallen(board: PokemonBoard, laid: Laid): string[] {
  const each = board.ask?.lay?.each;
  if (!each) return [];
  return [board.foe.active, ...board.foe.bench].filter((id): id is string => id !== null && (board.cards[id].hp_left ?? 0) <= each * (laid.get(id) ?? 0));
}
export const worth = (board: PokemonBoard, ids: string[]) => ids.reduce((sum, id) => sum + (board.cards[id].prizes ?? 1), 0);

/** All of them have to lie somewhere, but for those that could change nothing any more: `Game.spent` in the rules says the same. */
export function lays(board: PokemonBoard, laid: Laid): Laying | null {
  const lay = board.ask?.lay;
  if (!lay) return null;
  const due = lay.many, n = [...laid.values()].reduce((sum, k) => sum + k, 0);
  if (lay.energy) return { due, ready: true, word: n ? `Attach ${n}` : 'Attach none' };
  const down = fallen(board, laid);
  const over = n > 0 && (worth(board, down) >= board.you.prizes_left || board.foe.bench.every((id) => down.includes(id)));
  return { due, ready: n === due || over, word: n === due ? `Place all ${n}` : over ? `Place ${n}` : `${due - n} left to place` };
}

/** What is laid out on this Pokémon and not made yet. `left`: the HP it then has, of a Pokémon that gets counters. */
export function useLaid(id: string): { n: number; energy?: Type; left: number | null } {
  const { laid, table } = usePlay<PokemonBoard>();
  const n = laid.get(id) ?? 0, board = table.step?.board, lay = board?.ask?.lay;
  if (!n || !board || !lay) return { n: 0, left: null };
  return { n, energy: lay.energy, left: lay.each ? Math.max(0, (board.cards[id]?.hp_left ?? 0) - lay.each * n) : null };
}

/** What lies on a Pokémon so far, and the small minus that takes one back. The rest of the card lays one more: the minus stands in the corner,
 * where a finger that presses the card again and again does not come. */
export function LaidOn({ id, name }: { id: string; name: string }) {
  const { lay, laying, table } = usePlay<PokemonBoard>();
  const { n, energy } = useLaid(id);
  if (!n) return null;
  const each = table.step!.board.ask!.lay!.each;
  return (
    <>
      <span key={n} className="pk-laid">{energy ? <><Bead type={energy} /><b>+{n}</b></> : <b className="pk-counter">{each! * n}</b>}</span>
      {!laying?.going && <button type="button" className="pk-less" aria-label={`Take one back from ${name}`} onClick={() => lay(id, true)}><i aria-hidden>−</i></button>}
    </>
  );
}

/** What is still to be laid, over the hand. */
export function Tray({ board }: { board: PokemonBoard }) {
  const { laid, laying } = usePlay<PokemonBoard>();
  const lay = board.ask!.lay!;
  if (!laying || laying.going) return null;
  const n = [...laid.values()].reduce((sum, k) => sum + k, 0);
  return (
    <div className="pk-asked pk-tray" data-asks="" aria-label={board.ask!.words} data-ready={laying.ready ? '' : undefined}>
      {Array.from({ length: lay.many }, (_, i) => (
        <span key={i} data-laid={i >= lay.many - n ? '' : undefined}>{lay.energy ? <Bead type={lay.energy} /> : <b className="pk-counter">{lay.each}</b>}</span>
      ))}
      <strong>{lay.energy ? 'for your Pokémon' : 'for their Bench'}</strong>
    </div>
  );
}
