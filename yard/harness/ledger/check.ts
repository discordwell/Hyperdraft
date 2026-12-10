// `yard ledger check` (DESIGN 3.8), as a pure function over what the command reads. It fails when:
//   - a row does not fit `LedgerRow`, or its mark and binding disagree with the table of DESIGN 1.5;
//   - a row of one game does not say why it is that game's alone (`alone`), or an every-game row says it;
//   - a row has no holder, or a bound check, default or edge does not exist, or a check is refused by the registry
//     (a check with no plant; a gate on a loose row; a gate or band on a † target);
//   - a row waits on a check that is registered and names it (the check holds it: the row is bound);
//   - a loose row holds a gate (bound, or pending as `check:gate:`);
//   - a † number is not one advisory `ledger†` target in targets.ts, or a target breaks its source class (L136);
//   - a quote is not the owner's words as written, or a row of the ledger is missing;
//   - a row the design names (DESIGN 1.5, BUILD.md H2) does not carry its reading;
//   - anything looks like a hostname, an address or a key.
// It reports the pending rows and the rows held by prose alone, which the command prints.
//
// No rule here ties a complaint's binding to its holder. The binding is the owner's, read from their words, and the
// holder follows from it; refusing a gate on a loose row is the whole link between the two (H2.notes.md, item 13).

import type { Registry } from "../checks/registry.ts";
import type { CheckClass } from "../checks/types.ts";
import type { Limit, Target } from "../targets.ts";
import type { LedgerRow } from "./schema.ts";
import { HARNESS_UNIT, baseId, parseRows, parseThen, scopeFault } from "./schema.ts";

/** The owner's words and the build plan, as text. */
export type Sources = { readonly ledger: string; readonly brief: string; readonly build: string };

/** The stage graph as the ledger check reads it: stage ids, and edges as "from>to". */
export type Graph = { readonly stages: ReadonlySet<string>; readonly edges: ReadonlySet<string> };

/** A reading the design names for some rows. `ok` is given those rows in the order of `ids`. */
export type Reading = {
  readonly ids: readonly string[];
  readonly what: string;
  readonly ok: (rows: readonly LedgerRow[], held: (r: LedgerRow) => CheckClass | null) => boolean;
};

export type LedgerInput = {
  /** rows.json, parsed. */
  readonly raw: unknown;
  readonly targets: Readonly<Record<string, Target>>;
  readonly limits: Readonly<Record<string, Limit>>;
  readonly registry: Registry;
  /** Whether a path relative to yard/ exists (a default holder's path). */
  readonly exists: (path: string) => boolean;
  /** `harness/graph.ts`, or null until N1 brings it. */
  readonly graph: Graph | null;
  /** Null skips the quotes, the ledger's rows and the units of BUILD.md, and says so. */
  readonly sources: Sources | null;
  readonly readings: readonly Reading[];
};

export type LedgerReport = {
  readonly fails: readonly string[];
  readonly rows: readonly LedgerRow[];
  readonly pending: readonly LedgerRow[];
  /** Rows held by a brief line with no observation (3.8): the binding that failed in the first game. */
  readonly proseAlone: readonly LedgerRow[];
  /** Pending rows whose check is registered now, and can be bound. */
  readonly ready: readonly { readonly row: string; readonly check: string }[];
  /** A game's rows waiting on one of its stages for a check: no stage of a game writes one, so they wait for ever. */
  readonly stuck: readonly LedgerRow[];
  readonly quotesChecked: number;
  readonly notChecked: readonly string[];
};

/** The class a row's holder gives it: its check's class, or the class its pending holder names. Null for no check. */
export function heldAs(row: LedgerRow, registry: Registry): CheckClass | null {
  const h = row.holder;
  if (h.kind === "check") return registry.checks.get(h.id)?.cls ?? null;
  if (h.kind === "pending") {
    const then = parseThen(h.then);
    return then.kind === "check" ? then.cls : null;
  }
  return null;
}

/** The edge a row is held by, bound or pending, as "from>to". */
function edgeOf(row: LedgerRow): string | null {
  const h = row.holder;
  if (h.kind === "edge") return `${h.from}>${h.to}`;
  if (h.kind === "pending") {
    const then = parseThen(h.then);
    if (then.kind === "edge") return `${then.from}>${then.to}`;
  }
  return null;
}

/** A verdict the owner took back in the next message: an anchor no longer, so it may be loose. */
const WITHDRAWN: Readonly<Record<string, string>> = { L56: "the owner took the verdict back in the next message" };

/** A † the ledger left off and DESIGN restored, so the ledger's line does not show it. */
const DAGGER_RESTORED: Readonly<Record<string, string>> = { L68: "DESIGN 5.2 restores the † on 5% that the ledger wrote without one" };

