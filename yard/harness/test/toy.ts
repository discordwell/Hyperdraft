// A toy harness folder for the tests: ledger rows, targets and check and plant files written into a fresh temporary
// folder, so each test plants exactly the defect it is about and the real harness is never touched.

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import type { LedgerRow } from "../ledger/schema.ts";

export const YARD = join(import.meta.dirname, "..", "..");

/** A ledger row, kept and held by nothing yet, with whatever the test changes. */
export const row = (id: string, over: Partial<LedgerRow> = {}): LedgerRow => ({
  id,
  date: "2026-12-07",
  quote: "",
  rule: "A toy rule for a test.",
  mark: "instruction",
  binding: "kept",
  scope: "every-game",
  holder: { kind: "pending", unit: "H1", then: "default:a toy default" },
  proposed: [],
  ...over,
});

/** The toy targets: one of each class a refusal turns on. */
export const TOY_TARGETS = `
const base = { what: "a toy measure", line: "a toy line", value: 1, unit: "points", rows: ["T1"] };
const population = { of: "a reference game", difficulty: "base", slice: "first runs", sample: "a toy table", tag: "counted" };
export const TARGETS = {
  "t.owner-band": { ...base, cls: "band", source: "owner", quote: "a toy quote" },
  "t.owner-gate": { ...base, cls: "gate", source: "owner", quote: "a toy quote" },
  "t.dagger": { ...base, line: "3 times†", cls: "advisory", source: "ledger†", row: "T9", dagger: "3 times†", rows: ["T9"] },
  "t.invented": { ...base, cls: "advisory", source: "invented", because: "a toy run made it up" },
  "t.inferred": { ...base, cls: "advisory", source: "reference-inferred", population },
  "t.unmatched": { ...base, cls: "advisory", source: "reference-unmatched", population, bandOn: { player: "newcomer", difficulty: "regular" } },
  "t.matched": { ...base, cls: "band", source: "reference-matched", population: { ...population, difficulty: "top" }, on: { player: "reference", difficulty: "hard" } },
  "t.control": { ...base, cls: "band", source: "control", fail: ["a toy failing state"], pass: ["a toy passing state"] },
};
export const LIMITS = {};
`;

type Falling = "unplayable" | "private" | "advice";

const SIDES: Readonly<Record<Falling, object>> = { unplayable: { is: "unplayable", codes: { "t.red": "crash" }, why: "a toy check of what cannot be played" }, private: { is: "private", why: "a toy check of what is private" }, advice: { is: "advice", why: "a toy check that leaves the game playable" } };

export type CheckSpec = {
  readonly id: string;
  readonly cls?: "gate" | "band" | "advisory";
  readonly rows?: readonly string[];
  readonly plants?: readonly string[];
  readonly target?: string;
  readonly on?: { readonly player: string; readonly difficulty: "hard" | "regular"; readonly acts: readonly [number, number] };
  readonly stages?: readonly string[];
  readonly least?: number;
  readonly reads?: readonly string[];
  /** Its side (types.ts `Side`): advice by default; null states none. An unplayable one means its fault `t.red`. */
  readonly side?: Falling | null;
  readonly measures?: readonly string[];
  /** The body of `run(game, ctx)`. The default passes, having examined 5 things. */
  readonly run?: string;
};

/** A check file's source: plain JavaScript inside a .ts file, so it imports nothing. */
export function checkSource(s: CheckSpec): string {
  const fields = {
    id: s.id,
    rows: s.rows ?? ["T1"],
    level: "data",
    cls: s.cls ?? "gate",
    stages: s.stages ?? ["A1"],
    plants: s.plants ?? [s.id],
    ...(s.target === undefined ? {} : { target: s.target }),
    ...(s.on === undefined ? {} : { on: s.on }),
    ...(s.reads === undefined ? {} : { reads: s.reads }),
    ...(s.side === null ? {} : { side: SIDES[s.side ?? "advice"] }),
    ...(s.measures === undefined ? {} : { measures: s.measures }),
  };
  const least = s.least === undefined ? "" : `least: () => ${s.least},`;
  const run = s.run ?? `return { check: "${s.id}", state: "pass", examined: 5, stamp: ctx.stamp, evidence: "a toy check looked at five things" };`;
  return `export default { ...${JSON.stringify(fields)}, ${least} async run(game, ctx) { ${run} } };\n`;
}

export const plantSource = (id: string): string =>
  `export default { id: ${JSON.stringify(id)}, rows: ["T1"], what: "a toy defect", async make(game, ctx) { return { game, ctx }; } };\n`;

export type Toy = { readonly dir: string; write(path: string, text: string): void; remove(): void };

/** A toy harness folder: rows.json, targets.ts and the given files (paths relative to it). */
export function toyHarness(rows: readonly LedgerRow[], files: Readonly<Record<string, string>> = {}): Toy {
  const dir = mkdtempSync(join(tmpdir(), "yard-harness-toy-"));
  const write = (path: string, text: string) => {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  };
  write("package.json", '{ "type": "module" }\n');
  write("ledger/rows.json", `${JSON.stringify(rows, null, 2)}\n`);
  write("targets.ts", TOY_TARGETS);
  for (const [path, text] of Object.entries(files)) write(path, text);
  return { dir, write, remove: () => rmSync(dir, { recursive: true, force: true }) };
}

/** A check and its plant, as files of a toy harness. */
export const checkFiles = (s: CheckSpec, plant = true): Record<string, string> => {
  const [group, name] = s.id.split(".") as [string, string];
  return {
    [`checks/${group}/${name}.check.ts`]: checkSource(s),
    ...(plant ? { [`plants/${group}/${name}.plant.ts`]: plantSource(s.id) } : {}),
  };
};
