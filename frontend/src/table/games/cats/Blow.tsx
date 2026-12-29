/** What is seen where a cat strikes: each cat has a mark and a word of its own, over the breed's way of fighting. */
import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { moves } from './act';
import { Drawing } from './Drawn';
import type { Bout } from './fight';
import type { Layout } from './layout';
import { knockedOff } from './scene';
import { Tag } from './Signs';
import { Z } from './Stage';

const ring = (n: number, draw: (x: number, y: number, i: number) => ReactNode, r = 62, from = 0) =>
  Array.from({ length: n }, (_, i) => { const a = from + (i / n) * Math.PI * 2; return draw(Math.cos(a) * r, Math.sin(a) * r, i); });
const Bits = ({ d, n, r, turn = 0 }: { d: string; n: number; r?: number; turn?: number }) => <>{ring(n, (x, y, i) => <path key={i} d={d} transform={`translate(${x} ${y}) rotate(${turn + i * (360 / n)}) scale(${0.8 + (i % 3) * 0.22})`} />, r, turn / 57)}</>;
const Claws = ({ n, turn = 0 }: { n: number; turn?: number }) => (
  <g transform={`rotate(${18 + turn})`}>{Array.from({ length: n }, (_, i) => <path key={i} d="M4 -88Q26 -10 -10 88Q-2 -6 4 -88Z" transform={`translate(${(i - (n - 1) / 2) * 27} ${Math.abs(i - (n - 1) / 2) * 9})`} />)}</g>
);
const Paw = ({ x = 0, y = 0, turn = 0, size = 1 }: { x?: number; y?: number; turn?: number; size?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
    <path d="M0 -6C30 -6 46 22 38 42C30 58 14 46 0 46S-30 58 -38 42C-46 22 -30 -6 0 -6Z" />
    {[[-42, -14, -24], [-17, -38, -8], [17, -38, 8], [42, -14, 24]].map(([a, b, t]) => <ellipse key={a} cx={a} cy={b} rx="13" ry="18" transform={`rotate(${t} ${a} ${b})`} />)}
  </g>
);
const jag = (n: number, up: number) => `M-84 ${-up * 78}${Array.from({ length: n }, (_, i) => `L${-84 + ((i + 0.5) * 168) / n} ${-up * 12}L${-84 + ((i + 1) * 168) / n} ${-up * 78}`).join('')}Q0 ${-up * 122} -84 ${-up * 78}Z`;

const MARKS = {
  claws: <Claws n={3} />,
  shreds: <Claws n={5} />,
  cross: <><Claws n={2} /><Claws n={2} turn={62} /></>,
  paw: <Paw size={1.35} y={-4} />,
  paws: <><Paw x={-46} y={20} turn={-14} /><Paw x={46} y={-16} turn={12} /></>,
  thump: <path d={`M${ring(22, (x, y, i) => `${(x * (i % 2 ? 0.94 : 1.5)).toFixed(1)} ${(y * (i % 2 ? 0.94 : 1.5)).toFixed(1)}`).join('L')}Z`} />,
  fluff: <>{ring(8, (x, y, i) => <circle key={i} cx={x} cy={y} r={27 + (i % 3) * 7} />, 52)}<circle r="48" /></>,
  waves: <g fill="none" strokeWidth="13" strokeLinecap="round" style={{ stroke: 'var(--ink)' }}>{[34, 62, 90].map((r) => <path key={r} d={`M${-r * 0.72} ${-r * 0.72}A${r} ${r} 0 0 0 ${-r * 0.72} ${r * 0.72}M${r * 0.72} ${-r * 0.72}A${r} ${r} 0 0 1 ${r * 0.72} ${r * 0.72}`} />)}</g>,
  sleep: <>{[[-58, 34, 0.8], [-6, -6, 1.1], [58, -56, 1.5]].map(([x, y, k]) => <path key={x} d="M-20 -24H20V-14L-4 14H20V24H-20V14L4 -14H-20Z" transform={`translate(${x} ${y}) scale(${k}) rotate(-8)`} />)}</>,
  bite: <><path d={jag(5, 1)} /><path d={jag(5, -1)} /></>,
  tooth: <path d="M-34 -84Q0 -104 34 -84Q30 -8 0 66Q-30 -8 -34 -84Z" />,
  splat: <><path d="M-60 -20C-80 -60 -30 -84 -6 -58C14 -96 66 -70 54 -32C96 -20 84 34 48 34C44 76 -8 84 -20 48C-62 66 -92 12 -60 -20Z" /><circle cx="86" cy="58" r="13" /><circle cx="-84" cy="64" r="10" /><circle cx="84" cy="-66" r="9" /></>,
  stars: <Bits n={5} r={64} d="M0 -30L8 -9L30 -8L13 6L19 28L0 15L-19 28L-13 6L-30 -8L-8 -9Z" />,
  glints: <Bits n={6} r={66} d="M0 -34Q4 -4 28 0Q4 4 0 34Q-4 4 -28 0Q-4 -4 0 -34Z" />,
  notes: <>{[[-52, 20], [8, -18], [62, 14]].map(([x, y], i) => <path key={x} d="M-4 26A15 11 -20 1 1 6 16V-40L36 -48V-30L14 -24V20A15 12 -20 0 1 -4 26Z" transform={`translate(${x} ${y}) rotate(${i * 9 - 8})`} />)}</>,
  feathers: <Bits n={7} r={58} turn={20} d="M0 -34C20 -18 16 16 0 34C-16 16 -20 -18 0 -34Z" />,
  crumbs: <Bits n={11} r={66} d="M-9 -7Q2 -15 10 -6Q14 6 3 10Q-12 11 -9 -7Z" />,
  smoke: <g fill="none" strokeWidth="15" strokeLinecap="round" style={{ stroke: 'var(--ink)' }}><path d="M-84 34C-40 60 -10 20 -36 2C-56 -10 -72 14 -52 22M8 60C70 50 84 -6 44 -18C16 -26 6 8 30 14M-20 -40C0 -80 50 -80 62 -58" /></g>,
  eye: <><path d="M-94 0Q0 -84 94 0Q0 84 -94 0Z" /><circle r="34" fill="#2a2236" /><circle cx="-11" cy="-12" r="10" fill="#fff" /></>,
  moon: <path d="M34 -84A88 88 0 1 0 84 40A72 72 0 0 1 34 -84Z" />,
  dark: <><circle r="66" /><g fill="none" strokeWidth="9" strokeLinecap="round" style={{ stroke: 'var(--ink)' }}>{ring(12, (x, y, i) => <path key={i} d={`M${x * 1.3} ${y * 1.3}L${x * 1.68} ${y * 1.68}`} />)}</g></>,
  twice: <><Paw x={-40} size={1.05} /><g opacity=".55"><Paw x={44} y={-12} size={1.05} /></g></>,
} as const;

/** mark, word, colour of the mark */
const BLOWS: Record<string, [mark: keyof typeof MARKS, word: string, ink: string]> = {
  bartholomew: ['sleep', 'Zzz', '#a9bdf0'], brigadier: ['stars', 'Hup!', '#e04b72'], landlord: ['paw', 'Rent!', '#f0c758'], whiskers: ['paw', 'Ahem.', '#f7efe0'],
  primadonna: ['notes', 'Laaa!', '#f08ab0'], duchess: ['paw', 'Shoo!', '#b48ad8'], mittens: ['paws', 'Mine.', '#fff6e4'], crumpet: ['thump', 'Sit.', '#f2c98a'],
  tufts: ['feathers', 'Hmpf.', '#e8e2d2'], tabitha: ['glints', 'Prrr', '#ffd978'], pomf: ['fluff', 'Pomf!', '#fbe3ec'], snuggles: ['stars', 'Dinner!', '#9cc044'],
  biscuit: ['paws', 'Knead, knead', '#ffe9bf'], ottoman: ['thump', 'Oof', '#a8516a'], pillow: ['feathers', 'How dare you!', '#ffffff'], loafington: ['fluff', 'Loaf.', '#e8c48c'],
  cinnamon: ['crumbs', 'Nom', '#c9834a'], doctor: ['sleep', 'Shhh', '#d8e6f2'], marshmallow: ['fluff', 'Squish', '#ffffff'], toby: ['thump', 'THUD', '#9aa6c0'],
  carnage: ['shreds', 'RRRIP', '#c93654'], stranger: ['waves', 'MRROWWW', '#f0a24a'], eclipse: ['dark', 'Dim.', '#2a2236'], kevin: ['waves', 'KEVIN!', '#ff8a3c'],
  earl: ['crumbs', 'Pardon me', '#b89a6a'], eduardo: ['tooth', 'CHOMP', '#fffbe9'], mayhem: ['claws', 'Mayhem!', '#ff8a3c'], hairball: ['splat', 'HRRRK', '#9a9a52'],
  phantom: ['smoke', 'Boo', '#c4c9e2'], garyjunior: ['eye', 'I see you', '#ffe27a'], unobserved: ['smoke', '…', '#5b5486'], inkblot: ['splat', 'Plop', '#2c2850'],
  twin: ['twice', 'Hello. Hello.', '#cfc6ee'], knives: ['cross', 'Snikt', '#eef1fa'], dinners: ['bite', 'Seconds!', '#fffbe9'], pancake: ['moon', '3 a.m.!', '#ffe27a'],
  delilah: ['claws', 'MINE!', '#e04b72'], burglar: ['glints', 'Yoink', '#bfe3ef'], whispertoes: ['bite', '…gnaw', '#e6f2d8'], shadowloaf: ['dark', 'Loaf.', '#3a3064'],
};

/** What a cat says when it strikes, and on the door to whoever presses it. */
export const wordOf = (key: string): string | undefined => BLOWS[key]?.[1];

/** It is there with the contact and stands as long as the blow is held; the word comes out of it and is read a little longer. */
export function Blow({ of, bout, hard, u, over, style }: { of: string; bout: Bout; hard: number; u: number; over: number; style: CSSProperties }) {
  const [mark, word, ink] = BLOWS[of] ?? BLOWS.tabitha, size = 250 * u, big = 0.56 + 0.4 * hard, own = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const at = bout.hits[bout.hits.length - 1], left = bout.ms - at, k = (ms: number) => Math.min(1, ms / left), [svg, b] = own.current?.children ?? [], when = { delay: at, fill: 'both' as const };
    const s = (n: number) => `scale(${(n * big).toFixed(3)})`, w = (up: number, n: number, turn: number) => `translateY(${up}%) ${s(n)} rotate(${turn}deg)`;
    const runs = [
      moves(svg, [{ transform: `${s(0.55)} rotate(-14deg)`, opacity: 0 }, { transform: s(1.22), opacity: 1, offset: k(20) }, { transform: s(1.16), opacity: 1, offset: k(bout.hold * 1.2) }, { transform: s(1.24), opacity: 0.6, offset: k(bout.hold * 3) }, { transform: s(1.36), opacity: 0, offset: k(bout.hold * 5) }, { transform: s(1.36), opacity: 0 }], left, when),
      moves(b, [{ transform: w(10, 0.4, -10), opacity: 0 }, { transform: w(10, 0.4, -10), opacity: 0, offset: k(bout.hold * 0.6), easing: 'cubic-bezier(.2,.8,.3,1)' }, { transform: w(-155, 1.22, -7), opacity: 1, offset: k(bout.hold * 2.4) }, { transform: w(-140, 1, -5), opacity: 1, offset: k(bout.hold * 4) }, { transform: w(-144, 1, -5), opacity: 1, offset: 0.86 }, { transform: w(-172, 1, -5), opacity: 0 }], left, when),
    ];
    return () => runs.forEach((run) => run?.cancel());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bout]);
  return (
    <span ref={own} className="cats-blow" data-mark={mark} style={{ ...style, '--ink': ink } as CSSProperties} aria-hidden>
      <svg viewBox="-125 -125 250 250" width={size} height={size} fill={ink} style={{ zIndex: over }}>{MARKS[mark]}</svg>
      <b style={{ fontSize: (word.length > 9 ? 34 : 46) * u, zIndex: Z.raised }}>{word}</b>
    </span>
  );
}

