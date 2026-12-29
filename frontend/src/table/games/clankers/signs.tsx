/**
 * The hall's own numbers. One form each: a saw blade is power, a hex nut is body, a brass dial is compute. What has not
 * happened yet stands beside the number in a chalk ring until it has.
 *
 * A sign is sized by its `font-size`: one em is its radius.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useArrival, usePlay } from '../../kit';
import { Skull } from '../../kit/icons';
import { still } from '../../kit/motion';
import { isUnsure } from '../../types';

/** A stencil of our own, six wide and ten high, with its bridges left in. */
const CUT: Record<string, string> = {
  0: 'M2.6 1Q1 1 1 2.8V7.2Q1 9 2.6 9M3.4 1Q5 1 5 2.8V7.2Q5 9 3.4 9',
  1: 'M1.1 3.3 3.3 1.2M3.6.4V9.6',
  2: 'M1 3.3V2.8Q1 1 2.8 1H3.2Q5 1 5 2.8V3.5Q5 4.5 4.2 5.4L1.6 8M.6 9H5.5',
  3: 'M1 2.8Q1 1 2.8 1H3.2Q5 1 5 2.8V3.1Q5 4.7 3.5 4.9M2.1 5H3.4Q5 5.2 5 6.9V7.2Q5 9 3.2 9H2.8Q1 9 1 7.2',
  4: 'M3.5.6 1 6.4H5.8M4.3 3.6V5.4M4.3 7.4V9.6',
  5: 'M5.3 1H1.3V4.4M1.3 4.9Q2.1 4.3 3 4.3 5 4.3 5 6.4V7Q5 9 3.1 9H2.8Q1 9 1 7.3',
  6: 'M4.9 2.6Q4.8 1 3.1 1 1 1 1 3V7.1Q1 9 2.6 9M3.4 9Q5 9 5 7.1V6.4Q5 4.5 3.2 4.5H2.1',
  7: 'M.7 1H5.6M4.9 2.1 2.4 9.6',
  8: 'M2.6 1Q1.2 1 1.2 2.6V3.2Q1.2 4.8 2.6 4.9M3.4 1Q4.8 1 4.8 2.6V3.2Q4.8 4.8 3.4 4.9M2.6 5Q1 5.1 1 6.8V7.2Q1 9 2.6 9M3.4 5Q5 5.1 5 6.8V7.2Q5 9 3.4 9',
  9: 'M1.1 7.4Q1.2 9 2.9 9 5 9 5 7V2.9Q5 1 3.4 1M2.6 1Q1 1 1 2.9V3.6Q1 5.5 2.8 5.5H3.9',
  '+': 'M.9 5H5.1M3 2.9V7.1',
  x: 'M1 3 5 7M5 3 1 7',
  '?': 'M1 3Q1 1 3 1Q5 1 5 3Q5 4.2 3.8 5Q3 5.5 3 6.8M3 8.2V9.8',
  '≤': 'M4.6 1.4 1.2 4.1 4.6 6.8M.7 8.9H4.9',
};
const WIDE: Record<string, number> = { 1: 4.9, '+': 5.6, x: 5.8, '-': 6.6, '≤': 5.9 };
/** How wide a number is drawn that is ten high. */
export const wideOf = (n: number | string): number => [...String(n)].reduce((sum, c) => sum + (WIDE[c] ?? 6.4), 0) - 0.5;

export function Digits({ n, high, ink, thick = 1.95, edge }: { n: number | string; high: number; ink: string; thick?: number; /** Its outline, all round. */ edge?: { ink: string; wide: number } }) {
  const text = String(n), k = high / 10;
  const wide = wideOf(n);
  let x = 0;
  const all = [...text].map((c) => {
    const at = x;
    x += WIDE[c] ?? 6.4;
    return { c, at };
  });
  return (
    <g transform={`translate(${(-wide * k) / 2} ${-high / 2}) scale(${k})`} fill="none">
      {edge && all.map(({ c, at }, i) => (c === '-'
        ? <path key={i} d={minus(thick, edge.wide)} transform={`translate(${at} 0)`} fill={edge.ink} />
        : <path key={i} d={CUT[c]} transform={`translate(${at} 0)`} stroke={edge.ink} strokeWidth={thick + 2 * edge.wide} strokeLinecap="square" />))}
      {all.map(({ c, at }, i) => (c === '-'
        ? <path key={-1 - i} d={minus(thick, 0)} transform={`translate(${at} 0)`} fill={ink} />
        : <path key={-1 - i} d={CUT[c]} transform={`translate(${at} 0)`} stroke={ink} strokeWidth={thick} />))}
    </g>
  );
}
/** A bar, half as thick again as a stroke of the digits, `out` larger on every side: with an edge above and below it only, -1 was read as =1 (the critic, 2026-12-23). */
const minus = (thick: number, out: number): string => {
  const up = thick * 0.75 + out, x = 0.4 - out;
  return `M${x} ${5 - up}H${6 - x}V${5 + up}H${x}Z`;
};

