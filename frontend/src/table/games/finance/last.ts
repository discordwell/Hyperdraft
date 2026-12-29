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
  const debt = (group: Raw[]) => group[0].why === 'due', card = (group: Raw[]) => !debt(group) && of(group[0]) !== undefined;
  const whose = won ? 'their' : 'your', dead = (group: Raw[]) => new Set(group.map((r) => r.by)).size, groups: { had: number; by: Raw[] }[] = [];
  let left = before[out].capital;
  const all = inOrder(step.beats as unknown as Raw[], true);
  for (const r of all) {
    if (r.what !== 'capital' || r.seat !== out) continue;
    const now = groups[groups.length - 1];
    if (now && thing(now.by[0]) === thing(r)) now.by.push(r);
    else groups.push({ had: left, by: [r] });
    left += r.n ?? 0;
    if (left > 0) continue;
    const [last, was] = [...groups].reverse(), { why } = r, name = of(r)?.name;
    // A Trader dies and is mourned by a Grizzly, or falls in the fight that got through: the card and the Debt took it together.
    const both = was && (debt(last.by) ? card(was.by) : card(last.by) && debt(was.by)) ? (debt(last.by) ? [was, last] : [last, was]) : null;
    if (both) {
      const [{ by: [takes] }, { by: owed }] = both, many = dead(owed);
      return { says: `${of(takes)!.name} and the Debt of ${many > 1 ? `${many} dead Traders` : of(owed[0])?.name} take ${whose} last ${was.had} Capital.`, card: of(takes) };
    }
    // Who died of a card dies of that card: the page named one's own Dove, and Forced Sale was nowhere (2026-12-29).
    const earlier = all.slice(0, all.indexOf(last.by[0])), did = why === 'due' ? earlier.filter((b) => b.what === 'spring' || b.what === 'play' || b.what === 'use').pop() : undefined, cause = did && did.id !== r.by ? (cards[did.id ?? ''] as Card | undefined) : undefined;
    if (cause?.name) {
      const many = dead(last.by), n = -last.by.reduce((sum, b) => sum + (b.n ?? 0), 0);
      return { says: `${cause.name} destroys ${many > 1 ? `${many} Traders, and their` : `${name}, and its`} Debt takes ${n > last.had ? `${n}: ` : ''}${whose} last ${last.had} Capital.`, card: cause };
    }
    const who = why === 'rate' ? `${won ? 'Their' : 'Your'} bill` : why === 'dry' ? 'Drawing from an empty library' : why === 'attack' ? name
      : why !== 'due' ? String(why) : dead(last.by) > 1 ? `The Debt of ${dead(last.by)} dead Traders` : `${name} dies, and its Debt`;
    // The number one has just seen stands in it: -9 had stood in the street, and the page said "your last 8 Capital" (2026-12-29).
    const more = why === 'attack' && last.by.length === 1 && -(r.n ?? 0) > last.had ? `hits ${won ? 'them' : 'you'} for ${-(r.n ?? 0)} and takes` : 'takes';
    return { says: `${who} ${more} ${whose} last ${last.had} Capital.`, card: of(r) ?? Object.values(cards).find((c) => c.name === why) };
  }
  return null;
}
