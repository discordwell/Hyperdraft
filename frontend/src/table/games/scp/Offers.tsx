/** Cards that a card holds out to you, out of your deck or from among your thrown-away ones. They lie in one low row over your hand, which is lowered
 *  meanwhile, so that the hand, the crew, the doors and the money stay in sight: what one takes is for them (2026-12-24: a panel lay over all of it). */
import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { say } from '../../audio';
import { MoveButton, usePlay } from '../../kit';
import { still } from '../../kit/motion';
import type { Move } from '../../types';
import { Face } from './Face';
import { sideways, unit, type Row, type Site } from './plan';
import { placesOf, type Scp } from './types';
import { useLeaving } from './useLeaving';
import { asksFor } from './words';

type Question = NonNullable<Scp['question']>;

const lies = (board: Scp, id: string) => placesOf(board).some((c) => c.card === id || c.doors.includes(id)) || [board.you, board.foe].some((side) => side.hand.includes(id) || side.table.includes(id));
/** The question whose cards lie nowhere on the board, if that is what you are asked. */
export const offers = (board: Scp): Question | null => {
  const { question: q } = board;
  return q?.who === 'you' && q.cards.length > 0 && !q.cards.some((id) => lies(board, id)) ? q : null;
};

const GOES_MS = 200;
/** Cards alike are one, with how many there are. Each keeps its place until the card has asked its last, so that nothing comes to lie under the pointer. */
function usePlaces(board: Scp, q: Question | null): { places: [name: string, ids: string[]][]; all: number } {
  const kept = useRef<{ of: string; names: string[]; all: number }>({ of: '', names: [], all: 0 });
  if (!q) return { places: [], all: 0 };
  const of = `${q.card} ${q.kind}`, by = new Map<string, string[]>();
  for (const id of q.cards) by.set(board.cards[id].name ?? id, [...(by.get(board.cards[id].name ?? id) ?? []), id]);
  const was = kept.current.of === of ? kept.current : { names: [], all: 0 }, { names, all } = (kept.current = { of, names: [...new Set([...was.names, ...by.keys()])], all: Math.max(was.all, q.left ?? 1) });
  return { places: names.map((name) => [name, by.get(name) ?? []]), all };
}

/** What a press on it does: "Take", "Take back", "Hire". */
const verb = (label: string) => /^[A-Z][a-z]+( back)?/.exec(label)?.[0];

export function Offers({ s, row }: { s: Site; row: Row }) {
  const { board, table, bind, el } = usePlay<Scp>(), { shown: q, gone } = useLeaving(offers(board), GOES_MS), last = useRef(board), moves = useRef(new Map<string, Move>());
  if (!gone) last.current = board;
  for (const m of table.moves) for (const id of [m.source, ...m.targets]) if (id) moves.current.set(id, m); // it lies there as it was while your answer is on its way
  const { cards } = last.current, { places, all } = usePlaces(last.current, q), title = asksFor(q?.left ?? 1, all), n = places.length, spread = useRef<HTMLDivElement>(null);
  // On a phone held sideways they have the whole width over the hand: half as wide as those in the hand, nobody could read them (2026-12-29).
  const side = sideways(s), [x, y, width] = side ? [16 - s.x, row.hand[1], s.w - 32] : row.hand, [across, up, gap] = s.phone ? [66, 0, 6] : side ? [98 / s.u, (98 * 1.4 + 6) / s.u, 9 / s.u] : [128, 42, 12], wide = width / s.u;
  const step = n > 1 ? Math.min(across + gap, (wide - across) / (n - 1)) : 0, left = (wide - across - step * (n - 1)) / 2;
  useLayoutEffect(() => { // out of the pile they lie in
    const from = q && el(q.kind === 'back' ? 'zone:you.graveyard' : 'zone:you.library')?.getBoundingClientRect();
    if (!from?.width || !spread.current) return;
    [...spread.current.children].forEach((slot, i) => {
      if (i < 5) say('draw', { after: i * 0.05, gain: -3 });
      const to = slot.getBoundingClientRect();
      if (still() || !to.width) return;
      const way = `translate(${from.x + from.width / 2 - to.x - to.width / 2}px, ${from.y + from.height / 2 - to.y - to.height / 2}px) scale(.3)`;
      slot.animate?.([{ transform: way, opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: 'none' }], { duration: 300, delay: Math.min(i, 9) * 32, easing: 'cubic-bezier(.2, .8, .3, 1)', fill: 'backwards' });
    });
  }, [q?.card, q?.kind, el]);
  if (!q) return null;
  return (
    <div className="scp-offers" data-gone={gone ? '' : undefined} data-beside=".scp-offers-by" role="group" aria-label={title} style={{ left: x, top: y - up * s.u, width, '--u': `${s.u}px`, '--card': unit(across) } as CSSProperties}>
      <div className="scp-offers-by t-stuff" data-look={q.card}><span><Face card={cards[q.card]} id={q.card} size="tiny" /></span><b>{title}</b></div>
      <div ref={spread} className="scp-offered">
        {places.map(([name, ids], i) => {
          const [id] = ids, move = moves.current.get(id), card = id !== undefined && <><Face id={id} card={cards[id]} size="hand" />{ids.length > 1 && <em>×{ids.length}</em>}</>;
          return (
            <div key={name} className="scp-offer" style={{ left: unit(left + i * step), '--strip': unit(i < n - 1 ? step : across), '--along': n > 1 ? `${Math.round((left + i * step) / (wide - across) * 100)}%` : '50%' } as CSSProperties} data-look={id}>
              {ids.map((one) => <i key={one} ref={bind(`thing:${one}`)} aria-hidden />)}
              {move && card ? <MoveButton move={move} twice className="scp-take">{card}<b className="scp-tape">{verb(move.label)}</b></MoveButton> : card}
            </div>
          );
        })}
      </div>
    </div>
  );
}
