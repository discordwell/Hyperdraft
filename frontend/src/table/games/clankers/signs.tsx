/**
 * The hall's own numbers. One form each: a saw blade is power, a hex nut is body, a brass dial is compute. What has not
 * happened yet stands in a chalk ring, with the number of now struck out behind it.
 *
 * A sign is sized by its `font-size`: one em is its radius.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { usePlay } from '../../kit';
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
  '-': 'M1 5H5',
  '?': 'M1 3Q1 1 3 1Q5 1 5 3Q5 4.2 3.8 5Q3 5.5 3 6.8M3 8.2V9.8',
};
const WIDE: Record<string, number> = { 1: 4.9, '+': 5.6, '-': 5.6 };

export function Digits({ n, high, ink, thick = 1.95 }: { n: number | string; high: number; ink: string; thick?: number }) {
  const text = String(n), k = high / 10;
  const wide = [...text].reduce((sum, c) => sum + (WIDE[c] ?? 6.4), 0) - 0.5;
  let x = 0;
  return (
    <g transform={`translate(${(-wide * k) / 2} ${-high / 2}) scale(${k})`} fill="none" stroke={ink} strokeWidth={thick}>
      {[...text].map((c, i) => {
        const at = x;
        x += WIDE[c] ?? 6.4;
        return <path key={i} d={CUT[c]} transform={`translate(${at} 0)`} />;
      })}
    </g>
  );
}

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
<linearGradient id="clk-brass" x1="-1" y1="-1" x2="1" y2="1" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#f3d48a"/><stop offset=".5" stop-color="#b98a2e"/><stop offset="1" stop-color="#6f4c12"/></linearGradient>
<radialGradient id="clk-glass" cx="-.2" cy="-.3" r="1.2" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#efe3c6"/></radialGradient>
<radialGradient id="clk-glass-off" cx="-.2" cy="-.3" r="1.2" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#d3cdbd"/><stop offset="1" stop-color="#b7b1a2"/></radialGradient>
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
const tall = (n: Number_, one: number, more: number) => (String(n).length > 1 ? more : one);

/** One sign, plain. A blade turns under its number; a nut that is `gone` is cracked in two. */
function Plain({ kind, n, off = false, gone = false }: { kind: SignKind; n: Number_; off?: boolean; gone?: boolean }) {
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
    if (gone) {
      return (
        <svg viewBox={VIEW}>
          {[-1, 1].map((side) => (
            <g key={side} transform={`translate(${side * 0.2} ${side * 0.08}) rotate(${side < 0 ? -10 : 12})`}>
              <path d={side < 0 ? 'M-1.12 0-.56-.97H-.02L.14-.5-.14-.1.1.35-.04.97H-.56Z' : 'M1.12 0 .56-.97H.02L.18-.5-.1-.1.14.35 0 .97H.56Z'} fill="url(#clk-nut)" stroke="#0f2536" strokeWidth=".06" />
              <path d={side < 0 ? 'M-.02-.97.14-.5-.14-.1.1.35-.04.97' : 'M.02-.97.18-.5-.1-.1.14.35 0 .97'} fill="none" stroke="#ffd9b0" strokeWidth=".08" />
            </g>
          ))}
        </svg>
      );
    }
    return (
      <svg viewBox={VIEW}>
        <path d={HEX} fill="url(#clk-nut)" stroke="#0f2536" strokeWidth=".07" />
        <path d={HEX_IN} fill="none" stroke="rgba(214,236,250,.5)" strokeWidth=".05" strokeDasharray="2.7 9" strokeDashoffset="-2.7" />
        <Digits n={n} high={tall(n, 1.12, 0.98)} ink={CREAM} />
      </svg>
    );
  }
  return (
    <svg viewBox={VIEW}>
      <circle r="1.08" fill="url(#clk-brass)" stroke="#3e2a0a" strokeWidth=".04" />
      <circle r=".88" fill={`url(#clk-glass${off ? '-off' : ''})`} />
      <path d={TICKS} stroke="rgba(50,44,34,.55)" strokeWidth=".06" />
      <Digits n={n} high={tall(n, 1.04, 0.9)} ink={off ? '#77736a' : '#20292c'} />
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
  off?: boolean;
  /** Turns: a robot that can go. */
  turns?: boolean;
  /** Where in the board the number stands: its changes fly off it. */
  of?: string;
  /** Which side the struck number drops to. */
  side?: 1 | -1;
  size?: string;
  className?: string;
  style?: CSSProperties;
  label?: string;
  children?: ReactNode;
}

const written = (v: unknown): Number_ => (isUnsure(v) ? '?' : typeof v === 'number' || typeof v === 'string' ? v : '?');

export function Sign({ kind, n, next, gone = false, off, turns, side = 1, size, className = '', style, label, children }: SignProps) {
  const changes = next !== undefined && (gone || isUnsure(next) || next !== n);
  return (
    <span
      className={`clk-sign ${className}`} data-kind={kind} data-turns={turns ? '' : undefined} data-next={changes ? '' : undefined}
      style={size ? { ...style, fontSize: size } : style} role={label ? 'img' : undefined} aria-label={label ? `${label} ${written(n)}${changes ? `, would be ${gone ? 0 : written(next)}` : ''}` : undefined}
    >
      {changes && (
        <>
          <span className="clk-was" data-side={side}>
            <Plain kind={kind} n={written(n)} />
            <svg viewBox={VIEW}><path d="M-1 .85 1-.85" stroke="#fffaf0" strokeWidth=".24" strokeLinecap="round" /><path d="M-1 .85 1-.85" stroke="#1c1a22" strokeWidth=".13" strokeLinecap="round" /></svg>
          </span>
          <svg className="clk-ring t-then" viewBox="-1.8 -1.8 3.6 3.6">
            <path d="M1.253 0.530A1.36 1.36 0 1 1 1.261 -0.508M-0.859 1.180A1.46 1.46 0 1 1 0.999 1.064M-0.617 -1.411A1.54 1.54 0 1 1 -0.224 1.524" />
          </svg>
        </>
      )}
      <span className="clk-front"><Plain kind={kind} n={changes ? written(next) : written(n)} off={off} gone={gone} /></span>
      {children}
    </span>
  );
}

/** A number as it is seen: one that a blow changes stays what it was for `late` ms, until the blow is there. */
function useArrived(n: unknown, late: number): unknown {
  const shown = useRef(n);
  const [, arrive] = useState(0);
  useEffect(() => {
    if (!late || shown.current === n) {
      shown.current = n;
      return;
    }
    const timer = setTimeout(() => {
      shown.current = n;
      arrive((k) => k + 1);
    }, late);
    return () => clearTimeout(timer);
  }, [n, late]);
  return late ? shown.current : n;
}

/** A sign that reads its number off the board by its path: a previewed move shows in chalk, and a change flies off it. */
export function Live({ of, n, next, good, late = 0, ...rest }: SignProps & { of: string; good?: 'up' | 'down'; late?: number }) {
  const { bind, preview } = usePlay();
  const change = preview?.change(of);
  const seen = useArrived(n, late);
  const ref = bind(`stat:${of}`);
  const own = useCallback((el: HTMLElement | null) => ref(el), [ref]);
  return (
    <span ref={own} className="clk-live" data-good={good} data-late={late || undefined}>
      <Sign {...rest} n={seen} next={next !== undefined ? next : change ? change.to : undefined} />
    </span>
  );
}
