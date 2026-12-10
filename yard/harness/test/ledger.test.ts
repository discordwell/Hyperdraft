// `yard ledger check` (DESIGN 3.8): on toy rows, each rule of 3.8; on the real rows.json and targets.ts, it passes,
// and it fails on each fault H2's validator was proved on (H2.notes.md), so it takes that validator's place.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { Registry } from "../checks/registry.ts";
import { openHarness } from "../checks/registry.ts";
import { readGraph } from "../cmd/ledger.ts";
import type { LedgerInput, Sources } from "../ledger/check.ts";
import { DESIGN_READINGS, ledgerCheck, unitsOf } from "../ledger/check.ts";
import type { LedgerRow } from "../ledger/schema.ts";
import { LIMITS, TARGETS } from "../targets.ts";
import type { Target } from "../targets.ts";
import type { Toy } from "./toy.ts";
import { YARD, checkFiles, row, toyHarness } from "./toy.ts";

let toy: Toy | null = null;
afterEach(() => {
  toy?.remove();
  toy = null;
});

/** The rows the toy targets name (T1, and T9 with the toy †), where a test does not give its own. */
const withTargetRows = (rows: readonly LedgerRow[]): LedgerRow[] => [
  ...rows,
  ...(rows.some((r) => r.id === "T1") ? [] : [row("T1")]),
  ...(rows.some((r) => r.id === "T9") ? [] : [row("T9", { holder: { kind: "stop", part: "Changes" }, proposed: ["3 times†"] })]),
];

/** The ledger check on toy rows, with the toy registry the files make. */
async function onToy(rows: readonly LedgerRow[], files: Readonly<Record<string, string>> = {}, over: Partial<LedgerInput> = {}) {
  toy = toyHarness(withTargetRows(rows), files);
  const h = await openHarness(toy.dir);
  return ledgerCheck({ raw: h.raw, targets: h.targets, limits: h.limits, registry: h.registry, exists: () => true, graph: null, sources: null, readings: [], ...over });
}

describe("ledger check on toy rows", () => {
  it("fails a row whose check is missing", async () => {
    const r = await onToy([row("T1", { holder: { kind: "check", id: "t.gone" } })]);
    expect(r.fails).toEqual(["T1: is held by check t.gone, which is not registered"]);
  });

  it("passes a row held by a registered check that names it, and fails one the check does not name", async () => {
    const r = await onToy([row("T1", { holder: { kind: "check", id: "t.x" } }), row("T2", { holder: { kind: "check", id: "t.x" } })], checkFiles({ id: "t.x", rows: ["T1"] }));
    expect(r.fails).toEqual(["T2: is held by check t.x, which does not name the row in its rows"]);
  });

  it("passes a pending row and counts it", async () => {
    const r = await onToy([row("T1"), row("T2", { holder: { kind: "stop", part: "Read as" } })]);
    expect(r.fails).toEqual([]);
    expect(r.pending.map((x) => x.id)).toEqual(["T1"]);
  });

  it("counts a row held by a brief line with no observation as prose alone", async () => {
    const r = await onToy([row("T1", { holder: { kind: "brief", line: "Say it in the brief.", observation: null } }), row("T2", { holder: { kind: "brief", line: "Say it.", observation: "a count the lint prints" } })]);
    expect(r.fails).toEqual([]);
    expect(r.proseAlone.map((x) => x.id)).toEqual(["T1"]);
  });

  it("fails a loose row that holds a gate, bound or pending, and a check the registry refused", async () => {
    const loose = { mark: "guideline", binding: "loose" } as const;
    const r = await onToy(
      [row("T1", { ...loose, holder: { kind: "pending", unit: "D1", then: "check:gate:content.x" } }), row("T2", { ...loose, holder: { kind: "check", id: "t.g" } })],
      checkFiles({ id: "t.g", rows: ["T2"] }),
    );
    expect(r.fails).toContain("T1: a loose row holds a gate; a loose row never gets a gate (DESIGN 1.5)");
    expect(r.fails).toContain("check t.g: refused: is a gate on loose row T2; a loose row never gets a gate (DESIGN 1.5)");
    expect(r.fails).toContain("T2: is held by check t.g, which is not registered");
  });

  it("passes a kept complaint held by a census: no rule ties a complaint's binding to its holder", async () => {
    const r = await onToy([row("T1", { mark: "complaint", holder: { kind: "pending", unit: "D1", then: "check:advisory:content.census" } })]);
    expect(r.fails).toEqual([]);
  });

  it("fails a default whose path does not exist, and an edge with no graph or not in it", async () => {
    const rows = [row("T1", { holder: { kind: "default", path: "packages/nowhere.ts#x", example: "an example" } }), row("T2", { holder: { kind: "edge", from: "T2", to: "T3" } })];
    const none = await onToy(rows, {}, { exists: (p) => p !== "packages/nowhere.ts" });
    expect(none.fails).toEqual(["T1: is held by a default at packages/nowhere.ts#x, which does not exist", "T2: is held by the edge T2>T3, but harness/graph.ts does not exist"]);
    toy?.remove();
    const other = await onToy(rows, {}, { graph: { stages: new Set(["T2", "T3"]), edges: new Set(["T3>T2"]) } });
    expect(other.fails).toEqual(["T2: is held by the edge T2>T3, which graph.ts does not hold"]);
    toy?.remove();
    const held = await onToy(rows, {}, { graph: { stages: new Set(["T2", "T3"]), edges: new Set(["T2>T3"]) } });
    expect(held.fails).toEqual([]);
  });

  it("lists a pending row whose check is registered now as ready to bind", async () => {
    const r = await onToy([row("T1", { holder: { kind: "pending", unit: "D1", then: "check:gate:t.x" } })], checkFiles({ id: "t.x" }));
    expect(r.ready).toEqual([{ row: "T1", check: "t.x" }]);
  });

  it("fails a † that no ledger† target holds", async () => {
    const r = await onToy([row("T1"), row("T9", { proposed: ["3 times†", "half†"] })]);
    expect(r.fails).toEqual(["T9: † 'half†' is held by 0 ledger† targets, not 1"]);
  });
});

