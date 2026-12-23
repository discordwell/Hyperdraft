// What the page is told by the stage while a step plays.
//
// `castNow`: what the cast before her has lost in the step that plays: the page's own number of it is the step's first until the step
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

export type Speech = { readonly who: string; readonly words: string };
let speech: Speech | null = null, until = 0;
const hears = new Set<() => void>();
/** What somebody in the fight says aloud: up for three seconds, or until the next is said. */
export const spoken = {
  get: (): Speech | null => speech,
  subscribe: (f: () => void): (() => void) => {
    hears.add(f);
    return () => void hears.delete(f);
  },
  /** `clock`: the stage's own. */
  say(now: Speech | null, clock = 0): void {
    until = clock + 3000;
    if (now === speech) return;
    speech = now;
    for (const f of hears) f();
  },
  /** Once a frame. */
  heard(clock: number): void {
    if (speech !== null && clock > until) spoken.say(null);
  },
};

let gone = false;
const told = new Set<() => void>();
/** The last blow of a boss has landed and he starts to fall: the page goes away, and she and he are alone on it. */
export const alone = {
  get: (): boolean => gone,
  subscribe: (f: () => void): (() => void) => {
    told.add(f);
    return () => void told.delete(f);
  },
  set(now: boolean): void {
    if (now === gone) return;
    gone = now;
    for (const f of told) f();
  },
};
