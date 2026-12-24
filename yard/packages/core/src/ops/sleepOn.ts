// The `sleepOn` operation (Sleep on It). Unit: operations and text.
// Execute: marks the turn. If it ends with none of the spend limit used, the next one counts twice what you spend on the
// case, or with `all` everything that goes on it (engine/turn.ts, engine/triggers.ts `baseSymbols`, `twiceOver`).
// Text: if you use none of your spend limit this turn, each symbol you spend next turn counts twice

import type { OpModule } from "../rules.ts";

export const sleepOn: OpModule<"sleepOn"> = {
  execute(op, _ctx, es) {
    const { turnState } = es.enc;
    if (turnState.sleepsOn !== "all") turnState.sleepsOn = op.all === true ? "all" : "symbols";
    es.log.emit({ e: "sleepsOn", all: turnState.sleepsOn === "all" });
  },
  text: (op) => `if you use none of your spend limit this turn, ${op.all === true ? "everything you put on the case" : "each symbol you spend"} next turn counts twice`,
};