const round = (v: number) => v.toFixed(3);
function sawPath(r: number, teeth: number, tw = 0.5): string {
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2, step = (Math.PI * 2) / teeth, b = a + step * tw, c = a + step;
    d += `${i ? 'L' : 'M'}${round(Math.cos(a) * r)} ${round(Math.sin(a) * r)}Q${round(Math.cos(b) * r * 0.93)} ${round(Math.sin(b) * r * 0.93)} ${round(Math.cos(c - 0.035) * r * 0.83)} ${round(Math.sin(c - 0.035) * r * 0.83)}`;
  }
  return `${d}Z`;
}
const hexPath = (r: number): string =>
  `${Array.from({ length: 6 }, (_, i) => `${i ? 'L' : 'M'}${round(Math.cos((i * Math.PI) / 3) * r)} ${round(Math.sin((i * Math.PI) / 3) * r)}`).join('')}Z`;

const SAW = sawPath(1.13, 15);
export const SMALL_SAW = sawPath(1.14, 8, 0.4);
const HEX = hexPath(1.12);
const HEX_IN = hexPath(0.9);
export const SMALL_HEX = hexPath(1.06);
const TICKS = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2 + 0.39;
  return `M${round(Math.cos(a) * 0.72)} ${round(Math.sin(a) * 0.72)}L${round(Math.cos(a) * 0.83)} ${round(Math.sin(a) * 0.83)}`;
}).join('');
const CREAM = '#fff3d8';

/** The paints of the signs, once for the page. */
const PAINTS = `<defs>
<radialGradient id="clk-blade" cx="-.3" cy="-.4" r="1.3" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ee6a41"/><stop offset=".5" stop-color="#cf3f1f"/><stop offset="1" stop-color="#9d2710"/></radialGradient>
<radialGradient id="clk-blade-off" cx="-.3" cy="-.4" r="1.3" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#a39a8d"/><stop offset=".5" stop-color="#857b70"/><stop offset="1" stop-color="#5f574f"/></radialGradient>
<linearGradient id="clk-nut" x1="-.5" y1="-1" x2=".5" y2="1" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#5f97bf"/><stop offset=".5" stop-color="#2b6491"/><stop offset="1" stop-color="#173c5c"/></linearGradient>
<linearGradient id="clk-nut-off" x1="-.5" y1="-1" x2=".5" y2="1" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#a39a8d"/><stop offset=".5" stop-color="#7d746a"/><stop offset="1" stop-color="#554e47"/></linearGradient>
<linearGradient id="clk-brass" x1="-1" y1="-1" x2="1" y2="1" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#f3d48a"/><stop offset=".5" stop-color="#b98a2e"/><stop offset="1" stop-color="#6f4c12"/></linearGradient>
<radialGradient id="clk-glass" cx="-.2" cy="-.3" r="1.2" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#efe3c6"/></radialGradient>
<radialGradient id="clk-glass-off" cx="-.2" cy="-.3" r="1.2" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#d3cdbd"/><stop offset="1" stop-color="#b7b1a2"/></radialGradient>
<radialGradient id="clk-glass-poor" cx="-.2" cy="-.3" r="1.2" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#eed9c8"/><stop offset="1" stop-color="#d8b7a3"/></radialGradient>
</defs>`;
if (typeof document !== 'undefined' && !document.getElementById('clk-paints')) {
  const box = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  box.id = 'clk-paints';
  box.setAttribute('aria-hidden', 'true');
  box.setAttribute('style', 'position:absolute;width:0;height:0');
  box.innerHTML = PAINTS;
  document.body.append(box);
}

