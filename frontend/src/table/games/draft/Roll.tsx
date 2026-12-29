/** Whose turn begins, on the blind that says where a train goes: the cloth in its nickel frame runs down to you, or up to them, and stops at the name. It never says the
 *  other side's: for a sixth of a second it had shown whose turn was over, and two who filmed it read that (2026-12-29). It has the middle of the table to itself, between the two rows: over the lands
 *  it lay on what one wants next, further left on the first who attacked; and theirs is gone before they do anything. */
import { useLayoutEffect, useRef, type ComponentProps, type CSSProperties } from 'react';
import type { GameModule } from '../../module';
import './roll.css';

type Props = ComponentProps<NonNullable<GameModule['TurnSign']>>;

export function Roll({ to, words, brief, ms }: Props) {
  const own = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const row = (who: string) => document.querySelector(`.mx-row[data-who=${who}]`)?.getBoundingClientRect(), [far, near] = [row('foe'), row('you')];
    if (far?.width && near && own.current) own.current.style.top = `${(far.bottom + near.top) / 2}px`;
  }, [to]);
  if (!words) return null;
  return (
    <div ref={own} className="dc-roll" data-to={to} data-brief={brief ? '' : undefined} style={{ '--ms': `${ms}ms` } as CSSProperties} aria-live="polite" aria-label={words}>
      <span className="dc-roll-frame" aria-hidden>
        <span className="dc-roll-hole"><b className="dc-roll-cloth" data-mine={words === 'Your turn' ? '' : undefined /* "They attack" is called to you as well */}>{words}</b></span>
        <i />
      </span>
    </div>
  );
}
