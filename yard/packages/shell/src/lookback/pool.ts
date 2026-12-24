// The workers that think a lost fight through, from the page's side (the owner, 2026-12-24: "It runs in the player's own
// browser, in up to four workers"). Each is given the fight; the first of them leads, and what it asks for goes to
// whichever is free. The page reads nothing of what is asked and answered: it counts it, so it can say how far they are.

import type { FightKept } from "./kept.ts";
import type { Asked, FromWorker, Thinking, ToWorker, Told } from "./talk.ts";

/** Workers at most. */
export const WORKERS_MOST = 4;

/** How many workers this device gets: one of its cores is left to the page. */
export const workersFor = (cores: number | undefined): number => Math.max(1, Math.min(WORKERS_MOST, (cores ?? WORKERS_MOST) - 1));

/** What the pool uses of a Worker. */
export type WorkerLike = Pick<Worker, "postMessage" | "terminate"> & { onmessage: ((e: MessageEvent) => void) | null; onerror: ((e: ErrorEvent) => void) | null };

export type Hears = {
  readonly thinking: (now: Thinking) => void;
  readonly told: (told: Told) => void;
  /** The workers could not be fetched, or one of them broke: nothing more comes. */
  readonly failed: (why: string) => void;
};

type Hand = { readonly worker: WorkerLike; readonly lead: boolean; ready: boolean; at: number | null };

/** Sets the workers thinking; what it gives back stops them, at any time. */
export function think(make: () => WorkerLike, fight: FightKept, workers: number, hears: Hears): () => void {
  const queue: Asked[] = [];
  let doing = "", n = 0, of = 0, stopped = false;
  const hands: Hand[] = [];
  const stop = (): void => {
    stopped = true;
    for (const h of hands) h.worker.terminate();
  };
  const fail = (why: string): void => {
    if (stopped) return;
    stop();
    hears.failed(why);
  };
  const post = (h: Hand, m: ToWorker): void => h.worker.postMessage(m);
  const give = (): void => {
    const others = hands.filter((h) => !h.lead && h.ready);
    // The lead plays only while enough waits that the others are busy meanwhile: what comes next hangs on it.
    for (const h of [...others, ...hands.filter((x) => x.lead && x.ready)]) {
      if (h.at !== null || queue.length === 0 || (h.lead && others.length > 0 && queue.length <= others.length)) continue;
      const asked = queue.shift()!;
      h.at = asked.id;
      post(h, { t: "play", asked });
    }
  };
  const heard = (h: Hand, m: FromWorker): void => {
    if (stopped) return;
    switch (m.t) {
      case "ready":
        h.ready = true;
        return give();
      case "ask":
        if (m.doing !== doing) [doing, n, of] = [m.doing, 0, 0];
        queue[m.first === true ? "unshift" : "push"](...m.asked);
        of = Math.max(of, m.of, n + queue.length + hands.filter((x) => x.at !== null).length);
        hears.thinking({ doing, n, of });
        return give();
      case "came":
        h.at = null;
        n++;
        hears.thinking({ doing, n, of });
        post(hands[0]!, { t: "played", id: m.id, came: m.came });
        return give();
      case "told":
        if (m.told.end !== null) stop();
        return hears.told(m.told);
      case "failed":
        return fail(m.why);
    }
  };
  for (let i = 0; i < workers; i++) {
    const worker = make(), h: Hand = { worker, lead: i === 0, ready: false, at: null };
    hands.push(h);
    worker.onmessage = (e) => heard(h, e.data as FromWorker);
    worker.onerror = (e) => fail(e.message || "the worker did not load");
    post(h, { t: "begin", fight, lead: h.lead });
  }
  return stop;
}
