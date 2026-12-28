/** Cards in stacks by what they cost, as people lay out a deck on a table: the names showing, the curve to be seen. */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Painting, unpack, unpacked } from '../../../kit';
import { COLOURS, Cost, MagicFace, drawn, frameOf, type Colour } from '../../../magic';
import type { Lists, PackCard } from './api';
import { SLICE } from './feel';
import type { Does } from './reading';
import { costSays } from './signs';
import { asCard, asMeant, useRoom } from './touch';

export const COSTS = ['0–1', '2', '3', '4', '5', '6+'] as const;
const COINS = ['1', '2', '3', '4', '5', '6'];
/** The coin over a column says what its cards cost. One that costs nothing (or X) stands with those for 1, and then it says both. */
const coinOf = (k: number, names: readonly string[], cards: Record<string, PackCard>) =>
  k === 0 && names.some((n) => !cards[n]?.value) ? { children: '0–1', 'data-both': '' } : { children: `${COINS[k]}${k === 5 ? '+' : ''}` };
export const costColumn = (card: PackCard | undefined): number => Math.max(0, Math.min(5, (card?.value ?? 0) - 1));

const order = (c: PackCard | undefined): number => {
  const own = c?.colors ?? [];
  return own.length === 1 ? COLOURS.indexOf(own[0]) : own.length ? 5 : 6;
};
export const bySight = (cards: Record<string, PackCard>) => (a: string, b: string): number =>
  order(cards[a]) - order(cards[b]) || (cards[a]?.value ?? 0) - (cards[b]?.value ?? 0) || a.localeCompare(b);