/** The number of the one that is beaten, broken, on its way from the collar to the sill. */
export function Knocked({ n, bout, hard, way, r, down, at, style }: { n: number; bout: Bout; hard: number; way: number; r: number; /** From the collar to where it lies, px. */ down: number; at: Layout; style: CSSProperties }) {
  const own = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (own.current) knockedOff(own.current, way, down, hard, bout.ms - bout.hits[bout.hits.length - 1], at);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <span ref={own} className="cats-at cats-knocked" style={style} aria-hidden><Tag r={r} lost>{n}</Tag></span>;
}

/** Two Scrappy cats, or one and what it has caught, in a cloud of dust that gives with every hit in it. */
export function Cloud({ bout, u, style }: { bout: Bout; u: number; style: CSSProperties }) {
  const own = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const [first] = bout.hits, last = bout.hits[bout.hits.length - 1], from = first * 0.84, ends = last + bout.hold * 3.4, k = (ms: number) => (ms - from) / (ends - from);
    const hits = bout.hits.flatMap((ms, i) => [{ transform: `scale(${1.02 + 0.05 * i}) rotate(${i % 2 ? 9 : -9}deg)`, opacity: 1, offset: k(ms) }, { transform: `scale(${1.2 + 0.08 * i}) rotate(${i % 2 ? 4 : -4}deg)`, opacity: 1, offset: k(ms + 45 * (bout.ms / 1365)) }]);
    const run = moves(own.current, [{ transform: 'scale(.3)', opacity: 0 }, ...hits, { transform: 'scale(1.7) rotate(6deg)', opacity: 0 }], ends - from, { delay: from, fill: 'both' });
    return () => run?.cancel();
  }, [bout]);
  return <span ref={own} className="cats-at cats-cloud" style={style}><Drawing name="dust" u={u} /></span>;
}
