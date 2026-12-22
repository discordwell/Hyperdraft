/** Cards in stacks by what they cost, as people lay out a deck on a table: the names showing, the curve to be seen. */
import type { CSSProperties } from 'react';
import { COLOURS, MagicFace, Pip, type Colour } from '../../../magic';
import type { PackCard } from './api';

export const COSTS = ['0–1', '2', '3', '4', '5', '6+'] as const;
export const costColumn = (card: PackCard | undefined): number => Math.max(0, Math.min(5, (card?.value ?? 0) - 1));

const order = (c: PackCard | undefined): number => {
  const own = c?.colors ?? [];
  return own.length === 1 ? COLOURS.indexOf(own[0]) : own.length ? 5 : 6;
};
export const bySight = (cards: Record<string, PackCard>) => (a: string, b: string): number =>
  order(cards[a]) - order(cards[b]) || (cards[a]?.value ?? 0) - (cards[b]?.value ?? 0) || a.localeCompare(b);

/** The stacks. `fresh`: just taken and still to be put back; `ghost`: one that is held over them. */
export function Stacks({ names, cards, fresh = [], ghost, width, height }: {
  names: string[];
  cards: Record<string, PackCard>;
  fresh?: readonly string[];
  ghost?: string | null;
  /** Of a card; and of the whole, where the lowest cards may hang over the edge. */
  width: number;
  height: number;
}) {
  const all = ghost && !names.includes(ghost) ? [...names, ghost] : names;
  const columns = COSTS.map((_, k) => all.filter((n) => costColumn(cards[n]) === k).sort(bySight(cards)));
  const most = Math.max(1, ...columns.map((c) => c.length));
  const step = Math.max(width * 0.1, Math.min(width * (width < 90 ? 0.62 : 0.165), (height - 24 - width * (width < 90 ? 0.9 : 0.2)) / Math.max(1, most - 1)));
  return (
    <div className="dr-stacks" style={{ '--cw': `${width}px`, '--step': `${step}px` } as CSSProperties}>
      {columns.map((column, k) => (
        <div key={COSTS[k]} className="dr-stack" data-empty={column.length ? undefined : ''}>
          <b className="dr-cost-of">{COSTS[k]}<i>{column.length || ''}</i></b>
          <div className="dr-stack-cards">
            {column.map((n, i) => (
              <div key={n} className="dr-card" data-card={n} data-glide={n === ghost ? undefined : n} data-fresh={fresh.includes(n) ? '' : undefined}
                data-ghost={n === ghost ? '' : undefined} role="button" tabIndex={0} aria-label={n} style={{ '--i': i } as CSSProperties}>
                <MagicFace id={n} card={cards[n]} size="hand" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** How many cards there are of each colour; `more` is what one held over the pile would add. */
export function Colours({ names, cards, more }: { names: string[]; cards: Record<string, PackCard>; more?: string | null }) {
  const count = (c: Colour, of: string[]) => of.filter((n) => cards[n]?.colors?.includes(c)).length;
  const most = Math.max(6, ...COLOURS.map((c) => count(c, names)));
  return (
    <div className="dr-colours">
      {COLOURS.map((c) => {
        const now = count(c, names);
        const then = more && !names.includes(more) ? count(c, [more]) : 0;
        return (
          <span key={c} data-of={c} data-more={then ? '' : undefined} aria-label={`${now} ${c}`}>
            <i style={{ height: `${(now + then) / most * 100}%` }} /><Pip of={c} /><b>{now + then}</b>
          </span>
        );
      })}
    </div>
  );
}
