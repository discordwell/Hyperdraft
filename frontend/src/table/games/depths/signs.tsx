/**
 * One form for each number, hand-cut and painted: a red warhead for power, a white hull section that fills with water as
 * it is hurt, a brass torpedo for the price in Torpedoes, a disc of sonar glass for the price in Sonar.
 * A warhead says how its torpedo stands as well: edged with gold when it can be fired now, as the cards are that can be
 * played; cold steel under a sandglass when it must wait for the next turn; hollow when it is gone.
 *
 * On the page stands a sign and its number and no sentence (owner 2026-12-23); what it means is its `data-say`, which the frame tells
 * under a pointer at rest and a held finger, and the wiki's chapter "The signs" draws each of them out of `SIGNS`.
 */
import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { Skull } from '../../kit/icons';
import { DEPTHS, DEPTH_NAMES } from './board-state';
import { PENNANTS } from './scene/layout';
import { clamp, mix, rng } from './scene/maths';

export type PlateKind = 'power' | 'hull' | 'torpedo' | 'sonar';
/** How a boat's torpedo stands; plain red: it lies ready, and nothing it could hit is in sight. */
export type Tube = 'fires' | 'waits' | 'spent';

type P = [number, number];
const bezier = (p: number[], n = 9): P[] => Array.from({ length: n }, (_, k) => {
  const t = (k + 1) / n;
  const u = 1 - t;
  return [0, 1].map((o) => u * u * u * p[o] + 3 * u * u * t * p[2 + o] + 3 * u * t * t * p[4 + o] + t * t * t * p[6 + o]) as P;
});
const outline = (...parts: number[][]): P[] => parts.flatMap((p) => (p.length === 8 ? bezier(p)
  : Array.from({ length: 6 }, (_, i): P => [mix(p[0], p[2], (i + 1) / 6), mix(p[1], p[3], (i + 1) / 6)])));

const FORMS: Record<PlateKind, { w: number; h: number; edge: P[]; fill: string; rim: string; rimWidth: number; wobble: number }> = {
  hull: { w: 48, h: 46, fill: 'h', rim: '#14242b', rimWidth: 2.7, wobble: 0.8, edge: outline([3, 4, 45, 4], [45, 4, 45, 20], [45, 20, 45, 36, 36, 43, 24, 43], [24, 43, 12, 43, 3, 36, 3, 20], [3, 20, 3, 4]) },
  power: { w: 58, h: 46, fill: 'l', rim: '#350d08', rimWidth: 2.7, wobble: 0.8, edge: outline([4, 4, 28, 4], [28, 4, 45, 4, 55, 15, 55, 23], [55, 23, 55, 31, 45, 42, 28, 42], [28, 42, 4, 42], [4, 42, 4, 4]) },
  torpedo: { w: 86, h: 40, fill: 'b', rim: '#2a1b07', rimWidth: 2.7, wobble: 0.8, edge: outline([20, 5, 60, 5], [60, 5, 74, 5, 82, 13, 82, 20], [82, 20, 82, 27, 74, 35, 60, 35], [60, 35, 20, 35], [20, 35, 20, 5]) },
  sonar: { w: 46, h: 46, fill: 's', rim: '#cdb47c', rimWidth: 3.4, wobble: 0.55, edge: outline([23, 3, 34, 3, 43, 12, 43, 23], [43, 23, 43, 34, 34, 43, 23, 43], [23, 43, 12, 43, 3, 34, 3, 23], [3, 23, 3, 12, 12, 3, 23, 3]) },
};
const INKS = '<linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c95236"/><stop offset=".5" stop-color="#a83a25"/><stop offset="1" stop-color="#6f2216"/></linearGradient>'
  + '<linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ba0a5"/><stop offset=".5" stop-color="#5f777e"/><stop offset="1" stop-color="#38505a"/></linearGradient>'
  + '<linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7f1de"/><stop offset="1" stop-color="#cfc6ab"/></linearGradient>'
  + '<linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9c981"/><stop offset=".35" stop-color="#cda253"/><stop offset="1" stop-color="#7d5a25"/></linearGradient>'
  + '<linearGradient id="k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b2419"/><stop offset="1" stop-color="#2d0c08"/></linearGradient>'
  + '<radialGradient id="s" cx=".42" cy=".36" r=".75"><stop offset="0" stop-color="#2f8078"/><stop offset=".6" stop-color="#134c50"/><stop offset="1" stop-color="#0a2b30"/></radialGradient>';

