/** The window over the table: every card of a colour opens panes on that colour's country, and a card on the sill says how
 * many there are. (A number on the glass itself is a number of lands: the deck's page.) */
import { useEffect, useRef, type ReactNode } from 'react';
import { say } from '../../../audio';
import { COLOURS, Pip, type Colour } from '../../../magic';
import { Lamp, Pane } from '../car';
import type { PackCard } from './api';
import { some } from './signs';
import { usePhone } from './touch';

export const WORDS: Record<Colour, string> = { W: 'white', U: 'blue', B: 'black', R: 'red', G: 'green' };

/** "WU": "white and blue". */
export const coloursOf = (signs: string): string => [...signs].map((c) => WORDS[c as Colour]).join(', ').replace(/, (\w+)$/, ' and $1');

export const countOf = (names: readonly string[], cards: Record<string, PackCard>): Record<Colour, number> =>
  Object.fromEntries(COLOURS.map((c) => [c, names.filter((n) => cards[n]?.colors?.includes(c)).length])) as Record<Colour, number>;

/** How many of `panes` each colour has: at first the five countries lie before you alike, and every card draws the view its
 * way, until with a dozen of them only their own countries are left. */
export function shareOut(count: Record<Colour, number>, panes: number): Record<Colour, number> {
  const still = 0.6 * Math.max(0.001, 1 - COLOURS.reduce((sum, c) => sum + count[c], 0) / 12);
  const weigh = (c: Colour) => count[c] + still;
  const all = COLOURS.reduce((sum, c) => sum + weigh(c), 0);
  const exact = (c: Colour) => (weigh(c) / all) * panes;
  const share = Object.fromEntries(COLOURS.map((c) => [c, count[c] ? Math.max(1, Math.floor(exact(c))) : Math.floor(exact(c))])) as Record<Colour, number>;
  for (let left = panes - COLOURS.reduce((sum, c) => sum + share[c], 0); left !== 0; left -= Math.sign(left)) {
    const by = Math.sign(left);
    const able = COLOURS.filter((c) => by > 0 || share[c] > (count[c] ? 1 : 0));
    share[able.reduce((a, b) => ((exact(b) - share[b]) * by > (exact(a) - share[a]) * by ? b : a))] += by;
  }
  return share;
}

export function Window({ count, lit, left, right }: { count: Record<Colour, number>; lit?: boolean; left?: ReactNode; right?: ReactNode }) {
  const phone = !!usePhone();
  const panes = phone ? 8 : 16;
  const share = shareOut(count, panes);
  const row = COLOURS.flatMap((c) => Array.from({ length: share[c] }, (_, i) => ({ of: c, count: count[c] && i === (share[c] - 1) >> 1 ? count[c] : undefined })));
  const half = (from: number, to: number) => row.slice(from, to).map((p, i) => <Pane key={from + i} of={p.of}>{p.count !== undefined && <span key={p.count} className="dr-tally" data-say={`${some(p.count, 'card')} ${p.count === 1 ? 'is' : 'are'} ${WORDS[p.of]}. The more there are of a colour, the more of the window is its country.`}><Pip of={p.of} /><b>{p.count}</b></span>}</Pane>);
  // Another country comes to a pane: its shutter falls and opens again.
  const views = row.map((p) => p.of).join(''), were = useRef(views);
  useEffect(() => {
    if (were.current !== views) say('pane', { after: 0.05 });
    were.current = views;
  }, [views]);
  const said = COLOURS.filter((c) => count[c]).map((c) => `${count[c]} ${WORDS[c]}`).join(', ');
  return (
    <div className="dr-window" data-window="">
      {left}
      <div className="dr-panes" data-panes="" role="img" aria-label={said || 'No colours yet'}>
        {half(0, panes / 2)}
        {!phone && <Lamp lit={lit} />}
        {half(panes / 2, panes)}
      </div>
      {right}
    </div>
  );
}