/** The stacks. `fresh`: just taken and still to be put back; `ghost`: one that is held over them. */
export function Stacks({ names, cards, fresh = [], ghost, width, height, whole = false }: {
  names: string[];
  cards: Record<string, PackCard>;
  fresh?: readonly string[];
  ghost?: string | null;
  /** Of a card; and of the whole, where the lowest cards may hang over the edge. */
  width: number;
  height: number;
  /** The lowest cards do not: the whole of them is seen. */
  whole?: boolean;
}) {
  const all = ghost && !names.includes(ghost) ? [...names, ghost] : names;
  const columns = COSTS.map((_, k) => all.filter((n) => costColumn(cards[n]) === k).sort(bySight(cards)));
  const most = Math.max(1, ...columns.map((c) => c.length));
  const step = Math.max(width * 0.1, Math.min(width * (width < 90 ? 0.62 : 0.25), (height - 34 - width * (whole ? 1.42 : width < 90 ? 0.9 : 0.2)) / Math.max(1, most - 1)));
  return (
    <div className="dr-stacks" style={{ '--cw': `${width}px`, '--step': `${step}px` } as CSSProperties}>
      {columns.map((column, k) => (
        <div key={COSTS[k]} className="dr-stack" data-empty={column.length ? undefined : ''}>
          <b className="dr-cost-of" data-say={costSays(k, column.length)}><i className="dr-coin" {...coinOf(k, column, cards)} />{column.length || ''}</b>
          <div className="dr-stack-cards">
            {column.map((n, i) => (
              <div key={n} {...asCard(n)} className="dr-card" data-glide={n === ghost ? undefined : n} data-fresh={fresh.includes(n) ? '' : undefined}
                data-ghost={n === ghost ? '' : undefined} style={{ '--i': i } as CSSProperties}>
                <MagicFace id={n} card={cards[n]} size="hand" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Whether these lands pay for it. Of two colours in one sign either will do, and life pays for a Phyrexian one. */
export const pays = (card: PackCard | undefined, lands: Lists['lands']): boolean => !unpaid(card, lands).length;
/** The colours of its cost that none of these lands gives. */
export const unpaid = (card: PackCard | undefined, lands: Lists['lands']): Colour[] =>
  [...new Set([...(card?.cost ?? '').matchAll(/\{([^}]+)\}/g)].map(([, sign]) => sign.split('/')).filter((signs) => !signs.some((of) => lands[of as Colour] || !COLOURS.includes(of as Colour))).flat())] as Colour[];

/** What cards cost, in order, and of one cost by sight. */
export const byCost = (cards: Record<string, PackCard>) => (a: string, b: string): number => costColumn(cards[a]) - costColumn(cards[b]) || bySight(cards)(a, b);

/** The curve in numbers: so many for one, so many for two. */
export function Curve({ names, cards }: { names: readonly string[]; cards: Record<string, PackCard> }) {
  return (
    <div className="dr-curve">
      {COSTS.map((cost, k) => {
        const here = names.filter((name) => costColumn(cards[name]) === k), n = here.length;
        return <b key={cost} className="dr-cost-of" data-empty={n ? undefined : ''} data-say={costSays(k, n)}><i className="dr-coin" {...coinOf(k, here, cards)} />{n || ''}</b>;
      })}
    </div>
  );
}

/** By this a name on a line is as large as the line has room for it beside its cost (`--name` in run.css). */
export const lengthOf = (name: string, card: PackCard): CSSProperties => ({ '--chars': name.length, '--pips': (card.cost ?? '').split('{').length - 1 }) as CSSProperties;

/** Cards as lines, where a finger is to find one among forty: its name, what it costs, a strip of its painting. Under the strip lies the card itself (see `intoLine`). */
export function Lines({ names, cards, columns, fresh = [], ghost, marks, lit = [] }: { names: readonly string[]; cards: Record<string, PackCard>; columns: number; fresh?: readonly string[]; ghost?: string | null; marks?: Record<string, Does>; lit?: readonly string[] }) {
  return (
    <div className="dr-lines" style={{ '--columns': columns, '--rows': Math.max(1, Math.ceil(names.length / columns)) } as CSSProperties}>
      {names.map((n) => (
        <div key={n} {...asCard(n)} {...asMeant(lit, n)} className="dr-line" style={lengthOf(n, cards[n])} data-does={marks?.[n] ?? undefined} data-glide={n === ghost ? undefined : n} data-fresh={fresh.includes(n) ? '' : undefined} data-ghost={n === ghost ? '' : undefined} data-frame={frameOf(cards[n])}>
          <Painting art={drawn(cards[n].art)} width={SLICE} /><b>{n}</b><Cost of={cards[n].cost} />
          <div className="dr-whole" aria-hidden><MagicFace id={n} card={cards[n]} size="large" /></div>
        </div>
      ))}
    </div>
  );
}

interface Lay { rows: number; w: number; h: number; step: number; down?: boolean }
const FLAT = 210; // px: in a room as low as that six rows would leave nothing to be seen
/** `across`: the costs side by side, each in as many rows as let its paintings be largest. Otherwise a row for each cost, or, in a flat
 * room, a column for each (`down`), where each lies over the foot of the one above it. */
function lay(counts: number[], room: { w: number; h: number }, across: boolean): Lay {
  const most = Math.max(1, ...counts);
  if (!across && room.h < FLAT) {
    const w = Math.min(38, (room.w - 5 * 4) / 6), h = Math.min(w * 1.45, room.h - 24);
    return { rows: 1, w, h, step: Math.min(h * 0.62, (room.h - 24 - h) / Math.max(1, most - 1)), down: true };
  }
  if (!across) {
    const h = Math.min(58, (room.h - 5 * 5) / 6), w = h * 0.62;
    return { rows: 1, w, h, step: Math.min(w + 3, (room.w - 30 - w) / Math.max(1, most - 1)) };
  }
  let best: Lay = { rows: 1, w: 0, h: 0, step: 0 };
  for (let rows = 1; rows <= 3; rows++) {
    const h = Math.min(170, (room.h - 5 * (rows - 1)) / rows);
    const wide = counts.reduce((sum, n) => sum + Math.ceil(n / rows), 0);
    const w = Math.min(h * 0.56, (room.w - counts.length * 50) / Math.max(1, wide) - 4);
    if (w > best.w) best = { rows, w, h, step: w + 4 };
  }
  return best;
}

/** One of them. Under it lies the card itself, with its painting in the same place: it is what flies here out of a pack, and it stays
 *  for as long as the slice's own picture is not there. */
function Slice({ name, card, fresh, ghost }: { name: string; card: PackCard; fresh: boolean; ghost: boolean }) {
  const art = drawn(card.art);
  const [has, setHas] = useState(() => (unpacked(art, SLICE) ? art : null));
  useEffect(() => {
    let on = true;
    void unpack(art, SLICE).then(() => { if (on) setHas(art); });
    return () => { on = false; };
  }, [art]);
  return (
    <div {...asCard(name)} className="dr-slice" data-frame={frameOf(card)} data-glide={ghost ? undefined : name} data-fresh={fresh ? '' : undefined}
      data-ghost={ghost ? '' : undefined} data-bare={has === art ? undefined : ''}>
      {has === art && <Painting art={art} width={SLICE} />}
      <div className="dr-whole" aria-hidden><MagicFace id={name} card={card} size="large" /></div>
    </div>
  );
}

/** What is yours, as slices of the paintings by what they cost: the curve to be seen from across the table. */
export function Slices({ names, cards, fresh = [], ghost, across }: { names: string[]; cards: Record<string, PackCard>; fresh?: readonly string[]; ghost?: string | null; across: boolean }) {
  const own = useRef<HTMLDivElement>(null);
  const room = useRoom(own);
  const all = ghost && !names.includes(ghost) ? [...names, ghost] : names;
  const columns = COSTS.map((_, k) => all.filter((n) => costColumn(cards[n]) === k).sort(bySight(cards)));
  const { rows, w, h, step, down } = lay(columns.map((c) => c.length), room, across);
  return (
    <div ref={own} className="dr-slices" data-across={across ? '' : undefined} data-down={down ? '' : undefined} style={{ '--sw': `${w}px`, '--sh': `${h}px`, '--step': `${step}px`, '--rows': rows } as CSSProperties}>
      {room.w > 0 && columns.map((column, k) => (
        <div key={k} className="dr-cost" data-empty={column.length ? undefined : ''}>
          <b className="dr-coin" data-say={costSays(k, column.length)} {...coinOf(k, column, cards)} />
          <div>
            {column.map((n) => (
              <Slice key={n} name={n} card={cards[n]} fresh={fresh.includes(n)} ghost={n === ghost} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
