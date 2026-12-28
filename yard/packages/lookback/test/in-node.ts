// The whole answer in Node, one play after another, on a device where a play takes as long as the test says and nothing else
// takes any time.

import type { GameShape } from "../../shell/src/engine.ts";
import type { FightKept } from "../../shell/src/lookback/kept.ts";
import type { Told } from "../../shell/src/lookback/talk.ts";
import type { Rules } from "../src/fight.ts";
import { turnsOf } from "../src/fight.ts";
import type { Job } from "../src/look.ts";
import { answer, lookBack } from "../src/look.ts";
import type { Came } from "../src/play.ts";

export type Play = Extract<Job, { t: "play" }>;

/** All that is told of a fight, and `at` how many milliseconds the last of it was. `ms`: what a play takes; `plays`: how each comes out, where the test says so. */
export async function askedInNode<G extends GameShape>(r: Rules<G>, fight: FightKept<G>, { ms = 900, plays }: { readonly ms?: number; readonly plays?: ((job: Play) => Came) | undefined } = {}): Promise<{ readonly told: readonly Told[]; readonly at: number }> {
  const turns = turnsOf(r, fight) ?? [], told: Told[] = [], waits: { readonly until: number; readonly over: () => void }[] = [];
  let clock = 0, at = 0;
  await lookBack(r, fight, {
    workers: 1,
    now: () => clock,
    after: (n) => new Promise<void>((over) => waits.push({ until: clock + n, over })),
    tell: (t) => {
      told.push(t);
      at = clock;
    },
    ask: async (_doing, _of, jobs) => {
      const came: unknown[] = [];
      for (const job of jobs) {
        const took = job.t === "play" ? ms : 0;
        came.push({ ...(job.t === "play" && plays !== undefined ? plays(job) : answer(r, turns, job)), ms: took });
        clock += took;
        for (const w of waits) if (clock >= w.until) w.over();
        // Whoever waited for the time is heard before the next play, and after the last word there is none.
        await new Promise((go) => setImmediate(go));
        if (told.at(-1)?.end != null) await new Promise(() => {});
      }
      return came;
    },
  });
  return { told, at };
}
