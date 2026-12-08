// Words at rest, read from frame facts through the adapter (screen.ts): a version 1 page as the first game's word
// counter reads it (packages/client/src/shared/hooks/words.ts, through its facts' `wordsProblems`), a version 2 page as
// the shell's walker does. The fight's budget is the target in targets.ts, the count on the screen the owner accepted;
// another page's budget is its client's: the first game's RUN_TARGETS, a shell game's `facts().budget` for its kind.

import { MAX_AT_REST } from "../../../packages/client/src/shared/hooks/words.ts";
import type { FrameFacts } from "./facts.ts";
import { fightBudget, screenOf } from "./screen.ts";

export { fightBudget };

/**
 * Whether the first game's counter holds the fight screen to the same budget as the target: the two must not drift. A
 * shell page's walker is handed the target itself.
 */
export function counterAgrees(): string | null {
  const budget = fightBudget();
  return MAX_AT_REST === budget ? null : `the client's word counter holds the fight screen to ${MAX_AT_REST} (MAX_AT_REST in packages/client/src/shared/hooks/words.ts), the target to ${budget}`;
}

/** A fight at rest: the fight drawn, with nothing pressed anywhere laid over it. */
export const isFight = (f: FrameFacts): boolean => screenOf(f).fight;

/** The fight screen's words at rest: the screen's and the cards'. */
export function fightWords(f: FrameFacts): readonly string[] {
  return screenOf(f).text.filter((r) => r.kind === "screen" || r.kind === "cards").flatMap((r) => r.tokens);
}

/** What a fight screen shows past its budget: too many words, a block of words, a turn number or Heat. */
export function fightProblems(f: FrameFacts, budget = fightBudget()): readonly string[] {
  if (!isFight(f)) return [];
  const words = fightWords(f);
  const out: string[] = [];
  if (words.length > budget) out.push(`${words.length} words at rest on the fight screen, over ${budget}: ${words.join(" ")}`);
  // The counter's other two rules, as it words them: no block of five words, no turn number or Heat.
  for (const p of screenOf(f).words) if (p.startsWith("a block of ") || p.startsWith("a turn number or Heat")) out.push(p);
  return out;
}

/** What any other page shows past its budget (the counter's sentences on a page that is not a fight). */
export function otherProblems(f: FrameFacts): readonly string[] {
  return isFight(f) ? [] : screenOf(f).words;
}