export type SignKind = 'blade' | 'nut' | 'dial';
type Number_ = number | string;

const VIEW = '-1.2 -1.2 2.4 2.4';
const tall = (n: Number_, one: number, more: number) => (String(n).length > 2 ? more * 0.82 : String(n).length > 1 ? more : one);

/** One sign, plain. A blade turns under its number; a nut that is `gone` is cracked in two. */
function Plain({ kind, n, off = false, poor = false, first = false, gone = false, ink = poor ? '#b3240c' : off ? '#77736a' : '#20292c' }: { kind: SignKind; n: Number_; off?: boolean; /** More than there is to pay with: red, and never grey, which is who must wait for the next turn (2026-12-24). */ poor?: boolean; first?: boolean; gone?: boolean; /** Of a dial's number. */ ink?: string }) {
  if (kind === 'blade') {
    return (
      <>
        <svg className="clk-saw" viewBox={VIEW}>
          <path d={SAW} fill={`url(#clk-blade${off ? '-off' : ''})`} stroke={off ? '#48413a' : '#5d1407'} strokeWidth=".06" />
        </svg>
        <svg viewBox={VIEW}>
          <path d="M-.72-.34A.8.8 0 0 1 .7-.38" fill="none" stroke="rgba(255,226,196,.5)" strokeWidth=".045" />
          <Digits n={n} high={tall(n, 1.12, 0.98)} ink={CREAM} />
        </svg>
      </>
    );
  }
  if (kind === 'nut') {
    const paint = `url(#clk-nut${off ? '-off' : ''})`, rim = off ? '#322d29' : '#0f2536';
    if (gone) {
      return (
        <svg viewBox={VIEW}>
          {[-1, 1].map((side) => (
            <g key={side} transform={`translate(${side * 0.2} ${side * 0.08}) rotate(${side < 0 ? -10 : 12})`}>
              <path d={side < 0 ? 'M-1.12 0-.56-.97H-.02L.14-.5-.14-.1.1.35-.04.97H-.56Z' : 'M1.12 0 .56-.97H.02L.18-.5-.1-.1.14.35 0 .97H.56Z'} fill={paint} stroke={rim} strokeWidth=".06" />
              <path d={side < 0 ? 'M-.02-.97.14-.5-.14-.1.1.35-.04.97' : 'M.02-.97.18-.5-.1-.1.14.35 0 .97'} fill="none" stroke="#ffd9b0" strokeWidth=".08" />
            </g>
          ))}
        </svg>
      );
    }
    return (
      <svg viewBox={VIEW}>
        {first && <path d={HEX} fill="none" stroke="#ffd35c" strokeWidth=".62" strokeLinejoin="round" />}
        <path d={HEX} fill={paint} stroke={rim} strokeWidth=".07" />
        <path d={HEX_IN} fill="none" stroke="rgba(214,236,250,.5)" strokeWidth=".05" strokeDasharray="2.7 9" strokeDashoffset="-2.7" />
        <Digits n={n} high={tall(n, 1.12, 0.98)} ink={CREAM} />
      </svg>
    );
  }
  return (
    <svg viewBox={VIEW}>
      <circle r="1.08" fill="url(#clk-brass)" stroke="#3e2a0a" strokeWidth=".04" />
      <circle r=".88" fill={poor ? 'url(#clk-glass-poor)' : `url(#clk-glass${off ? '-off' : ''})`} />
      <path d={TICKS} stroke="rgba(50,44,34,.55)" strokeWidth=".06" />
      <Digits n={n} high={tall(n, 1.04, 0.9)} ink={ink} />
    </svg>
  );
}

export interface SignProps {
  kind: SignKind;
  /** What it is now. */
  n: unknown;
  /** What it is about to be, when that is another number. */
  next?: unknown;
  /** About to be nothing: the nut cracks. */
  gone?: boolean;
  /** Of a workshop: on the cracked nut stands how far below nothing it goes. */
  below?: boolean;
  /** That has come this moment: it goes into the number. */
  went?: boolean;
  /** That waits for the next turn, and is none of what the move at hand does: it is grey, as whoever must wait is, and its ring broken. */
  later?: boolean;
  /** It may still come otherwise: its ring is broken, as that of what is `later`. */
  maybe?: boolean;
  /** What it is about to be is the most there will be of it. */
  atMost?: boolean;
  off?: boolean;
  /** Of a part's body: a hit goes there first. */
  first?: boolean;
  /** What it comes to stands in its place, in chalk: beside it there is no room. */
  then?: number;
  /** A price that cannot be paid. */
  poor?: boolean;
  /** Turns: a robot that can go. */
  turns?: boolean;
  /** Where in the board the number stands: its changes fly off it. */
  of?: string;
  /** Which side what it is about to be stands on. */
  side?: 1 | -1;
  size?: string;
  className?: string;
  style?: CSSProperties;
  label?: string;
  children?: ReactNode;
}

