// `pnpm yard ledger check [--zero-pending] [--harness <dir>]`: the ledger as a test (DESIGN 3.8). It reads `harness/ledger/rows.json`
// with `harness/targets.ts` beside it, the registry, `harness/graph.ts` once N1 brings it, and the owner's words
// (`docs/yard/harness/owner-ledger.md`, `docs/yard/BRIEF.md`) and `docs/yard/harness/BUILD.md`. It prints the count
// of pending rows and of rows held by prose alone, and exits 0 only when nothing fails. `pnpm game` runs it.
//
// --zero-pending    also fails while any row is pending (the acceptance run starts at zero)
// --harness <dir>   another harness folder (a planted copy of rows.json and targets.ts, a toy registry)
// --runs <dir>      the runs folder whose late notes' ids are read against the ledger (default yard/runs)

import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { openHarness } from "../checks/registry.ts";
import type { Graph, LedgerReport, Sources } from "../ledger/check.ts";
import { DESIGN_READINGS, heldAs, ledgerCheck } from "../ledger/check.ts";
import type { LedgerRow } from "../ledger/schema.ts";
import type { Registry } from "../checks/registry.ts";
import { readCarry } from "../intake/carry.ts";
import { PER_GAME_UNTIL, keptClashes, noteIdClashes } from "../brief/late-notes.ts";

export const about = "check: the ledger as a test; every row held, no † a gate or a band (DESIGN 3.8)";

const HARNESS = fileURLToPath(new URL("..", import.meta.url));
const YARD = resolve(HARNESS, "..");
const DOCS = resolve(YARD, "../docs/yard");

const SOURCES = {
  ledger: join(DOCS, "harness/owner-ledger.md"),
  brief: join(DOCS, "BRIEF.md"),
  build: join(DOCS, "harness/BUILD.md"),
} as const;

/** The owner's words and BUILD.md. A missing one is a failure, never a skipped check. */
function readSources(): { readonly sources: Sources | null; readonly missing: readonly string[] } {
  const missing = Object.values(SOURCES).filter((p) => !existsSync(p));
  if (missing.length > 0) return { sources: null, missing };
  return { sources: { ledger: readFileSync(SOURCES.ledger, "utf8"), brief: readFileSync(SOURCES.brief, "utf8"), build: readFileSync(SOURCES.build, "utf8") }, missing };
}

const idOf = (v: unknown): string | null => (typeof v === "string" ? v : typeof v === "object" && v !== null && typeof (v as { id?: unknown }).id === "string" ? (v as { id: string }).id : null);

/**
 * The stage graph, read from `<dir>/graph.ts` (N1). It takes `stages` (ids, records with an `id` and an optional
 * `needs` list, or a record keyed by id) and `edges` (pairs `[from, to]` or `{ from, to }`), each also as STAGES or
 * EDGES, and reads an edge from every `needs`.
 */
export async function readGraph(dir: string): Promise<Graph | null> {
  const file = join(dir, "graph.ts");
  if (!existsSync(file)) return null;
  const mod = (await import(pathToFileURL(file).href)) as Record<string, unknown>;
  const stages = new Set<string>();
  const edges = new Set<string>();
  const rawStages = mod["stages"] ?? mod["STAGES"];
  const list = Array.isArray(rawStages) ? rawStages : typeof rawStages === "object" && rawStages !== null ? Object.entries(rawStages).map(([id, s]) => ({ ...(s as object), id })) : [];
  for (const s of list) {
    const id = idOf(s);
    if (id === null) continue;
    stages.add(id);
    const needs = (s as { needs?: unknown }).needs;
    if (Array.isArray(needs)) for (const n of needs) if (typeof n === "string") edges.add(`${n}>${id}`);
  }
  const rawEdges = mod["edges"] ?? mod["EDGES"];
  if (Array.isArray(rawEdges))
    for (const e of rawEdges) {
      const [from, to] = Array.isArray(e) ? e : [(e as { from?: unknown }).from, (e as { to?: unknown }).to];
      if (typeof from === "string" && typeof to === "string") edges.add(`${from}>${to}`);
    }
  return { stages, edges };
}

const tally = (rows: readonly LedgerRow[], key: (r: LedgerRow) => string): string =>
  Object.entries(rows.reduce<Record<string, number>>((m, r) => ((m[key(r)] = (m[key(r)] ?? 0) + 1), m), {}))
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([k, n]) => `${k} ${n}`)
    .join(", ");

/** What a holder is or will be: "check:gate", "default", "edge", "brief", "stop", "none". */
function becomes(r: LedgerRow, registry: Registry): string {
  const cls = heldAs(r, registry);
  if (cls !== null) return `check:${cls}`;
  return r.holder.kind === "pending" ? r.holder.then.replace(/:.*$/, "") : r.holder.kind;
}

