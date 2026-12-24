/**
 * What several answers make: cards, Energy or Pokémon chosen one after another, each with its mark and all with one button. And
 * damage counters and Energy that a card lets you put down one by one: they lie ready, a press on a Pokémon puts one there,
 * and the big button makes it all. What stands on the Pokémon meanwhile is a plain sum: nothing adds to a counter or takes from it.
 */
import { usePlay } from '../../kit';
import { Tick } from '../../kit/icons';
import type { Laying } from '../../module';
import { Bead } from './signs';
import type { Lay, PokemonBoard, Question, Strike, Type } from './types';

type Laid = ReadonlyMap<string, number>;

const sum = (laid: Laid) => [...laid.values()].reduce((all, k) => all + k, 0);
/** What this one of theirs loses by all that is laid out. */
function takes(board: PokemonBoard, laid: Laid, id: string): number {
  const { each, harm, hits } = board.ask?.lay ?? {}, n = laid.get(id) ?? 0;
  return each ? each * n : harm && id === board.foe.active ? harm[Math.min(laid.size, harm.length - 1)] : n && hits ? hits[id] ?? 0 : 0;
}
/** Theirs that have no HP left once all that is laid out is done. */
export function fallen(board: PokemonBoard, laid: Laid): string[] {
  return [board.foe.active, ...board.foe.bench].filter((id): id is string => id !== null && (board.cards[id].hp_left ?? 0) <= takes(board, laid, id));
}
export const worth = (board: PokemonBoard, ids: string[]) => ids.reduce((sum, id) => sum + (board.cards[id].prizes ?? 1), 0);

/** All of them have to lie somewhere, but for those that could change nothing any more: `Game.spent` in the rules says the same. */
export function lays(board: PokemonBoard, laid: Laid): Laying | null {
  const lay = board.ask?.lay;
  if (!lay) return null;
  if (lay.of) return chooses(board.ask!, lay, lay.of, laid);
  const due = lay.many, n = sum(laid);
  if (lay.energy) return { due, ready: true, word: n ? `Attach ${n}` : 'Attach none' };
  const down = fallen(board, laid);
  const over = n > 0 && (worth(board, down) >= board.you.prizes_left || board.foe.bench.every((id) => down.includes(id)));
  return { due, ready: n === due || over, word: n === due ? `Place all ${n}` : over ? `Place ${n}` : `${due - n} left to place` };
}

/** What the button does with so many: "Discard 2", "Bench 2". */
const doing = (does: string, n: number) => does.replace(/^Put \{\} on the Bench$/, 'Bench {}').replace('{}', String(n));

/** Several are chosen, each once. Of cards alike the rules ask for one at a time, always the first that is left. */
function chooses(ask: Question, { many, least = 0, does = '{}', harm, hits, final }: Lay, of: Record<string, string[]>, laid: Laid): Laying {
  const n = laid.size, next = new Map<string, number>();
  const as = new Map(Object.entries(of).flatMap(([option, all]) => all.map((id) => [id, option] as const)));
  const ids = [...laid.keys()].filter((id) => as.has(id)).map((id) => {
    const option = as.get(id)!, k = next.get(option) ?? 0;
    next.set(option, k + 1);
    return `pick|${of[option][k]}`;
  });
  const all = harm ? `Strike for ${harm[Math.min(n, many)]}` : hits ? 'Strike' : n ? doing(does, n) : ask.may_stop ?? doing(does, least || 1);
  return { due: many, ready: n >= least, word: n && n < least ? `${least - n} more` : all, once: true, as, ids: n < many ? [...ids, 'stop'] : ids, atOnce: !final };
}

/** What is laid out on this Pokémon and not made yet. `left`: the HP it then has, where that is less than it has now. */
export function useLaid(id: string): { n: number; energy?: Type; left: number | null } {
  const { laid, table } = usePlay<PokemonBoard>();
  const board = table.step?.board, lay = board?.ask?.lay;
  if (!board || !lay) return { n: 0, left: null };
  const n = laid.get(id) ?? 0, harm = takes(board, laid, id);
  return { n, energy: lay.energy, left: harm ? Math.max(0, (board.cards[id]?.hp_left ?? 0) - harm) : null };
}

/** The attack as it is with what is chosen for it: what it does, and whether that is enough. */
export function useHarm(a: Strike, by: string): Strike {
  const { laid, table } = usePlay<PokemonBoard>(), board = table.step?.board, ask = board?.ask;
  if (!ask?.lay?.harm || ask.source !== a.name || by !== board!.you.active || !(laid.size || ask.lay.got)) return a; // "up to 240" until one is chosen
  const now = takes(board!, laid, board!.foe.active!);
  return { ...a, now, now_most: undefined, knocks_out: fallen(board!, laid).includes(board!.foe.active!) };
}

export const Chosen = () => <span className="t-chosen" data-say="Chosen. Press it again to take it back."><Tick /></span>;

/** What lies on a Pokémon so far, and the small minus that takes one back. The rest of the card lays one more: the minus stands in the corner,
 * where a finger that presses the card again and again does not come. */
export function LaidOn({ id, name }: { id: string; name: string }) {
  const { lay, laying, table } = usePlay<PokemonBoard>();
  const { n, energy } = useLaid(id);
  if (!n) return null;
  const { each, hits } = table.step!.board.ask!.lay!;
  if (hits) return <Chosen />;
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
