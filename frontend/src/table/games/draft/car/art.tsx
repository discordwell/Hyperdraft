/** What is drawn in the dining car: numerals of one stroke, the die, the lamp, the guard's disc, a packet, a card's back. */
import type { CSSProperties, ReactNode } from 'react';

/** Numerals 100 high, in the manner of the enamel plates on a carriage door. */
const DIGIT: Record<string, [number, string]> = {
  0: [66, 'M33 8.5C18 8.5 9 25 9 50S18 91.5 33 91.5 57 75 57 50 48 8.5 33 8.5Z'],
  1: [40, 'M4 27L25.5 11V100'],
  2: [62, 'M9.5 33A21.5 22.5 0 0 1 52.5 31C52.5 46 43 56 16 91.5H58'],
  3: [61, 'M10 25A19.5 18.5 0 1 1 29 46H24M29 46A22.7 22.7 0 1 1 7 71'],
  4: [67, 'M64 73.5H13L43.5 13V100'],
  5: [62, 'M55 8.5H20L16.5 46A25.3 25.3 0 1 1 7.5 77'],
  6: [64, 'M44 3L13 54M32 40.5A25.3 25.5 0 1 0 32 91.5A25.3 25.5 0 1 0 32 40.5Z'],
  7: [57, 'M4 8.500H46L18 100'],
  8: [62, 'M31 8.500A19 18.5 0 1 0 31 45.5A19 18.5 0 1 0 31 8.500ZM31 45.5A22.5 23 0 1 0 31 91.500A22.5 23 0 1 0 31 45.500Z'],
  9: [64, 'M20 97L51 46M32 8.500A25.3 25.5 0 1 0 32 59.500A25.3 25.5 0 1 0 32 8.500Z'],
  '/': [40, 'M7 104L33 -4'], '+': [50, 'M25 28V78M0 53H50'], '-': [44, 'M2 53H42'], '×': [46, 'M5 33L41 73M41 33L5 73'], 'X': [58, 'M7 0L51 100M51 0L7 100'], '*': [48, 'M24 14V62M4 26L44 50M44 26L4 50'], '→': [78, 'M0 50H66M42 22L70 50L42 78'],
};

/** A number, as high as the text around it. `rim`: drawn again underneath, wider, so that it holds on a painting. */
export function Num({ of, rim, weight = 17.5 }: { of: string | number; rim?: string; weight?: number }) {
  let x = 0;
  const parts = [...String(of)].filter((ch) => ch in DIGIT).map((ch, i) => {
    const [wide, d] = DIGIT[ch], thin = ch === '/';
    const part = { key: i, d, x, w: thin ? 10 : weight };
    x += wide + (thin ? 5 : 11);
    return part;
  });
  const m = rim ? 14 : 0, W = Math.max(1, x - 11);
  const lines = (more: number) => parts.map((p) => <path key={p.key} d={p.d} transform={`translate(${p.x} 0)`} strokeWidth={p.w + more} />);
  return (
    <svg className="dr-num" viewBox={`${-m} ${-m} ${W + 2 * m} ${100 + 2 * m}`} style={{ height: `${1 + m / 50}em`, width: `${(W + 2 * m) / 100}em` }} fill="none" strokeMiterlimit={5} role="img" aria-label={String(of)}>
      {rim && <g stroke={rim} strokeLinejoin="round" strokeLinecap="round">{lines(28)}</g>}
      <g stroke="currentColor">{lines(0)}</g>
    </svg>
  );
}

const TONES = { you: ['#a8f0ea', '#1fa3b4', '#0a4a72', '#fffdf2'], foe: ['#ffc09a', '#dc4a3a', '#7a1236', '#fff6e2'] } as const;
const at = (a: number, r: number) => `${(50 + r * Math.sin(a * Math.PI / 180)).toFixed(1)},${(50 - r * Math.cos(a * Math.PI / 180)).toFixed(1)}`;
const H = [0, 60, 120, 180, 240, 300].map((a) => at(a, 48)), T = [0, 120, 240].map((a) => at(a, 32));

