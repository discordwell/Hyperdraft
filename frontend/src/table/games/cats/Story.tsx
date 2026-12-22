/** The match in one picture, on its last page: ten rounds, how far each went your way or theirs, and the one that turned it. */
import type { CSSProperties } from 'react';
import type { Step } from '../../types';
import { standing } from '../../Log';
import { Head } from './Drawn';
import { Token } from './Signs';
import type { CatsBoard, PlaceName, Who } from './types';

export interface Round {
  /** The round, and the step in which it was answered. */
  round: number;
  n: number;
  place: PlaceName;
  winner: Who;
  best: string;
  other: string;
  /** How many points the round went your way; less than 0: theirs. */
  swing: number;
  /** Whose bowl was too full after it. */
  sick: Who | null;
}

const lead = ({ you, foe }: CatsBoard) => you.score - foe.score;

export function roundsOf(steps: readonly Step<CatsBoard>[]): Round[] {
  const rounds = new Map<number, Round & { before: number }>();
  for (const step of standing(steps) as Step<CatsBoard>[]) {
    const before = steps[step.n - 1]?.board;
    if (!before) continue;
    const fight = step.beats.find((b) => b.kind === 'fight'), here = rounds.get(before.turn);
    if (fight) {
      const won = fight.winner === before.trick?.by;
      const [best, other] = (won ? [fight.lead, fight.answer] : [fight.answer, fight.lead]) as [string, string];
      rounds.set(before.turn, {
        round: before.turn, n: step.n, place: fight.place as PlaceName, winner: fight.winner as Who, best, other, swing: lead(step.board) - lead(before), sick: null, before: lead(before),
      });
    } else if (here) here.swing = lead(step.board) - here.before; // the winner had something more to choose
    const now = rounds.get(before.turn);
    if (!now) continue;
    now.place = (step.beats.find((b) => b.kind === 'picks')?.place as PlaceName | undefined) ?? now.place;
    now.sick = (step.beats.filter((b) => b.kind === 'sick').pop()?.side as Who | undefined) ?? now.sick;
  }
  return [...rounds.values()];
}

/** The round that brought the winner most; the later of two. */
export function turningOf(rounds: readonly Round[], ahead: number): Round | null {
  const way = Math.sign(ahead) || 1;
  return rounds.reduce<Round | null>((most, r) => (r.swing * way > 0 && r.swing * way >= (most?.swing ?? 0) * way ? r : most), null);
}

const HOUSE: Record<Who, string> = { you: 'your', foe: 'their' };

export function Story({ steps, onRound }: { steps: readonly Step<CatsBoard>[]; onRound: (n: number) => void }) {
  const last = steps[steps.length - 1]?.board, rounds = roundsOf(steps);
  if (!last || !rounds.length) return null;
  const turned = turningOf(rounds, lead(last)), most = Math.max(...rounds.map((r) => Math.abs(r.swing)), 1);
  const cat = (id: string) => last.cards[id] ?? steps.map((s) => s.board.cards[id]).find(Boolean);
  const what = turned && (turned.sick ? `everybody at ${HOUSE[turned.sick]} bowl got sick` : `${cat(turned.best)?.name} beat ${cat(turned.other)?.name} for the ${turned.place}`);
  return (
    <div className="cats-story">
      <div className="cats-story-rounds">
        {rounds.map((r) => (
          <button
            key={r.round} type="button" data-way={r.swing > 0 ? 'you' : r.swing < 0 ? 'foe' : undefined} data-turned={r === turned ? '' : undefined} onClick={() => onRound(r.n)}
            title={`Look back at round ${r.round}`} aria-label={`Round ${r.round}, the ${r.place}: ${r.swing > 0 ? '+' : ''}${r.swing}`} style={{ '--far': Math.abs(r.swing) / most } as CSSProperties}
          >
            <Token place={r.place} size={18} />
            <i />
            <span className="cats-story-cat" data-look={r.best}><Head k={cat(r.best)?.key ?? 'tabitha'} u={0.42} style={{ left: '50%', top: '54%' }} /></span>
          </button>
        ))}
      </div>
      {turned && <p><b>Round {turned.round}</b>: {what}. {Math.abs(turned.swing)} points {turned.swing > 0 ? 'your' : 'their'} way.</p>}
    </div>
  );
}
