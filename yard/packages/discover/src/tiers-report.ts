// The strength measure at the tiers a run reaches, as a page (tiers.ts): each tier's strongest cards, and the cards that
// carry the raised starter there.

import type { ContextJudged } from "./strength.ts";
import type { StrengthTiers } from "./tiers.ts";

const f1 = (x: number): string => `${x >= 0 ? "+" : ""}${x.toFixed(1)}`;

export function renderTiers(m: StrengthTiers, judged: readonly { readonly tier: number; readonly judged: ContextJudged }[]): string {
  const L: string[] = [`# Each card at the tiers a run reaches: ${m.game}`, ""];
  L.push(`${m.difficulty}; the starter's tier ${m.starterTier}, the top ${m.topTier}; ${m.from.from === "runs" ? `the tiers the decks of ${m.from.runs} runs of the strongest player hold at act ${m.from.act}'s boss (${m.from.boards} boards)` : m.from.from === "one-up" ? "the one tier above the starter's, which any upgrade reaches" : `every tier to the top (no run reached act ${m.from.act}'s boss)`}. Each card is read in the starter raised to the tier, itself at the tier, against the game's dead card in its place, over ${m.fights} fights at full health; content ${m.contentHash}, engine ${m.engineHash}.`, "");
  if (judged.length === 0) L.push("No tier above the starter's is read: the game raises no card past it.");
  for (const t of judged) {
    const j = t.judged;
    const name = (id: string): string => j.cards.find((c) => c.card === id)?.name ?? id;
    L.push(`## Tier ${t.tier}`, "", `The median card ${f1(j.median)} health a fight; ${j.carries.length === 0 ? "no card carries the raised starter" : `**${j.carries.map(name).join(", ")} carr${j.carries.length === 1 ? "ies" : "y"} it**, ${Number.isFinite(j.times) ? `${j.times.toFixed(1)} times` : "far past"} the next strongest (bound ${j.timesLo})`}.`, "", "| Card | Health a fight over the dead card | 90% interval |", "|---|---|---|");
    for (const c of j.cards.slice(0, 8)) L.push(`| ${c.name}${c.inStarter ? " (starter)" : ""} | ${f1(c.excess)} | [${f1(c.lo)}, ${f1(c.hi)}] |`);
    L.push("");
  }
  return `${L.join("\n")}\n`;
}