const CHALK = <path d="M1.253 0.530A1.36 1.36 0 1 1 1.261 -0.508M-0.859 1.180A1.46 1.46 0 1 1 0.999 1.064M-0.617 -1.411A1.54 1.54 0 1 1 -0.224 1.524" />;
const written = (v: unknown): Number_ => (isUnsure(v) ? '?' : typeof v === 'number' || typeof v === 'string' ? v : '?');

export function Sign({ kind, n, next, gone = false, below, went = false, later = false, maybe = false, atMost = false, off, first, then, poor, turns, side = 1, size, className = '', style, label, children }: SignProps) {
  const changes = next !== undefined && (gone || isUnsure(next) || next !== n), most = atMost && !went;
  return (
    <span
      className={`clk-sign ${className}`} data-kind={kind} data-turns={turns ? '' : undefined} data-next={changes ? '' : undefined}
      style={size ? { ...style, fontSize: size } : style} role={label ? 'img' : undefined} aria-label={label ? `${label} ${written(n)}${changes && !went ? `, would be ${gone ? 0 : written(next)}${most ? ' or less' : ''}` : ''}` : undefined}
    >
      <span className="clk-front"><Plain kind={kind} n={written(then ?? n)} off={off} poor={poor} first={first} gone={gone && !changes} /></span>
      {then !== undefined && <svg className="clk-ring" viewBox="-1.8 -1.8 3.6 3.6">{CHALK}</svg>}
      {changes && (
        <span className="clk-will t-then" data-side={side} data-gone={gone ? '' : undefined} data-went={went ? '' : undefined}>
          {/* A workshop that comes down: "-18" in the ring was read as 18 to lose (the film report, 2026-12-29). By how much stands in the words for whoever points at it. */}
          {gone && below ? <svg className="clk-below" viewBox={VIEW}><circle r="1.22" fill="#1c1a22" /><Skull x="-.92" y="-.94" width="1.84" height="1.84" color={CREAM} /></svg>
            : <Plain kind={kind} n={most ? `≤${written(next)}` : written(next)} gone={gone} off={later} />}
          <svg className="clk-ring" viewBox="-1.8 -1.8 3.6 3.6">
            {later || maybe ? <circle r="1.46" pathLength="22" strokeDasharray="1.1 .9" />
              : CHALK}
          </svg>
        </span>
      )}
      {children}
    </span>
  );
}

/** What a card costs. What it will cost once the move at hand is made (`then`) stands in its place, in chalk: beside it there is another card. */
export function Price({ n, then, off, poor, size }: { n: number; then?: unknown; off?: boolean; /** There is not so much compute. */ poor?: boolean; size?: string }) {
  const other = typeof then === 'number' && then !== n ? then : null;
  return (
    <span className="clk-sign clk-price" data-kind="dial" data-then={other ?? undefined} style={size ? { fontSize: size } : undefined}>
      <span className="clk-front"><Plain kind="dial" n={other ?? n} off={other === null && off} poor={other === null && poor} ink={other === null ? undefined : other < n ? '#1f6b48' : '#b3300f'} /></span>
      {other !== null && <svg className="clk-ring" viewBox="-1.8 -1.8 3.6 3.6">{CHALK}</svg>}
    </span>
  );
}