const LOOSE_MARKS = ["example", "guideline", "question"];
const KEPT_MARKS = ["instruction", "owner-number", "philosophy", "direction"];

/** The readings DESIGN 1.5 and BUILD.md H2 name, and two the blind second marking settled (H2.notes.md). */
export const DESIGN_READINGS: readonly Reading[] = [
  { ids: ["L72"], what: "the drinking table is an example, loose, with no check", ok: ([r], held) => r!.mark === "example" && r!.binding === "loose" && held(r!) === null },
  { ids: ["L72-ten"], what: "'ten' is an owner number, kept and pinned by a gate", ok: ([r], held) => r!.mark === "owner-number" && r!.binding === "kept" && held(r!) === "gate" && r!.quote.includes("once you've hit ten") },
  { ids: ["L75"], what: "'I don't want a timer' is an instruction, kept", ok: ([r]) => r!.mark === "instruction" && r!.binding === "kept" && r!.quote.includes("I don't want a timer.") },
  { ids: ["L75-turn"], what: "the turn count beside 'no timer' is an example, loose, with no check", ok: ([r], held) => r!.mark === "example" && r!.binding === "loose" && held(r!) === null && r!.quote.includes("around turn 5") },
  { ids: ["L126", "B5.13-summons"], what: "the summons sentence is a complaint about an instance, held by a census", ok: (rs, held) => rs.every((r) => r.mark === "complaint" && held(r) === "advisory") },
  { ids: ["B5.13-summons"], what: "the instance is fixed: kept, with a census and no gate", ok: ([r], held) => r!.binding === "kept" && held(r!) !== "gate" },
  { ids: ["L124"], what: "'nothing ... pop off' is design philosophy for every game", ok: ([r]) => r!.mark === "philosophy" && r!.binding === "kept" && r!.scope === "every-game" && r!.quote.includes("pop off") },
  { ids: ["B5.14-rarity", "B5.14-rarity-guidelines", "B5.14-rarity-boss"], what: "the rarity rows are loose guidelines", ok: (rs) => rs.every((r) => r.mark === "guideline" && r.binding === "loose") },
  { ids: ["L13-story", "L13-style"], what: "L13 is held by two edges, T2>T3 and T6>T3", ok: (rs) => rs.map(edgeOf).sort().join(" ") === "T2>T3 T6>T3" },
  { ids: ["L18"], what: "L18 is scoped to Four Dollars", ok: ([r]) => r!.scope === "game:four-dollars" },
];

/** The units of BUILD.md, read from its waves table (section 1). */
export function unitsOf(build: string): ReadonlySet<string> {
  const lines = build.split("\n");
  const start = lines.findIndex((l) => /^\|\s*Wave\s*\|\s*Units\s*\|/.test(l));
  const out = new Set<string>();
  if (start < 0) return out;
  for (const l of lines.slice(start + 2)) {
    if (!l.startsWith("|")) break;
    for (const m of (l.split("|")[2] ?? "").matchAll(/\b[A-Z]+\d*[a-z]?\b/g)) out.add(m[0]);
  }
  return out;
}

const markName = (m: string) => (m === "owner-number" ? "an owner number" : m === "philosophy" ? "design philosophy" : `${/^[aeiou]/.test(m) ? "an" : "a"} ${m}`);

/** Things that do not belong in a public repository. */
const PRIVATE: readonly RegExp[] = [
  /https?:\/\//i,
  /\b\d{1,3}(\.\d{1,3}){3}\b/,
  /\b[a-z0-9-]+\.(com|net|org|io|dev|app|ai|sh|fly|cloud)\b/i,
  /\b(sk|ghp|gho|xox[a-z])[-_][A-Za-z0-9]{8,}/,
  /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/i,
];

