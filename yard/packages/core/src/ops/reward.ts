// The `reward` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rule 43: gold now; a card or relic grant is queued in enc.bonusRewards for closeCase.
// Text, for example: gain 15 gold

import type { OpModule } from "../rules.ts";
import type { RewardGrant } from "../ops.ts";

export const reward: OpModule<"reward"> = {
  execute(op, _ctx, es) {
    const grant = op.grant;
    if (grant.grant !== "gold") {
      es.enc.bonusRewards.push(grant);
      return;
    }
    es.run.gold += grant.amount;
    es.log.emit({ e: "gold", delta: grant.amount, after: es.run.gold });
  },
  text(op) {
    return `gain ${grantText(op.grant)}`;
  },
};

function grantText(g: RewardGrant): string {
  switch (g.grant) {
    case "gold":
      return `${g.amount} gold`;
    case "card":
      return g.tier === "normal" ? "a card" : g.tier === "elite" ? "a card at elite odds" : "a rare card";
    case "relic":
      return g.tier === "boss" ? "a boss relic" : "a relic";
  }
}
