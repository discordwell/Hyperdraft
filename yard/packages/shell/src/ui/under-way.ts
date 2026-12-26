// What a game shows of a step before it takes it: a boat sails over the chart, and only as it is there is the stop taken.
// The page is not idle meanwhile (hooks.ts). Regression (2026-12-25): `yard playable` pressed such a stop, found the page
// idle and the run where it was, and called the game unplayable.

const under = new Set<object>();

/** A step is under way from here on, until what this returns is called. */
export function setsOff(): () => void {
  const it = {};
  under.add(it);
  return () => void under.delete(it);
}
export const isUnderWay = (): boolean => under.size > 0;
