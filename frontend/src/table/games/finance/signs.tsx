/** What hangs in the street and is not a balloon: weather, flags, red slips, pins, patches, coins. */
import type { CSSProperties, ReactNode } from 'react';
import { usePlay } from '../../kit';
import { Skull } from '../../kit/icons';
import { sprite } from './art';

export const minus = (n: number | string) => String(n).replace('-', '−');

/** A finger is shown first what comes of it, and the next touch does it: the frame's word for that stands at the one that is aimed at (2026-12-24: at a
 *  Trader nothing said so). `at`: the spot it stands in. */
export function TapAgain({ at }: { at: string }) {
  const { aim, by, hold, sent, ways } = usePlay();
  return by === 'tap' && hold && !sent && !ways && aim === at ? <small className="t-again-word fi-again">Tap again</small> : null;
}

/** A picture with its middle at the parent's corner; `scale`: pixels in a unit of the model. */
export function Drawn({ name, debt = 0, scale, className = '', style }: { name: string; debt?: number; scale: number; className?: string; style?: CSSProperties }) {
  const s = sprite(name, debt);
  return <img className={`fi-drawn ${className}`} decoding="sync" src={s.src} alt="" draggable={false} style={{ left: -s.x * scale, top: -s.y * scale, width: s.w * scale, height: s.h * scale, ...style }} />;
}

/** The same, fitted into its box. */
export function Fitted({ name, debt = 0, className = '', onLoad }: { name: string; debt?: number; className?: string; onLoad?: () => void }) {
  return <img className={`fi-fitted ${className}`} decoding="sync" src={sprite(name, debt).src} alt="" draggable={false} onLoad={onLoad} />;
}

