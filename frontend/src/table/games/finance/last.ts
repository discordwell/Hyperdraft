/** What took the last Capital of whoever is out. The frame names the last move, and that need not be it: a Magpie was used, and the Hyena beside it took what was left. */
import type { Step, Who } from '../../types';
import { inOrder } from './beat';
import type { Card, FinanceBoard } from './types';

type Raw = Parameters<typeof inOrder>[0][number];

/** In the order in which it was shown (`inOrder`). What the same thing took just before belongs to it. Null: nothing took it, somebody gave up. */
export function lastBlow(steps: readonly Step<FinanceBoard>[], won: boolean | null): { says: string; card: Card | undefined } | null {
  const step = [...steps].reverse().find((s) => s.by !== null && s.undoes === null), before = step && steps[step.n - 1]?.board;
  const out: Who = won ? 'foe' : 'you';
  if (won === null || !step || !before || step.board[out].capital > 0) return null;
  const cards = { ...step.board.cards, ...before.cards }, of = (r: Raw) => cards[r.by ?? ''] as Card | undefined;
  /** Two Hyenas are one thing, and so is the Debt of all who die at once. */
  const thing = (r: Raw) => (r.why === 'attack' ? `attack ${of(r)?.name}` : String(r.why));
  let left = before[out].capital, had = left, by: Raw[] = [];
  for (const r of inOrder(step.beats as unknown as Raw[], true)) {
    if (r.what !== 'capital' || r.seat !== out) continue;
    if (!by.length || thing(by[0]) !== thing(r)) [had, by] = [left, []];
    by.push(r);
    left += r.n ?? 0;
    if (left > 0) continue;
    const whose = won ? 'their' : 'your', name = of(r)?.name, dead = new Set(by.map((one) => one.by));
    const who = r.why === 'rate' ? `${won ? 'Their' : 'Your'} bill` : r.why === 'dry' ? 'Drawing from an empty library' : r.why === 'attack' ? name
      : r.why !== 'due' ? String(r.why) : dead.size > 1 ? `The Debt of ${dead.size} dead Traders` : `${name} dies, and its Debt`;
    return { says: `${who} takes ${whose} last ${had} Capital.`, card: of(r) ?? Object.values(cards).find((c) => c.name === r.why) };
  }
  return null;
}
