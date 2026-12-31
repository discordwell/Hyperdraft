// What she does while nobody does anything: she taps her tail down, every 14 to 24 seconds. The stage and the sound read the
// same clock here, so that what is heard is what is seen.

/** How long it takes, ms. */
const LASTS = 620;
/** Once in each stretch of this long, begun within the first `WITHIN` of it, ms. */
const EVERY = 19_000, WITHIN = 5000;

const some = (n: number): number => {
  const x = Math.sin(n * 127.1 + 3.7) * 43758.5;
  return x - Math.floor(x);
};
const beginsAt = (n: number): number => (n + 0.4) * EVERY + WITHIN * some(n);

/** The one under way at `now`, by the page's clock, ms: how far it is, 0 to 1; null for most of the time. */
export function smallAt(now: number = performance.now()): number | null {
  const n = Math.floor(now / EVERY - 0.4), at = (now - beginsAt(n)) / LASTS;
  return n < 0 || at < 0 || at >= 1 ? null : at;
}

/** In how many ms after `now` the next one begins. */
function nextSmall(now: number): number {
  let n = Math.max(0, Math.floor(now / EVERY - 0.4));
  while (beginsAt(n) <= now) n++;
  return beginsAt(n) - now;
}

type Hears = () => void;
const hears = new Set<Hears>();

/** Calls `fn` as each begins, for as long as the page is shown; gives back what stops it. */
export function onSmall(fn: Hears): () => void {
  hears.add(fn);
  if (hears.size === 1) wait();
  return () => void hears.delete(fn);
}
function wait(): void {
  setTimeout(() => {
    if (hears.size === 0) return;
    // Nobody sees it where there is no page (audio/turns.tsx listens to a fight without one).
    if (typeof document !== "undefined" && document.visibilityState !== "hidden") for (const fn of hears) fn();
    wait();
  }, nextSmall(performance.now()) + 1);
}
