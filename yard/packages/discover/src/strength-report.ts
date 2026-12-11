// The strength measure's result in words: what `pnpm discover:strength` writes beside its JSON (src/strength.ts).

import type { StrengthJudged, StrengthMeasured } from "./strength.ts";

const f1 = (x: number): string => (Number.isFinite(x) ? `${x >= 0 ? "+" : ""}${x.toFixed(1)}` : "-");
const t1 = (x: number): string => (x === Infinity ? "no next above the median" : Number.isFinite(x) ? `${x.toFixed(1)} times` : "-");

export function renderStrength(m: StrengthMeasured, j: StrengthJudged): string {
  const byId = new Map(m.cards.map((c) => [c.card, c]));
  const lines: string[] = [
    `# What each card is worth with nothing arranged: ${m.game}`,
    "",
    `Every card a player can hold, the starter's included, read in the starter as dealt and in ${m.drafts.length} random drafts (the starter and ${m.shape.draftSize} cards drawn from the pool), on every case of every act (${m.cases.length}) entered at ${m.hp} health on ${m.difficulty}, by the lab's pilot (${m.pilot}); seed ${m.seed}. A card's worth is the health a fight leaves with one more copy of it against the deck without (a loss at minus ${Math.round(m.shape.death * 100)}% of the starting health), paired fight by fight. Its excess is its worth less the median card's in the same deck. ${m.spent.fights} fights played, ${m.spent.threadHours} thread-hours. Content ${m.contentHash}, engine ${m.engineHash}.`,
    "",
    `The line: a card carries a deck when its excess is at least ${j.line.times} times the next strongest card's, with the resampled bound at least ${j.line.bound}, and at least ${Math.round(j.line.share * 100)}% of the starting health a fight (${(j.line.share * m.hp).toFixed(1)}); at most ${j.line.group} cards carry one together.`,
    "",
    j.workFails.length === 0 ? "**No card does the starter's work.**" : `**Does the starter's work: ${j.workFails.map((x) => `${x.name}${x.reward === true ? " (a reward card, added to the starter)" : ""}, ${Math.round(100 * x.dealt)}% of the damage for ${Math.round(100 * x.effort)}% of the effort (${f1(100 * x.excess)} points)`).join("; ")}.**`,
    "",
    j.fails.length === 0 ? "**No card carries a deck with nothing arranged.**" : `**Carries a deck with nothing arranged: ${j.fails.map((x) => `${x.name}${x.inStarter ? " (the starter's)" : ""} in the ${x.context}, ${f1(x.excess)} against ${x.next}'s ${f1(x.nextExcess)}: ${t1(x.times)} (bound ${x.timesLo})`).join("; ")}.**`,
  ];
  const w = j.work;
  lines.push("", "## The starter's own work", "");
  if (w.fights === 0) lines.push("Not read.");
  else {
    lines.push(`${w.fights} fights of the starter as dealt. A card's share of the health the starter took off foes, against its share of the effort (the steps it acted in, weighted by its cost) of the starter's cards that took any. ${Math.round(100 * w.uncredited)}% of the health was taken by no card of the starter (a status's ticks, a relic), ${Math.round(100 * w.unnamed)}% of it in events that name no card at all. The line: a card whose share of the damage exceeds its share of the effort by ${Math.round(100 * j.line.work)} points or more, beyond the noise.`, "");
    lines.push("| Card | Damage | Effort | Excess [90%] |", "|---|---|---|---|");
    for (const x of w.cards) lines.push(`| ${x.name}${w.carries.includes(x.card) ? " **does the work**" : ""} | ${Math.round(100 * x.dealt)}% | ${Math.round(100 * x.effort)}% | ${f1(100 * x.excess)} [${f1(100 * x.lo)}, ${f1(100 * x.hi)}] pts |`);
  }
  if (j.rewardWork.length > 0) {
    lines.push("", "## Each reward card in the starter", "");
    lines.push(`Each reward card the starter does not hold, one copy added to it, its work read as a starter card's on the same line.`, "");
    lines.push("| Card | Damage | Effort | Excess [90%] |", "|---|---|---|---|");
    for (const x of j.rewardWork) lines.push(`| ${x.name}${j.workFails.includes(x) ? " **does the work**" : ""} | ${Math.round(100 * x.dealt)}% | ${Math.round(100 * x.effort)}% | ${f1(100 * x.excess)} [${f1(100 * x.lo)}, ${f1(100 * x.hi)}] pts |`);
  }
  for (const c of j.contexts) {
    lines.push("", c.context === "starter" ? "## In the starter as dealt" : "## In random drafts (printed beside the verdict; they decide nothing)", "");
    if (c.cards.length === 0) {
      lines.push("Not read.");
      continue;
    }
    lines.push(`${c.fights} fights a card. The median card adds ${f1(c.median)} health a fight. The strongest is ${t1(c.times)} the next (bound ${c.timesLo}).`, "");
    lines.push("| Card | Starter's | Worth | Excess [90%] | Fights won | Damage a turn |", "|---|---|---|---|---|---|");
    for (const x of c.cards) {
      const w = c.context === "starter" ? byId.get(x.card)!.starter : byId.get(x.card)!.drafts!;
      lines.push(`| ${x.name}${c.carries.includes(x.card) ? (c.context === "starter" ? " **carries**" : " (far ahead here)") : ""} | ${x.inStarter ? "yes" : ""} | ${f1(x.worth)} | ${f1(x.excess)} [${f1(x.lo)}, ${f1(x.hi)}] | ${f1(100 * w.won)} pts | ${f1(w.dealt)} |`);
    }
  }
  return `${lines.join("\n")}\n`;
}
