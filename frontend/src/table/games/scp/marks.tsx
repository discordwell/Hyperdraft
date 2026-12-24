/** Signs: one skeleton, cut into the plaster by the guards and drawn in chalk by the thieves. */
import type { ReactNode } from 'react';
import type { DoorKind } from './types';

export const SIGNS = {
  coin: <><circle cx="12" cy="12" r="9.3" /><rect x="8.6" y="8.6" width="6.8" height="6.8" /></>,
  wall: <path d="M3 4H21V20H3ZM3 9.4H21M3 14.7H21M9 4V9.4M15 4V9.4M12 9.4V14.7M9 14.7V20M15 14.7V20" />,
  shot: <><circle cx="12" cy="12" r="6.6" /><path d="M12 1.5V8.5M12 15.5V22.5M1.5 12H8.5M15.5 12H22.5" /></>,
  alarm: <><path d="M5.5 17V11.5A6.5 6.5 0 0 1 18.5 11.5V17M3 17H21V21H3Z" /><path d="M12 5V2.2M4.6 7.2L2.8 5.6M19.4 7.2L21.2 5.6" /></>,
  heat: <path d="M12.2 2C13.4 7.6 19 10 19 15.6A7 6.6 0 0 1 5 15.6C5 11.8 7.6 10.4 8.4 6.8 10.4 8.2 11.4 9.8 11.5 11.7 13 9.6 13.2 5.6 12.2 2Z" />,
  card: <path d="M6 3H18V21H6Z" />,
  // a card half burnt away: solid and ragged, so that nobody takes it for the open flame of heat, however small
  burn: <><path fill="currentColor" d="M5 22V13L8 9.6 10.4 13 13.2 8 15.8 11.6 19 9V22Z" /><path d="M8.4 4.6V4.7M13.6 2.4V2.5M17.6 5V5.1" /></>,
  lock: <path d="M4.5 11H19.5V21.5H4.5ZM7.6 11V7.4A4.4 4.4 0 0 1 16.4 7.4V11M12 14.5V18" />,
  open: <path d="M4.5 11H19.5V21.5H4.5ZM7.6 11V6.4A4.4 4.4 0 0 1 16 4.6M12 14.5V18" />,
  back: <path d="M10 4L3.5 10.5 10 17M3.5 10.5H15A5.2 5.2 0 0 1 15 21H10" />,
  // back to the hand it was played from: an arrow down between two cards held up
  hand: <><path d="M2.5 11.5L7 9.8 10.6 21.5H6ZM21.5 11.5L17 9.8 13.4 21.5H18Z" /><path d="M12 2V14.5M8.2 10.8L12 14.6 15.8 10.8" /></>,
  walk: <path d="M3 12H20M13.5 5.5L20 12 13.5 18.5" />,
  deck: <path d="M4 7.5H14.5V21.5H4ZM8.5 7.5V3H19.5V17H14.5" />,
  gone: <path d="M4 7H20M9.5 7V4H14.5V7M6 7L7.2 21H16.8L18 7M10 11V17.5M14 11V17.5" />,
  crowbar: <path d="M4 20.5L16.4 7.4C18 5.2 21 5.8 21.3 8.4M16.4 7.4C15 6 14.7 4.6 15.8 3" />,
  close: <path d="M3 3H21V21H3ZM12 3V21M9 11.5V13.5M15 11.5V13.5" />,
  ajar: <path d="M3 3H21V21H3ZM3 3L10 6V18L3 21" />,
  moon: <path d="M15.5 3.5A9 9 0 1 0 20.5 15 7.6 7.6 0 0 1 15.5 3.5Z" />,
  glass: <path d="M4.5 2.5H19.5M4.5 21.5H19.5M7 2.5C7 8.5 17 15.5 17 21.5M17 2.5C17 8.5 7 15.5 7 21.5" />,
  skull: <><path d="M7.6 16.4C1.6 13 3.4 2.6 12 2.6S22.4 13 16.4 16.4V21.4H7.6ZM12 18.4V21.2" /><path fill="currentColor" strokeWidth="1.4" d="M7.4 9.4H10V12.2H7.4ZM14 9.4H16.6V12.2H14Z" /></>,
  eye: <><path d="M1.5 12C6 4.6 18 4.6 22.5 12 18 19.4 6 19.4 1.5 12Z" /><circle cx="12" cy="12" r="3.1" /></>,
  crew: <><circle cx="12" cy="7" r="4.4" /><path d="M3.4 21.5C3.4 15.4 7 13.4 12 13.4S20.6 15.4 20.6 21.5Z" /></>,
  match: <><path d="M4 21.5L14.2 9.6" /><path fill="currentColor" d="M14.2 9.6C12 6.6 16.4 5.4 18.8 2.2 21.4 6.4 19 11.6 14.2 9.6Z" /></>,
  lamp: <path d="M9 17V15.2C6.4 13.8 5 11.8 5 9.2A7 7 0 0 1 19 9.2C19 11.8 17.6 13.8 15 15.2V17ZM9.8 21.2H14.2" />,
  ladder: <path d="M7 2V22M17 2V22M7 6.6H17M7 12H17M7 17.4H17" />,
  swap: <path d="M3 8H20M15.5 3.5L20 8 15.5 12.5M21 16H4M8.5 11.5L4 16 8.5 20.5" />,
  lie: <path d="M3 4.5C8.6 6.4 15.4 6.4 21 4.5V11.4C21 17.2 17 21 12 22 7 21 3 17.2 3 11.4ZM6.8 10.6L10 11.8M17.2 10.6L14 11.8M8.4 17.2C10.6 15.4 13.4 15.4 15.6 17.2" />,
  laid: <path d="M2 3H22M4 3V21.5H20V3M9.3 3V21.5M14.7 3V21.5" />,
  wreck: <path d="M3 3H21V21H3ZM13.6 3L9.6 9.6 14.6 12.6 10.4 21" />,
  // the guards themselves, as on the back of their cards
  site: <><circle cx="12" cy="12" r="8.4" /><circle cx="12" cy="12" r="2.6" /><path d="M12 1.6V7M3 17.2L7.7 14.5M21 17.2L16.3 14.5" /></>,
  monster: <path d="M4 21.5V10.4L2.4 3 8 6.4A9 9 0 0 1 16 6.4L21.6 3 20 10.4V21.5L16 18.8 12 21.5 8 18.8ZM8.6 12V13M15.4 12V13" />,
} as const;
export type SignName = keyof typeof SIGNS;

