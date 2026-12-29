/**
 * What several answers make: cards, Energy or Pokémon chosen one after another, each with its mark and all with one button. And
 * damage counters and Energy that a card lets you put down one by one: they lie ready, a press on a Pokémon puts one there,
 * and the big button makes it all. What stands on the Pokémon meanwhile is a plain sum: nothing adds to a counter or takes from it.
 */
import { usePlay } from '../../kit';
import { Tick } from '../../kit/icons';
import type { Laying } from '../../module';
import type { Move } from '../../types';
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
  if (lay.energy) return { due, ready: n > 0 || board.ask!.may_stop !== null, word: n ? `Attach ${n}` : 'Attach none' };
  const down = fallen(board, laid);
  const over = n > 0 && (worth(board, down) >= board.you.prizes_left || board.foe.bench.every((id) => down.includes(id)));
  return { due, ready: n === due || over, word: n === due ? `Place all ${n}` : over ? `Place ${n}` : `${due - n} left to place` };
}

/** Nothing is chosen, something could be, and the big button goes on without it ("None", "Nobody", "Strike for 0"): it lies where the attack has just been pressed, and one
 * press too many gave a whole turn away (2026-12-29). So it is not lit, and its first press asks. "No more" is said after something was chosen. */
export const leavesOut = ({ ask, phase }: PokemonBoard, laid: Laid, moves: readonly Move[]): boolean => (
  !!ask?.may_stop && phase !== 'setup' && !laid.size && !ask.picked.length && ask.may_stop !== 'No more' && !(ask.lay?.harm && ask.lay.harm[0] > 0) && moves.some((m) => m.kind !== 'stop' && m.why_not === null));

/** What the button does with so many: "Discard 2", "Bench 2". */
const doing = (does: string, n: number) => does.replace(/^Put \{\} on the Bench$/, 'Bench {}').replace('{}', String(n));

/** Several are chosen, each once. Of cards alike the rules ask for one at a time, always the first that is left. */
function chooses(ask: Question, { many, least = 0, does = '{}', harm, hits, counted }: Lay, of: Record<string, string[]>, laid: Laid): Laying {
  const n = laid.size, next = new Map<string, number>();
  const as = new Map(Object.entries(of).flatMap(([option, all]) => all.map((id) => [id, option] as const)));
  const ids = [...laid.keys()].filter((id) => as.has(id)).map((id) => {
    const option = as.get(id)!, k = next.get(option) ?? 0;
    next.set(option, k + 1);
    return `pick|${of[option][k]}`;
  });
  const all = harm ? `Strike for ${harm[Math.min(n, many)]}` : hits ? 'Strike' : n ? doing(does, n) : ask.may_stop ?? doing(does, least || 1);
  return { due: many, ready: n >= least, word: n && n < least ? `${least - n} more` : all, once: true, as, ids: counted ? [`pick|${n}`] : n < many ? [...ids, 'stop'] : ids };
}

/** The cards of the question that is open lie in the tray: out of the deck, the discard pile or the hand, to be taken or to be laid on Pokémon. What
 * stands on the table is touched there, and who begins the match goes from the hand to its place. */
export const inTray = ({ ask, phase }: PokemonBoard): boolean => !!ask && phase !== 'setup' && (/^(deck|discard)$/.test(ask.where) || !!ask.lay?.cards); // of the hand it is asked in the hand

/** The answers as the tray gives them: of cards alike any one stands for how many are taken, and an Energy card goes onto each Pokémon that may have it. */
export function trayMoves(all: Move[], { ask }: PokemonBoard): Move[] {
  const lay = ask?.lay;
  if (lay?.counted) return all.filter((m) => m.id === `pick|${lay.many}`).map((m) => ({ ...m, targets: [...ask!.options] }));
  return lay?.cards ? all.concat(lay.cards.flatMap((card) => all.filter((m) => m.kind !== 'stop' && m.source === null && m.targets.length === 1).map((m) => ({ ...m, source: card })))) : all;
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
  if (!ask?.lay?.harm || ask.source !== a.name || by !== board!.you.active) return a;
  if (!laid.size && !ask.lay.got) return { ...a, knocks_out: false }; // "up to 240" until one is chosen: KO stood beside a button that struck for 0 (2026-12-29)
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
  if (hits) return <>{hits[id] === 0 && <span className="pk-laid pk-safe" data-say="Nothing of it gets through: it is protected."><b className="pk-counter">0</b></span>}<Chosen /></>;
  return (
    <>
      <span key={n} className="pk-laid">{energy ? <b className="pk-more-energy">+{n}</b> /* the beads themselves lie at its foot already */ : <b className="pk-counter">{each! * n}</b>}</span>
      {!laying?.going && <button type="button" className="pk-less" aria-label={`Take one back from ${name}`} onClick={() => lay(id, true)}><i aria-hidden>−</i></button>}
    </>
  );
}

/** The damage counters that are still to be laid, over the hand. */
export function Tray({ board }: { board: PokemonBoard }) {
  const { laid, laying } = usePlay<PokemonBoard>();
  const lay = board.ask!.lay!;
  if (!laying || laying.going) return null;
  const n = [...laid.values()].reduce((sum, k) => sum + k, 0);
  return (
    <div className="pk-asked pk-tray" data-asks="" aria-label={board.ask!.words} data-ready={laying.ready ? '' : undefined}>
      {Array.from({ length: lay.many }, (_, i) => (
        <span key={i} data-laid={i >= lay.many - n ? '' : undefined}><b className="pk-counter">{lay.each}</b></span>
      ))}
      <strong>for their Bench</strong>
    </div>
  );
}
