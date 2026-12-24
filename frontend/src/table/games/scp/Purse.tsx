/** The thieves' purse over the great curtain: its seam gives, and what a card takes falls out of it. */
import { useEffect, useState, type CSSProperties } from 'react';
import { still } from '../../kit/motion';
import { say } from '../../audio';
import { Sign } from './marks';
import type { Site } from './plan';
import { FALLS_MS } from './tempo';

const MOST = 14, APART = 0.62; // so many coins are drawn, and the last sets out so far into the fall of the first
/** Where a coin comes to lie, left and right of the purse in its widths, and how it turns on its way. */
const lies = (i: number): [x: number, turns: number, up: number] => [((i * 0.618) % 1) * 1.7 - 0.95, (i % 2 ? -1 : 1) * (1.2 + ((i * 0.37) % 1)), (i * 0.29) % 1];

/** `spills`: when it gives way, in ms, and `k`: how much faster than usual all this goes. */
export function Purse({ had, pays, spills, k, s }: { had: number; pays: number; spills: number; k: number; s: Pick<Site, 'phone' | 'u' | 'h'> }) {
  const quiet = still(), coins = Math.min(MOST, pays), left = Math.max(0, had - pays);
  const wide = s.phone ? 104 : 250, drop = s.h * 0.965 - wide * s.u * (1.65 * 0.88 + 0.27); // from the seam to the floor
  const [holds, setHolds] = useState(quiet ? left : had);
  const leaves = (i: number) => spills + FALLS_MS * k * APART * (coins > 1 ? i / Math.max(coins - 1, 4) : 0);

  useEffect(() => {
    const heavy = Math.min(5, -9 + 1.4 * pays), at = (ms: number) => (quiet ? 0 : ms / 1000);
    say('spill', { after: at(spills), gain: heavy });
    for (let i = 0; i < coins; i += Math.max(1, Math.ceil(coins / 5))) say('coin', { after: at(leaves(i) + FALLS_MS * k * 0.6), gain: Math.min(3, heavy + 3), pan: 0.3 });
    if (quiet) return undefined;
    const ticks = Array.from({ length: coins }, (_, i) => setTimeout(() => setHolds(i === coins - 1 ? left : Math.round(had - (pays * (i + 1)) / coins)), leaves(i)));
    return () => ticks.forEach(clearTimeout);
    // Once, as it comes up.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="scp-purse" style={{ '--wide': wide, '--drop': Math.round(drop), '--spills': `${Math.round(spills)}ms`, '--falls': `${Math.round(FALLS_MS * k)}ms`, '--slack': 0.62 + 0.38 * Math.min(1, left / Math.max(1, had)) } as CSSProperties} aria-hidden>
      {Array.from({ length: coins }, (_, i) => {
        const [x, turns, up] = lies(i);
        return <i key={i} className="scp-spilt" style={{ '--x': x, '--turns': turns, '--up': up, '--at': `${Math.round(leaves(i))}ms` } as CSSProperties}><Sign is="coin" /></i>;
      })}
      <svg viewBox="0 0 200 330">
        <path className="scp-purse-cord" d="M100 0V112" />
        <g className="scp-purse-bag">
          <path d="M70 92C78 102 122 102 130 92L124 122C168 146 192 190 190 236 188 286 152 312 100 312S12 286 10 236C8 190 32 146 76 122Z" />
          <path className="scp-purse-tie" d="M74 121C90 128 110 128 126 121" />
          <path className="scp-purse-seam" d="M58 300L72 286 84 304 97 284 110 305 124 287 142 301 132 322 100 330 68 322Z" />
        </g>
      </svg>
      <b>{holds}</b>
    </div>
  );
}