/** What a sign on the wall or the bench is called, with its number, and what is told of it: the number too, for a digit is drawn here and no letter. */
export const says = (name: string, means: string) => ({ 'aria-label': name, 'data-say': `${name}. ${means}` });
/** Turns until overtime, and then what one takes: an alarm clock. The same dial without its bells is compute. */
export const Hours = ({ n }: { n: Number_ }) => (
  <span className="clk-hours">
    <svg viewBox="-1.5 -1.6 3 3" aria-hidden>
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`} stroke="#3e2a0a" strokeWidth=".09" strokeLinejoin="round">
          <path d="M.5 .8 1 1.28" strokeWidth=".3" /><path d="M.34-1.22A.62 .62 0 0 1 1.3-.52Z" fill="#c64a22" />
        </g>
      ))}
    </svg>
    <Sign kind="dial" n={n} />
  </span>
);

/** It stays exhausted next turn too, or a part of theirs holds it. */
export const Lock = (): ReactNode => (
  <svg className="clk-lock" viewBox="-10 -14 20 24" aria-hidden>
    <path d="M-5-3V-7A5 5 0 0 1 5-7V-3" fill="none" stroke="#1c1a22" strokeWidth="5" /><path d="M-5-3V-7A5 5 0 0 1 5-7V-3" fill="none" stroke="#fffaf0" strokeWidth="2.4" />
    <rect x="-8" y="-4" width="16" height="13" rx="2" fill="#fffaf0" stroke="#1c1a22" strokeWidth="1.6" /><path d="M0 0V5" stroke="#1c1a22" strokeWidth="2.6" />
  </svg>
);

/** So many cards in a hand, and in a deck. */
export const Papers = ({ n }: { n: number }) => <b className="clk-papers"><i /><i /><Count n={n} ink="#20292c" /></b>;
/** How many are left is of use when it goes to its end, and not before. */
export const Crate = ({ n, few = false }: { n: number; few?: boolean }) => <b className="clk-crate">{(!few || n <= FEW) && <Count n={n} ink="#fff3d8" />}</b>;
const FEW = 5;
const Count = ({ n, ink }: { n: number; ink: string }) => <svg viewBox="-1 -1 2 2"><Digits n={n} high={String(n).length > 1 ? 1 : 1.15} ink={ink} /></svg>;

/** A number that goes back to what it was by itself (`fades`) is seen to run down, one after another. Null: it does not. */
function useRunsDown(n: unknown, fades: boolean): number | null {
  const was = useRef(n), [at, setAt] = useState<number | null>(null), left = at !== null && typeof n === 'number' ? at - n : 0;
  useLayoutEffect(() => {
    const from = was.current;
    was.current = n;
    setAt(fades && typeof from === 'number' && !still() ? from : null);
    // Of the moment in which it changes, and no other.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  useEffect(() => {
    if (at === null) return;
    const timer = setTimeout(() => setAt(left > 1 ? at - 1 : null), Math.min(150, 600 / Math.max(1, left)));
    return () => clearTimeout(timer);
  }, [at, left]);
  return at;
}

/** A sign that reads its number off the board by its path. What the move under the pointer or the fight will make of it stands beside it in
 * chalk until that has come, and then the change flies off it: `late` ms after the beat began, and the board changes `holds` ms before. */
export function Live({ of, n, next, gone = false, good, late = 0, holds = 0, fades = false, tight = false, ...rest }: SignProps & { of: string; /** Somebody stands close beside it: what it will be stands in its place. In a full row the rings lay on the neighbours' numbers (a new player, 2026-12-29). */ tight?: boolean; good?: 'up' | 'down'; late?: number; holds?: number; /** It is less this moment, and nobody took it (`fades.ts`). */ fades?: boolean }) {
  const { bind, preview, lands } = usePlay();
  const change = preview?.change(of), to = next !== undefined ? next : change ? change.to : undefined;
  const { now, then, went } = useArrival(n, to === undefined || (to === n && !gone) ? null : { to, gone }, lands === null ? null : holds), runs = useRunsDown(n, fades), will = runs === null ? then ?? went : null;
  const ref = bind(`stat:${of}`);
  const own = useCallback((el: HTMLElement | null) => ref(el), [ref]);
  return (
    <span ref={own} className="clk-live" data-good={good} data-late={late || undefined} data-above={of.endsWith('.workshop') ? undefined : ''} data-fades={fades ? '' : undefined} data-runs={runs === null ? undefined : ''}>
      {tight && then && will ? <Sign {...rest} n={now} then={will.gone ? 0 : (written(will.to) as number)} gone={will.gone} /> : <Sign {...rest} n={runs ?? now} next={will?.to} gone={will?.gone} went={!then} />}
    </span>
  );
}
