// What goes on in the city while nobody does anything: one small thing at a time, 7 to 12 seconds from one to the next. The
// stage, the pages and the sound all read the same clock here, so that what is heard is what is seen.

/** A searchlight goes across; a tower's windows go dark; she taps her tail down; the lamp is knocked from the road above. */
export type SmallThing = "light" | "window" | "tail" | "lamp";
/** Where it can be seen: the stage of a fight, the map over the first act's lit streets or a later act's country, a Rest, the page of what a fight pays. */
export type Seen = "fight" | "streets" | "map" | "rest" | "reward";
/** The map of an act: only the first has windows with somebody behind them. */
export const mapSeen = (act: number | null): "streets" | "map" => ((act ?? 1) <= 1 ? "streets" : "map");

/** How long each lasts, ms. */
const LASTS: Readonly<Record<SmallThing, number>> = { light: 2600, window: 3400, tail: 620, lamp: 3000 };
/** What comes after what there, round and round. */
const ROUND: Readonly<Record<Seen, readonly SmallThing[]>> = { fight: ["light", "tail"], streets: ["light", "window"], map: ["light"], rest: ["lamp", "light"], reward: ["light"] };
/** One in each stretch of this long, begun within the first `WITHIN` of it, ms. */
const EVERY = 9500, WITHIN = 2500;

const some = (n: number): number => {
  const x = Math.sin(n * 127.1 + 3.7) * 43758.5;
  return x - Math.floor(x);
};
const beginsAt = (n: number): number => (n + 0.4) * EVERY + WITHIN * some(n);

/** What the `n`th of them is there. */
export const thingAt = (n: number, seen: Seen): SmallThing => ROUND[seen][n % ROUND[seen].length]!;

/** The small thing of a fight's stage under way at `now`, by the page's clock, ms: how far it is, 0 to 1, and which of all there have been; null for most of the time. */
export function smallAt(now: number = performance.now()): { readonly what: SmallThing; readonly at: number; readonly n: number } | null {
  const n = Math.floor(now / EVERY - 0.4);
  if (n < 0) return null;
  const what = thingAt(n, "fight"), at = (now - beginsAt(n)) / LASTS[what];
  return at < 0 || at >= 1 ? null : { what, at, n };
}

/** The next one to begin after `now`, and in how many ms. */
export function nextSmall(now: number): { readonly n: number; readonly ms: number } {
  let n = Math.max(0, Math.floor(now / EVERY - 0.4));
  while (beginsAt(n) <= now) n++;
  return { n, ms: beginsAt(n) - now };
}

type Hears = (n: number) => void;
const hears = new Set<Hears>();

/** Calls `fn` as each begins, for as long as the page is shown; gives back what stops it. */
export function onSmall(fn: Hears): () => void {
  hears.add(fn);
  if (hears.size === 1) wait();
  return () => void hears.delete(fn);
}
function wait(): void {
  const next = nextSmall(performance.now());
  setTimeout(() => {
    if (hears.size === 0) return;
    // Nobody sees it where there is no page (audio/turns.tsx listens to a fight without one).
    if (typeof document !== "undefined" && document.visibilityState !== "hidden") for (const fn of hears) fn(next.n);
    wait();
  }, next.ms + 1);
}
