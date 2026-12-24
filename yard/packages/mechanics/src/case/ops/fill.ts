// The `fill` operation (bible part 1 section 8; V15). Unit: case track (U3).
// Execute: Rule 38: spend.fillWilds with the evaluated amount, on the case or the optional step.
// Text, for example: fill 1; fill 2 on the optional step; fill 1 for each different symbol among the other cards in your hand;
// in combat, no optional step to fill when none is open, and in hand only as much as goes anywhere

import type { OpModule } from "@yard/core";
import { eachPhrase, evalAmount, progressSteps, shownAmount } from "@yard/core";
import { fillWilds, fillsNow, openRoom, optionalRoom } from "../spend.ts";

export const fill: OpModule<"fill"> = {
  execute(op, ctx, es) {
    const n = evalAmount(es, op.n, ctx);
    const { source } = ctx;
    if (es.enc.turn > 0 || source.src !== "relic") return fillWilds(es, n, op.on ?? "case");
    // A step that a relic of yours begins before the first turn says so, as one that a flag or a piece began does
    // (a player, 2026-12-23: "began at 4 of 5, and nobody says why").
    const before = new Map(progressSteps(es.enc.progress).map((s) => [s.key, s.placed]));
    fillWilds(es, n, op.on ?? "case");
    for (const s of progressSteps(es.enc.progress)) if (s.placed > before.get(s.key)! && s.startedBy?.some((x) => "relic" in x && x.relic === source.relic) !== true) s.startedBy = [...(s.startedBy ?? []), { relic: source.relic }];
  },
  text(op, tc) {
    const where = op.on === "optional" ? " on the optional step" : op.on === "open" ? " on the open step" : "";
    const shown = shownAmount(tc, op.n);
    // A count that comes to 0 shows its words, as every other operation does: what the card waits on, not "Fill 0".
    if (shown !== null && (shown !== 0 || typeof op.n === "number" || op.on === "optional")) {
      // In combat, only what there is room for.
      const n = tc.combat === null ? shown : op.on === "optional" ? Math.min(shown, optionalRoom(tc.combat.es)) : op.on === "open" ? Math.min(shown, openRoom(tc.combat.es)) : tc.inHand === true ? fillsNow(tc.combat.es, shown) : shown;
      if (op.on === "optional" && n === 0) return "no optional step to fill";
      return `fill ${n}${where}${tc.inHand !== true || typeof op.n === "number" ? "" : ` (${op.n.base === 0 ? "" : `${op.n.base}, plus `}${op.n.per} for each ${eachPhrase(tc, op.n.of)})`}`;
    }
    if (typeof op.n === "number") return `fill ${op.n}${where}`;
    // Fill keeps "for each" even at 1 per count: "Fill 1 for each ...", "Fill 2, plus 1 for each ...".
    const { base, per, of } = op.n;
    const each = `${per} for each ${eachPhrase(tc, of)}`;
    return base === 0 ? `fill ${each}${where}` : `fill ${base}${where}, plus ${each}`;
  },
};