export function ledgerCheck(input: LedgerInput): LedgerReport {
  const fails: string[] = [];
  const fail = (at: string, message: string) => void fails.push(`${at}: ${message}`);
  const parsed = parseRows(input.raw);
  fails.push(...parsed.faults);
  const rows = parsed.rows;
  const byId = new Map(rows.map((r) => [r.id, r]));
  const held = (r: LedgerRow) => heldAs(r, input.registry);
  const notChecked: string[] = [];

  // ---- the registry: a refused check is a bound check that does not exist --------------------------------------
  for (const r of input.registry.refused) fail(`check ${r.id}`, `refused: ${r.reason}`);

  // ---- marks and bindings (DESIGN 1.5) ---------------------------------------------------------------------------
  for (const r of rows) {
    const loose = r.binding === "loose";
    if (loose && held(r) === "gate") fail(r.id, "a loose row holds a gate; a loose row never gets a gate (DESIGN 1.5)");
    if (LOOSE_MARKS.includes(r.mark) && !loose) fail(r.id, `${markName(r.mark)} is loose`);
    if (KEPT_MARKS.includes(r.mark) && loose) fail(r.id, `${markName(r.mark)} is kept`);
    if (r.mark === "verdict" && loose && WITHDRAWN[r.id] === undefined) fail(r.id, "a verdict is an anchor and is kept");
    if (r.mark === "philosophy" && r.scope !== "every-game") fail(r.id, "design philosophy belongs to every game");
    // A remark about one game is a lesson for every game unless the row says why not (BRIEF 5.27, LN20): the first
    // game's 82 rows reached no later game, and two runs carried its lessons by hand.
    const scoped = scopeFault(r);
    if (scoped !== null) fail(r.id, scoped);
  }

  // ---- holders (DESIGN 3.8) --------------------------------------------------------------------------------------
  const built = input.sources === null ? null : unitsOf(input.sources.build);
  if (built === null) notChecked.push("the units pending rows wait on (no BUILD.md given)");
  else if (built.size === 0) fail("BUILD.md", "its waves table (section 1) names no unit");
  // Beside BUILD.md's units, a row may wait on the harness: an ask to it, which intake files (T1-census-holders).
  const units = built === null || built.size === 0 ? built : new Set([...built, HARNESS_UNIT]);
  const ready: { row: string; check: string }[] = [];
  const stuck: LedgerRow[] = [];
  for (const r of rows) {
    const h = r.holder;
    if (h.kind === "check") {
      const c = input.registry.checks.get(h.id);
      if (c === undefined) fail(r.id, `is held by check ${h.id}, which is not registered`);
      else if (!c.rows.includes(r.id)) fail(r.id, `is held by check ${h.id}, which does not name the row in its rows`);
    } else if (h.kind === "default") {
      if (!input.exists(h.path.replace(/[#:].*$/, ""))) fail(r.id, `is held by a default at ${h.path}, which does not exist`);
    } else if (h.kind === "edge") {
      if (input.graph === null) fail(r.id, `is held by the edge ${h.from}>${h.to}, but harness/graph.ts does not exist`);
      else {
        for (const s of [h.from, h.to]) if (!input.graph.stages.has(s)) fail(r.id, `is held by an edge of ${s}, which is no stage of graph.ts`);
        if (!input.graph.edges.has(`${h.from}>${h.to}`)) fail(r.id, `is held by the edge ${h.from}>${h.to}, which graph.ts does not hold`);
      }
    } else if (h.kind === "pending") {
      if (units !== null && units.size > 0 && !units.has(h.unit) && !(input.graph?.stages.has(h.unit) ?? false)) fail(r.id, `is pending on '${h.unit}', which is no unit of BUILD.md and no stage of graph.ts`);
      const then = parseThen(h.then);
      // A game's stage writes no check (2.3: only a harness: stage writes check files), so a row waiting on one for a
      // check waits for ever (the third game's LN6, LN9 and LN10 on T1, 2026-12-10). Listed, not failed: the live
      // ledger holds such rows until the maintainer binds each (`yard note --bind`), and intake makes no more.
      if (then.kind === "check" && r.scope !== "every-game" && (input.graph?.stages.has(h.unit) ?? false)) stuck.push(r);
      // A registered check that names the row holds it, so the row says so. A row put back to waiting on it fails: the
      // trunk's ledger once lost six bindings to a write from a stale copy (LN25, 2026-12-10), and only "ready" said so.
      const named = then.kind === "check" ? input.registry.checks.get(then.id) : undefined;
      if (named !== undefined && named.rows.includes(r.id)) fail(r.id, `waits on check ${named.id}, which is registered and names it: it is held, so bind it (pnpm yard note --game <game> --bind ${r.id} --held "check:${named.id}")`);
      else if (then.kind === "check" && input.registry.checks.has(then.id)) ready.push({ row: r.id, check: then.id });
    }
  }

  // ---- targets: every † is one advisory target, and no target breaks its source class (DESIGN 3.4, L136) --------
  const targets = Object.entries(input.targets);
  for (const [id, t] of targets) {
    const at = `target ${id}`;
    // targets.ts's types refuse these; the file is read at run time, so a planted copy is checked here too.
    const cls: string = t.cls;
    const weak = t.source === "ledger†" || t.source === "invented" || t.source === "reference-unmatched" || t.source === "reference-inferred";
    if (weak && cls !== "advisory") fail(at, `its source ${t.source} is classed ${cls}; it can only be advisory`);
    if ((t.source === "reference-matched" || t.source === "reference-unmatched" || t.source === "reference-inferred") && !["read", "counted", "inferred"].includes(t.population?.tag)) fail(at, "a reference target with no population");
    if (t.source === "control" && !(t.fail.length > 0 && t.pass.length > 0)) fail(at, "a control with no failing or no passing state");
    if (t.source === "invented" && !t.because) fail(at, "invented, with no because");
    if (/†/.test(`${t.line} ${t.unit ?? ""}`) && t.source !== "ledger†" && t.source !== "invented") fail(at, "its line carries a † and its source does not");
    for (const row of t.rows) if (!byId.has(row)) fail(at, `names row ${row}, which is not in rows.json`);
    if (t.source === "ledger†" && !byId.get(t.row)?.proposed.includes(t.dagger)) fail(at, `its † '${t.dagger}' is not in row ${t.row}'s proposed list`);
  }
  for (const r of rows)
    for (const p of r.proposed) {
      const n = targets.filter(([, t]) => t.source === "ledger†" && t.row === r.id && t.dagger === p).length;
      if (n !== 1) fail(r.id, `† '${p}' is held by ${n} ledger† targets, not 1`);
    }
  for (const [id, l] of Object.entries(input.limits)) if (l.proposed !== /†/.test(l.unit)) fail(`limit ${id}`, "proposed and the † in its unit disagree");

  // ---- the owner's words, as written; every row of the ledger is here ------------------------------------------
  let quotesChecked = 0;
  if (input.sources === null) notChecked.push("the quotes and the ledger's rows (no sources given)");
  else {
    const flat = (s: string) => s.replace(/^\s*>\s?/gm, "").replace(/\s+/g, " ");
    const ledger = flat(input.sources.ledger);
    const brief = flat(input.sources.brief);
    const written = (q: string) => q.split(" / ").every((part) => ledger.includes(part) || brief.includes(part));
    const other = rows.filter((r) => r.quote && !/^[LPB]\d/.test(r.id));
    for (const r of rows)
      if (r.quote && /^[LPB]\d/.test(r.id)) {
        quotesChecked++;
        if (!written(r.quote)) fail(r.id, "its quote is not in the ledger or the brief as written");
      }
    if (other.length > 0) notChecked.push(`the quotes of ${other.length} rows that come from neither the ledger nor the brief`);
    for (const [id, t] of targets)
      if (t.source === "owner") {
        quotesChecked++;
        if (!written(t.quote)) fail(`target ${id}`, "its quote is not in the ledger or the brief as written");
      }
    const ledgerLines = new Map<string, string>();
    for (const l of input.sources.ledger.split("\n")) {
      const m = /^\| ([LP]\d+) \|/.exec(l);
      if (m) ledgerLines.set(m[1]!, l);
    }
    const bases = new Set(rows.map((r) => baseId(r.id)));
    for (const id of ledgerLines.keys()) if (!bases.has(id)) fail(id, "a row of the ledger is missing from rows.json");
    for (const [id, line] of ledgerLines) {
      if (DAGGER_RESTORED[id] !== undefined) continue;
      const mine = rows.filter((r) => baseId(r.id) === id);
      for (const r of mine) for (const p of r.proposed) if (!line.includes(p)) fail(r.id, `† '${p}' is not in the ledger's row as written`);
      const want = (line.match(/†/g) ?? []).length;
      const have = mine.reduce((n, r) => n + r.proposed.length, 0);
      if (want !== have) fail(id, `the ledger's row has ${want} † and rows.json has ${have}`);
    }
  }

  // ---- the readings the design names ------------------------------------------------------------------------------
  for (const reading of input.readings) {
    const found = reading.ids.map((id) => byId.get(id));
    const missing = reading.ids.filter((_, i) => found[i] === undefined);
    if (missing.length > 0) fail(missing.join(", "), `row missing (${reading.what})`);
    else if (!reading.ok(found as LedgerRow[], held)) fail(reading.ids.join(", "), `does not carry its reading: ${reading.what}`);
  }

  // ---- nothing that does not belong in a public repository -----------------------------------------------------
  const scan = (at: string, value: unknown): void => {
    if (typeof value === "string") {
      for (const re of PRIVATE) if (re.test(value)) fail(at, `holds something like a hostname, an address or a key: ${re}`);
    } else if (typeof value === "object" && value !== null) for (const v of Object.values(value)) scan(at, v);
  };
  for (const r of rows) scan(r.id, r);
  for (const [id, t] of targets) scan(`target ${id}`, t);
  for (const [id, l] of Object.entries(input.limits)) scan(`limit ${id}`, l);

  return {
    fails,
    rows,
    pending: rows.filter((r) => r.holder.kind === "pending"),
    proseAlone: rows.filter((r) => r.holder.kind === "brief" && r.holder.observation === null),
    ready,
    stuck,
    quotesChecked,
    notChecked,
  };
}
