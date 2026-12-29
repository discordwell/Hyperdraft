/**
 * What can be answered on the table is answered there, and no box comes up over the court: which of its Energy pays for a retreat is pressed on the Pokémon, which of two
 * attacks on its card. For the frame each is one more target of the same move, asked for once the first is given (2026-12-29: on a phone held sideways the box lay over half
 * of one's own side).
 */
import type { Move } from '../../types';
import type { PokemonBoard, Type } from './types';

/** The plate of an attack, as a thing that can be pressed. */
export const plateOf = (id: string, attack: number): string => `${id}:attack${attack}`;
/** The Energy that a retreat discards. */
export const paidBy = (move: Pick<Move, 'id' | 'kind'>): string[] => (move.kind === 'retreat' ? move.id.split('|').slice(2) : []);

const count = (types: readonly Type[]): Map<Type, number> => types.reduce((by, t) => by.set(t, (by.get(t) ?? 0) + 1), new Map<Type, number>());
/** What all of them have in common, each kind as often as every one of them has it. */
const shared = (all: readonly (readonly Type[])[]): Map<Type, number> => {
  const [first, ...rest] = all.map(count);
  return new Map([...first ?? []].map(([t, n]) => [t, Math.min(n, ...rest.map((by) => by.get(t) ?? 0))]));
};
const orders = (of: readonly Type[]): Type[][] => (of.length < 2 ? [[...of]] : [...new Set(of)].flatMap((t) => { const i = of.indexOf(t); return orders([...of.slice(0, i), ...of.slice(i + 1)]).map((rest) => [t, ...rest]); }));

/** Of the ways to pay for this retreat: the Energy that goes in every one of them. */
export function surely(moves: readonly Move[], board: PokemonBoard, to: string): string[] {
  const on = (board.you.active && board.cards[board.you.active]?.energy) || [], ways = moves.filter((m) => m.kind === 'retreat' && !m.why_not && !m.pulled && m.targets[0] === to);
  const left = shared([...new Map(ways.map((m) => [m.id, paidBy(m).flatMap((id) => on.find((e) => e.id === id)?.type ?? [])])).values()]);
  return on.filter((e) => { const n = left.get(e.type) ?? 0; left.set(e.type, n - 1); return n > 0; }).map((e) => e.id);
}

/** A question in words about something that lies on the table: which of their attacks Mew ex uses, and whether the Stadium goes. */
const about = ({ ask, stadium }: PokemonBoard): 'attack' | 'stadium' | null => (ask?.where !== 'words' ? null : ask.source === 'Genome Hacking' ? 'attack' : stadium && ask.options.join() === 'yes,no' && /^Discard .*\?$/.test(ask.words) ? 'stadium' : null);
/** Whether it is answered with words, and stands in a box of its own. */
export const inWords = (board: PokemonBoard): boolean => board.ask?.where === 'words' && about(board) === null;

/** The moves, each with what is still to be pressed on the table once it is aimed: the plate where two attacks could be meant, and the Energy where a retreat can be paid in several ways. */
export function onTheTable(all: Move[], board: PokemonBoard): Move[] {
  const said = about(board), foe = board.foe.active;
  if (said === 'attack' && foe) return all.map((m) => { const i = board.cards[foe].attacks?.findIndex((a) => m.label === `Use ${a.name}`) ?? -1; return m.kind === 'pick' && i >= 0 ? { ...m, targets: [plateOf(foe, i)] } : m; });
  if (said === 'stadium') return all.map((m) => (m.id === 'pick|yes' ? { ...m, targets: [board.stadium!] } : m.id === 'pick|no' ? { ...m, kind: 'stop', label: 'Leave it' } : m));
  const front = board.you.active, on = (front && board.cards[front]?.energy) || [], typeOf = (id: string) => on.find((e) => e.id === id)?.type;
  const open = (kind: string) => all.filter((m) => m.kind === kind && !m.why_not && m.source === front), attacks = open('attack'), goes = open('retreat');
  return all.flatMap((m) => {
    if (attacks.length > 1 && attacks.includes(m)) return [{ ...m, targets: [...m.targets, plateOf(front!, Number(m.id.split('|')[1]))] }];
    const ways = goes.includes(m) ? goes.filter((o) => o.targets[0] === m.targets[0]) : [];
    if (ways.length < 2) return [m];
    const sure = surely(all, board, m.targets[0]), left = count(sure.map((id) => typeOf(id)!));
    const rest = paidBy(m).map((id) => typeOf(id)!).filter((t) => { const n = left.get(t) ?? 0; left.set(t, n - 1); return n < 1; });
    return orders(rest).map((types) => {
      const used = new Set(sure);
      return { ...m, targets: [...m.targets, ...types.map((t) => { const e = on.find((o) => o.type === t && !used.has(o.id))!; used.add(e.id); return e.id; })] };
    });
  });
}
