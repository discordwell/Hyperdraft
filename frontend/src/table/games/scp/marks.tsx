/** Signs: one skeleton, cut into the plaster by the guards and drawn in chalk by the thieves. */
import type { ReactNode } from 'react';
import type { DoorKind } from './types';

const SIGNS = {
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
  walk: <path d="M3 12H20M13.5 5.5L20 12 13.5 18.5" />,
  deck: <path d="M4 7.5H14.5V21.5H4ZM8.5 7.5V3H19.5V17H14.5" />,
  gone: <path d="M4 7H20M9.5 7V4H14.5V7M6 7L7.2 21H16.8L18 7M10 11V17.5M14 11V17.5" />,
  crowbar: <path d="M4 20.5L16.4 7.4C18 5.2 21 5.8 21.3 8.4M16.4 7.4C15 6 14.7 4.6 15.8 3" />,
  close: <path d="M3 3H21V21H3ZM12 3V21M9 11.5V13.5M15 11.5V13.5" />,
  ajar: <path d="M3 3H21V21H3ZM3 3L10 6V18L3 21" />,
  moon: <path d="M15.5 3.5A9 9 0 1 0 20.5 15 7.6 7.6 0 0 1 15.5 3.5Z" />,
  eye: <><path d="M1.5 12C6 4.6 18 4.6 22.5 12 18 19.4 6 19.4 1.5 12Z" /><circle cx="12" cy="12" r="3.1" /></>,
} as const;
export type SignName = keyof typeof SIGNS;

export function Sign({ is, className = '', children }: { is: SignName; className?: string; children?: ReactNode }) {
  return (
    <svg className={`scp-sign ${className}`} viewBox="0 0 24 24" aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round">{SIGNS[is]}</g>
      {children}
    </svg>
  );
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
