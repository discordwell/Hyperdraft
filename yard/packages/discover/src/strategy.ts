// The strategy file (DESIGN 4.3; A5's "strategy file"): `games/<id>/players/strategy.json`, what the lab found a strong
// player does, made from a pass's reports. `uses` and `upgrades` are what a person's run is read against (sim
// runlog-compare.ts `parseStrategy`); the rest is for people and the tuning stage: each card's worth a copy, the pairs and
// builds, the claims that repeated at every seed with the rule each makes, and what the caller hands in (the ladder, a
// note for each boss and elite).

import type { Finding, Report } from "./discover.ts";
import type { Pass } from "./pass.ts";
import type { CardWorth } from "./draft.ts";
import { cardWorths } from "./draft.ts";

/** A card use the lab holds: the card, its use, and its worth a copy (HP left at a gauntlet fight's end). */
export type StrategyUse = { readonly card: string; readonly use: "play" | "spent text" | "marks"; readonly worth: number };

/** A claim every seed of the pass held, and the rule a player takes from it. */
export type StrategyClaim = { readonly kind: Finding["kind"]; readonly subject: readonly string[]; readonly claim: string; readonly rule: string };

export type Strategy = {
  readonly game: string;
  readonly act: number;
  readonly difficulty: string;
  readonly lab: { readonly seeds: readonly number[]; readonly pilot: unknown; readonly gauntlet: readonly string[] };
  readonly uses: readonly StrategyUse[];
  readonly upgrades: readonly { readonly card: string; readonly per: number }[];
  readonly values: readonly CardWorth[];
  readonly pairs: readonly { readonly a: string; readonly b: string; readonly beyond: number; readonly overBetter: number; readonly seeds: number }[];
  readonly builds: readonly { readonly seed: number; readonly text: string; readonly blind: boolean; readonly value: number; readonly wins: number; readonly turns: number; readonly dealt: number }[];
  readonly claims: readonly StrategyClaim[];
};

/** The rule a player takes from a claim, in a player's words. */
export function ruleOf(kind: Finding["kind"], subject: readonly string[]): string {
  const [a, b] = subject;
  switch (kind) {
    case "card-high":
      return `take ${a} when it is offered`;
    case "card-low":
      return `leave ${a} when it is offered`;
    case "copies":
      return `take ${a} again: a further copy still pays`;
    case "pair":
      return `holding ${a}, take ${b} (and the other way): together they pay more than apart`;
    case "spend":
      return `spend ${a} for its text rather than play it`;
    case "never-play":
      return `hold ${a} and do not play it`;
    case "upgrade":
      return `upgrade ${a} first`;
    case "upgrade-null":
      return `spend no upgrade on ${a}`;
    case "relic-high":
      return `take ${a} when it is offered`;
    case "action-high":
      return `between fights, choose ${a}`;
    case "action-low":
      return `between fights, do not choose ${a}`;
  }
}

/**
 * The strategy of a pass: a card's use is held when its worth a copy is above zero (a card the course lays has one use,
 * its play; `useOf` names another where the lab read one); an upgrade when its reading per copy is above zero at every
 * seed; a pair when its gain beyond its two cards is above zero at every seed that read it; the claims are the pass's
 * findings.
 */
export function strategyOf(reports: readonly Report[], pass: Pass, useOf: (card: string) => StrategyUse["use"] = () => "play"): Strategy {
  const r0 = reports[0]!;
  const values = cardWorths(reports).sort((x, y) => y.worth - x.worth);
  const upgrades = new Map<string, number[]>();
  for (const r of reports) for (const u of r.startUpgrades) (upgrades.get(u.card) ?? upgrades.set(u.card, []).get(u.card)!).push(u.est.mean / Math.max(1, u.copies));
  const pairs = new Map<string, { a: string; b: string; beyond: number[]; overBetter: number[] }>();
  for (const r of reports)
    for (const p of r.pairs) {
      const k = [p.a, p.b].sort().join("+");
      const e = pairs.get(k) ?? { a: p.a, b: p.b, beyond: [], overBetter: [] };
      e.beyond.push(p.beyond.mean);
      e.overBetter.push(p.overBetter.mean);
      pairs.set(k, e);
    }
  const mean = (xs: readonly number[]): number => xs.reduce((s, x) => s + x, 0) / xs.length;
  const round = (x: number): number => Math.round(x * 100) / 100;
  return {
    game: r0.game,
    act: r0.act,
    difficulty: r0.difficulty,
    lab: { seeds: reports.map((r) => r.seed), pilot: r0.pilot, gauntlet: r0.gauntlet.fights.map((f) => `${f.case}@${f.hp}`) },
    uses: values.filter((v) => v.worth > 0).map((v) => ({ card: v.card, use: useOf(v.card), worth: round(v.worth) })),
    upgrades: [...upgrades]
      .filter(([, xs]) => xs.length === reports.length && xs.every((x) => x > 0))
      .map(([card, xs]) => ({ card, per: round(mean(xs)) }))
      .sort((x, y) => y.per - x.per),
    values: values.map((v) => ({ ...v, shell: round(v.shell), best: v.best === null ? null : round(v.best), worth: round(v.worth) })),
    pairs: [...pairs.values()]
      .filter((p) => p.beyond.every((x) => x > 0))
      .map((p) => ({ a: p.a, b: p.b, beyond: round(mean(p.beyond)), overBetter: round(mean(p.overBetter)), seeds: p.beyond.length }))
      .sort((x, y) => y.beyond - x.beyond),
    builds: reports.map((r) => {
      const top = r.builds[0];
      return { seed: r.seed, text: top?.text ?? "", blind: r.blind, value: round(top?.confirm.value.mean ?? 0), wins: round(top?.confirm.wins ?? 0), turns: round(top?.confirm.turns ?? 0), dealt: round(top?.confirm.dealt ?? 0) };
    }),
    claims: pass.claims.filter((c) => c.status === "finding").map((c) => ({ kind: c.kind, subject: c.subject, claim: c.claim, rule: ruleOf(c.kind, c.subject) })),
  };
}
