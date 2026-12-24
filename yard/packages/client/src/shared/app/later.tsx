// A part of the game whose code comes behind what is on screen: on a slow line the title stood empty for thirteen
// seconds behind the code of fights, maps and shops nobody had reached. Each is one import, asked for once: by whoever
// needs it, or ahead of need by the page's errands (fetch-ahead.ts).

import { useEffect, useSyncExternalStore } from "react";
import { again } from "../assets/retry.ts";

export type Later<M> = {
  /** Asks for it, once. A part that could not be had is asked for again by the next who needs it. */
  readonly load: () => Promise<M>;
  /** It, or null while it has not come. */
  readonly got: () => M | null;
  /** Calls `fn` when it comes; returns the way to stop. */
  readonly heard: (fn: () => void) => () => void;
};

export function later<M>(fetch: () => Promise<M>): Later<M> {
  let here: M | null = null;
  let coming: Promise<M> | null = null;
  const ears = new Set<() => void>();
  return {
    load: () =>
      (coming ??= again(fetch).then(
        (m) => {
          here = m;
          for (const fn of ears) fn();
          return m;
        },
        (e: unknown) => {
          coming = null;
          throw e;
        },
      )),
    got: () => here,
    heard: (fn) => {
      ears.add(fn);
      return () => void ears.delete(fn);
    },
  };
}

/** How long before a part that did not come is asked for again (ms). */
const AGAIN_MS = 2000;

/** The part, drawn again once it has come. `need` false: it is drawn when it comes, and somebody else asks for it. */
export function useLater<M>(part: Later<M>, need = true): M | null {
  const here = useSyncExternalStore(part.heard, part.got, part.got);
  const wait = need && here === null;
  useEffect(() => {
    if (!wait) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const ask = (): void => void part.load().catch(() => (timer = setTimeout(ask, AGAIN_MS)));
    ask();
    return () => clearTimeout(timer);
  }, [part, wait]);
  return here;
}
