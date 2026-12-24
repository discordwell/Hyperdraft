/** The match in one picture, on its last page: ten rounds, how far each went your way or theirs, and the one that turned it. */
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { say } from '../../audio';
import type { Step } from '../../types';
import { standing } from '../../Log';
import { countedIn, type Counted } from './count';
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
  /** The points that were counted out in it on the most cats. */
  counted: Counted | null;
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
        round: before.turn, n: step.n, place: fight.place as PlaceName, winner: fight.winner as Who, best, other, swing: lead(step.board) - lead(before), sick: null, counted: null, before: lead(before),
      });
    } else if (here) here.swing = lead(step.board) - here.before; // the winner had something more to choose
    const now = rounds.get(before.turn);
    if (!now) continue;
    now.place = (step.beats.find((b) => b.kind === 'picks')?.place as PlaceName | undefined) ?? now.place;
    now.sick = (step.beats.filter((b) => b.kind === 'sick').pop()?.side as Who | undefined) ?? now.sick;
    const counted = countedIn(step.beats);
    if (counted && counted.points > (now.counted?.points ?? 0)) now.counted = counted;
  }
  return [...rounds.values()];
}

/** So far behind with `left` rounds to go, about one match in ten is still turned (3382 matches played by the bot of Regular). */
const lost = (behind: number, left: number) => behind > (left ? 9 + left : 0);

/** The round that decided it: of those from the last time the loser was not behind to the one after which the match was no
 * longer open, the one that brought the winner most; the later of two. Null where nobody won. */
export function turningOf(rounds: readonly Pick<Round, 'round' | 'swing'>[], ahead: number, of: number): number | null {
  const way = Math.sign(ahead);
  if (!way) return null;
  let up = 0, level = -1, open = -1;
  rounds.forEach((r, i) => {
    up += r.swing * way;
    if (up <= 0) level = i;
    if (!lost(up, of - r.round)) open = i;
  });
  const most = Math.max(...rounds.slice(level + 1, open + 2).map((r) => r.swing * way));
  return rounds.slice(level + 1, open + 2).filter((r) => r.swing * way === most).pop()?.round ?? null;
}

/** How large the place of a round is, px. */
export const ROUND = 18;

const HOUSE: Record<Who, string> = { you: 'your', foe: 'their' };

/** What one saw of a round, where many points were counted out in it for the house it went to: who came, and how many sat up. */
export function seenIn({ counted, swing, sick }: Round, name: (id: string) => string | undefined): string | null {
  if (!counted || sick || swing * (counted.who === 'you' ? 1 : -1) <= 0) return null;
  const { who, cats, points, came, side, place } = counted;
  return `${came && side && place ? `${name(came)} came to ${HOUSE[side]} ${place}, and ` : ''}${cats.length} ${came && side === who ? '' : `of ${HOUSE[who]} `}cats sat up for ${points} points`;
}

/** Ten rounds are narrow for a finger: it slides over them, and the line below tells of the one that is under it, at first of the one that
 * turned the match. The line, or that round touched again, leads back to it; a mouse, which sees where it is, goes there at once. */
export function Story({ steps, onRound }: { steps: readonly Step<CatsBoard>[]; onRound: (n: number) => void }) {
  const [picked, pick] = useState<number | null>(null), finger = useRef({ down: false, came: false }), last = steps[steps.length - 1]?.board, rounds = roundsOf(steps);
  if (!last || !rounds.length) return null;
  const at = turningOf(rounds, lead(last), last.rounds), turned = rounds.find((r) => r.round === at), told = rounds.find((r) => r.round === picked) ?? turned, most = Math.max(...rounds.map((r) => Math.abs(r.swing)), 1);
  const cat = (id: string) => last.cards[id] ?? steps.map((s) => s.board.cards[id]).find(Boolean);
  const seen = told && seenIn(told, (id) => cat(id)?.name);
  const what = told && (seen ?? (told.sick ? `everybody at ${HOUSE[told.sick]} bowl got sick` : `${cat(told.best)?.name} beat ${cat(told.other)?.name} for the ${told.place}`));
  const tell = (round: number) => {
    if (round === told?.round) return;
    pick(round);
    say('over');
  };
  const slides = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'mouse') return;
    if (e.type === 'pointerdown') finger.current = { down: true, came: false };
    const { left, width } = e.currentTarget.getBoundingClientRect(), under = rounds[Math.max(0, Math.min(rounds.length - 1, Math.floor(((e.clientX - left) / (width || 1)) * rounds.length)))];
    if (!finger.current.down || under.round === told?.round) return;
    finger.current.came = true; // it showed one now, and does not go there with the same touch
    tell(under.round);
  };
  return (
    <div className="cats-story">
      <div className="cats-story-rounds" onPointerDown={slides} onPointerMove={slides}>
        {rounds.map((r) => (
          <button
            key={r.round} type="button" data-way={r.swing > 0 ? 'you' : r.swing < 0 ? 'foe' : undefined} data-turned={r === turned ? '' : undefined} data-told={r === told ? '' : undefined}
            onPointerEnter={(e) => e.pointerType === 'mouse' && tell(r.round)} onFocus={(e) => e.currentTarget.matches(':focus-visible') && tell(r.round)}
            onClick={() => {
              if (!finger.current.came) onRound(r.n);
              finger.current = { down: false, came: false };
            }}
            title={`Look back at round ${r.round}`} aria-label={`Round ${r.round}, the ${r.place}: ${r.swing > 0 ? '+' : ''}${r.swing}`} style={{ '--far': Math.abs(r.swing) / most } as CSSProperties}
          >
            <Token place={r.place} size={ROUND} />
            <i />
            <span className="cats-story-cat" data-look={r.best}><Head k={cat(r.best)?.key ?? 'tabitha'} u={0.42} style={{ left: '50%', top: '54%' }} /></span>
          </button>
        ))}
      </div>
      {told && <button type="button" className="cats-story-line" onClick={() => onRound(told.n)}><b>Round {told.round}</b>: {what}.{!seen && told.swing !== 0 && ` ${Math.abs(told.swing)} point${Math.abs(told.swing) === 1 ? '' : 's'} ${told.swing > 0 ? 'your' : 'their'} way.`}</button>}
    </div>
  );
}
