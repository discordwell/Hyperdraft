// Words at rest, read from frame facts as the client's word counter reads a page (packages/client/src/shared/hooks/
// words.ts, through the facts' `wordsProblems`). The fight screen's budget is the target in targets.ts, the count on
// the screen the owner accepted; the other screens' budgets are the client's RUN_TARGETS, an invented target.

import { MAX_AT_REST } from "../../../packages/client/src/shared/hooks/words.ts";
import { wordsProblems } from "../../../packages/client/src/shared/facts.ts";
import { TARGETS } from "../../targets.ts";
import type { FrameFacts } from "./facts.ts";

/** The fight screen's budget, from targets.ts. */
export function fightBudget(): number {
  const v = TARGETS["screen.words-at-rest-fight"].value;
  if (typeof v !== "number") throw new Error("targets.ts screen.words-at-rest-fight has no number");
  return v;
}

/** Whether the client's counter holds the fight screen to the same budget as the target: the two must not drift. */
export function counterAgrees(): string | null {
  const budget = fightBudget();
  return MAX_AT_REST === budget ? null : `the client's word counter holds the fight screen to ${MAX_AT_REST} (MAX_AT_REST in packages/client/src/shared/hooks/words.ts), the target to ${budget}`;
}

/** A fight screen at rest: the encounter drawn, with no opening or case card over it. */
export const isFight = (f: FrameFacts): boolean => f.engine.view === "encounter" && f.page.screen === "encounter" && f.page.over === null;

/** The fight screen's words at rest: the screen's and the cards' (words.ts `atRest`). */
export function fightWords(f: FrameFacts): readonly string[] {
  return f.text.filter((r) => r.kind === "screen" || r.kind === "cards").flatMap((r) => r.tokens);
}

/** What a fight screen shows past its budget: too many words, a block of words, a turn number or Heat. */
export function fightProblems(f: FrameFacts, budget = fightBudget()): readonly string[] {
  if (!isFight(f)) return [];
  const words = fightWords(f);
  const out: string[] = [];
  if (words.length > budget) out.push(`${words.length} words at rest on the fight screen, over ${budget}: ${words.join(" ")}`);
  // The counter's other two rules, as wordsProblems words them: no block of five words, no turn number or Heat.
  for (const p of wordsProblems(f)) if (p.startsWith("a block of ") || p.startsWith("a turn number or Heat")) out.push(p);
  return out;
}

/** What any other screen shows past its budget (wordsProblems on a screen that is not a fight). */
export function otherProblems(f: FrameFacts): readonly string[] {
  return isFight(f) ? [] : wordsProblems(f);
}
