/** What is drawn on the page and not woven: blossoms, banners, the backs of cards, marks. */
import { Sign } from '../../magic/mana';
import { CREAM, GOLD, INK, LAND, type Dye } from './cloth/dye';

const PETALS = Array.from({ length: 10 }, (_, i) => i * 36);
/** A land: its heart is the mana it gives, in halves for two kinds. */
export function Blossom({ dyes }: { dyes: Dye[] }) {
  const [a, b = a] = dyes.length ? dyes : (['C'] as Dye[]), two = a !== b;
  return (
    <svg viewBox="0 0 46 46" aria-hidden>
      <g className="ty-petals">{PETALS.map((turn, i) => <ellipse key={turn} cx="23" cy="6.400" rx="4.700" ry="5.800" transform={`rotate(${turn} 23 23)`} fill={LAND[i % 2 ? a : b].petals[i % 2]} stroke={INK} strokeWidth="1.300" />)}</g>
      <circle cx="23" cy="23" r="14.500" fill={LAND[a].disc} stroke={INK} strokeWidth="2" />
      {two && <path d="M33.250 12.750A14.500 14.500 0 0 1 12.750 33.250Z" fill={LAND[b].disc} stroke={INK} strokeWidth="1.400" />}
      <g color={INK}>
        {two ? <><svg x="12" y="12" width="12.500" height="12.500"><Glyph of={a} /></svg><svg x="22" y="22" width="12.500" height="12.500"><Glyph of={b} /></svg></>
          : <svg x="12.500" y="12.500" width="21" height="21"><Glyph of={a} /></svg>}
      </g>
    </svg>
  );
}
const Glyph = ({ of }: { of: Dye }) => (of === 'C' ? <svg viewBox="0 0 24 24"><path d="M12 3.500 19.500 12 12 20.500 4.500 12Z" fill="none" stroke="currentColor" strokeWidth="2.600" /></svg> : <Sign of={of} />);

const FRINGE = Array.from({ length: 9 }, (_, i) => `M${186 - (i < 5 ? i : 8 - i) * 5.4} ${24 + i * 13.5}l14 1.5`).join('');
/** A player's banner on its pole. */
export function Standard({ mine, short }: { mine: boolean; short: boolean }) {
  const [cloth, thread] = mine ? [CREAM, '#2f6a5a'] : ['#2a1a33', '#a8393f'], foot = short ? 150 : 321;
  return (
    <svg className="ty-pole" viewBox="0 0 220 330" aria-hidden>
      <path d={`M18 ${foot}V20`} stroke={INK} strokeWidth="12" strokeLinecap="round" /><path d={`M18 ${foot}V20`} stroke="#b98a5c" strokeWidth="7.500" strokeLinecap="round" /><path d={`M16.500 ${foot}V20`} stroke="#e0bb85" strokeWidth="2" />
      <path d="M18 150v7M18 18v7M18 146v6" stroke={GOLD} strokeWidth="10" /><path d="M18 -2l9 15-9 13-9-13z" fill={GOLD} stroke={INK} strokeWidth="2" />
      <path d={FRINGE} stroke={GOLD} strokeWidth="3" />
      <path className="ty-flag" d="M22 24C70 12 118 40 204 22L176 82 204 140C118 156 70 130 22 142z" fill={cloth} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M22 32C70 20 118 48 190 32L168 82 190 131C118 146 70 121 22 134" fill="none" stroke={GOLD} strokeWidth="3.500" /><path d="M22 41C70 29 118 56 178 42M22 125C70 112 118 137 178 122" fill="none" stroke={thread} strokeWidth="5" />
    </svg>
  );
}

const FIVE: Dye[] = ['W', 'U', 'B', 'R', 'G'];
/** The back of a card. */
export const Back = () => (
  <svg className="ty-back" viewBox="0 0 50 70" aria-hidden>
    <rect x="1" y="1" width="48" height="68" rx="4" fill="#7c4a35" stroke={INK} strokeWidth="1.800" /><rect x="4.500" y="4.500" width="41" height="61" rx="2.500" fill="#4b2d3a" stroke={GOLD} strokeWidth="1.200" />
    <ellipse cx="25" cy="35" rx="14" ry="21" fill="#a8393f" stroke={GOLD} strokeWidth="1.600" />
    {FIVE.map((c, i) => <circle key={c} cx={25 + 7.5 * Math.sin(i * 1.2566)} cy={35 - 9 * Math.cos(i * 1.2566)} r="3" fill={LAND[c].disc} stroke={INK} strokeWidth=".9" />)}
  </svg>
);

/** A sword, for what gets through to a player. */
export const Blade = () => (
  <svg className="ty-blade" viewBox="0 0 52 74" aria-hidden>
    <path d="M26 73L17 58V24h18v34z" fill="#e9ecdf" stroke={INK} strokeWidth="2" /><path d="M26 66V26" stroke="#9aa7a5" strokeWidth="3" /><path d="M8 18h36v7H8z" fill={GOLD} stroke={INK} strokeWidth="2" />
    <path d="M22 6h8v12h-8z" fill="#8a4a3a" stroke={INK} strokeWidth="2" /><circle cx="26" cy="5" r="4" fill={GOLD} stroke={INK} strokeWidth="2" />
  </svg>
);

/** What a spell will do to what it is aimed at, as one sign. */
export const DOES = {
  burn: 'M12.800 1.500c1.200 4.300-4.200 6.300-3.600 10.600.600 1.400 2.200 1 2.200-.400 0-1.800 1.400-2.900 1.500-4.500 3.800 2 6 5 6 8.300a6.900 6.900 0 0 1-13.800 0C5.100 9.800 11.300 7.800 12.800 1.500z',
  kill: 'M12 2.500c-5.200 0-8.700 3.300-8.700 7.800 0 2.700 1.200 4.600 3.200 5.700v4.500h11V16c2-1.100 3.200-3 3.200-5.700 0-4.500-3.500-7.800-8.700-7.800zM8.400 8.800a2.100 2.300 0 1 1 0 4.600 2.100 2.300 0 0 1 0-4.600zm7.200 0a2.100 2.300 0 1 1 0 4.600 2.100 2.300 0 0 1 0-4.600z',
  counter: 'M5.600 2.800 12 9.200l6.400-6.400 2.800 2.800L14.800 12l6.400 6.400-2.800 2.800L12 14.800l-6.400 6.400-2.800-2.800L9.200 12 2.800 5.600z',
  back: 'M10 3 2.500 10 10 17v-4.500h5.500a3.500 3.500 0 0 1 0 7H10V22h5.500a6.200 6.200 0 0 0 0-12.200H10z',
  grow: 'M12 2l7.500 9h-4.700v10H9.200V11H4.500z',
  aim: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm0 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zm0 3.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5z',
} as const;
export type Does = keyof typeof DOES;
export const DoesSign = ({ of }: { of: Does }) => <svg viewBox="0 0 24 24" aria-hidden><path d={DOES[of]} fillRule="evenodd" fill="currentColor" /></svg>;
