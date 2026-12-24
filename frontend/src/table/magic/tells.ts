/** What the log and the last page say of a fight and of who dies: each thing once. */
import { fatesOf, type Dies } from '../kit/compare';
import type { Step } from '../types';
import type { MagicBoard } from './shape';
import type { Hit } from './strikes';

/** Who left the table for good; any other that is nowhere went back to a hand. */
export const dies: Dies = (from, to, card) => /creatures|others|lanes/.test(from) && (to === null ? !!card.token : /graveyard|exile/.test(to));

const MANY = ['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const listed = (all: string[]): string => (all.length > 1 ? `${all.slice(0, -1).join(', ')} and ${all[all.length - 1]}` : all[0] ?? '');
/** "Hellrider and three Goblins". */
function together(names: readonly string[]): string {
  const many = new Map<string, number>();
  for (const name of names) many.set(name, (many.get(name) ?? 0) + 1);
  return listed([...many].map(([name, n]) => (n === 1 ? name : `${MANY[n] ?? n} ${name}${/s$/.test(name) ? '' : 's'}`)));
}
const upper = (said: string): string => said.charAt(0).toUpperCase() + said.slice(1);

/** Everybody who left the table for good between two boards, by their ids. */
export const fallen = (before: MagicBoard, after: MagicBoard): string[] => [...fatesOf(before, after, dies)].flatMap(([id, fate]) => (fate.kind === 'dies' && before.cards[id] ? id : []));
/** "Elf and two Goblins die, Clue goes to the graveyard". */
export function goneOf(ids: readonly string[], before: MagicBoard, after: MagicBoard): string {
  const how = (id: string): [string, string] => (after.you.exile.includes(id) || after.foe.exile.includes(id) ? ['goes into exile', 'go into exile'] : before.cards[id].power === undefined ? ['goes to the graveyard', 'go to the graveyard'] : ['dies', 'die']);
  const ways = new Map<string, string[]>();
  for (const id of ids) ways.set(how(id)[0], [...(ways.get(how(id)[0]) ?? []), id]);
  return [...ways.values()].map((all) => `${together(all.map((id) => before.cards[id].name))} ${how(all[0])[all.length === 1 ? 0 : 1]}`).join(', ');
}

/** The blows of one beat, those at the same one together: "Three Goblins hit you for 5." */
export function hitsOf(hits: readonly Hit[], name: (id: string) => string): string {
  return [...new Set(hits.map(([, to]) => to))].map((whom) => {
    const at = hits.filter(([, to]) => to === whom), who = [...new Set(at.map(([from]) => from))];
    return upper(`${together(who.map(name))} ${who.length === 1 ? 'hits' : 'hit'} ${name(whom)} for ${at.reduce((sum, [, , n]) => sum + n, 0)}`);
  }).join(', ');
}

/** What the log says of the blows of a fight as a whole: the sum only where it is one, for each blow is told under it. */
export function fightSaid({ label, beats = [], board }: Pick<Step<MagicBoard>, 'label'> & Partial<Step<MagicBoard>>): string {
  const at = beats.flatMap((b) => (b as { blows?: Hit[] }).blows ?? []).filter(([, to]) => to === board?.you.id || to === board?.foe.id);
  return at.length === 1 ? label.split(':')[0] : label;
}
