/**
 * Why something cannot be done now, for the wiki laid over the table: it says this before the rule ("Why can't my creature attack?"). It is read
 * off the moves the server refuses (`Move.why_not`), for every game alike. What does not follow for certain from them is not said.
 */
import { listAt } from './kit/compare';
import { turnOf, type GameModule } from './module';
import type { Board, Move } from './types';
import type { Table } from './useTable';

/** The two questions of every game that a reason answers (`src/wiki/questions.json`): "Why can't it attack?" and "Why can't I play this card?" */
export type Asked = 'cannot' | 'pay';

/** `card`: it is so of this card, by its id. Null: of all that the question can mean. */
export interface Why {
  asks: Asked;
  card: string | null;
  says: string;
}

/** The kinds of move by which something of yours goes at the other side, and by which a card leaves your hand for the table. */
const STRIKES = /^(attack|send|fire|strike|run)$/;
const PLAYS = /^(play|cast|land|launch|build|weld|run|summon|set|bench|energy|lay|no)$/;

const can = (m: Move): boolean => m.why_not === null;
const only = <T>(all: readonly T[]): T | null => (all.length && all.every((x) => x === all[0]) ? all[0] : null);
const whole = (words: string): string => (/[.!?]$/.test(words) ? words : `${words}.`);

/** Its reason in a sentence that names it: "It came this turn" is said of Grizzly Bears as "Grizzly Bears came this turn." */
export function named(name: string, why: string): string {
  if (why.startsWith(name)) return whole(why);
  const [, its, rest] = /^It(s?) (.*)$/s.exec(why) ?? [];
  return whole(rest === undefined ? `${name}: ${why.replace(': ', ', ')}` : `${name}${its && '’s'} ${rest}`);
}

/** Why none of the ways to use one thing can be taken now: one reason for all, or that of each of its two attacks. */
function whyOf(own: readonly Move[], name: string): string | null {
  const one = only(own.map((m) => m.why_not!));
  if (one !== null) return named(name, one);
  const each = new Map(own.map((m) => [m.label.split(': ')[0], m.why_not!]));
  const ways = own.every((m) => m.label.includes(': ') && each.get(m.label.split(': ')[0]) === m.why_not) ? [...each] : [];
  return ways.length === 2 ? ways.map(([way, why]) => named(way, why)).join(' ') : null;
}

function whysOf(asks: Asked, moves: readonly Move[], board: Board): Why[] {
  const own = new Map<string, Move[]>();
  for (const m of moves) if (m.source !== null && board.cards[m.source]) own.set(m.source, [...(own.get(m.source) ?? []), m]);
  const name = (id: string) => board.cards[id].name, able = new Set([...own].flatMap(([id, ways]) => (ways.some(can) ? [name(id)] : [])));
  const stuck = [...own].filter(([, ways]) => !ways.some(can)), said = stuck.map(([id, ways]) => ({ id, ways, says: whyOf(ways, name(id)) }));
  const of = (of: string) => new Set(said.filter((s) => name(s.id) === of).map((s) => s.says));
  // Of two that are called alike each has to be meant by what is said.
  const out = said.flatMap(({ id, says }): Why[] => (says === null || able.has(name(id)) || of(name(id)).size > 1 ? [] : [{ asks, card: id, says }]));
  const none = moves.filter((m) => m.source === null && m.placement !== null); // what starts at nothing and goes somewhere: to break into a cell
  const one = none.length ? (none.some(can) ? null : only(none.map((m) => m.why_not!))) : only(stuck.flatMap(([, ways]) => ways.map((m) => m.why_not!)));
  const alike = new Set(stuck.map(([id]) => name(id))), told = [...new Set(out.map((w) => w.says))];
  if (one !== null && (none.length || alike.size > 1)) out.push({ asks, card: null, says: whole(one) });
  else if (stuck.length && out.length === stuck.length && told.length <= 2) out.push({ asks, card: null, says: told.join(' ') });
  return out;
}

/** What the table can say to them at this moment, on the page of whoever sits at it. */
export function whyNot(game: GameModule, { yours, over, lookingBack, moves }: Pick<Table, 'yours' | 'over' | 'lookingBack' | 'moves'>, board: Board): Why[] {
  if (lookingBack) return [];
  const every = (asks: Asked[], says: string): Why[] => asks.map((a) => ({ asks: a, card: null, says })), theirs = turnOf(board, game) === 'foe', THEIRS = 'It is their turn.';
  if (over) return every(['cannot', 'pay'], 'The match is over.');
  if (!yours) return theirs ? every(['cannot', 'pay'], THEIRS) : [];
  const held = new Set(listAt(board, 'you.hand')), inHand = (m: Move) => m.source !== null && held.has(m.source);
  const strikes = moves.filter((m) => !inHand(m) && (game.strikes?.(m, board) ?? STRIKES.test(m.kind)));
  // Asked in their turn who blocks or who answers, one still attacks with nothing.
  return [...(theirs && !strikes.some(can) ? every(['cannot'], THEIRS) : whysOf('cannot', strikes, board)), ...whysOf('pay', moves.filter((m) => inHand(m) && PLAYS.test(m.kind)), board)];
}