export function printReport(report: LedgerReport, registry: Registry, counts: { readonly targets: number; readonly limits: number }): void {
  const { rows, pending, proseAlone } = report;
  console.log(`yard ledger check: ${rows.length} rows, ${counts.targets} targets, ${counts.limits} limits, ${registry.checks.size} checks and ${registry.plants.size} plants registered`);
  console.log(`marks: ${tally(rows, (r) => r.mark)}`);
  console.log(`binding: ${tally(rows, (r) => r.binding)}`);
  console.log(`scope: ${tally(rows, (r) => r.scope)}`);
  console.log(`holders: ${tally(rows, (r) => r.holder.kind)}`);
  console.log(`held as, bound or pending: ${tally(rows, (r) => becomes(r, registry))}`);
  console.log(`pending: ${pending.length}${pending.length ? ` (${tally(pending, (r) => (r.holder.kind === "pending" ? r.holder.unit : ""))})` : ""}`);
  const told = pending.filter((r) => r.holder.kind === "pending" && r.holder.told !== undefined);
  if (told.length > 0) console.log(`told meanwhile, in the briefs of the stages they bear on: ${told.length} of the ${pending.length} pending`);
  console.log(`held by prose alone: ${proseAlone.length}${proseAlone.length ? ` (${proseAlone.map((r) => r.id).join(", ")})` : ""}`);
  if (report.ready.length > 0) console.log(`ready to bind, their check is registered: ${report.ready.map((x) => `${x.row} to ${x.check}`).join(", ")}`);
  if (report.stuck.length > 0) console.log(`waiting on a game's stage for a check, which no stage writes: ${report.stuck.map((r) => r.id).join(", ")}; bind each to a holder that exists: pnpm yard note --game <game> --bind <row> --held "<holder>"`);
  console.log(`† numbers in rows: ${rows.reduce((n, r) => n + r.proposed.length, 0)}`);
  if (report.quotesChecked > 0) console.log(`quotes checked against the ledger and the brief: ${report.quotesChecked}`);
  for (const n of report.notChecked) console.log(`not checked: ${n}`);
}

export async function main(argv: readonly string[]): Promise<number> {
  const { values, positionals } = parseArgs({ args: [...argv], allowPositionals: true, options: { harness: { type: "string" }, runs: { type: "string" }, "zero-pending": { type: "boolean" } } });
  if (positionals.length !== 1 || positionals[0] !== "check") {
    console.error("usage: pnpm yard ledger check [--zero-pending] [--harness <dir>] [--runs <dir>]");
    return 2;
  }
  const dir = resolve(values.harness ?? HARNESS);
  const h = await openHarness(dir);
  const { sources, missing } = readSources();
  const report = ledgerCheck({
    raw: h.raw,
    targets: h.targets,
    limits: h.limits,
    registry: h.registry,
    exists: (p) => existsSync(join(YARD, p)),
    graph: await readGraph(dir),
    sources,
    readings: DESIGN_READINGS,
  });
  // A row told while it waits is carried where carry.json says; with no entry it is told to no stage (BRIEF 5.27). A
  // harness with no carry map (a test's copy) is not read for it, and says so.
  const carryFile = join(dir, "intake", "carry.json");
  const carry = existsSync(carryFile) ? readCarry(carryFile) : null;
  if (carry === null) console.log(`not checked: the stages a told row is carried to (${carryFile} does not exist)`);
  const untold = carry === null ? [] : report.pending.filter((r) => r.holder.kind === "pending" && r.holder.told !== undefined && carry[r.id] === undefined);
  // One counter numbers every game's late notes and the ledger (brief/late-notes.ts): an id above those numbered within a
  // game that names two notes, or a row of one game and another game's note, is a clash.
  const runs = resolve(values.runs ?? join(YARD, "runs"));
  // The clashes that stand are the live ledger's: a test's own runs folder is judged with none.
  const kept = values.runs === undefined ? keptClashes(join(HARNESS, "ledger", "clashes-kept.json")) : new Map<string, readonly string[]>();
  const clashes = noteIdClashes(runs, h.rows.map((r) => ({ id: r.id, scope: r.scope, rule: r.rule, quote: r.quote })), kept);
  console.log(`late-note ids: one counter for every game's notes and the ledger past LN${PER_GAME_UNTIL} (the ids to it were numbered within each game, and keep their meaning); ${clashes.length} clashes past it`);
  const fails = [
    ...missing.map((p) => `sources: cannot read ${p}`),
    ...clashes.map((c) => `note ids: ${c}`),
    ...report.fails,
    ...untold.map((r) => `${r.id}: is told while it waits, and harness/intake/carry.json names no stage whose briefs carry it`),
    ...(values["zero-pending"] && report.pending.length > 0 ? [`pending: ${report.pending.length} rows wait on a unit; --zero-pending needs none`] : []),
  ];
  printReport(report, h.registry, { targets: Object.keys(h.targets).length, limits: Object.keys(h.limits).length });
  if (fails.length > 0) {
    console.error(`\nFAIL: ${fails.length}`);
    for (const f of fails) console.error(`  ${f}`);
    return 1;
  }
  console.log("\nok");
  return 0;
}
