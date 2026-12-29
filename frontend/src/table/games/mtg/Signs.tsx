/** What is drawn on the page and not woven: blossoms, banners, the backs of cards, marks. */
import { useId } from 'react';
import { CROSS } from '../../magic/countered';
import { Sign } from '../../magic/mana';
import { Out } from '../../magic/rip';
import { CREAM, GOLD, INK, LAND, type Dye } from './cloth/dye';

const PETALS = Array.from({ length: 10 }, (_, i) => i * 36);
/** A land: its heart is the mana it gives, in halves for two kinds. One that gives none, and is only given up for another land, says that it goes:
 * with the diamond of colourless mana Escape Tunnel was laid to pay with, and could not (the critic, 2026-12-24). */
export function Blossom({ dyes }: { dyes: Dye[] }) {
  const [a = 'C', b = a] = dyes, two = a !== b;
  return (
    <svg viewBox="0 0 46 46" aria-hidden>
      <g className="ty-petals">{PETALS.map((turn, i) => <ellipse key={turn} cx="23" cy="6.400" rx="4.700" ry="5.800" transform={`rotate(${turn} 23 23)`} fill={LAND[i % 2 ? a : b].petals[i % 2]} stroke={INK} strokeWidth="1.300" />)}</g>
      <circle cx="23" cy="23" r="14.500" fill={LAND[a].disc} stroke={INK} strokeWidth="2" />
      {two && <path d="M33.250 12.750A14.500 14.500 0 0 1 12.750 33.250Z" fill={LAND[b].disc} stroke={INK} strokeWidth="1.400" />}
      <g color={INK}>
        {two ? <><svg x="12" y="12" width="12.500" height="12.500"><Glyph of={a} /></svg><svg x="22" y="22" width="12.500" height="12.500"><Glyph of={b} /></svg></>
          : !dyes.length ? <Out x="13.500" y="13" width="19" height="19" /> : <svg x="12.500" y="12.500" width="21" height="21"><Glyph of={a} /></svg>}
      </g>
    </svg>
  );
}
/** On a land that can do more than give mana: a paw for one that gets up as a creature, a star for any other (a player, 2026-12-29: which of these eight discs is it?). */
export const MoreIn = ({ wakes }: { wakes: boolean }) => (
  <svg className="ty-more-in" viewBox="0 0 24 24" aria-hidden><path d={wakes ? 'M12 12c3.600 0 6.500 3 6.500 6 0 2.200-1.600 3.400-3.400 3.400-1.200 0-2-.600-3.100-.600s-1.900.600-3.100.600c-1.800 0-3.400-1.200-3.400-3.400 0-3 2.900-6 6.500-6ZM4.300 8.200c1.500 0 2.500 1.500 2.500 3.200S5.800 14 4.300 14 1.800 13 1.800 11.300s1-3.100 2.500-3.100ZM19.700 8.200c1.500 0 2.500 1.400 2.500 3.100S21.200 14 19.700 14s-2.500-.900-2.500-2.600 1-3.200 2.500-3.200ZM8.700 2.500c1.500 0 2.500 1.600 2.500 3.500s-1 3.300-2.500 3.300S6.200 7.900 6.200 6s1-3.500 2.500-3.500ZM15.300 2.500c1.500 0 2.500 1.600 2.500 3.500s-1 3.300-2.500 3.300-2.500-1.400-2.500-3.300 1-3.500 2.500-3.500Z' : 'M12 1.500 14.300 9.700 22.500 12l-8.200 2.300L12 22.500l-2.300-8.200L1.500 12l8.200-2.300L12 1.500Z'} fill="currentColor" /></svg>
);
/** A shield: somebody blocks. `no`: nobody does. */
export const ShieldSign = ({ no = false }: { no?: boolean }) => (
  <svg className="ty-shield-sign" viewBox="0 0 24 24" aria-hidden><path d="M12 2.500 20 5v6.500c0 5-3.400 8.300-8 10-4.600-1.700-8-5-8-10V5Z" fill={no ? 'none' : 'currentColor'} stroke="currentColor" strokeWidth="2.200" strokeLinejoin="round" />{no && <path d="M4 21 20 3" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" />}</svg>
);
const Glyph = ({ of }: { of: Dye }) => (of === 'C' ? <svg viewBox="0 0 24 24"><path d="M12 3.500 19.500 12 12 20.500 4.500 12Z" fill="none" stroke="currentColor" strokeWidth="2.600" /></svg> : <Sign of={of} />);

const pole = (from: number, to: number) => <>
  <path d={`M18 ${to}V${from}`} stroke={INK} strokeWidth="12" strokeLinecap="round" /><path d={`M18 ${to}V${from}`} stroke="#b98a5c" strokeWidth="7.500" strokeLinecap="round" /><path d={`M16.500 ${to}V${from}`} stroke="#e0bb85" strokeWidth="2" />
</>;
const FRINGE = Array.from({ length: 9 }, (_, i) => `M${186 - (i < 5 ? i : 8 - i) * 5.4} ${24 + i * 13.5}l14 1.5`).join('');
/** Where a banner is torn across: what stays on the pole, and what falls. */
const RIP = 'L128 8L118 34L136 52L114 74L132 98L112 122L124 158', TORN = [`M0 -20${RIP}L0 170Z`, `M230 -20${RIP}L230 170Z`];
/** A player's banner on its pole. `broken`: the pole has snapped where the band holds it and leans, and the outer half of the banner falls. */
export function Standard({ mine, short, broken = false }: { mine: boolean; short: boolean; broken?: boolean }) {
  const [cloth, thread] = mine ? [CREAM, '#2f6a5a'] : ['#2a1a33', '#a8393f'], foot = short ? 150 : 321, own = useId();
  const top = <><path d="M18 18v7M18 146v6" stroke={GOLD} strokeWidth="10" /><path d="M18 -2l9 15-9 13-9-13z" fill={GOLD} stroke={INK} strokeWidth="2" /></>;
  const flag = <>
    <path d={FRINGE} stroke={GOLD} strokeWidth="3" />
    <path className="ty-flag" d="M22 24C70 12 118 40 204 22L176 82 204 140C118 156 70 130 22 142z" fill={cloth} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M22 32C70 20 118 48 190 32L168 82 190 131C118 146 70 121 22 134" fill="none" stroke={GOLD} strokeWidth="3.500" /><path d="M22 41C70 29 118 56 178 42M22 125C70 112 118 137 178 122" fill="none" stroke={thread} strokeWidth="5" />
  </>;
  if (!broken) return <svg className="ty-pole" viewBox="0 0 220 330" aria-hidden>{pole(20, foot)}{top}{flag}</svg>;
  return (
    <svg className="ty-pole" viewBox="0 0 220 330" aria-hidden>
      {TORN.map((d, i) => <clipPath key={d} id={`${own}${i}`}><path d={d} /></clipPath>)}
      {!short && <>{pole(170, foot)}<path d="M12 174l1 -15 4 9 2 -17 3 14 2 -6v15z" fill="#e0bb85" stroke={INK} strokeWidth="2" /></>}
      <g className="ty-snapped">
        {pole(20, 142)}<path d="M12 140l2 13 3 -8 2 17 3 -15 2 7v-14z" fill="#e0bb85" stroke={INK} strokeWidth="2" />{top}
        <g clipPath={`url(#${own}0)`}>{flag}</g><g className="ty-torn"><g clipPath={`url(#${own}1)`}>{flag}</g></g>
      </g>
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
  burn: 'M12 .800l2.500 6L19.900 4.100l-2.700 5.400 6 2.500-6 2.500 2.700 5.400-5.400-2.700-2.500 6-2.500-6-5.400 2.700 2.700-5.400-6-2.500 6-2.500L4.100 4.100l5.400 2.700Z', // a blow: the flame is red mana
  kill: 'M3 1.500h18v6.700l-3.300 2.600 2.800 2.800-4 2.200-3.900-3.300-3.400 3.900-2.800-2.700L3 15.500z', // torn cloth, and its threads come loose (`LOOSE`): the skull is black mana
  counter: CROSS,
  back: 'M10 3 2.500 10 10 17v-4.500h5.500a3.500 3.500 0 0 1 0 7H10V22h5.500a6.200 6.200 0 0 0 0-12.200H10z',
  grow: 'M12 2l7.500 9h-4.700v10H9.200V11H4.500z',
  aim: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm0 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zm0 3.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5z',
} as const;
export type Does = keyof typeof DOES;
/** In words: `n` is how much, where it says so. */
export function doesSays(does: Does, n = ''): string {
  switch (does) {
    case 'burn': return `${n && `${n} `}damage to what it is aimed at.`.replace(/^d/, 'D');
    case 'kill': return 'It takes what it is aimed at from the table.';
    case 'counter': return 'The spell it is aimed at does not happen.';
    case 'back': return 'What it is aimed at goes back to where it came from.';
    case 'grow': return n ? `What it is aimed at gets ${n}.` : 'What it is aimed at grows stronger.';
    case 'aim': return 'It is aimed at this.';
  }
}
const LOOSE = 'M4.700 17c.200 2.500 1.700 2.800 1.100 5.500M10.800 17c0 2.700-1 3.300.600 6M17.200 17.500c0 2.200 1.200 2.600.600 5';
export const DoesSign = ({ of }: { of: Does }) => <svg viewBox="0 0 24 24" aria-hidden><path d={DOES[of]} fillRule="evenodd" fill="currentColor" />{of === 'kill' && <path d={LOOSE} fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" />}</svg>;
/** Stop: an open hand. */
export const Palm = () => <svg viewBox="0 0 24 24" aria-hidden><path d="M7.800 12V5.200M11.300 11V3.200M14.800 11V4.200M18.300 12.500V7" fill="none" stroke="currentColor" strokeWidth="2.700" strokeLinecap="round" /><path d="M6.500 10.500h13.200v4.800a6.700 6.700 0 0 1-6.700 6.700c-2.700 0-4.400-1-5.700-3L3.300 13.400c-.9-1.500 1-2.900 2.200-1.700l1 1z" fill="currentColor" /></svg>;
/** A flag as it stands on the cord. */
export const Flag = () => <svg viewBox="0 0 24 24" aria-hidden><path d="M5.500 2v20" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" /><path d="M6 2.500 21 7.500 6 13.500z" fill="currentColor" /></svg>;
