// The Old Man's Last Box (fights.md 36): the safe opens in one turn, or the pins drop. But the old man has his ear to it,
// and after every try that falls short he holds one more of them.

import type { EncSim, StepKey } from "@yard/core";
import { emitMech, progressSteps } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The step that opens in one turn. */
type Data = { readonly step: StepKey };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** How many pins he holds: what stays on the box from one turn to the next. */
type Holds = { readonly pins: number };

export const pinsRule: RoomRule<Holds | null> = {
  id: "pins",
  hooks: {
    turnEnd: (es, s) => {
      const box = progressSteps(es.enc.progress).find((x) => x.key === dataOf(es).step);
      const held = s?.pins ?? 0;
      if (box === undefined || box.filled || box.placed === held) return;
      // A pin of his you took off yourself (The Murder Weapon) is one he holds no more.
      if (box.placed < held) return keep(es, { pins: box.placed });
      const pins = held + 1;
      const dropped = box.placed - pins;
      box.placed = pins;
      keep(es, { pins });
      es.log.emit({ e: "rewritten", step: box.key, to: box.def, placed: pins });
      emitMech(es, "case", "pins", pins, () => (dropped > 0 ? `The pins drop. Jimmy holds ${pins}.` : `Jimmy holds ${pins}.`));
    },
  },
};
