/**
 * The turn goes over: an oak board swings round on its post over the brook and points to the side whose turn begins, left to you and right to them; seen from
 * behind your own base, down to you and up to them (`GameModule.TurnSign`: the frame says the words, the time and the sound).
 */
import type { ComponentProps, CSSProperties } from 'react';
import type { GameModule } from '../../module';
import './turn.css';

type Props = ComponentProps<NonNullable<GameModule['TurnSign']>>;

export function Turn({ to, words, brief, ms }: Props) {
  return (
    <div className="mc-turn" data-to={to} data-brief={brief ? '' : undefined} style={{ '--ms': `${ms}ms` } as CSSProperties} aria-live="polite">
      <div className="mc-turn-board">
        <i className="mc-turn-tip" aria-hidden />
        <b className="t-stuff">{words}</b>
      </div>
    </div>
  );
}