const puffs = (fill: string, y = 0) => (
  <g fill={fill} transform={`translate(0 ${y})`}><circle cx="-20" cy="6" r="14" /><circle cx="-4" cy="-6" r="19" /><circle cx="18" cy="2" r="15" /><rect x="-20" y="4" width="38" height="16" /></g>
);
const cloud = (at: string, light: string, dark: string) => <g transform={at}>{puffs(dark, 3)}{puffs(light)}</g>;
const sun = (at: string, r: number) => (
  <g transform={at}>
    {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M-5 ${-r - 4}H5L0 ${-r - 15}Z`} fill="#f59a1e" transform={`rotate(${i * 30})`} />)}
    <circle r={r} fill="#ffc52e" /><circle cx={-r / 4} cy={-r / 4} r={r * 0.55} fill="#ffe07a" />
  </g>
);

/** The Rate is the weather: 0 sun, 1 fair, 2 rain, 3 a storm. */
export function Weather({ rate }: { rate: number }) {
  return (
    <svg className="fi-weather" viewBox="-50 -50 100 100" aria-hidden>
      {rate <= 0 && sun('', 24)}
      {rate === 1 && <>{sun('translate(-12 -12)', 18)}{cloud('translate(8 14) scale(.92)', '#fff', '#a9bfe6')}</>}
      {rate === 2 && <>{cloud('translate(0 -10) scale(1.15)', '#8797c6', '#5f6ea6')}<path d="M-20 20l-6 13M-4 26l-6 13M12 20l-6 13M26 27l-6 13" stroke="#2f6fd0" strokeWidth="5" strokeLinecap="round" fill="none" /></>}
      {rate >= 3 && <>{cloud('translate(0 -14) scale(1.2)', '#4b4f86', '#2b2c5c')}<path d="M4 4L-16 30H-3L-12 54L18 22H4L14 4Z" fill="#ffc21e" /></>}
    </svg>
  );
}

/** Whoever dies of it, or is out by it: the one sign for that, the frame's skull (2026-12-29: a star at a block and a skull at a card said the same). */
export function Doom({ className = '', says }: { className?: string; says?: string }) {
  return <span className={`fi-doom ${className}`} data-say={says}><Skull /></span>;
}

/** Where something bursts. `says`: what that means, where nothing else tells it. */
export function Star({ className = '', says }: { className?: string; says?: string }) {
  const points = (k: number) => Array.from({ length: 18 }, (_, i) => {
    const a = i * Math.PI / 9, q = 40 * (i & 1 ? 0.52 : 1) * k * (i % 4 === 0 ? 1.12 : 1);
    return `${(Math.cos(a) * q).toFixed(1)},${(Math.sin(a) * q).toFixed(1)}`;
  }).join(' ');
  return (
    <svg className={`fi-star ${className}`} viewBox="-58 -58 116 116" aria-hidden data-say={says}>
      <polygon points={points(1.25)} fill="#fffaf0" /><polygon points={points(1.02)} fill="#ff5a2a" /><polygon points={points(0.62)} fill="#ffd23e" />
    </svg>
  );
}

/** A red slip: money owed. Red is never anything else in this street. `open`: a place where one could hang; `locked`: it
 *  cannot be paid back yet. */
export function Slip({ open = false, locked = false, children, className = '' }: { open?: boolean; locked?: boolean; children?: ReactNode; className?: string }) {
  return (
    <span className={`fi-slip ${className}`} data-open={open ? '' : undefined}>
      <svg viewBox="0 0 24 32" preserveAspectRatio="none" aria-hidden>
        <path d="M1.5 1H22.5Q24.8 18 21.6 30.5Q12 27.5 .800 30.5Q3.6 18 1.5 1Z" />
        {locked && <g className="fi-slip-lock"><path d="M8 15V11.5a4 4 0 0 1 8 0V15" /><rect x="5.5" y="14.5" width="13" height="10" rx="2" /></g>}
        {!open && !locked && children === undefined && <g className="fi-slip-print"><circle cx="12" cy="14" r="4" /><path d="M5.5 23H18" /></g>}
        {open && children === undefined && <path className="fi-slip-plus" d="M7.5 15.5h9M12 11v9" />}
      </svg>
      {children !== undefined && <b>{children}</b>}
    </span>
  );
}

/** A coin with an amount of Cash on it. */
export function Coin({ children, className = '', ...says }: { children?: ReactNode; className?: string; 'data-say'?: string }) {
  return <span className={`fi-coin ${className}`} {...says}>{children}</span>;
}

/** Attack: a black pin, up when it is ready to strike. */
export function Pin({ children, className = '', ...says }: { children?: ReactNode; className?: string }) {
  return <span className={`fi-pin ${className}`} {...says}><Fitted name="pin" /><b>{children}</b></span>;
}

/** Health: a white patch glued on. */
export function Patch({ children, className = '', ...says }: { children?: ReactNode; className?: string }) {
  return <span className={`fi-patch ${className}`} {...says}><b>{children}</b></span>;
}

const SIGNS: Record<string, { title: string; path: ReactNode }> = {
  fast: { title: 'Fast', path: <path d="M4 5l6 7-6 7M12 5l6 7-6 7" /> },
  slips: { title: 'Slips past', path: <path d="M3 17c6 0 5-11 11-11h6M16 2l4 4-4 4" /> },
  tramples: { title: 'Tramples', path: <path d="M12 3v11M6 10l6 6 6-6M4 21h16" /> },
  insured: { title: 'Insured', path: <path d="M3 12a9 9 0 0 1 18 0ZM12 12v7a2.5 2.5 0 0 0 5 0M12 2v1" /> },
  no_block: { title: 'Cannot block this turn', path: <path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6ZM4 4l16 16" /> },
  one_day: { title: 'Dies when the turn ends', path: <path d="M6 3h12M6 21h12M7 3c0 6 10 12 10 18M17 3c0 6-10 12-10 18" /> },
};
/** A small sign on a balloon for a word its card has. `saves`: it is what keeps it alive in what the hand is about to do. */
export function Sign({ of, saves = false }: { of: string; saves?: boolean }) {
  const sign = SIGNS[of];
  return sign ? <span className="fi-sign" data-saves={saves ? '' : undefined} title={sign.title}><svg viewBox="0 0 24 24" aria-hidden>{sign.path}</svg></span> : null;
}

/** What is left to draw, and what has burst. */
export const Crate = () => (
  <svg className="fi-crate" viewBox="0 0 40 34" aria-hidden><circle cx="13" cy="9" r="7" fill="#e8543c" /><circle cx="26" cy="8" r="7" fill="#3f6fd8" /><circle cx="20" cy="12" r="7" fill="#f2b32c" /><path d="M4 15h32l-2 17H6Z" fill="#c08a52" /><path d="M4 15h32v5H4ZM5 25h30" stroke="#8a5c30" strokeWidth="1.5" fill="#d8a468" /></svg>
);
export const Scraps = () => (
  <svg className="fi-crate" viewBox="0 0 40 34" aria-hidden><path d="M6 26l6-15 5 8 5-13 4 12 8-5-4 14Z" fill="#8d86a8" /><path d="M4 28q16-7 32 0-16 6-32 0Z" fill="#6d6689" /></svg>
);
