// The Old Man's Last Box (fights.md 36): the safe opens in one turn or the pins drop, and what was on it is gone. Each time
// the old man is let listen, it asks one less.

import type { EncSim, StepKey } from "@yard/core";
import { emitMech, progressSteps } from "@yard/core";
import { rewriteStep } from "../../progress.ts";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The step that opens in one turn, and how often the case's optional step can be filled. */
type Data = { readonly step: StepKey; readonly listens: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** How often he has listened. */
type Heard = { readonly times: number };

export const pinsRule: RoomRule<Heard | null> = {
  id: "pins",
  hooks: {
    turnStart: (es, s) => {
      const listen = es.enc.progress.optional;
      if (listen === null || !listen.filled || (s?.times ?? 0) >= dataOf(es).listens) return;
      listen.filled = false;
      listen.placed = 0;
    },
    turnEnd: (es) => {
      const box = progressSteps(es.enc.progress).find((x) => x.key === dataOf(es).step);
      if (box === undefined || box.filled || box.placed === 0) return;
      box.placed = 0;
      es.log.emit({ e: "rewritten", step: box.key, to: box.def, placed: 0 });
      emitMech(es, "case", "pins", 1, () => "The pins drop. You start the box again.");
    },
  },
  stepFilled: (es, s, step) => {
    if (step !== es.enc.progress.optional?.def.key) return;
    keep(es, { times: (s?.times ?? 0) + 1 });
    rewriteStep(es, { step: "key", key: dataOf(es).step }, { grow: -1 }, null);
  },
};
