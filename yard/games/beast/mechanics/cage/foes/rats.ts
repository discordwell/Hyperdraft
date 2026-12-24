// The Rat Swarm (2026-12-22): every card he plays swells it until his next turn, wherever it stands, so he asks how few
// cards will do: a scare today and the bars tomorrow, or all of it at once against a bigger heap. It had swelled in the
// cage alone, and he shut it in last and had nothing to choose.

import type { Foe } from "./foe.ts";

/**
 * The push each card played this turn gives it, on Hard and on Regular. Counted on the boards of real Hard runs, with its
 * own push at 2 (content/things.ts): it costs a player who minds it 2 health more than the rule before it did, all of it
 * at held doors, and one who does not 7 more in hits.
 */
export const SWELL = 2;

export const rats: Foe = {
  says: () => `It pushes ${SWELL} harder for each card you've played this turn.`,
  more: ["Cards count while it is loose too, and so does the one that runs it in.", "As your next turn starts it is back to its own push."],
  pushes: ({ s }) => SWELL * (s.fam?.turn?.plays ?? 0),
  done: (x) => x.sign("swells", { thing: x.uid }, SWELL),
};
