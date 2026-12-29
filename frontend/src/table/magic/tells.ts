/** What the log and the last page say of a fight and of who dies: each thing once. */
import { fatesOf, type Dies } from '../kit/compare';
import type { Step } from '../types';
import type { MagicBoard } from './shape';
import type { Hit } from './strikes';

/** Who left the table for good; any other that is nowhere went back to a hand. */
export const dies: Dies = (from, to, card) => /creatures|others|lanes/.test(from) && (to === null ? !!card.token : /graveyard|exile/.test(to));

const MANY = ['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const listed = (all: string[]): string => (all.length > 1 ? `${all.slice(0, -1).join(', ')} and ${all[all.length - 1]}` : all[0] ?? '');
/** "Hellrider and three Goblins"; with `more` of them not named, "Hellrider, three Goblins and two more". */
function together(names: readonly string[], more = 0): string {
  const many = new Map<string, number>();
  for (const name of names) many.set(name, (many.get(name) ?? 0) + 1);
  return listed([...[...many].map(([name, n]) => (n === 1 ? name : `${MANY[n] ?? n} ${name}${/s$/.test(name) ? '' : 's'}`)), ...(more ? [`${more === 1 ? 'one' : MANY[more] ?? more} more`] : [])]);
}
const upper = (said: string): string => said.charAt(0).toUpperCase() + said.slice(1);

/** Everybody who left the table for good between two boards, by their ids. */
export const fallen = (before: MagicBoard, after: MagicBoard): string[] => [...fatesOf(before, after, dies)].flatMap(([id, fate]) => (fate.kind === 'dies' && before.cards[id] ? id : []));
/** "Elf and two Goblins die, Clue goes to the graveyard". */
export function goneOf(ids: readonly string[], before: MagicBoard, after: MagicBoard): string {
  const exiles = /\bexile\b/i.test(before.stack?.[0]?.text ?? ''); // a token that is exiled lies nowhere afterwards (Ragavan "died" at the end of combat, 2026-12-29)
  const how = (id: string): [string, string] => (after.you.exile.includes(id) || after.foe.exile.includes(id) || (exiles && before.cards[id].token) ? ['goes into exile', 'go into exile'] : before.cards[id].power === undefined ? ['goes to the graveyard', 'go to the graveyard'] : ['dies', 'die']);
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

const FEW = 4; // names on the last page: of more, those who hit hardest

/** What the last page says of how it was lost, in the draft and in Magic. The frame names what came last; a fight somebody blocked is many
 * blows one after another, and all who hit the loser in it belong together. Null: it was no fight, and the frame's line stands. */
export function lastSaid(steps: readonly Step<MagicBoard>[], won: boolean | null): string | null {
  const out = won ? 'foe' : 'you', end = steps[steps.length - 1]?.board;
  if (won === null || !end || end[out].life > 0) return null;
  // Half the other's lands is why, whoever struck.
  // All that have ever come, wherever they are now: "1 land in 6 turns" after two of them, for one had become a creature and fallen (a filmer, 2026-12-29).
  const landsOf = (who: 'you' | 'foe') => new Set(steps.flatMap(({ board: { cards, [who]: side } }) => [...side.lands, ...[...side.creatures, ...side.others].filter((id) => /\bLand\b/.test(cards[id]?.line ?? ''))])).size;
  const lands = landsOf(out), turns = Math.ceil(end.turn / 2);
  if (lands * 2 <= landsOf(won ? 'you' : 'foe')) return `${won ? 'They had ' : ''}${lands || 'no'} land${lands === 1 ? '' : 's'} in ${turns} turn${turns === 1 ? '' : 's'}.`;
  let at = steps.length - 1;
  while (at > 0 && steps[at - 1].board[out].life <= steps[at].board[out].life) at--;
  if (steps[at].kind !== 'damage') return null;
  const hits: Hit[] = [], last = at;
  for (; at > 0 && !/^(attack|turn)$/.test(steps[at].kind); at--) for (const beat of steps[at].beats) hits.push(...((beat as { blows?: Hit[] }).blows ?? []).filter(([, to]) => to === end[out].id));
  const name = (id: string) => steps.slice(at, last + 1).map((s) => s.board.cards[id]?.name).find(Boolean) ?? '?'; // a token that died in it is on no board after it
  const by = new Map<string, number>();
  for (const [from, , n] of hits) by.set(from, (by.get(from) ?? 0) + n);
  const who = [...by].sort((a, b) => b[1] - a[1]).map(([id]) => name(id)), kinds = [...new Set(who)], told = kinds.length > FEW ? kinds.slice(0, FEW - 1) : kinds;
  const more = who.filter((n) => !told.includes(n)).length, all = together(who.filter((n) => told.includes(n)), more);
  return who.length ? `${upper(all)} ${who.length === 1 ? 'hits' : 'hit'} ${won ? 'them' : 'you'} for ${hits.reduce((sum, [, , n]) => sum + n, 0)}` : null;
}

/** Whether an instant or a sorcery would change nothing on the table: no life, no hand, nobody who stands there. What it costs does not count, nor that it is gone itself. */
export function idle(id: string, before: MagicBoard, then: MagicBoard): boolean {
  if (!/Instant|Sorcery/.test(before.cards[id]?.line ?? '')) return false;
  const rest = (ids: readonly string[]) => ids.filter((one) => one !== id).join(), sides = ['you', 'foe'] as const;
  return sides.every((who) => {
    const [a, b] = [before[who], then[who]];
    return a.life === b.life && a.library === b.library && rest(a.creatures) === rest(b.creatures) && rest(a.others) === rest(b.others) && rest(a.lands) === rest(b.lands) && rest(a.hand) === rest(b.hand) && rest(a.graveyard) === rest(b.graveyard) && rest(a.exile) === rest(b.exile)
      && a.hand_size - Number(a.hand.includes(id)) === b.hand_size - Number(b.hand.includes(id)) && [...a.creatures, ...a.others].every((one) => JSON.stringify(before.cards[one]) === JSON.stringify(then.cards[one]));
  });
}
