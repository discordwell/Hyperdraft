/**
 * Why it ended as it did, in one line for the last page: where the two sides were furthest apart when the last turn began. In 120 matches
 * of the bot of Regular that was the table in 28, one great blow in 19, the hands in 20 and the mana in 9; else the lives say how close it was.
 * Twice their mana is named before the minions it paid for (7 against 2, and the page said 31 Attack against 7; a critic, 2026-12-24).
 */
import { standing } from '../../Log';
import type { Step } from '../../types';
import type { Hearthstone } from './types';

type Who = 'you' | 'foe';
/** How a side is called: "They", "Their", or in a watched match by its name. */
export interface Called { is: string; its: string; own: string }
export const YOU: Called = { is: 'you', its: 'your', own: 'yours' };
export const THEY: Called = { is: 'they', its: 'their', own: 'theirs' };
export const byName = (name: string): Called => ({ is: name, its: `${name}'s`, own: `${name}'s` });

const CLOSE = 6; // so little life left is a close match
const attackOf = (b: Hearthstone, who: Who): number => b[who].minions.reduce((sum, id) => sum + (b.cards[id]?.attack ?? 0), 0);
const asBegan = 'as the last turn began, '; // the table behind the page is the one it ended with (a player counted there, 2026-12-29)
const none = (n: number) => (n ? String(n) : 'none');

export function whyOf(steps: readonly Step<Hearthstone>[], won: boolean | null, called: Record<Who, Called> = { you: YOU, foe: THEY }): string | null {
  const played = (standing(steps) as Step<Hearthstone>[]).map((s) => s.board).filter((b) => b?.phase === 'main'), end = steps[steps.length - 1]?.board;
  if (won === null || !played.length || !end) return null;
  const w: Who = won ? 'you' : 'foe', l: Who = won ? 'foe' : 'you', W = called[w], L = called[l];
  const last = played[played.length - 1], same = (a: Hearthstone, b: Hearthstone) => a.turn === b.turn && a.active === b.active;
  const began = played.find((b) => same(b, last))!; // the last turn, as it began
  /** The mana a side had in its last turn. */
  const mana = (who: Who): number => {
    const own = played.filter((b) => b.active === who), turn = own[own.length - 1];
    return turn ? Math.max(...own.filter((b) => same(b, turn)).map((b) => b[who].mana)) : 0;
  };
  const gaps: [number, string][] = [], held = began[w].hand_size, few = began[l].hand_size, strong = attackOf(began, w), weak = attackOf(began, l), life = began[l].life;
  const more = mana(w), less = mana(l);
  if (less && more - less >= 3) gaps.push([(more - less) / (more >= 2 * less ? 1.5 : 3) + 0.3, `${W.is} had ${more} mana, ${L.is} had ${less}.`]);
  if (strong - weak >= 6 && strong >= weak * 1.5) {
    gaps.push([(strong - weak) / 8, `${asBegan}${W.its} minions had ${strong} Attack, ${began[l].minions.length ? `${L.own} had ${weak}` : `${L.is} had no minion`}.`]);
  }
  if (last.active === w && life >= 12) gaps.push([life / 12, `${W.is} took ${L.its} last ${life} Health in one turn.`]);
  if (few <= 2 && held - few >= 4) gaps.push([(held - few) / 4, `${asBegan}${W.is} had ${held} cards in hand, ${L.is} had ${none(few)}.`]);
  const left = end[w].life;
  const [, said] = gaps.reduce((a, b) => (b[0] > a[0] ? b : a), [0, left <= CLOSE ? `It was close: ${W.is} had ${left} Health left.` : `${W.is} still had ${left} Health.`] as [number, string]);
  return said[0].toUpperCase() + said.slice(1);
}
