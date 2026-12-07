// `runs/<game>/decisions.tsv` (DESIGN 2.1): each decision taken where the owner would have been asked, with the
// alternative, the evidence and how to overrule it. The stop page's "Decided in your seat" reads it.
//
// No kind overrides a gate: nothing reads this file to decide whether a stage passes.
// Rows carry a key, as journal rows do, so a decision replayed after a kill is written once.

import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const DECISION_KINDS = ["owner-seat", "design", "tuning", "taste-proxy", "runner"] as const;
export type DecisionKind = (typeof DECISION_KINDS)[number];

export type Decision = {
  readonly at: string;
  readonly stage: string;
  readonly kind: DecisionKind;
  readonly what: string;
  readonly alternative: string;
  /** A path under the run folder or the repository. */
  readonly evidence: string;
  readonly overrule: string;
  readonly key: string;
};

const COLUMNS = ["at", "stage", "kind", "what", "alternative", "evidence", "overrule", "key"] as const;
export const decisionsPath = (dir: string): string => join(dir, "decisions.tsv");

/** A field as one TSV cell: no tab, no line break. */
const cell = (s: string): string => s.replace(/[\t\r\n]+/g, " ").trim();

export function readDecisions(dir: string): readonly Decision[] {
  const file = decisionsPath(dir);
  if (!existsSync(file)) return [];
  const [head, ...lines] = readFileSync(file, "utf8").split("\n");
  if (head !== COLUMNS.join("\t")) throw new Error(`${file}: its header is not ${COLUMNS.join(", ")}`);
  return lines
    .filter((l) => l.trim() !== "")
    .map((l) => {
      const f = l.split("\t");
      const kind = f[2] as DecisionKind;
      return { at: f[0] ?? "", stage: f[1] ?? "", kind: DECISION_KINDS.includes(kind) ? kind : "runner", what: f[3] ?? "", alternative: f[4] ?? "", evidence: f[5] ?? "", overrule: f[6] ?? "", key: f[7] ?? "" };
    });
}

/** Appends the decisions whose keys are not in the file yet. Returns those written. */
export function appendDecisions(dir: string, rows: readonly Decision[]): readonly Decision[] {
  if (rows.length === 0) return [];
  const file = decisionsPath(dir);
  if (!existsSync(file)) writeFileSync(file, COLUMNS.join("\t") + "\n");
  const held = new Set(readDecisions(dir).map((d) => d.key));
  const fresh = rows.filter((d) => !held.has(d.key) && (held.add(d.key), true));
  if (fresh.length > 0) appendFileSync(file, fresh.map((d) => COLUMNS.map((c) => cell(d[c])).join("\t")).join("\n") + "\n");
  return fresh;
}
