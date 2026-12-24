/** What the signs of both tables say under the pointer and a held finger: one or two plain sentences, with the number the rules have worked out. */
import type { Who } from '../types';
import type { Card, Combat, Lane, MagicBoard } from './shape';

/** A life, and what the fight or the move in the hand leaves of it (from the least it can come to, to the most). `open`: they may still block. */
export function lifeSays(board: MagicBoard, who: Who, then: { least: number; most: number } | null, fight: Combat | null, open = false): string {
  const mine = who === 'you', { life } = board[who], ends = mine ? 'At 0 you lose.' : 'At 0 they lose.';
  if (!then) return `${life} life. ${ends}`;
  const { least, most } = then, left = least === most ? `${Math.max(0, least)}` : `${Math.max(0, least)} to ${Math.max(0, most)}`;
  const asked = mine && fight?.by === 'foe' && board.ask?.kind === 'block', blocks = !!fight?.lanes.some((l) => l.blockers.length);
  const when = least !== most ? '' : asked ? (blocks ? ', with your blocks as they stand' : ', if you block nothing') : open ? ', if they block nothing' : '';
  return `${life} life. After this ${fight ? 'attack ' : ''}${left}${when}${least !== most ? ': it depends on what is still to be chosen' : ''}. ${most <= 0 ? (mine ? 'Then you lose.' : 'Then they lose.') : ends}`;
}

/** What of one attacker gets through, and to whom. */
export function throughSays(board: MagicBoard, lane: Lane, by: Who, open = lane.open): string {
  const much = lane.most ? `${lane.through} to ${lane.most}` : `${lane.through}`, at = lane.at !== board.you.id && lane.at !== board.foe.id ? board.cards[lane.at]?.name : undefined;
  const to = at ?? (by === 'you' ? 'them' : 'you');
  return `${much} damage gets through to ${to} here${lane.blockers.length ? ', past who blocks' : open ? ', if nobody blocks' : ''}.`;
}

/** Counters that lie on a creature are in its numbers already. */
export function countersSay({ power, toughness, counters }: Card): string {
  const n = counters?.['+1/+1'] ?? 0, one = n === 1;
  return `${one ? 'One' : n} +1/+1 counter${one ? '' : 's'}. ${one ? 'It is' : 'They are'} in the ${power}/${toughness}.`;
}

/** The number on a shield: how far a class has come, or what lies on it. */
export function marksSay({ level, counters }: Card): string {
  if (level) return `Level ${level}. What stands there up to level ${level} works.`;
  return Object.entries(counters ?? {}).map(([kind, n]) => `${n} ${kind} counter${n === 1 ? '' : 's'} on it.`).join(' ');
}

export function speedSays(speed: number, who: Who): string {
  const [turns, whose, lose] = who === 'you' ? ['your', 'your', 'they lose'] : ['their', 'their', 'you lose'];
  return speed >= 4 ? 'Speed 4, the most. What says “Max speed” works now.' : `Speed ${speed} of 4. It goes up once in each of ${turns} turns in which ${lose} life. At 4 what says “Max speed” on ${whose} cards works.`;
}
