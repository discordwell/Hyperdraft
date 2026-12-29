/** Whose turn begins, on the blind that says where a train goes: the cloth in its nickel frame runs down to you, or up to them, and stops at the name. It never says the
 *  other side's: for a sixth of a second it had shown whose turn was over, and two who filmed it read that (2026-12-29). It hangs in the window of whose turn it is, over their lands: at the seam it lay on
 *  the first who attacked. */
import { useLayoutEffect, useRef, type ComponentProps, type CSSProperties } from 'react';
import type { GameModule } from '../../module';
import './roll.css';

type Props = ComponentProps<NonNullable<GameModule['TurnSign']>>;

export function Roll({ to, words, brief, ms }: Props) {
  const own = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const lands = document.querySelector(`.mx-horizon[data-who=${to}]`)?.getBoundingClientRect();
    if (lands?.width && own.current) Object.assign(own.current.style, { left: `${Math.max(150, Math.min(innerWidth - 150, lands.left + lands.width / 2))}px`, top: `${lands.top + lands.height / 2}px` });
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