/** `not`: crossed out, this does not happen or cannot be done. */
export function Sign({ is, not, className = '', children }: { is: SignName; not?: boolean; className?: string; children?: ReactNode }) {
  return (
    <svg className={`scp-sign ${className}`} viewBox="0 0 24 24" aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round">{SIGNS[is]}</g>
      {not && <><path className="scp-not-edge" d="M3 3L21 21" /><path className="scp-not" d="M3 3L21 21" /></>}
      {children}
    </svg>
  );
}

/** A sign with its number, as it stands on a card. */
export function Mark({ is, n, not }: { is: SignName; n?: ReactNode; not?: boolean }) {
  return <span className="scp-mark" data-is={is}><Sign is={is} not={not} />{n}</span>;
}

export const DOOR_WORD: Record<DoorKind, string> = { wall: 'Wall', shot: 'Shot', alarm: 'Alarm' };

/** A coin with a price on it. */
export function Coin({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return <span className={`scp-coin ${className}`}><Sign is="coin" />{children}</span>;
}

/** Small cards side by side, some of them burning, and some that only the worst lie would burn: what a lie would leave of a hand. */
export function Life({ cards, burning, might = burning, className = '' }: { cards: number; burning: number; might?: number; className?: string }) {
  const shown = Math.max(cards, 1);
  return (
    <span className={`scp-life ${className}`} aria-hidden>
      {Array.from({ length: shown }, (_, i) => <i key={i} data-gone={cards === 0 ? '' : undefined} data-burns={i >= cards - burning && cards > 0 ? '' : undefined} data-might={i >= cards - might && i < cards - burning ? '' : undefined} />)}
    </span>
  );
}

/** What the plaster and the chalk do to a mark. Drawn once, on the board. */
export function Filters() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
      <filter id="scp-carve" x="-20%" y="-20%" width="140%" height="150%">
        <feOffset in="SourceAlpha" dx="1.2" dy="1.8" result="o" /><feGaussianBlur in="o" stdDeviation="1.1" result="ob" />
        <feComposite in="SourceAlpha" in2="ob" operator="out" result="in" /><feFlood floodColor="#000" floodOpacity=".75" /><feComposite in2="in" operator="in" result="sh" />
        <feOffset in="SourceAlpha" dx="1" dy="1.4" result="p" /><feComposite in="p" in2="SourceAlpha" operator="out" result="e" /><feFlood floodColor="#fffdf2" floodOpacity=".85" /><feComposite in2="e" operator="in" result="hi" />
        <feMerge><feMergeNode in="hi" /><feMergeNode in="SourceGraphic" /><feMergeNode in="sh" /></feMerge>
      </filter>
      <filter id="scp-chalk" x="-15%" y="-15%" width="130%" height="130%">
        <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves={2} seed={4} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={2.2} xChannelSelector="R" yChannelSelector="G" result="d" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 -4.2 0 0 3.35" result="g" />
        <feComposite in="d" in2="g" operator="in" />
      </filter>
    </svg>
  );
}
