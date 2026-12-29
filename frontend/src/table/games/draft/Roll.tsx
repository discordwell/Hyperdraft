/** Whose turn begins, on the blind that says where a train goes: in its nickel frame the cloth rolls from the one name to the other, down to you, up to them. */
import type { ComponentProps, CSSProperties } from 'react';
import type { GameModule } from '../../module';
import './roll.css';

type Props = ComponentProps<NonNullable<GameModule['TurnSign']>>;
const YOURS = 'Your turn', THEIRS = 'Their turn';

export function Roll({ to, words, brief, ms }: Props) {
  if (!words) return null;
  const was = to === 'you' ? THEIRS : YOURS; // "They attack" is called to you as well, in the middle of their turn
  const [upper, lower] = to === 'you' ? [words, was] : [was, words];
  return (
    <div className="dc-roll" data-to={to} data-brief={brief ? '' : undefined} style={{ '--ms': `${ms}ms` } as CSSProperties} aria-live="polite" aria-label={words}>
      <span className="dc-roll-frame" aria-hidden>
        <span className="dc-roll-hole"><span className="dc-roll-cloth"><b data-mine={upper === YOURS ? '' : undefined}>{upper}</b><b data-mine={lower === YOURS ? '' : undefined}>{lower}</b></span></span>
        <i />
      </span>
    </div>
  );
}
