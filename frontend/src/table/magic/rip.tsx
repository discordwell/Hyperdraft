/** A card that will fall is torn from its upper edge down to the middle, and stays so until the blow; the blow tears the rest, along the same line. */
import type { SVGProps } from 'react';
import type { Who } from '../types';

/** From the upper edge to the lower one, in hundredths of the card. */
export const RIP: readonly (readonly [number, number])[] = [[57, -2], [52, 7], [58, 15], [50, 25], [56, 35], [49, 46], [54, 58], [47, 69], [52, 80], [46, 91], [50, 102]];
const DOWN = 6; // so many of its points are torn already

/** How far the two sides stand apart there: most at the edge. */
const gap = (y: number): number => 7.5 * Math.max(0, 1 - Math.max(0, y) / RIP[DOWN][1]);
const torn = RIP.slice(0, DOWN + 1);
const left = torn.map(([x, y]) => [x - gap(y), y]), right = torn.map(([x, y]) => [x + gap(y), y]).reverse();
const path = (points: readonly (readonly number[])[]): string => points.map(([x, y]) => `${x.toFixed(1)} ${y}`).join('L');
const HOLE = `M${path([...left, ...right])}Z`, EDGE = `M${path(left)}L${path(right)}`;

/** It leaves the match and does not die: an arrow out of a box. `says`: for how long. */
export const Gone = ({ says }: { says: string }) => (
  <span className="mx-gone" role="img" aria-label="It will be gone" data-say={says}><Out /></span>
);
export const Out = (at: SVGProps<SVGSVGElement>) => <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden {...at}><path d="M12 1.500 18 8.500h-4v7.500h-4V8.500H6L12 1.500ZM3.500 11.500h4v3h-1V19.500h11v-5h-1v-3h4v11h-17v-11Z" fill="currentColor" /></svg>;

/** It changes sides: an arrow to the side of the table where it will stand, whoever takes it and by whatever. */
export const Crosses = ({ to }: { to: Who }) => (
  <span className="mx-crosses" data-to={to} role="img" aria-label={to === 'you' ? 'It comes to your side' : 'It goes to their side'} data-say={to === 'you' ? 'It comes over to your side of the table.' : 'It goes over to their side of the table.'}>
    <svg viewBox="0 0 24 24" aria-hidden><path d="M8.300 2.500h7.400v9h5L12 21.500 3.300 11.500h5Z" fill="currentColor" /></svg>
  </span>
);
/** Whose side it stands on afterwards, if that is another one. */
export function crossesTo(fate: { from: string | null; to: string | null } | null | undefined): Who | null {
  const on = (zone: string | null) => (/^(you|foe)\.(creatures|others|lands)$/.exec(zone ?? '')?.[1] ?? null) as Who | null, to = on(fate?.to ?? null);
  return to && on(fate!.from) && on(fate!.from) !== to ? to : null;
}

/** `after`: nobody was told, and it comes with the blow, so many ms from now. */
export const Rip = ({ after }: { after?: number }) => (
  <svg className="mx-rip" data-met={after === undefined ? undefined : ''} style={after === undefined ? undefined : { animationDelay: `${after}ms` }} viewBox="0 0 100 100" preserveAspectRatio="none" aria-label="It will fall" data-say="It dies of this." role="img">
    <path className="mx-rip-edge" d={EDGE} /><path className="mx-rip-hole" d={HOLE} />
  </svg>
);
