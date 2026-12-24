/** What this game's board is drawn with: the Energy signs, the card's back, the coin and the small marks. */
import { memo, type CSSProperties, type ReactNode } from 'react';
import type { Type } from './types';

export const COLOURS: Record<Type, string> = {
  Fire: '#e5432a', Water: '#2487d6', Grass: '#3c9f48', Lightning: '#f4bf12', Psychic: '#a04bb0', Darkness: '#235762',
  Fighting: '#b4602a', Metal: '#8796a1', Dragon: '#b0902c', Colorless: '#e9e4da',
};

const SHAPES: Record<Type, ReactNode> = {
  Fire: <path d="M12.6 2.6c.5 3-1 4.3-2.4 6C8.7 10.3 7 12 7 14.9c0 3.3 2.3 5.7 5.2 5.7s5.3-2.3 5.3-5.5c0-2.4-1.3-3.7-2-5.3-.4 1-.9 1.5-1.7 1.9.7-3.2.6-6.5-1.2-9.1Zm-.4 16.2c-1.3 0-2.3-1-2.3-2.3 0-1.5 1.2-2.1 1.9-3.6 1.2 1 2.6 2 2.6 3.7 0 1.3-1 2.2-2.2 2.2Z" />,
  Water: <path d="M12 2.7c2.6 4 5.6 7 5.6 11.1a5.6 5.6 0 0 1-11.2 0C6.4 9.7 9.4 6.7 12 2.7Zm-3 11.6c.2 1.7 1.3 2.9 3 3.1" fillRule="evenodd" />,
  Grass: <path d="M4.3 4.6c7.6-.7 14 2 14.6 8.3.2 1.7-.3 3.2-1.2 4.4l2 2.2-1.4 1.3-2.1-2.2c-4.7 3-11-.6-11.9-14Zm3.3 2.9c1.3 4.3 3.8 7.3 7.3 9.3-2.3-3.2-4.5-6.2-7.3-9.3Z" fillRule="evenodd" />,
  Lightning: <path d="M14.9 2.2 5.8 13.1h5L8.6 21.8l9.7-11.7h-5.4l2-7.9Z" />,
  Psychic: <path d="M12 5.6c5 0 8.3 3.4 9.6 6.4-1.3 3-4.6 6.4-9.6 6.4S3.7 15 2.4 12c1.3-3 4.6-6.4 9.6-6.4Zm0 1.9a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Zm0 2.1a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8Z" fillRule="evenodd" />,
  Darkness: <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 2.2c-1.9 1.3-2.7 3-2.5 4.9.3 2.5 2.3 4.1 4.7 4.1 1.6 0 3-.6 4.1-1.9A6.8 6.8 0 1 1 12 5.2Z" fillRule="evenodd" />,
  Fighting: <path d="M5 10.5c0-1.2 2.2-1.3 2.4-.2V8.5c0-1.5 2.5-1.5 2.7 0 .1-1.6 2.7-1.6 2.8 0 .2-1.3 2.6-1.3 2.7.2v1.6c.3-1 2.4-.9 2.4.4v4.4c0 3-2 5.2-5.3 5.2H11c-3.5 0-6-2.2-6-5.3Zm3.6 3.2h5.8v1.5H8.6Z" fillRule="evenodd" />,
  Metal: <path d="M12 3.2 19.6 7.6v8.8L12 20.8l-7.6-4.4V7.6Zm0 3.7-4.4 2.6v5L12 17.1l4.4-2.6v-5Z" fillRule="evenodd" />,
  Dragon: <path d="M5 4.5c2.2 4 2.3 8.5 1.3 14C9.6 15.2 11 10.5 9.8 4Zm5.7-.6c1.9 4.7 1.5 9.9-.3 16 4-3.8 5.6-9.8 4-16.5Zm5.3.8c1.2 4 .7 8-1 13 3.3-2.7 4.9-7.4 4.2-12.3Z" />,
  Colorless: <path d="m12 2.7 2.2 5.5 5.9-.8-3.7 4.6 3.7 4.6-5.9-.8L12 21.3l-2.2-5.5-5.9.8L7.6 12 3.9 7.4l5.9.8Z" />,
};