function brushed(edge: P[], seed: number, amount: number): string {
  const R = rng(seed * 7919 + 13);
  const waves = Array.from({ length: 5 }, () => [R() * 6.3, R() - 0.5]);
  return `M${edge.map(([x, y], i) => {
    const t = (i / edge.length) * 6.283;
    const dx = waves.reduce((d, [p, m], j) => d + Math.sin(t * (j + 2) + p) * m, 0);
    const dy = waves.reduce((d, [p, m], j) => d + Math.cos(t * (j + 2) + p * 2) * m, 0);
    return `${(x + dx * amount).toFixed(1)} ${(y + dy * amount).toFixed(1)}`;
  }).join('L')}Z`;
}

const made = new Map<string, string>();
/** The plate as a picture. `flood`: how much of the hull is under water, 0 to 1. */
function plate(kind: PlateKind, seed: number, foe: boolean, flood: number, tube?: Tube, theirs = false): string {
  const step = Math.ceil(clamp(flood, 0, 1) * 12);
  const key = `${kind}${seed}${foe}${step}${tube}${theirs}`;
  const known = made.get(key);
  if (known) return known;
  const { w, h, edge, wobble, ...form } = FORMS[kind];
  const [fill, rim, rimWidth] = tube === 'fires' ? [form.fill, '#ffdf8e', 4.2] : tube === 'waits' ? ['w', '#14242b', form.rimWidth] : theirs ? [kind === 'hull' ? 'k' : form.fill, '#ff9473', 3.2] : [form.fill, form.rim, form.rimWidth];
  const R = rng(seed + kind.length * 31);
  const d = brushed(edge, seed + kind.length, wobble);
  let paint = '';
  for (let i = 0; i < 9; i++) {
    const long = w * (0.25 + R() * 0.5);
    paint += `<path d="M${(R() * w * 0.5).toFixed(1)} ${(5 + R() * (h - 9)).toFixed(1)}q${(long / 2).toFixed(1)} ${(R() * 2 - 1).toFixed(1)} ${long.toFixed(1)} 0" stroke="${R() < 0.5 ? '#fff' : '#000'}" stroke-width="${(0.6 + R() * 2).toFixed(1)}" opacity="${(0.06 + R() * 0.11).toFixed(2)}" fill="none"/>`;
  }
  const level = 42 - 37 * (step / 12);
  const wave = `M0 ${level.toFixed(1)}q6 -3 12 0t12 0t12 0t12 0`;
  const water = step ? `<path d="${wave}V48H0Z" fill="#3b8d92" opacity=".92"/><path d="${wave}" fill="none" stroke="#d6efe2" stroke-width="1.6" opacity=".8"/>` : '';
  const marks = kind === 'power' ? `<path d="M8 9H27C37 9 45 13 49 19" fill="none" stroke="${tube === 'waits' ? '#d3e0de' : '#f0a283'}" stroke-width="1.8" opacity=".6"/>`
    : kind === 'torpedo' ? '<path d="M66 6V34" stroke="#4d350f" stroke-width="1.8"/><path d="M24 9.5H60" stroke="#fdeec4" stroke-width="1.8" opacity=".7"/>'
      : kind === 'sonar' ? '<circle cx="23" cy="23" r="13" fill="none" stroke="#8fdcc8" stroke-width="1.1" opacity=".55"/><path d="M23 3V43M3 23H43" stroke="#8fdcc8" stroke-width=".9" opacity=".38"/>' : '';
  const tail = kind === 'torpedo' ? `<path d="M22 8L13 1.5H5.5L11.5 14V26L5.5 38.5H13L22 32Z" fill="#86612a" stroke="${rim}" stroke-width="2" stroke-linejoin="round"/><ellipse cx="6" cy="20" rx="2.4" ry="9" fill="#3a2a10"/>` : '';
  const body = tube === 'spent'
    ? `<path d="${d}" fill="#1c2b31" fill-opacity=".72" stroke="#b98a78" stroke-width="2.4" stroke-dasharray="5 3.2" stroke-linejoin="round"/>`
    : `${tail}<clipPath id="c"><path d="${d}"/></clipPath>${tube === 'fires' ? `<path d="${d}" fill="none" stroke="${form.rim}" stroke-width="7" stroke-linejoin="round"/>` : ''}<path d="${d}" fill="url(#${fill})"/><g clip-path="url(#c)">${water}${marks}${paint}</g><path d="${d}" fill="none" stroke="${rim}" stroke-width="${rimWidth}" stroke-linejoin="round"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 2}" height="${h * 2}"><defs>${INKS}</defs><g${foe ? ` transform="translate(${w} 0) scale(-1 1)"` : ''}>${body}</g></svg>`;
  const url = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  made.set(key, url);
  return url;
}

