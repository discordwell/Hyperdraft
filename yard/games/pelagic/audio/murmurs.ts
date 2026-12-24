// What is heard of a place while she does nothing (cues.ts `MURMURS`; patches.ts draws them): one small sound of what lives
// there, now and then of the sea beyond it. A place she stops at has it soon and often; the slope, and a hunt while she
// thinks, later and seldom, so that who knows his next move never waits long enough to hear one.

import type { Murmur } from "./cues.ts";

/** Each kind of place, and what is heard there, as often as it stands here. */
export const HEARD_AT = {
  shop: ["place.picks", "place.nips", "place.picks", "place.jaw", "place.bubbles", "place.whale"],
  rest: ["place.bubbles", "place.hoop", "place.whale"],
  treasure: ["place.settles", "place.old", "place.bubbles", "place.settles", "place.whale"],
  unknown: ["place.bubbles", "place.whale", "place.bubbles"],
  slope: ["place.whale", "place.settles", "place.bubbles", "place.old"],
  // None longer than a breath: what she does next is never heard over one.
  hunt: ["place.bubbles", "place.settles", "place.picks", "place.old", "place.bubbles"],
} as const satisfies Readonly<Record<string, readonly Murmur[]>>;
export type PlaceKind = keyof typeof HEARD_AT;

type Span = readonly [from: number, to: number];
type Pace = { readonly first: Span; readonly apart: Span };
/** In ms: when the first comes, so that who stays a moment at a stop hears where he is; and how far the next is from it. */
const STOP: Pace = { first: [3500, 7000], apart: [8000, 15000] };
const THINKING: Pace = { first: [8000, 15000], apart: [14000, 30000] };
export const PACE: Readonly<Record<PlaceKind, Pace>> = { shop: STOP, rest: STOP, treasure: STOP, unknown: STOP, slope: THINKING, hunt: THINKING };

export type Heard = { readonly sound: Murmur; readonly rate: number; /** How long after the one before it. */ readonly after: number };
/** What is heard at a place, one after another, no sound twice running and no gap like the last. `chance`: 0 to 1, anew each time. */
export function* murmurs(kind: PlaceKind, chance: () => number): Generator<Heard, never> {
  const of: readonly Murmur[] = HEARD_AT[kind], { first, apart } = PACE[kind];
  let last: Murmur | null = null;
  for (let [from, to] = first; ; [from, to] = apart) {
    const some = of.filter((s) => s !== last);
    last = some[Math.floor(chance() * some.length)]!;
    yield { sound: last, rate: 0.93 + 0.14 * chance(), after: from + (to - from) * chance() };
  }
}

/** The page as far as this asks of it: whether it is seen, and word of when that changes. */
type Page = Pick<Document, "visibilityState" | "addEventListener" | "removeEventListener">;
/** Says what is heard at a place as each is due, till the function it gives is called: none while the page is out of sight, and anew when it is seen again. */
export function utter(kind: PlaceKind, page: Page, say: (it: Heard) => void, chance: () => number = Math.random): () => void {
  let due: ReturnType<typeof setTimeout> | undefined;
  const begin = (): void => {
    clearTimeout(due);
    if (page.visibilityState === "hidden") return;
    const all = murmurs(kind, chance);
    const wait = (): void => {
      const next = all.next().value;
      due = setTimeout(() => {
        say(next);
        wait();
      }, next.after);
    };
    wait();
  };
  begin();
  page.addEventListener("visibilitychange", begin);
  return () => {
    clearTimeout(due);
    page.removeEventListener("visibilitychange", begin);
  };
}