export function Glyph({ type }: { type: Type }) {
  return <svg viewBox="0 0 24 24" aria-hidden className="pk-glyph">{SHAPES[type]}</svg>;
}

/** An Energy as a bead. `empty`: a place in a cost that nothing fills yet. What stands around it says what it is there for. */
export function Bead({ type, empty, className = '', style }: { type: Type; empty?: boolean; className?: string; style?: CSSProperties }) {
  return (
    <i className={`pk-bead ${className}`} data-type={type} data-empty={empty ? '' : undefined}
      style={{ '--bead': COLOURS[type], ...style } as CSSProperties}>
      <Glyph type={type} />
    </i>
  );
}

/** The back of every card. */
export const Back = memo(function Back({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 63 88" className={`pk-back ${className}`} aria-hidden>
      <rect width="63" height="88" rx="3.2" fill="#1c3f86" />
      <rect x="3.5" y="3.5" width="56" height="81" rx="2" fill="#2d62b8" />
      <path d="M3.5 60C18 50 18 34 31.5 30S52 12 59.5 8v32C48 46 45 60 31.5 64S12 78 3.5 82Z" fill="#4c86d9" opacity=".7" />
      <path d="M3.5 38C14 34 16 20 30 16S48 5 56 3.5h-52.5Z" fill="#214f9f" opacity=".8" />
      <circle cx="31.5" cy="44" r="16.5" fill="#12306b" opacity=".45" />
      <path d="M16.5 44a15 15 0 0 1 30 0Z" fill="#e23c2f" />
      <path d="M16.5 44a15 15 0 0 0 30 0Z" fill="#f7f5ee" />
      <path d="M20 37a13 13 0 0 1 9-6.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity=".65" />
      <path d="M16.5 44h30" stroke="#17274a" strokeWidth="3" />
      <circle cx="31.5" cy="44" r="15" fill="none" stroke="#17274a" strokeWidth="2.2" />
      <circle cx="31.5" cy="44" r="4.6" fill="#f7f5ee" stroke="#17274a" strokeWidth="2.2" />
    </svg>
  );
});

export function Coin({ heads }: { heads: boolean }) {
  const side = (front: boolean) => (
    <svg viewBox="0 0 100 100" className="pk-coin-side" data-side={front ? 'heads' : 'tails'} aria-hidden>
      <circle cx="50" cy="50" r="49" fill={front ? '#d99a16' : '#8c98a6'} />
      <circle cx="50" cy="50" r="42" fill={front ? '#ffd44d' : '#d3dbe3'} />
      {front ? (
        <g stroke="#a86f08" strokeWidth="5" fill="none">
          <circle cx="50" cy="50" r="27" /><path d="M23 50h54" /><circle cx="50" cy="50" r="8" fill="#ffd44d" />
        </g>
      ) : <path d="m50 24 7.5 17.5 19 1.8-14.3 12.7 4.2 18.6L50 64.8 33.6 74.6l4.2-18.6L23.5 43.3l19-1.8Z" fill="#8c98a6" />}
      <path d="M22 34a34 34 0 0 1 22-17" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".7" />
    </svg>
  );
  return <span className="pk-coin" data-heads={heads ? '' : undefined}>{side(true)}{side(false)}</span>;
}

