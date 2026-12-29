/** The match in one picture, on its last page: both lives from turn to turn, and the blows that took the most, life or monsters. */
import { useState, type MouseEvent } from 'react';
import { standing } from '../../Log';
import { Skull } from '../../kit/icons';
import type { Step } from '../../types';
import { taken, type Happened } from './beat';
import { Face } from './Face';
import { Sign } from './signs';
import { other, SIDES, type Card, type DuelBoard, type Side } from './types';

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
  /** Of the life; or what the monsters could strike with that one spell or trap took from the field, `fell` of them. */
  much: number;
  fell?: number;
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
    const before = steps[s.n - 1]?.board ?? s.board, all = s.beats as unknown as Happened[];
    const left = { you: before.you.life, foe: before.foe.life };
    return all.flatMap((b, n): Blow[] => {
      // Where a turn ends in this step, what comes before the next one begins is still of that turn.
      const at = { ...points[i], turn: turnOf(all.slice(0, n).some((o) => o.what === 'turn_begins') ? s.board : before) };
      if (b.what === 'heal' && b.who) left[b.who] += b.n ?? 0;
      if (b.what === 'pay' && b.who) left[b.who] -= b.n ?? 0;
      if (b.what === 'hurt' && b.who && b.n) {
        const much = Math.min(b.n, left[b.who]); // no more than there was, as the table has it
        left[b.who] -= much;
        const guessed = all.slice(0, n).reverse().find((o) => o.what !== 'burn')?.what === 'guess'; // the card one guessed at has not done it
        return much > 0 ? [{ at, who: b.who, much, card: guessed ? null : b.card ?? null }] : [];
      }
      if (b.what !== 'works' || !b.who || !b.card) return [];
      const who = other(b.who), gone = taken(all, n, before, ['destroy', 'banish']).filter((id) => before[who].monsters.includes(id));
      const much = gone.reduce((sum, id) => sum + (before.cards[id]?.atk ?? s.board.cards[id]?.atk ?? 0), 0);
      return gone.length ? [{ at, who, much, fell: gone.length, card: b.card }] : [];
    });
  });
  return { points, blows };
}

/** The greatest of what one side took, in the order they fell; the last that took life is always among them: that one decided it. */
export function greatest(blows: readonly Blow[], who: Side): Blow[] {
  const all = blows.filter((b) => b.who === who), life = [...all].reverse().find((b) => !b.fell), own = [...all].sort((a, b) => b.much - a.much);
  const first = own.filter((b) => b !== life).slice(0, life ? SHOWN - 1 : SHOWN);
  return [...(life ? [life] : []), ...first].sort((a, b) => a.at.n - b.at.n);
}

export function Story({ steps, onRound }: { steps: readonly Step<DuelBoard>[]; onRound: (n: number) => void }) {
  const [near, setNear] = useState<Point | null>(null);
  const last = steps[steps.length - 1]?.board, { points, blows } = historyOf(steps);
  if (!last || points.length < 2) return null;
  const lost: Side = last.you.life <= last.foe.life ? 'you' : 'foe', most = Math.max(8000, ...points.flatMap((p) => [p.life.you, p.life.foe]));
  const y = (life: number) => HEAD + (1 - life / most) * (H - HEAD - 4);
  const big = greatest(blows, lost);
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
        <small data-near={near ? '' : undefined}>{near ? near.turn : turnOf(last)}</small>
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
            <button key={i} type="button" onClick={() => onRound(b.at.n)} onPointerEnter={() => setNear(b.at)} onPointerLeave={() => setNear(null)} title={`Look back at this: ${card?.name ?? 'a wrong guess'}${b.fell ? ` took ${b.fell === 1 ? 'a monster' : `${b.fell} monsters`}` : ''}`}>
              {!b.card && <span className="yg-story-face yg-story-guess"><Sign name="asks" /></span>}
              {card && b.card && <span className="yg-story-face" data-look={b.card}><Face id={b.card} card={card} size="tiny" /></span>}
              {b.fell ? <b className="yg-story-fell"><Skull />{b.fell}</b> : <b>-{b.much}</b>}
              <small>{card?.name ?? 'A wrong guess'}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}
