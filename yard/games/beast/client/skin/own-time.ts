import type { Figure } from './cast.ts';

/**
 * A figure in time of its own. The stage sets its clock on or back, by seconds, with every new way it stands (rig.ts
 * `idleSeed`), and what a figure counts from then on was over at once, or began anew. Regression (filmed, 2026-12-24): the
 * box SCP-2006 had just been given was gone as the card was done.
 */
export function inItsTime(made: Figure): Figure {
  const { becomes, animate } = made;
  if (becomes === undefined) return made;
  let ahead = 0, last: number | null = null, anew = false;
  return {
    ...made,
    becomes: (next) => {
      const same = becomes(next);
      anew ||= same;
      return same;
    },
    animate: (time, ...rest) => {
      // Held still it has no time at all.
      if (time === 0) return animate(0, ...rest);
      if (anew && last !== null) ahead = time - last;
      anew = false;
      last = time - ahead;
      return animate(last, ...rest);
    },
  };
}
