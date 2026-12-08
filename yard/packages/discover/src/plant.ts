// Reading a report against a planted game's answers (audit-players test 1). The answers are handed in: this file
// knows their shape, not their content.

import type { Finding, Report } from "./discover.ts";

/** What a planted game hides: a pair, a card whose spending beats its play, an upgrade, and decoys that must not be flagged as good. */
export type PlantAnswers = { readonly pair: readonly [string, string]; readonly spend: string; readonly upgrade: string; readonly decoys: Readonly<Record<string, string>> };

export type PlantVerdict = { readonly pass: boolean; readonly found: readonly string[]; readonly missed: readonly string[]; readonly decoysFlagged: readonly string[]; readonly other: readonly string[] };

/** Kinds of finding that say a thing is good. */
const GOOD: readonly Finding["kind"][] = ["card-high", "pair", "spend", "upgrade", "relic-high", "copies"];

export function plantVerdict(report: Report, a: PlantAnswers): PlantVerdict {
  const held = report.findings.filter((f) => f.holds);
  const has = (kind: Finding["kind"], subject: readonly string[]): boolean => held.some((f) => f.kind === kind && [...f.subject].sort().join() === [...subject].sort().join());
  const plants: [string, boolean][] = [
    ["pair", has("pair", a.pair)],
    ["spend", has("spend", [a.spend])],
    ["upgrade", has("upgrade", [a.upgrade])],
  ];
  const decoys = new Set(Object.values(a.decoys));
  const answersKey = new Set([[...a.pair].sort().join(), a.spend, a.upgrade]);
  const good = held.filter((f) => GOOD.includes(f.kind));
  return {
    pass: plants.every(([, ok]) => ok) && !good.some((f) => f.subject.some((s) => decoys.has(s))),
    found: plants.filter(([, ok]) => ok).map(([p]) => p),
    missed: plants.filter(([, ok]) => !ok).map(([p]) => p),
    decoysFlagged: good.filter((f) => f.subject.some((s) => decoys.has(s))).map((f) => `${f.kind} ${f.subject.join("+")}`),
    other: good.filter((f) => !answersKey.has([...f.subject].sort().join()) && !f.subject.some((s) => decoys.has(s))).map((f) => `${f.kind} ${f.subject.join("+")}`),
  };
}
