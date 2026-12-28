// The `fill` operation (bible part 1 section 8; V15). Unit: case track (U3).
// Execute: Rule 38: spend.fillWilds with the evaluated amount, on the case or the optional step; a relic's as the case starts by ../given.ts.
// Text, for example: fill 1; fill 2 on the optional step; fill 1 for each different symbol among the other cards in your hand;
// in combat, that it does nothing when no optional step is open, and in hand only as much as goes anywhere

import type { OpModule } from "@yard/core";
import { eachPhrase, evalAmount, openSteps, shownAmount } from "@yard/core";
import { give } from "../given.ts";
import { fillWilds, fillsNow, openRoom, optionalRoom, twiceOver } from "../spend.ts";

export const fill: OpModule<"fill"> = {
  execute(op, ctx, es) {
    const n = evalAmount(es, op.n, ctx);
    const { source } = ctx;
    if (es.enc.turn === 0 && source.src === "relic" && (op.on ?? "case") === "case") return give(es, { relic: source.relic, n });
    fillWilds(es, n, op.on ?? "case");
  },
  text(op, tc) {
    const where = op.on === "optional" ? " on the optional step" : op.on === "open" ? " on the open step" : "";
    const shown = shownAmount(tc, op.n);
    // A count that comes to 0 shows its words, as every other operation does: what the card waits on, not "Fill 0".
    if (shown !== null && (shown !== 0 || typeof op.n === "number" || op.on === "optional")) {
      // In combat, only what there is room for, and twice over in a hand where it counts so.
      const es = tc.combat?.es ?? null;
      const fills = es !== null && tc.inHand === true ? twiceOver(es, shown) : shown;
      const n = es === null ? shown : op.on === "optional" ? Math.min(fills, optionalRoom(es)) : op.on === "open" ? Math.min(fills, openRoom(es)) : tc.inHand === true ? fillsNow(es, fills) : shown;
      if (op.on === "optional" && n === 0) return "does nothing now: no optional step is open";
      return `fill ${n}${where}`;
    }
    if (typeof op.n === "number") return `fill ${op.n}${where}`;
    // Fill keeps "for each" even at 1 per count: "Fill 1 for each ...", "Fill 2, plus 1 for each ...".
    const { base, per, of } = op.n;
    const each = `${per} for each ${eachPhrase(tc, of)}`;
    return base === 0 ? `fill ${each}${where}` : `fill ${base}${where}, plus ${each}`;
  },
  // Regression (a player on Hard, 2026-12-24): "Fill 2" on a card that counts the cards played, after ten of them.
  less(op, tc) {
    const [es, n] = [tc.combat?.es ?? null, shownAmount(tc, op.n)];
    if (es === null || n === null || tc.inHand !== true || (op.on ?? "case") !== "case") return null;
    const [fills, now] = [twiceOver(es, n), fillsNow(es, twiceOver(es, n))];
    return now >= fills ? null : now === 0 ? (openSteps(es.enc.progress).some((s) => s.def.goals.some((g) => g.goal === "symbols")) ? "The case has no room for more now." : "No open step takes symbols.") : `The case has room for only ${now} now.`;
  },
};
