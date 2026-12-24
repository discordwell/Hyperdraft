// The dares' side of the cage (A3 r1, P-dares; the run's results/A3/r1/p1/contract.md): what a dare trophy does in the
// cage, at the points of mechanics/cage/ops/family.ts. The dare writes none of the cage's state (promise 21), so its
// trophies' cage halves are a family of the cage's: Poker Chip's bars for each dare taken (the `dared` point, which the
// dare card's own `dared` operation reaches), and the bars
// the last fight's won dares put up as this one starts (`init`; Last to Leave's better face, 2026-12-22). Their
// forfeit halves (Stunt Mat, Prize Budget's price) are the dare's own, in mechanics/dare/index.ts.
//
// A point is given no game, so the two numbers it acts on are stated here, and the trophies' words read the same
// numbers (TT-0.3: a trophy worded from the data its rule reads). Prize Budget's price is the dare's tuning's
// (`budgetPrice`), read where the dare reads it; its pay is a plain use (cage/plain.ts).

import type { Game } from "../../../../packages/core/src/index.ts";
import type { Family, TrophyRule } from "../cage/ops/family.ts";
import { plainSaid } from "../cage/plain.ts";
import { BAR } from "../cage/value.ts";
import { dareTuning } from "./tuning.ts";

/** What the dares' cage side keeps in a fight (`CageState.fam.dares`): nothing, for each act lands as it is heard. */
export type DaresCageState = Record<string, never>;

/** Poker Chip (A3 r1 synthesis 6.1, a draft number): the bars it puts up for each dare taken. */
export const CHIP_BARS = 5;

/**
 * The dares a fight takes, for Poker Chip's worth (cage/value.ts `A_FIGHT`'s). value.ts loads this file through the
 * registry, so its numbers are read inside the worths, never as this file loads.
 */
const DARES_A_FIGHT = 0.3;

/** The two trophies whose cage half this family builds: their words from the numbers the points act on, and their worth a fight. */
const TROPHY_RULES: Readonly<Record<"poker_chip" | "prize_budget", TrophyRule>> = {
  poker_chip: {
    text: () => `${plainSaid("poker_chip")} Each dare you take puts up ${CHIP_BARS} bars.`,
    worth: () => CHIP_BARS * BAR * DARES_A_FIGHT,
  },
  // Its price is the dare's (index.ts `forfeitFor` adds it, `dareRelicWorth` prices it); its words are one trophy's.
  prize_budget: {
    text: (game: Game) => `${plainSaid("prize_budget")} Price: a lost dare costs ${dareTuning(game).budgetPrice} more health.`,
    worth: () => 0,
  },
};

export const dares: Family = {
  id: "dares",
  part: "P-dares",
  words: [],
  fresh: () => ({}) satisfies DaresCageState,
  // The dares' cage side builds no card word: a dare card's words to the cage are the probe's `dared`.
  apply: (ev) => {
    throw new Error(`the dares' cage side has no card word ${ev}`);
  },
  text: (ev) => ev,
  worth: () => 0,
  grows: {},
  line: (ev, n) => {
    if (ev === "dares:chip") return `Poker Chip: you put up ${n} bars.`;
    if (ev === "dares:ahead") return `A dare you won last fight put up ${n} bars.`;
    return null;
  },
  counts: () => [],
  value: () => 0,
  at: {
    init: ({ s, port, ahead }) => {
      if (ahead <= 0) return;
      s.bars += ahead;
      port.emit("dares:ahead", ahead);
    },
    // A trophy that changes a number names itself where it changes it (T5 r7, looker-screen S3), as Crowd Pleaser does.
    dared: ({ s, port, ctx }) => {
      if (!ctx.r.poker_chip) return;
      s.bars += CHIP_BARS;
      port.emit("dares:chip", CHIP_BARS);
    },
  },
  trophies: TROPHY_RULES,
};
