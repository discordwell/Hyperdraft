// The `reward` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rule 43: gold now; a card or relic grant is queued in enc.bonusRewards for closeCase.
// Text, for example: gain 15 gold; about a step, gives 10 gold

import type { Game, OpModule } from "../rules.ts";
import type { RewardGrant } from "../ops.ts";
import { inPurse } from "../engine/energy.ts";
import { orList, voiceOf } from "../text/grammar.ts";
import { thingSaid } from "../text/things.ts";
import { sumSaid, wordsOf } from "../text/words.ts";

export const reward: OpModule<"reward"> = {
  execute(op, ctx, es) {
    const grant = op.grant;
    // A case that closed for nothing gives nothing, whatever its close says.
    if (es.enc.unpaid === true) return;
    if (grant.grant !== "gold") {
      es.enc.bonusRewards.push(grant.grant === "card" && ctx.source.src === "optional" ? { ...grant, beside: true } : grant);
      return;
    }
    es.run.gold += grant.amount;
    es.log.emit({ e: "gold", delta: grant.amount, after: es.run.gold });
    inPurse(es);
  },
  text(op, tc) {
    // About a step, as an optional step's printed reward: "gives 10 gold and sets *cufflink*" (2026-12-06, BRIEF 5.14).
    const work = deckWork(op.grant);
    if (work !== null) return `${voiceOf(tc) === "it" ? "lets you " : ""}${work}`;
    return `${voiceOf(tc) === "it" ? "gives" : "gain"} ${grantText(tc.game, op.grant)}`;
  },
};

/** Work on the deck as something you do, where a sentence says it: "gain a card thrown out" was on two bosses' pages (2026-12-23). Null for every other grant. */
function deckWork(g: RewardGrant): string | null {
  if (g.grant !== "deck" || g.held === true || (g.does !== "remove" && g.does !== "upgrade")) return null;
  const cards = g.n === 1 ? "a card" : `${g.n} cards`;
  return g.does === "remove" ? `take ${cards} out of your deck` : `make ${cards} of your deck better`;
}

/** A grant in words ("a rare card"); the lead's pay (run/leads.ts rewardText) says a case's take with it too. */
export function grantText(game: Game, g: RewardGrant): string {
  const { content } = game;
  const w = wordsOf(game);
  switch (g.grant) {
    case "gold":
      return sumSaid(w, g.amount);
    case "card":
      return g.tier === "normal" ? "a card" : g.tier === "elite" ? "a card, likelier to be rare" : g.tier === "power" ? "a power or a rare card" : "a rare card";
    case "relic":
      return g.tier === "boss" ? "a boss relic" : "a relic";
    case "namedRelic":
      return content.relics[g.relic]?.name ?? g.relic;
    case "relicOf":
      return `a choice of ${g.relics.map((r) => content.relics[r]?.name ?? r).join(" or ")}`;
    case "oneOf":
      return `your pick of ${orList(g.of.map((t) => thingSaid(t, w, content.flags)))}`;
    case "nextLead":
      return `your pick of ${g.from} for the next lead`;
    case "maxHp":
      return `${g.amount} max health`;
    case "deck":
      if (g.held === true) return `${g.n === 1 ? "one" : g.n} of the cards still in your hand ${g.does === "upgrade" ? "made better" : g.does === "remove" ? "thrown out" : "doubled"}`;
      return g.does === "upgrade" ? (g.n === 1 ? "a card made better" : `${g.n} cards made better`) : g.does === "remove" ? (g.n === 1 ? "a card thrown out" : `${g.n} cards thrown out`) : g.n === 1 ? "a second of a card you hold" : `seconds of ${g.n} cards you hold`;
    case "more":
      return g.of === "picks" ? `${1 + g.n} of the cards` : g.n === 1 ? "one more relic to choose from" : `${g.n} more relics to choose from`;
    case "upgraded":
      return g.n === 1 ? "one of the cards offered comes upgraded" : `${g.n} of the cards offered come upgraded`;
    case "piece":
      return g.find.name;
    case "favor":
      return `a favor: ${content.favors?.[g.favor]?.name ?? g.favor} owes you one`;
    case "rest":
      return "a night's Rest";
    case "exhibit":
      return content.flags[g.flag]?.name ?? "an exhibit";
  }
}
