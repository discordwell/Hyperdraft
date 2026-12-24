/** The match in one picture, on its last page: both lives from turn to turn, and the blows that took the most. */
import { useState, type MouseEvent } from 'react';
import { standing } from '../../Log';
import type { Step } from '../../types';
import { Face } from './Face';
import { SIDES, type Card, type DuelBoard, type Side } from './types';

const W = 400, H = 132, HEAD = 12, SHOWN = 3;

interface Point {
  n: number;
  x: number;
  life: Record<Side, number>;
  /** "Your turn 4", as the bar over the table counts them. */
  turn: string;
}

interface Blow {
  at: Point;
  who: Side;
  much: number;
  card: string | null;
}

const turnOf = (b: DuelBoard) => `${b.active === 'you' ? 'Your' : 'Their'} turn ${b.own_turn}`;

/** Every turn is as wide as the others, and its moves lie evenly in it. */
export function historyOf(steps: readonly Step<DuelBoard>[]): { points: Point[]; blows: Blow[] } {
  const own = (standing(steps) as Step<DuelBoard>[]).filter((s) => s.board), turns = [...new Set(own.map((s) => s.board.turn))];
  const points = own.map((s) => {
    const among = own.filter((o) => o.board.turn === s.board.turn), at = turns.indexOf(s.board.turn) + (among.indexOf(s) + 1) / among.length;
    return { n: s.n, x: (at / turns.length) * W, life: { you: s.board.you.life, foe: s.board.foe.life }, turn: turnOf(s.board) };
  });
  const blows = own.flatMap((s, i) => {
    const before = steps[s.n - 1]?.board;
    return s.beats.flatMap((raw): Blow[] => {
      const b = raw as unknown as { what: string; who?: Side; n?: number; card?: string | null };
      // A turn that ends in this step has its name from the board before it.
      return b.what === 'hurt' && b.who && b.n ? [{ at: { ...points[i], turn: turnOf(before ?? s.board) }, who: b.who, much: b.n, card: b.card ?? null }] : [];
    });
  });
  return { points, blows };
}

export function Story({ steps, onRound }: { steps: readonly Step<DuelBoard>[]; onRound: (n: number) => void }) {
  const [near, setNear] = useState<Point | null>(null);
  const last = steps[steps.length - 1]?.board, { points, blows } = historyOf(steps);
  if (!last || points.length < 2) return null;
  const lost: Side = last.you.life <= last.foe.life ? 'you' : 'foe', most = Math.max(8000, ...points.flatMap((p) => [p.life.you, p.life.foe]));
  const y = (life: number) => HEAD + (1 - life / most) * (H - HEAD - 4);
  const big = blows.filter((b) => b.who === lost).sort((a, b) => b.much - a.much).slice(0, SHOWN).sort((a, b) => a.at.n - b.at.n);
  const cardOf = (id: string | null): Card | undefined => (id ? [last, ...steps.map((s) => s.board)].map((b) => b?.cards[id]).find((c) => c && !c.hidden) : undefined);
  const line = (side: Side) => points.reduce((d, p, i) => `${d}${i ? `H${p.x.toFixed(1)}` : `M0 ${y(p.life[side]).toFixed(1)}H${p.x.toFixed(1)}`}V${y(p.life[side]).toFixed(1)}`, '');
  const nearest = (e: MouseEvent) => {
    const r = e.currentTarget.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * W;
    return points.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a));
  };
  return (
    <div className="yg-story">
      <p className="yg-story-said">
        <span data-side="you">You <b>{(near ?? points[points.length - 1]).life.you}</b></span>
        <small>{near ? near.turn : turnOf(last)}</small>
        <span data-side="foe">They <b>{(near ?? points[points.length - 1]).life.foe}</b></span>
      </p>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Both lives, from the first turn to the last" onPointerMove={(e) => setNear(nearest(e))} onPointerLeave={() => setNear(null)} onClick={(e) => onRound(nearest(e).n)}>
        <path className="yg-story-floor" d={`M0 ${y(0)}H${W}`} />
        {near && <path className="yg-story-near" d={`M${near.x} ${HEAD - 6}V${y(0)}`} />}
        {SIDES.map((side) => <path key={side} className="yg-story-life" data-side={side} d={line(side)} />)}
        {near && SIDES.map((side) => <circle key={side} className="yg-story-dot" data-side={side} cx={near.x} cy={y(near.life[side])} r="5" />)}
        {!near && big.map((b, i) => <circle key={i} className="yg-story-dot" data-side={lost} cx={b.at.x} cy={y(b.at.life[lost])} r="5" />)}
      </svg>
      <div className="yg-story-blows">
        {big.map((b, i) => {
          const card = cardOf(b.card);
          return (
            <button key={i} type="button" onClick={() => onRound(b.at.n)} onPointerEnter={() => setNear(b.at)} onPointerLeave={() => setNear(null)} title={`Look back at this: ${card?.name ?? 'a wrong guess'}`}>
              {card && b.card && <span className="yg-story-face" data-look={b.card}><Face id={b.card} card={card} size="tiny" /></span>}
              <b>-{b.much}</b>
              <small>{b.at.turn}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}