/** A piece of it, and where it lies when it has broken off. */
const shard = (x: number, y: number, turn: number, faces: ReactNode) => <g className="dr-shard" style={{ '--fly': `translate(${x}px, ${y}px) rotate(${turn}deg)` } as CSSProperties}>{faces}</g>;
/** A die of twenty sides, seen from above; what is given to it stands on its face. `broken`: that face alone is left lying there, and round it the others in four pieces. */
export function Die({ tone, broken, children }: { tone: 'you' | 'foe'; broken?: boolean; children: ReactNode }) {
  const [hi, mid, lo, ink] = TONES[tone];
  const mix = (a: string, b: string, t: number) => `color-mix(in srgb, ${a} ${Math.round((1 - t) * 100)}%, ${b})`;
  const f = (points: string[], c: string) => <polygon points={points.join(' ')} style={{ fill: c, stroke: c, strokeWidth: 0.6, strokeLinejoin: 'round' }} />;
  const [t0, t1, t2] = T, [h0, h1, h2, h3, h4, h5] = H;
  return (
    <span className="dr-die" data-broken={broken ? '' : undefined} style={{ color: ink, '--rim': lo } as CSSProperties}>
      <svg viewBox="0 0 100 100" aria-hidden>
        <g className="dr-ring" fill="none" strokeLinejoin="round"><polygon points={H.join(' ')} /><polygon points={H.join(' ')} /></g>
        {shard(-7, -13, -13, <>{f([h5, t2, t0], mix(hi, mid, 0.3))}{f([h5, h0, t0], hi)}</>)}
        {shard(15, -7, 15, <>{f([h0, h1, t0], mix(hi, mid, 0.35))}{f([h1, t0, t1], mix(mid, lo, 0.15))}</>)}
        {shard(13, 13, 21, <>{f([h1, h2, t1], mix(mid, lo, 0.55))}{f([h2, h3, t1], lo)}</>)}
        {shard(-14, 11, -17, <>{f([h3, t1, t2], mix(mid, lo, 0.8))}{f([h3, h4, t2], mix(mid, lo, 0.7))}{f([h4, h5, t2], mix(hi, mid, 0.75))}</>)}
        {f([t0, t1, t2], mix(mid, hi, 0.28))}
        {!broken && <path d={`M${h5}L${h0}L${h1}`} fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1.6" strokeLinejoin="round" />}<path d={`M${t2}L${t0}L${t1}`} fill="none" stroke="#fff" strokeOpacity=".35" />
      </svg>
      <b>{children}</b>
    </span>
  );
}

const LAMP = `
  <defs><linearGradient id="dr-nk" x1="0" x2="1"><stop offset="0" stop-color="#5d6f7d"/><stop offset=".3" stop-color="#fdfdf6"/><stop offset=".52" stop-color="#aab7bd"/><stop offset=".8" stop-color="#4c5c6d"/><stop offset="1" stop-color="#b9c5c8"/></linearGradient>
  <linearGradient id="dr-shOff" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e7a29a"/><stop offset=".6" stop-color="#f3bfb0"/><stop offset="1" stop-color="#d98488"/></linearGradient>
  <linearGradient id="dr-shOn" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffb98a"/><stop offset=".55" stop-color="#fff2bf"/><stop offset="1" stop-color="#ffc27a"/></linearGradient>
  <linearGradient id="dr-pl" x1="0" x2="1"><stop offset="0" stop-color="#7a2450" stop-opacity=".55"/><stop offset=".3" stop-color="#fff" stop-opacity=".1"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#7a2450" stop-opacity=".6"/></linearGradient></defs>
  <ellipse cx="80" cy="232" rx="60" ry="13" fill="#34305c" opacity=".35"/>
  <path d="M42 226C42 216 58 211 74 209V120H86V209C102 211 118 216 118 226C118 233 42 233 42 226Z" fill="url(#dr-nk)"/><path d="M42 226C42 233 118 233 118 226V230C118 238 42 238 42 230Z" fill="#54647a"/>
  <rect x="70" y="168" width="20" height="7" rx="3.5" fill="url(#dr-nk)"/><rect x="68" y="184" width="24" height="7" rx="3.5" fill="url(#dr-nk)"/>
  <g class="shade"><path id="shp" d="M50 24H110L146 128Q137 137 128 128T110 128T92 128T74 128T56 128T38 128T14 128Z" fill="url(#dr-shOff)"/><path class="on" d="M50 24H110L146 128Q137 137 128 128T110 128T92 128T74 128T56 128T38 128T14 128Z" fill="url(#dr-shOn)"/>
  <path d="M50 24H110L146 128Q137 137 128 128T110 128T92 128T74 128T56 128T38 128T14 128Z" fill="url(#dr-pl)"/>
  <path d="M53 25L22 128" stroke="#8a2f55" stroke-opacity=".28" stroke-width="1.6"/><path d="M59 25L35 128" stroke="#8a2f55" stroke-opacity=".28" stroke-width="1.6"/><path d="M65 25L48 128" stroke="#8a2f55" stroke-opacity=".28" stroke-width="1.6"/><path d="M71 25L61 128" stroke="#8a2f55" stroke-opacity=".28" stroke-width="1.6"/><path d="M77 25L74 128" stroke="#8a2f55" stroke-opacity=".28" stroke-width="1.6"/><path d="M83 25L87 128" stroke="#8a2f55" stroke-opacity=".28" stroke-width="1.6"/><path d="M89 25L100 128" stroke="#8a2f55" stroke-opacity=".28" stroke-width="1.6"/><path d="M95 25L113 128" stroke="#8a2f55" stroke-opacity=".28" stroke-width="1.6"/><path d="M101 25L126 128" stroke="#8a2f55" stroke-opacity=".28" stroke-width="1.6"/><path d="M107 25L139 128" stroke="#8a2f55" stroke-opacity=".28" stroke-width="1.6"/><path d="M48 23H112" stroke="#8e3a58" stroke-width="4" stroke-linecap="round"/></g>
`;
/** The lamp on the table: lit when somebody waits for you. */
export const Lamp = ({ lit = false, says }: { lit?: boolean; says?: string }) => <span className="dr-lamp" data-lit={lit ? '' : undefined} data-say={says} aria-hidden><svg viewBox="0 0 160 250" dangerouslySetInnerHTML={{ __html: LAMP }} /></span>;

/** The guard's disc: raised, the train leaves. */
export const Disc = ({ green = false }: { green?: boolean }) => (
  <svg className="dr-disc" data-green={green ? '' : undefined} viewBox="0 0 160 160" aria-hidden>
    <defs><radialGradient id="dr-enG" cx=".36" cy=".26" r=".9"><stop offset="0" stopColor="#4fc78a" /><stop offset=".45" stopColor="#0f8a55" /><stop offset="1" stopColor="#06553e" /></radialGradient></defs>
    <circle cx="80" cy="80" r="77" fill="#fffaf0" stroke="#b9b7c6" strokeWidth="2" />{green && <circle cx="80" cy="80" r="64" fill="url(#dr-enG)" />}
    <path d="M28 62A56 56 0 0 1 96 26" fill="none" stroke={green ? '#fff' : '#c9b9a0'} strokeOpacity=".55" strokeWidth="5" strokeLinecap="round" />
  </svg>
);

const zig = (y: number, d: number) => Array.from({ length: 13 }, (_, i) => `${i * 10} ${y + (i % 2 ? d : 0)}`);
const BAG = `M${zig(0, 5).join('L')}L120 178L${zig(178, -5).reverse().join('L')}Z`;
const ray = (i: number) => `${(60 + 170 * Math.cos(i * Math.PI / 9)).toFixed(1)} ${(92 + 170 * Math.sin(i * Math.PI / 9)).toFixed(1)}`;
/** A pack nobody has opened yet, with its number. */
export const Booster = ({ nth }: { nth: number }) => (
  <svg className="dr-booster" viewBox="0 0 120 178" aria-hidden>
    <defs>
      <linearGradient id="dr-foil" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stopColor="#b9721c" /><stop offset=".12" stopColor="#ffe89a" /><stop offset=".3" stopColor="#f4bb2f" /><stop offset=".62" stopColor="#e59a1e" /><stop offset=".8" stopColor="#fff0b0" /><stop offset="1" stopColor="#a55a1c" /></linearGradient>
      <clipPath id="dr-bag"><path d={BAG} /></clipPath>
    </defs>
    <g clipPath="url(#dr-bag)">
      <rect width="120" height="178" fill="url(#dr-foil)" /><g fill="#d5402f">{Array.from({ length: 18 }, (_, i) => <path key={i} d={`M60 92L${ray(i)}L${ray(i + 0.5)}Z`} />)}</g><rect width="120" height="178" fill="url(#dr-foil)" opacity=".32" />
      <circle cx="60" cy="92" r="43" fill="#14243c" /><circle cx="60" cy="92" r="37" fill="none" stroke="#ffe08a" strokeWidth="3" />
      <g fill="#fff" opacity=".28"><path d="M14 0L34 0L22 178L6 178Z" /><path d="M88 0L94 0L104 178L96 178Z" /></g><g fill="#5a2a12" opacity=".28"><rect width="120" height="17" /><rect y="161" width="120" height="17" /></g>
      <g stroke="#fff3c4" strokeOpacity=".6" strokeWidth="1.2">{[5, 9, 13, 165, 169, 173].map((y) => <path key={y} d={`M0 ${y}H120`} />)}</g>
    </g>
    <g transform={`translate(${60 - DIGIT[nth][0] * 0.24} 68) scale(.48)`} fill="none" stroke="#fffaf0" strokeWidth="18"><path d={DIGIT[nth][1]} /></g>
  </svg>
);

/** The back of a card: the line's own. */
export const Back = () => (
  <svg className="dr-cardback" viewBox="0 0 186 266" preserveAspectRatio="none" aria-hidden>
    <rect width="186" height="266" fill="#8f1d38" />
    <g fill="none" stroke="#f1c9a0" strokeWidth="3">{[118, 92, 66, 40].map((r) => <circle key={r} cx="93" cy="133" r={r} opacity={0.3 + (118 - r) / 160} />)}<path d="M93 0V266M0 133H186" opacity=".35" /><rect x="12" y="12" width="162" height="242" rx="8" /></g>
    <circle cx="93" cy="133" r="27" fill="#f6dcb4" /><path d="M81 118V148M105 118V148M81 133H105" stroke="#8f1d38" strokeWidth="7" />
  </svg>
);

/** A luggage label: what has not happened yet. */
export const Tag = ({ children, tone }: { children: ReactNode; tone?: 'good' | 'bad' }) => <span className="dr-tagged"><span className="dr-tag" data-tone={tone}>{children}</span></span>;
