/** The match in one picture, on its last page: ten rounds, how far each went your way or theirs, and the one that turned it. */
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { say } from '../../audio';
import type { Step } from '../../types';
import { Head, Num } from './Drawn';
import { deedOf, roundsOf, tellOf, turningOf, wentBy } from './rounds';
import { Token } from './Signs';
import type { CatsBoard } from './types';

/** How large the place of a round is, px. */
export const ROUND = 18;

/** Ten rounds are narrow for a finger: it slides over them, and the line below tells of the one that is under it, at first of the one that
 * turned the match. The line, or that round touched again, leads back to it; a mouse, which sees where it is, goes there at once. */
export function Story({ steps, onRound }: { steps: readonly Step<CatsBoard>[]; onRound: (n: number) => void }) {
  const [picked, pick] = useState<number | null>(null), finger = useRef({ down: false, came: false }), last = steps[steps.length - 1]?.board, rounds = roundsOf(steps);
  if (!last || !rounds.length) return null;
  const at = turningOf(rounds, last.you.score - last.foe.score, last.rounds), turned = rounds.find((r) => r.round === at), told = rounds.find((r) => r.round === picked) ?? turned, most = Math.max(...rounds.map((r) => Math.abs(r.swing)), 1);
  const cat = (id: string) => last.cards[id] ?? steps.map((s) => s.board.cards[id]).find(Boolean);
  const heads = rounds.map((r) => tellOf(r, cat).cat); // whom its line tells of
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
      <div className="cats-story-row">
        <span className="cats-story-sides" aria-hidden>{(['you', 'foe'] as const).map((who) => <span key={who}><Head k={last[who].head.key} u={0.5} style={{ left: '50%', top: '54%' }} /></span>)}</span> {/* over the line it went your way, under it theirs (what a face there stands for was not said: a player, 2026-12-29) */}
        <div className="cats-story-rounds" data-beside=".cats-story" onPointerDown={slides} onPointerMove={slides}>
          {rounds.map((r, i) => (
            <button
              key={r.round} type="button" data-way={r.swing > 0 ? 'you' : r.swing < 0 ? 'foe' : undefined} data-did={r.swing ? undefined : deedOf(r)?.who} data-turned={r === turned ? '' : undefined} data-told={r === told ? '' : undefined}
              onPointerEnter={(e) => e.pointerType === 'mouse' && tell(r.round)} onFocus={(e) => e.currentTarget.matches(':focus-visible') && tell(r.round)}
              onClick={() => {
                if (!finger.current.came) onRound(r.n);
                finger.current = { down: false, came: false };
              }}
              aria-label={`Round ${r.round}, the ${r.place}: ${r.swing > 0 ? '+' : ''}${r.swing}`} style={{ '--far': Math.abs(r.swing) / most } as CSSProperties}
            >
              <Token place={r.place} size={ROUND} />
              <i />
              {!r.swing && <b className="cats-story-nil"><Num size={12}>0</Num></b>} {/* a round without a head was taken for one that is missing (three players, 2026-12-28), and one with a head and no 0 for one that brought something (2026-12-29) */}
              <span className="cats-story-cat" data-look={heads[i]}><Head k={cat(heads[i])?.key ?? 'tabitha'} u={0.5} style={{ left: '50%', top: '54%' }} /></span>
            </button>
          ))}
        </div>
      </div>
      {told && <button type="button" className="cats-story-line" onClick={() => onRound(told.n)}><b>Round {told.round}</b>: {tellOf(told, cat).line}.{` ${wentBy(told.swing) || 'Nobody gained on the other'}.`}</button>}
    </div>
  );
}
