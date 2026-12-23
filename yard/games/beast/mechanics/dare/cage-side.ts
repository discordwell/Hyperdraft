// The dares' side of the cage (A3 r1, P-dares; the run's results/A3/r1/p1/contract.md): what a dare trophy does in the
// cage, at the points of mechanics/cage/ops/family.ts. The dare writes none of the cage's state (promise 21), so its
// trophies' cage halves are a family of the cage's: Poker Chip's bars for each dare taken (the `dared` point, which the
// dare card's own `dared` operation reaches), Prize Budget's card for each prize that takes a move (`prized`), and the bars
// the last fight's won dares put up as this one starts (`init`; Last to Leave's better face, 2026-12-22). Their
// forfeit halves (Stunt Mat, Prize Budget's price) are the dare's own, in mechanics/dare/index.ts.
//
// A point is given no game, so the two numbers it acts on are stated here, and the trophies' words read the same
// numbers (TT-0.3: a trophy worded from the data its rule reads). Prize Budget's price is the dare's tuning's
// (`budgetPrice`), read where the dare reads it.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { Family, TrophyRule } from "../cage/ops/family.ts";
import { plainSaid } from "../cage/plain.ts";
import { BAR, FOE_HP } from "../cage/value.ts";
import { dareTuning } from "./tuning.ts";

/** What the dares' cage side keeps in a fight (`CageState.fam.dares`): nothing, for each act lands as it is heard. */
export type DaresCageState = Record<string, never>;

/** Poker Chip (A3 r1 synthesis 6.1, a draft number): the bars it puts up for each dare taken. */
export const CHIP_BARS = 5;
/** Prize Budget (A3 r1 synthesis 6.4, a draft number): the cards it draws for each prize that takes a move. */
export const BUDGET_DRAWS = 1;

/**
 * The fight its worths are sized on (cage/value.ts `A_FIGHT`'s): dares a fight takes, prizes a fight that take a move,
 * and a card drawn, which stands for the starter's Surprise! (5 Fright on a thing). value.ts loads this file through
 * the registry, so its numbers are read inside the worths, never as this file loads.
 */
const DARES_A_FIGHT = 0.3;
const PRIZES_A_FIGHT = 0.5;
const SURPRISE = 5;

const cardsWord = (n: number): string => (n === 1 ? "a card" : `${n} cards`);

/** The two trophies whose cage half this family builds: their words from the numbers the points act on, and their worth a fight. */
const TROPHY_RULES: Readonly<Record<"poker_chip" | "prize_budget", TrophyRule>> = {
  poker_chip: {
    text: () => `${plainSaid("poker_chip")} Each dare you take puts up ${CHIP_BARS} bars.`,
    worth: () => CHIP_BARS * BAR * DARES_A_FIGHT,
  },
  // Its price is the dare's (index.ts `forfeitFor` adds it, `dareRelicWorth` prices it); its words are one trophy's.
  prize_budget: {
    text: (game: Game) => `${plainSaid("prize_budget")} Each prize that takes a move draws you ${cardsWord(BUDGET_DRAWS)}. Price: every dare you take forfeits ${dareTuning(game).budgetPrice} more health.`,
    worth: () => BUDGET_DRAWS * SURPRISE * FOE_HP * PRIZES_A_FIGHT,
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
    if (ev === "dares:budget") return `Prize Budget: you draw ${cardsWord(n)}.`;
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
    prized: ({ port, ctx, kit }) => {
      if (!ctx.r.prize_budget) return;
      port.emit("dares:budget", BUDGET_DRAWS);
      kit.dig(BUDGET_DRAWS);
    },
  },
  trophies: TROPHY_RULES,
};