/** Damage counters, as the number they take: an orange disc, as they are laid down. */
export const Counters = ({ n }: { n: number }) => <span className="pk-counter">{n}</span>;
/** Beside a number: Weakness has doubled it. */
export const WeakSign = () => <svg viewBox="0 0 24 24" aria-hidden className="pk-weak"><path d="M12.0 0.4L14.2 5.3L18.8 2.6L17.7 7.9L23.0 8.4L19.0 12.0L23.0 15.6L17.7 16.1L18.8 21.4L14.2 18.7L12.0 23.6L9.8 18.7L5.2 21.4L6.3 16.1L1.0 15.6L5.0 12.0L1.0 8.4L6.3 7.9L5.2 2.6L9.8 5.3Z" /></svg>;

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
export const PersonSign = () => <svg viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="7.5" r="4.2" fill="currentColor" /><path d="M4 21c0-5 3.5-7.6 8-7.6s8 2.6 8 7.6Z" fill="currentColor" /></svg>;
export const FlagSign = () => <svg viewBox="0 0 24 24" aria-hidden><path d="M6 21.5V3" {...line} /><path d="M7 4c4-2 7 2 12 0v9c-5 2-8-2-12 0Z" fill="currentColor" /></svg>;
export const SwapSign = () => <svg viewBox="0 0 24 24" aria-hidden><path d="M20 8.5H5m4-4.5L4.5 8.5 9 13M4 16h15m-4-4.5 4.5 4.5-4.5 4.5" {...line} /></svg>;

/** What lies on a Pokémon, as a round mark. None is the sign of an Energy, which is round too: no bolt, no single flame, no drop. */
export const CONDITIONS: Record<string, { colour: string; sign: ReactNode }> = {
  Asleep: { colour: '#5b6fb8', sign: <path d="M8 6h8l-8 12h8" {...line} /> },
  Paralyzed: { colour: '#a87400', sign: <path d="M2.5 13.5 6.4 7l3.8 10.5L14 6.5l3.7 11 3.8-6.5" {...line} /> },
  Confused: { colour: '#c4508f', sign: <path d="M12 12c0-2 3-2 3 .5S12 16 9.5 14 8 7 12.5 7s6 4 5 7.5S12 20 8 18" {...line} /> },
  Poisoned: { colour: '#7b3fa0', sign: <path d="M12 2.8a8.4 8.4 0 0 0-8.4 8.3c0 2.7 1.3 4.6 3.2 5.8v2.9c0 .8.6 1.4 1.4 1.4h7.6c.8 0 1.4-.6 1.4-1.4v-2.9c1.9-1.2 3.2-3.1 3.2-5.8A8.4 8.4 0 0 0 12 2.8ZM8.5 9.3a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6Zm7 0a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6ZM12 14.6l1.4 2.6h-2.8Z" fill="currentColor" fillRule="evenodd" /> },
  Burned: { colour: '#d2401a', sign: <path d="M3 21C1.8 16.2 3.2 13 4.8 9.2c1.2 1.5 1.9 2.7 2.2 4.3C8.3 10.2 9.4 7 11.2 2.2c2.2 3.3 3.5 6.8 3.9 10.8 1-1.5 1.7-3.1 2.3-5.3 2.7 4.2 4.7 8.5 3.6 13.3Z" fill="currentColor" /> },
};

export const ConditionSign = ({ name }: { name: string }) => <svg viewBox="0 0 24 24" aria-hidden>{CONDITIONS[name]?.sign}</svg>;

/** What another card laid on it until a turn is over: square, where a Special Condition is round. The claws of an attack and the arrows of a retreat, barred; and one Energy more to pay. */
const bar = <path d="M4 20 20 4" stroke="#ff6a5e" strokeWidth="3.4" strokeLinecap="round" />;
export const MARK_SIGNS: Record<string, ReactNode> = {
  "Can't attack": <><path d="M7.5 3.5C9 9 8.5 15 5.5 20.5M13 3c1.5 6 1 12-2 18M18.5 3.5c1.5 5.5 1 11.5-2 17" {...line} />{bar}</>,
  "Can't retreat": <><path d="M20 8.5H5m4-4.5L4.5 8.5 9 13M4 16h15m-4-4.5 4.5 4.5-4.5 4.5" {...line} />{bar}</>,
  'Attacks and retreat cost 1 more': <><path d="M2 12h8M6 8v8" {...line} strokeWidth={3} /><path d="m13.5 8 4-3v14.5" {...line} strokeWidth={3} /></>,
};
export const MarkSign = ({ note }: { note: string }) => <svg viewBox="0 0 24 24" aria-hidden>{MARK_SIGNS[note]}</svg>;
