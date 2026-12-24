/** The program that turns the match takes the whole hall for a moment (critic-13b, 2026-12-24: Swarm Surge was two rings of light, and nothing was heard).
 * Which ones do is known by what they say and what they cost (`for_all`); how much of a moment it is, by the cost as well. */
import type { Step, Who } from '../../types';
import { programOf, sideOf } from './beat';
import type { Clankers, Robot } from './types';

export interface Whole {
  /** Whose program it is. */
  by: Who;
  /** 0 to 1: from 3 compute on it is the whole of it. */
  force: number;
  /** It wakes the robots of that side, or makes them stronger: all of them rear up together. With none of them it is one that falls upon robots, and the light stays while it does. */
  rears: string[];
}

export function wholeOf(step: Step<Clankers> | null | undefined, was: Clankers): Whole | null {
  const id = step && step.undoes === null ? programOf(step, was, step.board) : null, card = id ? was.cards[id] ?? step!.board.cards[id] : undefined;
  if (!card?.for_all || !step!.by) return null;
  const by = step!.by, then = step!.board, old = (one: string) => was.cards[one] as Robot, now = (one: string) => then.cards[one] as Robot;
  const mine = was[by].robots.filter((one) => then[by].robots.includes(one));
  const struck = new Set(((step!.beats ?? []) as { what?: string; robot?: string }[]).flatMap(({ what, robot }) => // one of its own that it breaks for the others is not struck
    (/^(hit|off)$/.test(what ?? '') && robot && sideOf(was, robot) && (sideOf(was, robot) !== by || mine.includes(robot)) ? [robot] : [])));
  const rears = struck.size || !mine.some((one) => (now(one).ready && !old(one).ready) || now(one).power > old(one).power) ? [] : mine;
  return Math.max(struck.size, rears.length) < 2 ? null : { by, force: (card.printed_cost ?? 0) >= 3 ? 1 : 0.6, rears }; // upon one alone it is like any other
}