export interface PlateProps {
  is: PlateKind;
  children: ReactNode;
  /** The warhead points at the other side. */
  foe?: boolean;
  /** Full, for a hull. */
  max?: number;
  tube?: Tube;
  /** What it would become, beside what it is: larger when nothing would be left. */
  then?: 'less' | 'none' | 'more';
  /** That has come this moment: it goes into the number. */
  went?: boolean;
  /** What it may become, if somebody steps in. */
  maybe?: boolean;
  className?: string;
  style?: CSSProperties;
  title?: string;
}

export function Plate({ is, children, foe = false, max, tube, then, went, maybe, className = '', style, title }: PlateProps) {
  const n = typeof children === 'number' ? children : null;
  const seed = (n ?? 5) % 7;
  const { w, h } = FORMS[is];
  return (
    <i
      className={`dp-plate ${className}`} data-is={is} data-foe={foe ? '' : undefined} data-tube={tube}
      data-then={then} data-went={went ? '' : undefined} data-maybe={maybe ? '' : undefined} title={title}
      style={{ ...style, aspectRatio: `${w} / ${h}`, backgroundImage: plate(is, seed, foe && is === 'power', max && n !== null ? 1 - n / max : 0, maybe ? 'spent' : tube, foe && !maybe) }}
    >
      <b>{children}</b>
      {tube === 'waits' && <Sandglass />}
    </i>
  );
}

/** Launched this turn: it has to wait. */
const Sandglass = () => (
  <svg className="dp-sand" viewBox="0 0 26 32" aria-hidden>
    <path d="M4 3H22V7C22 12 16 13 16 16S22 20 22 25V29H4V25C4 20 10 19 10 16S4 12 4 7Z" fill="#14242b" stroke="#f1ead3" strokeWidth="3" strokeLinejoin="round" />
    <path d="M8.500 9H17.500L13 14.500ZM13 20L18.500 26H7.500Z" fill="#ffdf8e" />
  </svg>
);

/** A price: Torpedoes, then Sonar; nothing at all is a torpedo with a nought. */
export function Price({ of: [torpedoes, sonar], className = '' }: { of: readonly [number, number]; className?: string }) {
  return (
    <span className={`dp-price ${className}`}>
      {(torpedoes > 0 || !sonar) && <Plate is="torpedo">{torpedoes}</Plate>}
      {sonar > 0 && <Plate is="sonar">{sonar}</Plate>}
    </span>
  );
}

interface Says { 'data-say'?: string; 'data-goes'?: string }

/** What they paid for a boat nobody has found: the corner torn off its card with the price on it. No disc and no plate, for those say what
 * something costs, and a shape bought with Sonar wore two alike (critic-14e, 2026-12-24). */
export const Paid = ({ of: [torpedoes, sonar], ...says }: { of: readonly [number, number] } & Says) => {
  const all = [...(torpedoes > 0 || !sonar ? [[torpedoes, 'torpedo'] as const] : []), ...(sonar > 0 ? [[sonar, 'sonar'] as const] : [])], w = 20 + 40 * all.length;
  const torn = `L${w - 7} 11L${w - 3} 17L${w - 11} 25L${w - 8} 31L${w - 17} 41L${w - 25} 38.500L${w - 33} 44L${w * 0.36} 40.500L${w * 0.24} 44.500L13 41L`;
  return (
    <svg className="dp-paid" viewBox={`0 0 ${w} 48`} role="img" aria-label={`Paid: ${all.map(([n, of]) => `${n} ${of === 'sonar' ? 'Sonar' : n === 1 ? 'Torpedo' : 'Torpedoes'}`).join(' and ')}`} {...says}>
      <path d={`M3 46V8Q3 3 8 3H${w - 1}${torn}3 46Z`} fill="#e9dfc3" stroke="#0b1a20" strokeWidth="1.4" strokeLinejoin="round" />
      <path d={`M7 40V10Q7 7 10 7H${w - 7}L${w - 11.5} 12L${w - 8} 17.500L${w - 15.5} 25L${w - 13} 30.500L${w - 19} 37L${w - 26} 34.500L${w - 34} 39.500L${w * 0.36} 36.500L${w * 0.24} 40L13 37Z`} fill="#2b4a55" />
      {all.map(([n, of], i) => (
        <g key={of} transform={`translate(${9 + i * 38} 0)`}>
          {of === 'torpedo' ? <path d="M9 11C12.500 13.500 13 17 13 20V28L16 33H2L5 28V20C5 17 5.500 13.500 9 11Z" fill="#dcae58" stroke="#2a1b07" strokeWidth="1.300" strokeLinejoin="round" />
            : <g fill="none" stroke="#9fe6d2" strokeWidth="2.600" strokeLinecap="round"><circle cx="4" cy="23" r="1.400" fill="#9fe6d2" /><path d="M8 17.500Q11.500 23 8 28.500M12.500 13.500Q18 23 12.500 32.500" /></g>}
          <text x="26.500" y="33">{n}</text>
        </g>
      ))}
    </svg>
  );
};