// ---- the real ledger -----------------------------------------------------------------------------------------------

const DOCS = join(YARD, "..", "docs", "yard");
const SOURCES: Sources = {
  ledger: readFileSync(join(DOCS, "harness/owner-ledger.md"), "utf8"),
  brief: readFileSync(join(DOCS, "BRIEF.md"), "utf8"),
  build: readFileSync(join(DOCS, "harness/BUILD.md"), "utf8"),
};
const REAL: readonly LedgerRow[] = JSON.parse(readFileSync(join(YARD, "harness/ledger/rows.json"), "utf8"));
// The real registry and stage graph: rows are bound to registered checks and to graph.ts's edges (wave 2a).
const REAL_REGISTRY: Registry = (await openHarness(join(YARD, "harness"))).registry;
const REAL_GRAPH = await readGraph(join(YARD, "harness"));

/** The ledger check on the real rows and targets, with one change planted. */
function onReal(plant: (rows: LedgerRow[]) => LedgerRow[] = (r) => r, targets: Readonly<Record<string, Target>> = TARGETS, sources: Sources = SOURCES) {
  const rows = plant(structuredClone(REAL) as LedgerRow[]);
  return ledgerCheck({ raw: rows, targets, limits: LIMITS, registry: REAL_REGISTRY, exists: (p) => existsSync(join(YARD, p)), graph: REAL_GRAPH, sources, readings: DESIGN_READINGS });
}

const edit = (id: string, change: (r: LedgerRow) => LedgerRow) => (rows: LedgerRow[]) => rows.map((r) => (r.id === id ? change(r) : r));

