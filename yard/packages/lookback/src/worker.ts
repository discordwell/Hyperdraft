// The worker's end of it (the shell's lookback/pool.ts is the page's): a game's own worker file is one call of `serve` with
// its engine and its pack. Every worker goes through the lost fight for itself and works out what it is asked; the one that
// leads thinks (look.ts), and asks the page for whoever is free.

import type { GameShape } from "../../shell/src/engine.ts";
import type { FightKept } from "../../shell/src/lookback/kept.ts";
import type { FromWorker, ToWorker } from "../../shell/src/lookback/talk.ts";
import type { Rules, Turn } from "./fight.ts";
import { turnsOf } from "./fight.ts";
import type { Job } from "./look.ts";
import { answer, lookBack } from "./look.ts";

/** What of a worker's own scope is used. */
export type Port = { postMessage(m: FromWorker): void; onmessage: ((e: { readonly data: unknown }) => void) | null };

/** Whether this is a worker: a test in Node may import a game's worker file for what it holds, and serves nobody. */
const here = (): Port | null => ("WorkerGlobalScope" in globalThis ? (globalThis as unknown as Port) : null);

export function serve<G extends GameShape>(r: Rules<G>, port: Port | null = here()): void {
  if (port === null) return;
  let turns: readonly Turn<G>[] = [], ids = 0;
  const waits = new Map<number, (came: unknown) => void>();
  const broke = (e: unknown): void => port.postMessage({ t: "failed", why: e instanceof Error ? e.message : String(e) });
  const heard = (m: ToWorker): void => {
    switch (m.t) {
      case "begin": {
        const fight = r.page?.from(m.fight) ?? (m.fight as FightKept<G>);
        turns = turnsOf(r, fight) ?? [];
        port.postMessage({ t: "ready" });
        if (m.lead)
          lookBack(r, fight, {
            now: () => performance.now(),
            after: (ms) => new Promise((over) => setTimeout(over, ms)),
            workers: m.workers,
            tell: ({ show, ...told }) => port.postMessage({ t: "told", told: { ...told, ...(show === undefined ? {} : { show: r.page?.to(m.fight, show) ?? show }) } }),
            ask: (doing, of, jobs, first = false) => {
              const asked = jobs.map((job) => ({ id: ids++, job }));
              const all = Promise.all(asked.map(({ id }) => new Promise<unknown>((came) => waits.set(id, came))));
              port.postMessage({ t: "ask", doing, of, asked, first });
              return all;
            },
          }).catch(broke);
        return;
      }
      case "play": {
        const began = performance.now(), came = answer(r, turns, m.asked.job as Job);
        return port.postMessage({ t: "came", id: m.asked.id, came: { ...came, ms: performance.now() - began } });
      }
      case "played":
        waits.get(m.id)?.(m.came);
        waits.delete(m.id);
    }
  };
  port.onmessage = (e) => {
    try {
      heard(e.data as ToWorker);
    } catch (why) {
      broke(why);
    }
  };
}