/** Seen by the other side, or out of its sight. */
export const Eye = ({ shut = false, then = false, ...says }: { shut?: boolean; then?: boolean } & Says) => (
  <svg key={shut ? 'shut' : 'open'} className="dp-eye" data-open={shut ? undefined : ''} data-then={then ? '' : undefined} viewBox="0 0 44 28" aria-hidden {...says}>
    <path d="M2 14C10 3 34 3 42 14C34 25 10 25 2 14Z" fill={shut ? 'none' : '#f1ead3'} stroke={shut ? '#f1ead3' : '#17262c'} strokeWidth="2.6" />
    {shut ? <path d="M7 25L37 3" stroke="#f1ead3" strokeWidth="3" /> : <><circle cx="22" cy="14" r="7" fill="#17262c" /><circle cx="24.5" cy="11.5" r="2" fill="#f1ead3" /></>}
  </svg>
);

export const To = ({ foe = false }: { foe?: boolean }) => (
  <svg className="dp-to" viewBox="0 0 16 20" style={foe ? { transform: 'scaleX(-1)' } : undefined} aria-hidden><path d="M2 2L14 10L2 18Z" fill="#f1ead3" stroke="#17262c" strokeWidth="1.5" /></svg>
);

/** What a torpedo loses on its way: so much for the depths it goes through. */
export const Loss = ({ n }: { n: number }) => (
  <span className="dp-loss">−{n}<svg viewBox="0 0 20 34" aria-hidden>{['#06202a', '#f6efd8'].map((ink, i) => <path key={ink} d="M10 3V31M4 9L10 3L16 9M4 25L10 31L16 25M5 17H15" fill="none" stroke={ink} strokeWidth={i ? 2.8 : 6} strokeLinecap="round" strokeLinejoin="round" />)}</svg></span>
);

/** Who can step into a torpedo's way and take it: this one; the one it is meant for, which is hit all the same and only fires back; perhaps, for
 * nobody can know; this one, once it is known who fired; nobody. */
export type Guards = 'can' | 'back' | 'may' | 'later' | 'nobody';
const SHIELDS: Record<Guards, { fill: string; dash?: string; on: ReactNode }> = {
  can: { fill: '#2d7377', on: <path d="M14 22H32M25 14L33 22L25 30" fill="none" stroke="#f1ead3" strokeWidth="4" /> },
  back: { fill: '#2d7377', on: <><path d="M20 14H27C33.500 14 38 18 38.500 22C38 26 33.500 30 27 30H20Z" fill="#c24b31" stroke="#f1ead3" strokeWidth="2.400" strokeLinejoin="round" /><path d="M10 17.500H15M8.500 22H15M10 26.500H15" stroke="#f1ead3" strokeWidth="2.600" strokeLinecap="round" /></> },
  may: { fill: '#16363f', dash: '6 4', on: <path d="M17 18a7 7 0 1 1 10 6.500c-2.300 1.200-3.200 2.300-3.200 4.500M23.800 34.500v.5" fill="none" stroke="#f1ead3" strokeWidth="4" strokeLinecap="round" /> },
  later: { fill: '#16363f', on: <><path d="M11 22C16 14.500 32 14.500 37 22C32 29.500 16 29.500 11 22Z" fill="none" stroke="#f1ead3" strokeWidth="2.8" /><path d="M15 30L33 14" stroke="#f1ead3" strokeWidth="3" /></> },
  nobody: { fill: '#5b2016', on: <path d="M15 14L33 32M33 14L15 32" fill="none" stroke="#f1ead3" strokeWidth="4.600" strokeLinecap="round" /> },
};
export const Guard = ({ who, ...says }: { who: Guards } & Says) => (
  <svg className="dp-guard" data-who={who} viewBox="0 0 48 50" aria-hidden {...says}>
    <path d="M5 5H43V21C43 36 34 45 24 45S5 36 5 21Z" fill={SHIELDS[who].fill} stroke="#f1ead3" strokeWidth="3.6" strokeDasharray={SHIELDS[who].dash} />
    {SHIELDS[who].on}
  </svg>
);

