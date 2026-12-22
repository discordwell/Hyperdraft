// The game with a way out after the Ragman: his vault and his loft as they were until the case ended with his fall
// (2026-12-22), one more beat of symbols behind the beat his Defeat stands in. The rules of symbols held behind a Defeat
// (28, 29, 33) are the engine's, and these two are where they are easiest to see.

import type { CaseDef, CaseId, CaseStepDef, Game } from "@yard/core";
import { noir } from "@yard/content-noir";
import { step, symbols, together } from "../../src/dsl.ts";

const then = (id: string, last: CaseStepDef): Record<CaseId, CaseDef> => {
  const def = noir.content.cases[id as CaseId]!;
  return { [def.id]: { ...def, beats: [...def.beats, together(last)] as unknown as CaseDef["beats"] } };
};

export const wayOut: Game = {
  ...noir,
  content: {
    ...noir.content,
    cases: {
      ...noir.content.cases,
      ...then("sorkins_vault", step("the_loft_stairs", "The loft stairs", [symbols(3, "boot", "lips")], { at: 0.14, pose: "boot" })),
      ...then("the_ledger_cage", step("out_the_rag_chute", "Out the rag chute", [symbols(2, "boot", "key")], { at: 0.16, pose: "force", subject: { thing: "the hatch in the cage floor", at: 0.22 } })),
    },
  },
};