describe("ledger check on the real rows.json and targets.ts", () => {
  it("passes, and counts the pending rows and the rows held by prose alone", () => {
    const r = onReal();
    expect(r.fails).toEqual([]);
    expect(r.rows.length).toBe(REAL.length);
    expect(r.quotesChecked).toBeGreaterThan(200);
    expect(r.pending.length).toBe(REAL.filter((x) => x.holder.kind === "pending").length);
    expect(r.proseAlone.length).toBe(REAL.filter((x) => x.holder.kind === "brief" && x.holder.observation === null).length);
  });

  it("reads every unit of BUILD.md from its waves table", () => {
    const units = unitsOf(SOURCES.build);
    for (const u of ["U0", "H1", "Q4a", "Q4b", "K1", "Y1", "ACC", "REH", "X4"]) expect(units.has(u)).toBe(true);
  });

  // The faults H2's validator failed on (H2.notes.md, "How to check it"), each planted on a copy.
  const pendingThen = (then: string) => (r: LedgerRow): LedgerRow => ({ ...r, holder: { kind: "pending", unit: "D1", then } });
  const PLANTS: readonly [string, (rows: LedgerRow[]) => LedgerRow[], RegExp][] = [
    ["a gate on the summons row", edit("B5.13-summons", pendingThen("check:gate:content.summons")), /B5\.13-summons: does not carry its reading: the instance is fixed/],
    ["the drinking table marked as an owner number", edit("L72", (r) => ({ ...r, mark: "owner-number" })), /L72: an owner number is kept/],
    ["a paraphrased quote", edit("L75", (r) => ({ ...r, quote: "I do not want any timer." })), /L75: its quote is not in the ledger/],
    ["a dropped †", (rows) => rows.map((r) => (r.proposed.includes("10 points†") ? { ...r, proposed: r.proposed.filter((p) => p !== "10 points†") } : r)), /'10 points†' is not in row L121's proposed list/],
    ["the timer row loosened", edit("L75", (r) => ({ ...r, binding: "loose" })), /L75: an instruction is kept/],
    ["a hostname in a rule", edit("L1", (r) => ({ ...r, rule: "A run opens by writing the asks to example.com." })), /L1: holds something like a hostname/],
    ["a missing row", (rows) => rows.filter((r) => r.id !== "L40"), /L40: a row of the ledger is missing from rows\.json/],
    ["the summons row loose again", edit("B5.13-summons", (r) => ({ ...r, binding: "loose" })), /B5\.13-summons: does not carry its reading/],
    ["a gate on the loose summons row", edit("L126", pendingThen("check:gate:content.summons-census")), /L126: a loose row holds a gate/],
    ["the turn-count example dropped", (rows) => rows.filter((r) => r.id !== "L75-turn"), /L75-turn: row missing/],
    ["a check on the turn count", edit("L75-turn", pendingThen("check:advisory:content.turn")), /L75-turn: does not carry its reading/],
    ["the turn count kept as an instruction", edit("L75-turn", (r) => ({ ...r, mark: "instruction", binding: "kept" })), /L75-turn: does not carry its reading/],
    ["a kept guideline", edit("L19", (r) => ({ ...r, binding: "kept" })), /L19: a guideline is loose/],
    ["design philosophy scoped to one game", edit("L124", (r) => ({ ...r, scope: "game:four-dollars" })), /L124: design philosophy belongs to every game/],
    ["a row pending on no unit of BUILD.md", edit("L1", (r) => ({ ...r, holder: { kind: "pending", unit: "Q9", then: "edge:T0>T1" } })), /L1: is pending on 'Q9'/],
    // BRIEF 5.27 (row LN20): a remark about one game is every game's lesson unless its row says why it is that game's
    // alone. The first game's 82 rows had no reason, and no later game was told them.
    ["a row of one game with no reason it is that game's alone", edit("L16", ({ alone: _, ...r }) => r), /^L16: a row of one game says why it is that game's alone/],
    ["a lesson scoped back to the first game, with no reason", edit("L61", (r) => ({ ...r, scope: "game:four-dollars" })), /^L61: a row of one game says why it is that game's alone/],
    ["a reason on an every-game row", edit("L61", (r) => ({ ...r, alone: "the first game's" })), /^L61: an every-game row is no game's alone/],
  ];
  for (const [name, plant, want] of PLANTS)
    it(`fails on ${name}`, () => {
      expect(onReal(plant).fails.some((f) => want.test(f))).toBe(true);
    });

  it("fails on a † target classed as a band, reading targets.ts beside the rows (H2.notes.md, item 12)", () => {
    const t = TARGETS["hard.centre-width"] as Target;
    const r = onReal(undefined, { ...TARGETS, "hard.centre-width": { ...t, cls: "band" } as unknown as Target });
    expect(r.fails).toContain("target hard.centre-width: its source ledger† is classed band; it can only be advisory");
  });

  it("fails when the brief is missing a quoted row's words", () => {
    const r = onReal(undefined, TARGETS, { ...SOURCES, brief: "" });
    expect(r.fails.some((f) => /^B5\.\d+-[a-z-]+: its quote is not in the ledger or the brief/.test(f))).toBe(true);
  });
});