/** What is seen has not happened yet: the next tap does it. */
export const Again = (says: Says & { style?: CSSProperties }) => (
  <svg className="dp-again" viewBox="0 0 60 60" aria-hidden {...says}><circle cx="30" cy="30" r="7" /><circle cx="30" cy="30" r="15" /><circle cx="30" cy="30" r="25" /></svg>
);

/** The sun over the light's lower edge. */
export const Disc = ({ children }: { children?: ReactNode }) => (
  <span className="dp-disc">
    <svg viewBox="0 0 42 42" aria-hidden>
      <defs><radialGradient id="dp-sun"><stop offset="0" stopColor="#fbeeb6" /><stop offset="1" stopColor="#e2ba5a" /></radialGradient></defs>
      {Array.from({ length: 12 }, (_, i) => <path key={i} d="M21 -2L24 5H18Z" fill="#e9c66c" transform={`rotate(${i * 30} 21 21)`} />)}
      <circle cx="21" cy="21" r="14" fill="url(#dp-sun)" stroke="#5d4312" strokeWidth="1.6" />
    </svg>
    <b>{children}</b>
  </span>
);

/** The mark of a depth, as it hangs on the lead line (the stage paints it there); the Surface has none, and is a wave. */
export const Pennant = ({ depth }: { depth: number }) => {
  if (!PENNANTS[depth]) return <svg className="dp-pennant" viewBox="-3 -30 30 56" aria-hidden><path d="M-1 2q6.500 -11 13 0t13 0" fill="none" stroke="#08121699" strokeWidth="8" /><path d="M-1 2q6.500 -11 13 0t13 0" fill="none" stroke="#e8f4ea" strokeWidth="5" /></svg>;
  const [colour, at, h] = PENNANTS[depth];
  return <svg className="dp-pennant" viewBox="-3 -30 30 56" aria-hidden><path d="M0 -30V26" stroke="#e8dcb8" strokeWidth="3" />{at.map((y) => <path key={y} d={`M0 ${y}L24 ${y + 2}L20 ${y + h / 2 + 1}L24 ${y + h}L0 ${y + h - 1}Z`} fill={colour} stroke="#08121699" strokeWidth="1.2" />)}</svg>;
};

/** A star shell that burns at a depth. */
export const Star = () => <svg className="dp-star-sign" viewBox="0 0 40 40" aria-hidden><path d="M20 1L24 14L36 6L27 17L39 20L27 23L36 34L24 26L20 39L16 26L4 34L13 23L1 20L13 17L4 6L16 14Z" fill="#fff2c4" stroke="#4a3310" strokeWidth="1.6" strokeLinejoin="round" /><circle cx="20" cy="20" r="6" fill="#ffd873" /></svg>;

/** Down through the water: what comes of a dive. */
export const Down = ({ up = false }: { up?: boolean }) => <svg className="dp-down" viewBox="0 0 24 22" data-up={up ? '' : undefined} aria-hidden>{['#06202a', '#a7e0d0'].map((ink, i) => <path key={ink} d="M3 3L12 10L21 3M3 11L12 18L21 11" fill="none" stroke={ink} strokeWidth={i ? 3.2 : 7} strokeLinecap="round" strokeLinejoin="round" />)}</svg>;
/** What a standing order does, on its small picture: at 58 px that was a dark square, and nobody could tell which of them lay there (2026-12-29). One that lies at a depth
 * has its pennant, and Black Sea Doctrine the damage it will do. */
export const ORDERS: Readonly<Record<string, (foe: boolean, waits: boolean) => ReactNode>> = {
  'Wolfpack Doctrine': (foe, waits) => <Plate is="power" foe={foe} tube={waits ? 'waits' : undefined}>+1</Plate>,
  'Crush-Depth Doctrine': (foe) => <><Down /><Plate is="power" foe={foe}>1</Plate></>,
  'Twin Screws': () => <><Down /><b>×2</b></>,
  'Air Cover': () => <Guard who="nobody" />,
};

