// Reading a report against a planted game's answers (audit-players test 1). The answers are handed in: this file
// knows their shape, not their content.

import type { Finding, Report } from "./discover.ts";

/** What a planted game hides: a pair, a card whose spending beats its play, an upgrade, and decoys that must not be flagged as good. */
export type PlantAnswers = { readonly pair: readonly [string, string]; readonly spend: string; readonly upgrade: string; readonly decoys: Readonly<Record<string, string>> };

/**
 * A decoy's reading against the median of its peers (A5, the certificate: "the decoy below the median"): a card value
 * against every card's (the shell with its copies added), an upgrade against every upgrade, a text on being spent against
 * every such text. Null where the report holds no such reading of it.
 */
export type DecoyReading = { readonly decoy: string; readonly card: string; readonly reading: "card" | "upgrade" | "spent"; readonly value: number; readonly median: number; readonly below: boolean };

export type PlantVerdict = {
  readonly pass: boolean;
  readonly found: readonly string[];
  readonly missed: readonly string[];
  readonly decoysFlagged: readonly string[];
  readonly other: readonly string[];
  /** Each decoy's readings against their peers' medians; read, not part of `pass`. */
  readonly decoyReadings: readonly DecoyReading[];
};

const median = (xs: readonly number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 === 1 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};

/** Each decoy's card value, upgrade and text on being spent (where the report read them) against the median of every card's. */
export function decoyReadings(report: Pick<Report, "cards">, decoys: Readonly<Record<string, string>>): DecoyReading[] {
  const of = (reading: DecoyReading["reading"]) => (c: Report["cards"][number]): number | null =>
    reading === "card" ? c.weak.mean : reading === "upgrade" ? (c.upgrade?.mean ?? null) : (c.mode?.spent?.mean ?? null);
  const out: DecoyReading[] = [];
  for (const reading of ["card", "upgrade", "spent"] as const) {
    const all = report.cards.map(of(reading)).filter((v): v is number => v !== null);
    if (all.length === 0) continue;
    const m = median(all);
    for (const [decoy, card] of Object.entries(decoys)) {
      const row = report.cards.find((c) => c.card === card);
      const value = row === undefined ? null : of(reading)(row);
      if (value !== null) out.push({ decoy, card, reading, value, median: m, below: value < m });
    }
  }
  return out;
}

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
    decoyReadings: decoyReadings(report, a.decoys),
  };
}
