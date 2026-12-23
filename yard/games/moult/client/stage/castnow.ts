// What the cast before her has lost in the step that plays: the page's own number of it is the step's first until the step
// is over, and the plate under it counts down as each blow lands.

let lost = 0;
const heard = new Set<() => void>();

export const castNow = {
  get: (): number => lost,
  subscribe: (f: () => void): (() => void) => {
    heard.add(f);
    return () => void heard.delete(f);
  },
  /** One blow's worth; null once the page says how it stands. */
  loses(n: number | null): void {
    const next = n === null ? 0 : lost + n;
    if (next === lost) return;
    lost = next;
    for (const f of heard) f();
  },
};