/** Which depths it can go to: five marks, the ones it reaches filled. */
export const Reach = ({ top = 0, floor = 4 }: { top?: number; floor?: number }) => (
  <span className="dp-reach" aria-label={top === floor ? `${DEPTH_NAMES[top]} only` : `${DEPTH_NAMES[top]} to ${DEPTH_NAMES[floor]}`}>
    {DEPTHS.map((d) => <i key={d} data-on={d >= top && d <= floor ? '' : undefined} />)}
  </span>
);

/** The back of a card: a folded sea chart. */
export const Chart = ({ className = '' }: { className?: string }) => (
  <svg className={`dp-chart ${className}`} viewBox="0 0 30 34" aria-hidden>
    <rect x="2" y="2" width="26" height="30" rx="2" fill="#24434d" stroke="#d9cfb4" strokeWidth="2.6" />
    <path d="M7 20q4 -4 8 0t8 0M7 13q4 -4 8 0t8 0M7 27q4 -4 8 0t8 0" fill="none" stroke="#d9cfb4" strokeWidth="1.6" opacity=".7" />
  </svg>
);

export const Wreck = ({ className = '' }: { className?: string }) => (
  <svg className={`dp-chart ${className}`} viewBox="0 0 40 34" aria-hidden>
    <path d="M3 25L9 12L31 21L37 29Z" fill="#33454b" stroke="#d9cfb4" strokeWidth="2.2" strokeLinejoin="round" />
    <path d="M16 15L19 6L25 9L23.500 17.500" fill="#33454b" stroke="#d9cfb4" strokeWidth="2.2" strokeLinejoin="round" />
    <path d="M2 31q5 -4 9.500 0t9.500 0t9.500 0t8 -1" fill="none" stroke="#d9cfb4" strokeWidth="2" opacity=".7" />
  </svg>
);

/** Every sign of the table by its name in the wiki (`{{head}}` in `src/wiki/depths.py`), with a number where it has one. A name is none of the
 * game's words, which the wiki makes links of. A test holds that the wiki tells each of them
 * (`tests/table/test_depths_rules.py`). */
const SIGNS: Readonly<Record<string, (n?: number) => ReactNode>> = {
  plate: (n = 12) => <Plate is="hull" max={20}>{n}</Plate>,
  head: (n = 3) => <Plate is="power">{n}</Plate>,
  ready: (n = 3) => <Plate is="power" tube="fires">{n}</Plate>,
  sand: (n = 3) => <Plate is="power" tube="waits">{n}</Plate>,
  hollow: (n = 3) => <Plate is="power" tube="spent">{n}</Plate>,
  open: () => <Eye />,
  shut: () => <Eye shut />,
  glass: (n = 2) => <Plate is="sonar">{n}</Plate>,
  brass: (n = 2) => <Plate is="torpedo">{n}</Plate>,
  torn: (n = 2) => <Paid of={[n, 0]} />,
  to: () => <To />,
  skull: () => <Skull />,
  dashed: (n = 4) => <Plate is="hull" maybe>{n}</Plate>,
  depths: (n = 2) => <Loss n={n} />,
  again: () => <Again />,
  shield: () => <Guard who="can" />,
  back: () => <Guard who="back" />,
  asks: () => <Guard who="may" />,
  later: () => <Guard who="later" />,
  nobody: () => <Guard who="nobody" />,
  sun: (n = 2) => <Disc>{n}</Disc>,
  pennant: (n = 1) => <Pennant depth={n} />,
  reach: () => <Reach top={1} floor={3} />,
  chart: () => <Chart />,
  wreck: () => <Wreck />,
};

const NAMED = /\{([a-z]+(?::\d+)?)\}/;
/** A sentence of the wiki with its signs in it. A sign and the word after it stay on one line. */
export function withSigns(text: string): ReactNode {
  if (!NAMED.test(text)) return text;
  return text.split(NAMED).map((words, i, all) => { // words, sign, words, sign, words
    if (i % 2) return null;
    const [name, n] = i ? all[i - 1].split(':') : [], [, word = '', rest = ''] = /^(\S*)([\s\S]*)$/.exec(words) ?? [];
    return <Fragment key={i}>{name === undefined ? words : <><span className="dp-inline"><span className="dp-chip" aria-hidden>{SIGNS[name]?.(n === undefined ? n : Number(n))}</span>{word}</span>{rest}</>}</Fragment>;
  });
}
