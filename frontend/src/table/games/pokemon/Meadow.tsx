/**
 * The meadow: where a match is played while no Stadium is in play. A valley under mountains, a lake where the sun goes down,
 * a tree line, and tall grass at the near edge with a hare in it. The light grows late as Prize cards are taken (`--late`,
 * 0 to 1); the grass gives way when a blow lands or a Pokémon is laid down (`Stir`). Drawn on the 1728 by 894 sheet of `scenes.tsx`.
 */
import { usePainted } from './places';
import { memo, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { usePlay } from '../../kit';
import { holds, weight } from './Fx';
import { still } from './strikes';
import type { PkBeat, PokemonBoard } from './types';

/** The same number for the same two numbers, 0 to 1. */
const any = (i: number, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const r = Math.round;

const PEAKS: [number, number, number][] = [[-10, 176, 250], [250, 128, 300], [470, 190, 210], [1180, 184, 220], [1420, 118, 310], [1690, 170, 250]];
const NEARER: [number, number, number][] = [[110, 216, 260], [380, 222, 240], [640, 246, 200], [1060, 240, 210], [1300, 212, 250], [1580, 218, 270]];
const rises = (all: [number, number, number][]) => all.map(([x, y, w]) => `M${x - w} 322L${r(x - w * 0.42)} ${r(y + (322 - y) * 0.5)}L${r(x - w * 0.3)} ${r(y + (322 - y) * 0.42)}L${x} ${y}L${r(x + w * 0.24)} ${r(y + (322 - y) * 0.34)}L${r(x + w * 0.4)} ${r(y + (322 - y) * 0.42)}L${x + w} 322Z`).join('');
const shades = (all: [number, number, number][]) => all.map(([x, y, w]) => { const h = 322 - y; return `M${x} ${y}L${r(x + w * 0.24)} ${r(y + h * 0.34)}L${r(x + w * 0.4)} ${r(y + h * 0.42)}L${x + w} 322H${r(x + w * 0.16)}L${r(x + w * 0.2)} ${r(y + h * 0.7)}L${r(x - w * 0.02)} ${r(y + h * 0.46)}L${r(x + w * 0.07)} ${r(y + h * 0.22)}Z`; }).join('');
const snows = (all: [number, number, number][]) => all.map(([x, y, w]) => { const h = 322 - y; return `M${x} ${y}L${r(x - w * 0.16)} ${r(y + h * 0.23)}l${r(w * 0.07)} ${r(-h * 0.03)}l${r(w * 0.04)} ${r(h * 0.09)}l${r(w * 0.07)} ${r(-h * 0.1)}l${r(w * 0.06)} ${r(h * 0.08)}l${r(w * 0.1)} ${r(-h * 0.03)}Z`; }).join('');

const Round = ({ x, y, s, k = 0 }: { x: number; y: number; s: number; k?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k % 2 ? -s : s} ${s})`}>
    <ellipse cx="6" cy="1" rx="46" ry="7" fill="#3f7a4a" opacity=".35" />
    <path d="M-6 0C-4-16-5-26-7-38h14C5-26 5-14 8 0Z" fill="#8a6b52" /><path d="M2 0C2-14 3-26 3-38h4C5-26 5-14 8 0Z" fill="#6a4f3e" />
    <path d="M-40-40c-16-10-12-34 4-38 0-22 22-34 40-24 18-8 38 4 38 24 18 8 16 34-2 38-8 12-28 12-38 4-12 10-34 8-42-4Z" fill={['#5d9a62', '#548f60', '#68a35f'][k % 3]} />
    <path d="M-40-52c-6-12-2-24 8-26 2-20 22-28 36-18 12-6 24-2 30 8-14-4-24 0-30 10-12-6-26-2-30 12-8-2-14 4-14 14Z" fill={['#7db673', '#72ab6f', '#8abd70'][k % 3]} />
    <path d="M-24-84c4-10 16-14 26-8-8 0-14 4-16 10ZM12-92c8-4 18 0 22 6-8-2-14-2-18 0Z" fill="#a9d28c" />
  </g>
);
const Fir = ({ x, y, s, k = 0 }: { x: number; y: number; s: number; k?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx="6" cy="1" rx="30" ry="5" fill="#3f7a4a" opacity=".35" /><path d="M-4-14h8V0h-8Z" fill="#77594a" />
    <path d="M0-128 18-92 11-94 27-60 18-62 36-24C16-14-16-14-36-24L-18-62-27-60-11-94-18-92Z" fill={k % 2 ? '#3f7f63' : '#488a63'} />
    <path d="M0-128-18-92-11-94-27-60-18-62-36-24c10 5 20 7 30 8C-14-34-8-46-6-58-12-60-6-76-5-92-6-100-2-116 0-128Z" fill={k % 2 ? '#63a077' : '#6ca975'} />
  </g>
);

/** Along the wood's edge: high at the sides, open in the middle, where the lake is. */
const WOOD = Array.from({ length: 46 }, (_, i) => {
  const x = -30 + i * 39.5 + (any(i) - 0.5) * 30, side = Math.min(1, Math.abs(x - 864) / 800);
  return { x: r(x), y: r(326 + side * side * 26 + any(i, 1) * 9), s: +(0.36 + side ** 1.7 * 0.95 + any(i, 2) * 0.16).toFixed(2), fir: any(i, 3) > 0.58, k: i };
}).filter((t) => Math.abs(t.x - 868) > 96).sort((a, b) => a.y - b.y);

/** The left and the right edge of the court at a height of the sheet. */
const edge = (y: number) => 352 - ((y - 392) * 324) / 508;
/** Out on the grass, not on the court; the nearer, the larger. */
const strewn = (n: number, k: number) => Array.from({ length: n }, (_, i) => {
  const y = 352 + any(i, k) ** 1.6 * 500, drift = any(Math.floor(i / 7), k + 9), out = Math.max(30, edge(y) - 14);
  const x = i % 2 ? out * Math.min(1, drift * 0.9 + any(i, k + 2) * 0.22) : 1728 - out * Math.min(1, drift * 0.9 + any(i, k + 3) * 0.22);
  return { x: r(x), y: r(y), s: 0.45 + ((y - 352) / 500) * 1.15 };
});
const TUFTS = strewn(90, 4).map(({ x, y, s }) => `M${x} ${y}q${r(-3 * s)} ${r(-9 * s)} ${r(-9 * s)} ${r(-13 * s)}M${x} ${y}q${r(s)} ${r(-10 * s)} ${r(-s)} ${r(-18 * s)}M${x} ${y}q${r(3 * s)} ${r(-8 * s)} ${r(10 * s)} ${r(-12 * s)}`).join('');
const Blooms = ({ k, n, colour }: { k: number; n: number; colour: string }) => <g fill={colour}>{strewn(n, k).map(({ x, y, s }, i) => <ellipse key={i} cx={x} cy={y} rx={+(3.6 * s).toFixed(1)} ry={+(2.7 * s).toFixed(1)} />)}</g>;

/** Everything that stands: mountains, hills, wood, ground and court. */
/** The painted valley (its sky is cut out, for ours moves), or the drawn one until it is there. Both lie so that the wood stands at 340 of the sheet. */
export function Land({ court }: { court: ReactNode }) {
  const painted = usePainted('');
  if (!painted) return <Drawn court={court} />;
  return <><image href={painted.at} preserveAspectRatio="none" {...(painted.tall ? { x: 611, y: 34, width: 506, height: 899 } : { x: -5, y: -71, width: 1738, height: 979 })} />{court}</>;
}
const Drawn = ({ court }: { court: ReactNode }) => (
  <>
    <defs>
      <linearGradient id="pk-l-far" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="110" y2="310"><stop offset="0" stopColor="#8fb4cf" /><stop offset="1" stopColor="#d6e9ea" /></linearGradient>
      <linearGradient id="pk-l-near" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="205" y2="320"><stop offset="0" stopColor="#84b2b4" /><stop offset="1" stopColor="#bfdccb" /></linearGradient>
      <linearGradient id="pk-l-ground" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#d2ea9f" /><stop offset=".14" stopColor="#b4d987" /><stop offset=".5" stopColor="#8fc474" /><stop offset="1" stopColor="#68a660" /></linearGradient>
      <linearGradient id="pk-l-lake" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#a9d8e6" /><stop offset=".5" stopColor="#eafaf6" /><stop offset="1" stopColor="#a9d8e6" /></linearGradient>
    </defs>
    <path d={rises(PEAKS)} fill="url(#pk-l-far)" /><path d={shades(PEAKS)} fill="#6f97b8" opacity=".28" /><path d={snows(PEAKS)} fill="#fff" opacity=".9" />
    <path d={rises(NEARER)} fill="url(#pk-l-near)" /><path d={shades(NEARER)} fill="#4f8790" opacity=".22" />
    {/* the hills, each a shade nearer */}
    <path d="M-20 340V268c120-34 250-32 372-4s214 26 330 10c70 8 120 20 182 21 66-2 130-18 214-26 150-14 240 22 360 2s200-26 310-4v80Z" fill="#b4d8b0" />
    <path d="M-20 340v-46c150-34 290-26 420-8s250 6 372 18h200c90-14 190-22 316-16s268-34 460-4v60Z" fill="#9ccb95" />
    <path d="M60 296c70-20 150-22 230-14-50 12-150 20-230 14ZM1330 294c80-22 190-20 260-8-80 14-190 18-260 8ZM520 298c50-10 110-10 150-3-40 8-110 10-150 3Z" fill="#c9e2a0" opacity=".8" />
    <path d="M176 292c30 4 60-2 92-6M1390 288c40 6 90 2 140-6" stroke="#8abf83" strokeWidth="3" fill="none" />
    <path d="M766 316c-4-12 40-20 98-20s106 8 100 20Z" fill="url(#pk-l-lake)" /><path d="M800 307h52M880 303h40M838 312h66" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".9" />
    <g fill="#79b07e">{[[590, 294], [612, 292], [636, 296], [700, 303], [1010, 300], [1032, 297], [1056, 300], [1120, 292]].map(([x, y]) => <path key={x} d={`M${x - 12} ${y}c-4-18 28-18 24 0Z`} />)}</g>
    {/* somebody lives here */}
    <g transform="translate(662 306)"><path d="M-16-14H18V4h-34Z" fill="#fbf3e4" /><path d="M6-14h12V4H6Z" fill="#e2d3bf" /><path d="M-21-13-9-28H12L23-13Z" fill="#c56f58" /><path d="M8-34h6v12H8Z" fill="#a4806c" /><path d="M-10-8h7v7h-7Z" fill="#7aa9bd" /><path d="M9-8h6V4H9Z" fill="#8a6248" /></g>
    <path d="M-20 346c200-34 420-30 640-34 90 2 160 6 246 6s170-6 250-8c220 2 430 0 650 36v560H-20Z" fill="url(#pk-l-ground)" />
    <path d="M664 312c10 12 52 10 56 22s-60 14-46 28 92 10 96 28" stroke="#ead9ae" strokeWidth="6" fill="none" strokeLinecap="round" opacity=".85" />
    <path d="M-20 420c120-40 210-20 330-44-20 60-180 110-330 120ZM1748 440c-130-50-220-30-340-62 40 66 190 116 340 128ZM-20 640c70-30 130-20 190-50-20 80-110 130-190 140ZM1748 660c-60-26-120-24-190-56 20 90 100 130 190 144Z" fill="#6fae66" opacity=".32" />
    <g>{WOOD.map(({ fir, ...t }) => (fir ? <Fir key={t.x} {...t} /> : <Round key={t.x} {...t} />))}</g>
    <g fill="#fff" opacity=".1"><path d="M352 392 28 900h239l207-508ZM596 392 507 900h239l57-508ZM840 392l145 508h239L1048 392ZM1170 392l293 508h237L1376 392Z" /></g>
    <path d={TUFTS} stroke="#5f9f5a" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity=".75" />
    <Blooms k={21} n={70} colour="#fffdf2" /><Blooms k={33} n={54} colour="#ffe08a" /><Blooms k={47} n={40} colour="#f3a9b4" />
    {court}
  </>
);

/** What the late light adds: the glow over the hills, the long shadows of the wood, a lamp in the window. */
const LAMP = { drawn: [655, 301], wide: [646, 261], tall: [808, 293] } as const;
const Late = () => {
  const painted = usePainted(''), [x, y] = LAMP[painted ? (painted.tall ? 'tall' : 'wide') : 'drawn'];
  return (
  <svg className="pk-m-late" viewBox="0 100 1728 794" preserveAspectRatio="none" aria-hidden>
    <defs>
      <linearGradient id="pk-l-late" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="100" y2="894"><stop offset="0" stopColor="#ff9f7e" stopOpacity="0" /><stop offset=".19" stopColor="#ff9a5c" stopOpacity=".3" /><stop offset=".3" stopColor="#ffb04e" stopOpacity=".46" /><stop offset=".5" stopColor="#f0a043" stopOpacity=".3" /><stop offset=".74" stopColor="#8f8f42" stopOpacity=".2" /><stop offset="1" stopColor="#1f3f4c" stopOpacity=".5" /></linearGradient>
      <radialGradient id="pk-l-low" gradientUnits="userSpaceOnUse" cx="864" cy="300" r="620" gradientTransform="matrix(1 0 0 .42 0 174)"><stop offset="0" stopColor="#ffe9a4" stopOpacity=".55" /><stop offset=".4" stopColor="#ffd07a" stopOpacity=".28" /><stop offset="1" stopColor="#ffd487" stopOpacity="0" /></radialGradient>
      <linearGradient id="pk-l-long" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="330" y2="560"><stop offset="0" stopColor="#3c4f52" stopOpacity=".36" /><stop offset="1" stopColor="#3c4a5e" stopOpacity="0" /></linearGradient>
    </defs>
    <rect y="100" width="1728" height="794" fill="url(#pk-l-late)" /><rect y="100" width="1728" height="794" fill="url(#pk-l-low)" />
    {!painted && <path d={WOOD.map(({ x, y, s }) => { const go = (x - 864) * 0.42 * (0.4 + s * 0.5), long = 60 + 150 * s; return `M${r(x - 9 * s)} ${y}L${r(x + go - 40 * s)} ${r(y + long)}h${r(80 * s)}L${r(x + 9 * s)} ${y}Z`; }).join('')} fill="url(#pk-l-long)" />}
    <circle cx={x} cy={y} r="26" fill="#ffe9a0" opacity=".45" /><path d={`M${x - 3} ${y - 3}h7v7h-7Z`} fill="#fff3b8" />
    {!painted && <path d="M800 307h52M880 303h40M838 312h66" stroke="#fff6cf" strokeWidth="3" strokeLinecap="round" />}
  </svg>
  );
};

// ---- the near edge
const CLUMPS = 10, WIDE = 1728 / CLUMPS;
/** How high the grass stands along the edge: tall at both sides, low before the hand. */
const tall = (x: number) => 60 + 122 * Math.min(1, Math.max(0, Math.abs(x - 800) - 330) / 480) ** 1.3;
const blade = (x: number, h: number, lean: number, w: number) => `M${r(x - w)} 200Q${r(x - w * 0.5 + lean * 0.25)} ${r(200 - h * 0.55)} ${r(x + lean)} ${r(200 - h)}Q${r(x + w * 0.6 + lean * 0.3)} ${r(200 - h * 0.5)} ${r(x + w)} 200Z`;
const clump = (n: number, row: number) => {
  const by: string[] = ['', '', ''], heads: { x: number; y: number; k: number }[] = [];
  for (let i = 0; i < 26; i++) {
    const at = (i / 26) * (WIDE + 30) - 15, key = n * 40 + i + row * 900, h = tall(n * WIDE + at) * (row ? 0.56 + any(key, 1) * 0.36 : 0.72 + any(key, 1) * 0.42), lean = (any(key, 2) - 0.5) * h * 0.5;
    by[Math.floor(any(key, 3) * 3)] += blade(at, h, lean, 5.5 + any(key, 4) * 5.5);
    if (any(key, 5) > (row ? 0.9 : 0.82) && h > 50) heads.push({ x: r(at + lean), y: r(200 - h), k: key });
  }
  return { by, heads };
};
const ROWS = [['#7db268', '#6aa45f', '#93c274'], ['#4f8f55', '#437f4f', '#66a45c']].map((colours, row) => Array.from({ length: CLUMPS }, (_, n) => ({ colours, ...clump(n, row) })));
const HEADS = ['#fffaf0', '#f7c95c', '#e98d8d', '#a9a4dd'];
const Blades = ({ row, n }: { row: number; n: number }) => {
  const { colours, by, heads } = ROWS[row][n];
  return (
    <>
      {by.map((d, i) => <path key={i} d={d} fill={colours[i]} />)}
      {heads.map(({ x, y, k }) => (any(k, 6) > 0.45
        ? <g key={k} transform={`translate(${x} ${y})`}><circle r="6.5" fill={HEADS[k % 4]} /><circle r="2.6" fill={k % 4 === 1 ? '#a8652f' : '#e9b23f'} /></g>
        : <path key={k} transform={`translate(${x} ${y}) rotate(${r((any(k, 7) - 0.5) * 40)})`} d="M0 10C-5 2-4-10 0-18 4-10 5 2 0 10Z" fill="#dcc98c" />))}
    </>
  );
};

/** A field hare, sitting up. Its ears are drawn apart, so that one of them can turn. */
const HareBody = () => (
  <>
    <path d="M22 120C14 84 24 62 44 58c-10-8-10-26 6-32 16-4 32 4 34 18 1 8-4 14-12 16 12 10 18 32 14 60Z" fill="#b08d6b" />
    <path d="M22 120C14 84 24 62 44 58c-8 16-10 38-6 62Z" fill="#987555" /><path d="M56 120c-4-22 0-40 14-48 10 12 16 28 16 48Z" fill="#e9dcc6" />
    <path d="M66 46c8-4 16-4 18-2 1 8-4 14-12 16-6-2-8-8-6-14Z" fill="#e9dcc6" /><circle cx="64" cy="40" r="4.2" fill="#2f2622" /><circle cx="65.4" cy="38.6" r="1.4" fill="#fff" /><path d="M81 43c3-1 5 0 4 3-1 1-3 1-4-1Z" fill="#8a5a52" />
  </>
);
const EARS = ['M46 32C32 12 32-10 40-22c10 10 16 30 14 50Z', 'M56 27C52 6 58-14 70-22c6 14 2 36-6 50Z'];
const Ear = ({ n }: { n: number }) => <><path d={EARS[n]} fill={n ? '#b08d6b' : '#987555'} /><path d={n ? 'M59 22c-1-14 3-28 9-34 2 12-1 24-5 34Z' : 'M46 24C38 8 37-6 40-13c6 10 9 22 9 36Z'} fill="#dba99a" /></>;

export const MeadowSky = () => (
  <>
    <defs><linearGradient id="pk-m-sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7fc3e6" /><stop offset="1" stopColor="#eef8ec" /></linearGradient></defs>
    <rect width="1728" height="350" fill="url(#pk-m-sky)" />
  </>
);

/** The whole of it on one sheet, standing: for the door and the pages of words. The sky lies behind it (`Scenery`). */
export const MeadowStill = ({ court }: { court: ReactNode }) => (
  <>
    <Land court={court} />
    <g transform="translate(0 694)">
      {ROWS[0].map((_, n) => <g key={n} transform={`translate(${n * WIDE} 0)`}><Blades row={0} n={n} /></g>)}
      <g transform="translate(690 78) scale(.8)"><Ear n={0} /><Ear n={1} /><HareBody /></g>
      {ROWS[1].map((_, n) => <g key={n} transform={`translate(${n * WIDE} 0)`}><Blades row={1} n={n} /></g>)}
    </g>
  </>
);

const BIRDS = [[0, 0], [34, -16], [58, 10], [-30, 14], [92, -8]];

/** The meadow of a match, in sheets one behind the other, so that what moves does not paint the rest anew. */
export const MeadowLive = memo(function MeadowLive({ court, clouds }: { court: ReactNode; clouds: ReactNode }) {
  return (
    <div className="pk-m"><div className="pk-m-sheet">
      <i className="pk-m-eve" /><i className="pk-m-sun" />
      <svg className="pk-m-clouds" viewBox="0 0 1728 200" preserveAspectRatio="none" aria-hidden>{clouds}</svg>
      <svg className="pk-m-land" viewBox="0 100 1728 794" preserveAspectRatio="none" aria-hidden><Land court={court} /></svg>
      <svg className="pk-m-birds" viewBox="-60 -40 180 80" aria-hidden>{BIRDS.map(([x, y]) => <path key={x} d={`M${x - 13} ${y - 5}q8-6 13 4 5-10 13-4-9 0-13 9-4-9-13-9Z`} fill="#4a5a6b" />)}</svg>
      <div className="pk-m-grass" data-row="0">{ROWS[0].map((_, n) => <svg key={n} viewBox={`-16 0 ${WIDE + 32} 200`} preserveAspectRatio="none" aria-hidden><Blades row={0} n={n} /></svg>)}</div>
      <div className="pk-m-hare"><div><svg viewBox="0 -26 110 146" data-ear="" aria-hidden><Ear n={0} /></svg><svg viewBox="0 -26 110 146" aria-hidden><Ear n={1} /><HareBody /></svg></div></div>
      <div className="pk-m-grass" data-row="1">{ROWS[1].map((_, n) => <svg key={n} viewBox={`-16 0 ${WIDE + 32} 200`} preserveAspectRatio="none" aria-hidden><Blades row={1} n={n} /></svg>)}</div>
      <Late />
    </div></div>
  );
});

/** How late it is: noon at the first Prize card, the sun on the hills when one more ends the match. */
export const lateOf = (board: PokemonBoard): number => (board.turn ? Math.min(1, Math.max(0, 6 - Math.min(board.you.prizes_left, board.foe.prizes_left)) / 5) : 0);

/** A gust goes out from `x` over the grass: it leans away from there, the farther the later and the less. */
function gust(box: ParentNode, x: number, hard: number, after: number) {
  box.querySelectorAll<HTMLElement>('.pk-m-grass').forEach((row, k) => {
    const at = row.getBoundingClientRect();
    [...row.children].forEach((c, n) => {
      const off = at.left + ((n + 0.5) / CLUMPS) * at.width - x, far = Math.min(1, Math.abs(off) / 1000), lean = (off < 0 ? 1 : -1) * (5 + 17 * hard) * (1 - 0.6 * far) * (k ? 1 : 0.75);
      c.animate([{ transform: 'none', easing: 'cubic-bezier(.1,.7,.4,1)' }, { transform: `skewX(${lean}deg)`, offset: 0.2 }, { transform: `skewX(${-lean * 0.42}deg)`, offset: 0.5 }, { transform: `skewX(${lean * 0.17}deg)`, offset: 0.76 }, { transform: 'none' }],
        { duration: 820 + 420 * hard, delay: Math.max(0, after) + far * 240 + k * 30, easing: 'ease-in-out' });
    });
  });
}
/** The hare ducks until it is quiet again: its ears first. */
function ducks(box: ParentNode, after: number, long: number) {
  const hare = box.querySelector('.pk-m-hare > div');
  if (!hare || hare.getAnimations().length) return;
  const all = 240 + long + 900, at = (ms: number) => ms / all;
  hare.animate([{ transform: 'none', easing: 'cubic-bezier(.5,0,.9,.5)' }, { transform: 'translateY(88%)', offset: at(150) }, { transform: 'translateY(88%)', offset: at(240 + long), easing: 'ease-out' }, { transform: 'translateY(56%)', offset: at(520 + long) }, { transform: 'translateY(56%)', offset: at(840 + long), easing: 'cubic-bezier(.3,0,.3,1)' }, { transform: 'none' }], { duration: all, delay: Math.max(0, after) });
}
/** Birds go up out of the wood. */
function flies(box: ParentNode, after: number) {
  box.querySelector('.pk-m-birds')?.animate([
    { transform: 'translate(0, 0) scale(.5)', opacity: 0 }, { opacity: 1, offset: 0.08 }, { transform: 'translate(150%, -90%) scale(.85, .5)', offset: 0.3 }, { transform: 'translate(260%, -130%) scale(.95, 1)', offset: 0.5 },
    { transform: 'translate(390%, -165%) scale(.9, .55)', opacity: 1, offset: 0.75 }, { transform: 'translate(540%, -230%) scale(.7)', opacity: 0 },
  ], { duration: 2600, delay: Math.max(0, after), easing: 'linear' });
}

/** What happens on the table, felt in the meadow. */
export function Stir() {
  const { table, el } = usePlay<PokemonBoard>();
  const here = useRef<HTMLElement>(null);
  const beat = table.beat as unknown as PkBeat | null;
  useLayoutEffect(() => {
    const box = here.current?.closest('.pk')?.querySelector('.pk-m');
    if (!box || !beat || still() || typeof box.animate !== 'function') return;
    const on = beat.on ? el(`thing:${beat.on}`)?.getBoundingClientRect() : undefined;
    if (!on?.width) return;
    const x = on.left + on.width / 2;
    if (beat.kind === 'damage' && beat.n) { const hard = weight(beat.n); gust(box, x, hard, holds(beat.n)); ducks(box, holds(beat.n), 500 + 900 * hard); }
    if (beat.kind === 'ko') { gust(box, x, 0.5, 0); flies(box, 0); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);
  useEffect(() => {
    const pk = here.current?.closest('.pk');
    const laid = (e: Event) => {
      const { x, heavy } = (e as CustomEvent<{ x: number; heavy: number }>).detail, box = pk?.querySelector('.pk-m');
      if (box && !still() && typeof box.animate === 'function') gust(box, x, heavy * 0.5, 0);
    };
    pk?.addEventListener('t-lands', laid);
    return () => pk?.removeEventListener('t-lands', laid);
  }, []);
  return <i ref={here} hidden />;
}
