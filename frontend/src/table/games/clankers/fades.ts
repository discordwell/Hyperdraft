/** Numbers of a robot that go back to what they were by themselves. */
import type { Clankers, Robot } from './types';

/**
 * Whether what this move leaves less of a robot's power or body has been taken by nobody: a bonus of the turn has run out, the one who gave it is gone, or the part
 * that brought it stands on another robot now, or on its own feet. The number runs down then, and no loss flies off it: at the start of a turn six robots seemed to be
 * hit (the critic, 2026-12-23). What a part took with it that was shot off, or is in a hand, is a loss.
 */
export function fades(was: Clankers, now: Clankers, id: string, of: 'power' | 'body'): boolean {
  const before = was.cards[id] as Robot | undefined, after = now.cards[id] as Robot | undefined;
  if (!before?.parts || !after?.parts || !(after[of] < before[of])) return false;
  const went = before.parts.filter((p) => !after.parts.includes(p)), robots = [...now.you.robots, ...now.foe.robots];
  if (!went.every((p) => robots.some((r) => r === p || (now.cards[r] as Robot).parts.includes(p)))) return false;
  return of === 'power' || went.reduce((sum, p) => sum + (was.cards[p]?.body ?? 0), 0) === before.body - after.body;
}
