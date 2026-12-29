/**
 * The turn goes over. Here the two sides stand left and right of each other, so it goes across the court: a light passes over to whoever is up, the words of the
 * big screen go with it, and the place their Active stands on flares up. Under a second, and nobody waits for it (a small slip lay on the hand, 2026-12-29).
 */
import { useState, type ComponentProps, type CSSProperties } from 'react';
import type { GameModule } from '../../module';
import './turn.css';

type Props = ComponentProps<NonNullable<GameModule['TurnSign']>>;

export function Turn({ to, words, brief, ms }: Props) {
  const [disc] = useState(() => document.querySelector(`.pk-front[data-who=${to}] .pk-disc`)?.getBoundingClientRect());
  return (
    <div className="pk-turn" data-to={to} data-brief={brief ? '' : undefined} style={{ '--ms': `${ms}ms` } as CSSProperties} aria-live="polite">
      <i className="pk-turn-light" aria-hidden />
      {!!disc?.width && [0, 1].map((n) => <i key={n} className="pk-turn-disc" data-n={n} style={{ left: disc.left, top: disc.top, width: disc.width, height: disc.height }} aria-hidden />)}
      {words && <div className="pk-turn-band"><b>{words}</b></div>}
    </div>
  );
}
