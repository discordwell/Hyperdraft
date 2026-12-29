/** How the match went, painted on the flank of the last page: the hull of both Flagships from turn to turn, and the turn that took the most from each. */
import { standing } from '../../Log';
import { Skull } from '../../kit/icons';
import { Plate } from './signs';
import type { Step, Who } from '../../types';
import { SIDES, type DepthsBoard } from './board-state';

export interface Turn {
  round: number;
  active: Who;
  /** The hull of each Flagship as it ends, and what the turn took from her. */
  left: Record<Who, number>;
  took: Record<Who, number>;
  /** The step that took the most of it: one looks back at that. */
  at: Record<Who, number>;
}

/** What a step takes belongs to the turn it was made in, which is the one that stands before it: the end of a turn strikes too, and the board says by then whose turn is next. */
export function turnsOf(steps: readonly Step<DepthsBoard>[]): Turn[] {
  const turns: Turn[] = [], most = { you: 0, foe: 0 };
  let before: DepthsBoard | null = null;
  for (const { n, board } of standing(steps) as Step<DepthsBoard>[]) {
    const { round, active, you, foe } = before ?? board;
    let turn = turns[turns.length - 1];
    if (turn?.round !== round || turn.active !== active) {
      turns.push(turn = { round, active, left: { you: you.hull, foe: foe.hull }, took: { you: 0, foe: 0 }, at: { you: n, foe: n } });
      [most.you, most.foe] = [0, 0];
    }
    for (const side of SIDES) {
      const lost = turn.left[side] - board[side].hull;
      turn.took[side] += Math.max(0, lost);
      turn.left[side] = board[side].hull;
      if (lost > most[side]) [most[side], turn.at[side]] = [lost, n];
    }
    before = board;
  }
  return turns;
}

const W = 560, H = 78, TOP = 9, FOOT = 8, END = 92;
/** So far apart, in hundredths of the height, two figures are read as two. */
const APART = 40;

/** Half way down what a turn took. */
const amid = (t: Turn, side: Who): number => t.left[side] + t.took[side] / 2;

export function Story({ steps, onRound }: { steps: readonly Step<DepthsBoard>[]; onRound: (n: number) => void }) {
  const turns = turnsOf(steps), last = steps[steps.length - 1]?.board;
  if (!last || turns.length < 2) return null;
  const whole = Math.max(last.you.hull_max, last.foe.hull_max, 1), x = (i: number) => 4 + ((W - END - 4) * i) / turns.length, y = (hull: number) => TOP + (1 - Math.max(0, hull) / whole) * (H - TOP - FOOT);
  const began = { you: steps[0].board.you.hull, foe: steps[0].board.foe.hull };
  const line = (side: Who) => turns.reduce((d, t, i) => `${d}L${(x(i) + 5).toFixed(1)} ${y(i ? turns[i - 1].left[side] : began[side]).toFixed(1)}L${x(i + 1).toFixed(1)} ${y(t.left[side]).toFixed(1)}`, `M${x(0)} ${y(began[side])}`);
  const worst = (side: Who) => turns.reduce((best, t, i) => (t.took[side] > turns[best].took[side] ? i : best), 0);
  /** Where the figure at the end of a line stands: beside it, on the chart, and never on the other one. */
  const ends = (side: Who) => {
    const at = (of: Who) => (y(last[of].hull) / H) * 100, lower: Who = last.you.hull < last.foe.hull ? 'you' : 'foe', foot = Math.min(84, at(lower));
    return side === lower ? foot : Math.min(at(side), foot - APART);
  };
  const names: Record<Who, string> = { you: 'your Flagship', foe: 'their Flagship' };
  return (
    <div className="dp-story">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={`The hull of both Flagships in ${last.round} rounds: yours ${last.you.hull}, theirs ${last.foe.hull}`} data-say={`The hull of both Flagships from turn to turn, in ${last.round} rounds. Theirs is the red line.`}>
        {turns.map((t, i) => (t.active === turns[0].active ? <path key={i} className="dp-story-round" d={`M${x(i).toFixed(1)} ${H - 5}V${H}`} /> : null))}
        <path className="dp-story-floor" d={`M4 ${H - 2.5}H${W - END}`} />
        {SIDES.map((side) => <path key={side} className="dp-story-line" data-side={side} d={line(side)} />)}
      </svg>
      {SIDES.map((side) => {
        const i = worst(side), t = turns[i];
        return t.took[side] > 1 && (
          <button
            key={side} type="button" className="dp-story-blow" data-side={side} data-last={i === turns.length - 1 ? '' : undefined} data-under={(y(t.left[side]) + y(t.left[side] + t.took[side])) / 2 / H < 0.45 /* over a line that runs along the top it lay on the name above the chart (2026-12-29) */ || amid(t, side) < amid(t, side === 'you' ? 'foe' : 'you') ? '' : undefined} style={{ left: `${((x(i) + x(i + 1)) / 2 / W) * 100}%`, top: `${((y(t.left[side]) + y(t.left[side] + t.took[side])) / 2 / H) * 100}%` }}
            onClick={() => onRound(t.at[side])} aria-label={`Round ${t.round}: ${names[side]} lost ${t.took[side]}`} data-say={`Round ${t.round} took ${t.took[side]} hull from ${names[side]}, more than any other turn. Press it to look back.`}
          >−{t.took[side]}</button>
        );
      })}
      {SIDES.map((side) => <b key={side} className="dp-story-left" data-side={side} style={{ top: `${ends(side)}%` }}>{last[side].hull > 0 ? <Plate is="hull" foe={side === 'foe'} max={last[side].hull_max}>{last[side].hull}</Plate> : <Skull />}</b>)}
    </div>
  );
}
