// The Tin Derby (fights.md 24): five tin horses, and which symbol each runs on is dealt as the fight opens.

import type { SymbolsGoal } from "@yard/core";
import { SYMBOLS, progressSteps, rngKeys, shuffled } from "@yard/core";
import { rewriteStep } from "../../progress.ts";
import { keep } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

export const horses: RoomRule<true | null> = {
  id: "horses",
  hooks: {
    turnStart: (es, s) => {
      if (s !== null) return;
      const dealt = shuffled(es.run.seed, rngKeys.calls(es.enc.key, 0), SYMBOLS);
      progressSteps(es.enc.progress).forEach((x, i) => {
        const goals = x.def.goals.map((g): SymbolsGoal => ({ ...(g as SymbolsGoal), accepts: [dealt[i]!] }));
        rewriteStep(es, { step: "key", key: x.key }, { ...x.def, goals: [goals[0]!] }, null);
      });
      keep(es, true);
    },
  },
};
