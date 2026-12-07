// H2's own check of rows.json and targets.ts. It stands in for `yard ledger check` until H1 lands,
// and it checks three things H1's schema cannot: that every quote is the owner's words as written,
// that every † of the ledger is a † in targets.ts, and that the seven rows BUILD.md names carry their marks.
//
//   node harness/ledger/H2.validate.mjs [--ledger <owner-ledger.md>] [--brief <BRIEF.md>] [--no-quotes]
//                                       [--rows <rows.json>] [--targets <targets.ts>]   (to try it on a planted copy)
//
// Exit 0 only when nothing fails. A source that cannot be read fails, unless --no-quotes is given.
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../../..");
const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? resolve(args[i + 1]) : fallback;
};
const ledgerPath = arg("--ledger", resolve(root, "docs/yard/harness/owner-ledger.md"));
const briefPath = arg("--brief", resolve(root, "docs/yard/BRIEF.md"));
const noQuotes = args.includes("--no-quotes");

const fails = [];
const fail = (where, message) => fails.push(`${where}: ${message}`);

const rows = JSON.parse(readFileSync(arg("--rows", resolve(here, "rows.json")), "utf8"));
const { TARGETS, LIMITS } = await import(pathToFileURL(arg("--targets", resolve(here, "../targets.ts"))).href);

// ---- 1. the LedgerRow type of BUILD.md, H1 ------------------------------------------------------
const MARKS = ["example", "complaint", "instruction", "guideline", "owner-number", "verdict", "philosophy", "direction", "question"];
const HOLDER_KEYS = {
  check: ["id"],
  default: ["path", "example"],
  edge: ["from", "to"],
  brief: ["line", "observation"],
  stop: ["part"],
  none: ["proxy"],
  pending: ["unit", "then"],
};
const ROW_KEYS = ["id", "date", "quote", "rule", "mark", "binding", "scope", "holder", "proposed"];
const UNITS = new Set("U0 H1 H2 R1 E1 E2 E3 Q1 Q2 V1 S1 X1 X2 Q3 Q4a Q5 K0 D1 D2 S2 N1 M1 Q4b Q6 Z1 N2 N3 N4 X3 Z2 N5 X5 M2 K1 Y1 X4 REH ACC".split(" "));
const STOP_PARTS = new Set(["Play", "The grade", "Changes", "Read as", "Decided in your seat", "Look", "Not measured", "Questions", "Spoilers"]);
const THEN = /^(check:(gate|band|advisory):[a-z0-9]+(\.[a-z0-9-]+)+|default:.+|edge:[A-Z]\d>[A-Z]\d|brief:.+ \| observation:.+)$/;
const isString = (v) => typeof v === "string";
const sameKeys = (o, keys) => Object.keys(o).length === keys.length && keys.every((k) => k in o);

if (!Array.isArray(rows)) fail("rows.json", "is not an array");
const ids = new Set();
for (const r of Array.isArray(rows) ? rows : []) {
  const at = r?.id ?? "(no id)";
  if (typeof r !== "object" || r === null || !sameKeys(r, ROW_KEYS)) { fail(at, `keys are not exactly ${ROW_KEYS.join(", ")}`); continue; }
  if (!isString(r.id) || !/^(L\d+|P\d+|B\d+\.\d+)(-[a-z0-9-]+)?$/.test(r.id)) fail(at, "id is not L<n>, P<n> or B<section>-<name>");
  if (ids.has(r.id)) fail(at, "id used twice");
  ids.add(r.id);
  if (!isString(r.date) || !/^(\d{4}-\d{2}-\d{2}|undated)$/.test(r.date)) fail(at, "date is not YYYY-MM-DD or 'undated'");
  if (!isString(r.quote)) fail(at, "quote is not a string");
  if (!isString(r.rule) || r.rule.length < 10) fail(at, "rule is missing");
  else if (!/\.$/.test(r.rule) || /[.!?]\s+[A-Z]/.test(r.rule)) fail(at, "rule is not one sentence");
  if (!MARKS.includes(r.mark)) fail(at, `mark '${r.mark}'`);
  if (r.binding !== "kept" && r.binding !== "loose") fail(at, `binding '${r.binding}'`);
  if (r.scope !== "every-game" && !/^game:[a-z0-9-]+$/.test(String(r.scope))) fail(at, `scope '${r.scope}'`);
  const h = r.holder;
  const keys = h && HOLDER_KEYS[h.kind];
  if (!keys || !sameKeys(h, ["kind", ...keys])) { fail(at, "holder is not one of the seven kinds, with exactly its fields"); continue; }
  for (const k of keys) if (!(isString(h[k]) && h[k].length > 0) && !(h.kind === "brief" && k === "observation" && h[k] === null)) fail(at, `holder.${k} is empty`);
  if (h.kind === "pending" && !UNITS.has(h.unit)) fail(at, `pending on '${h.unit}', which is no unit of BUILD.md`);
  if (h.kind === "pending" && !THEN.test(h.then)) fail(at, `holder.then '${h.then}' is not check:<class>:<id>, default:, edge:<from>><to> or brief: | observation:`);
  if (h.kind === "stop" && !STOP_PARTS.has(h.part)) fail(at, `'${h.part}' is no part of the stop page (DESIGN 1.3)`);
  if (!Array.isArray(r.proposed) || !r.proposed.every((p) => isString(p) && p.endsWith("†"))) fail(at, "proposed is not a list of † numbers as written");
}

// ---- 2. the marks of DESIGN 1.5 -----------------------------------------------------------------
const WITHDRAWN = new Set(["L56"]); // a verdict the owner took back in the next message
const gateOf = (r) => r.holder.kind === "pending" && r.holder.then.startsWith("check:gate:");
for (const r of rows) {
  const loose = r.binding === "loose";
  if (gateOf(r) && loose) fail(r.id, "a loose row holds a gate");
  if (["example", "guideline", "question"].includes(r.mark) && !loose) fail(r.id, `${r.mark} must be loose`);
  if (["instruction", "owner-number", "philosophy", "direction"].includes(r.mark) && loose) fail(r.id, `${r.mark} must be kept`);
  if (r.mark === "verdict" && loose && !WITHDRAWN.has(r.id)) fail(r.id, "a verdict is an anchor and is kept");
  // No rule ties a complaint's binding to its holder. The binding is the owner's, read from their words (the instance
  // is fixed), and the holder follows from it. A kept complaint with a census and no gate is the usual case.
  if (r.mark === "philosophy" && r.scope !== "every-game") fail(r.id, "design philosophy belongs to every game");
}

// ---- 3. every ledger row is here ----------------------------------------------------------------
const base = new Set(rows.map((r) => r.id.replace(/-.*$/, "")));
for (let n = 1; n <= 144; n++) if (!base.has(`L${n}`)) fail(`L${n}`, "ledger row missing");
for (let n = 1; n <= 18; n++) if (!base.has(`P${n}`)) fail(`P${n}`, "ledger row missing");

// ---- 4. the seven rows BUILD.md names, and two the blind second marking settled -----------------
const get = (id) => rows.find((r) => r.id === id);
const expect = (id, what, ok) => { const r = get(id); if (!r) fail(id, `row missing (${what})`); else if (!ok(r)) fail(id, `does not carry its mark: ${what}`); };
expect("L72", "the drinking table is an example, loose, with no check", (r) => r.mark === "example" && r.binding === "loose" && !r.holder.then?.startsWith("check:"));
expect("L72-ten", "'ten' is an owner number, pinned", (r) => r.mark === "owner-number" && r.binding === "kept" && gateOf(r) && r.quote.includes("once you've hit ten"));
expect("L75", "'I don't want a timer' is an instruction, kept", (r) => r.mark === "instruction" && r.binding === "kept" && r.quote.includes("I don't want a timer."));
for (const id of ["L126", "B5.13-summons"]) expect(id, "the summons sentence is a complaint about an instance with a census", (r) => r.mark === "complaint" && r.holder.then?.startsWith("check:advisory:"));
// The blind second marking, settled: the enemy that called two stays fixed, with no gate. This row fails if a complaint's
// binding is ever again read off its holder ("kept only where a gate holds it").
expect("B5.13-summons", "the instance is fixed: kept, with a census and no gate", (r) => r.binding === "kept" && !gateOf(r));
// DESIGN 1.5's third fixture: beside the timer, the turn count is an example and no check holds it.
expect("L75-turn", "the turn count beside 'no timer' is an example, loose, with no check", (r) => r.mark === "example" && r.binding === "loose" && !r.holder.then?.startsWith("check:") && r.quote.includes("around turn 5"));
expect("L124", "'nothing ... pop off' is design philosophy for every game", (r) => r.mark === "philosophy" && r.binding === "kept" && r.scope === "every-game" && r.quote.includes("pop off"));
for (const id of ["B5.14-rarity", "B5.14-rarity-guidelines", "B5.14-rarity-boss"]) expect(id, "the rarity rows are loose", (r) => r.mark === "guideline" && r.binding === "loose");
const edges = rows.filter((r) => r.id.replace(/-.*$/, "") === "L13").map((r) => r.holder.then).sort();
if (edges.join(" ") !== "edge:T2>T3 edge:T6>T3") fail("L13", `is not held by the two edges T2>T3 and T6>T3 (found: ${edges.join(" ")})`);
expect("L18", "L18 is scoped to Four Dollars", (r) => r.scope === "game:four-dollars");

// ---- 5. targets: every † is here, and none is a gate or a band ----------------------------------
const targets = Object.entries(TARGETS);
for (const [id, t] of targets) {
  const weak = ["ledger†", "invented", "reference-unmatched", "reference-inferred"].includes(t.source);
  if (weak && t.cls !== "advisory") fail(`target ${id}`, `source ${t.source} is classed ${t.cls}`);
  if (t.source.startsWith("reference") && !(t.population && ["read", "counted", "inferred"].includes(t.population.tag))) fail(`target ${id}`, "a reference target with no population");
  if (t.source === "control" && !(t.fail.length && t.pass.length)) fail(`target ${id}`, "a control with no failing or no passing state");
  if (t.source === "invented" && !t.because) fail(`target ${id}`, "invented, with no because");
  if (/†/.test(`${t.line} ${t.unit ?? ""}`) && t.source !== "ledger†" && t.source !== "invented") fail(`target ${id}`, "its line carries a † and its source does not");
  for (const row of t.rows) if (!ids.has(row)) fail(`target ${id}`, `names row ${row}, which is not in rows.json`);
  if (t.source === "ledger†" && !get(t.row)?.proposed.includes(t.dagger)) fail(`target ${id}`, `its † '${t.dagger}' is not in row ${t.row}'s proposed list`);
}
let daggers = 0;
for (const r of rows) for (const p of r.proposed) {
  daggers++;
  const held = targets.filter(([, t]) => t.source === "ledger†" && t.row === r.id && t.dagger === p);
  if (held.length !== 1) fail(r.id, `† '${p}' is held by ${held.length} targets, not 1`);
}
for (const [id, l] of Object.entries(LIMITS)) if (l.proposed !== /†/.test(l.unit)) fail(`limit ${id}`, "proposed and the † in its unit disagree");

// ---- 6. the quotes are the owner's words, as written --------------------------------------------
const flat = (s) => s.replace(/^\s*>\s?/gm, "").replace(/\s+/g, " ");
let checked = 0;
if (noQuotes) console.log("quotes: not checked (--no-quotes)");
else if (!existsSync(ledgerPath) || !existsSync(briefPath)) fail("sources", `cannot read ${existsSync(ledgerPath) ? briefPath : ledgerPath}; pass --ledger and --brief, or --no-quotes`);
else {
  const ledger = flat(readFileSync(ledgerPath, "utf8"));
  const brief = flat(readFileSync(briefPath, "utf8"));
  const written = (q) => q.split(" / ").every((part) => ledger.includes(part) || brief.includes(part));
  for (const r of rows) if (r.quote) { checked++; if (!written(r.quote)) fail(r.id, "quote is not in the ledger or the brief as written"); }
  for (const [id, t] of targets) if (t.source === "owner") { checked++; if (!written(t.quote)) fail(`target ${id}`, "quote is not in the ledger or the brief as written"); }
  // each † of a ledger row is in that row's own line of the ledger; L68's was restored by DESIGN 5.2
  for (const r of rows) for (const p of r.proposed) {
    if (r.id === "L68") continue;
    const line = readFileSync(ledgerPath, "utf8").split("\n").find((l) => l.startsWith(`| ${r.id.replace(/-.*$/, "")} |`)) ?? "";
    if (!line.includes(p)) fail(r.id, `† '${p}' is not in the ledger's row as written`);
  }
  // and the reverse: no † of the ledger's rows is left out
  for (const l of readFileSync(ledgerPath, "utf8").split("\n")) {
    const m = /^\| ([LP]\d+) \|/.exec(l);
    if (!m) continue;
    const want = (l.match(/†/g) ?? []).length;
    const have = rows.filter((r) => r.id.replace(/-.*$/, "") === m[1]).reduce((n, r) => n + r.proposed.length, 0);
    if (m[1] !== "L68" && want !== have) fail(m[1], `the ledger's row has ${want} † and rows.json has ${have}`);
  }
}

// ---- 7. nothing that should not be in a public repository ---------------------------------------
const PRIVATE = [/https?:\/\//i, /\b\d{1,3}(\.\d{1,3}){3}\b/, /\b[a-z0-9-]+\.(com|net|org|io|dev|app|ai|sh|fly|cloud)\b/i, /\b(sk|ghp|gho|xox[a-z])[-_][A-Za-z0-9]{8,}/, /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/i];
const scan = (where, value) => {
  if (isString(value)) { for (const re of PRIVATE) if (re.test(value)) fail(where, `holds something like a hostname, an address or a key: ${re}`); }
  else if (value && typeof value === "object") for (const v of Object.values(value)) scan(where, v);
};
for (const r of rows) scan(r.id, r);
for (const [id, t] of targets) scan(`target ${id}`, t);
for (const [id, l] of Object.entries(LIMITS)) scan(`limit ${id}`, l);

// ---- report -------------------------------------------------------------------------------------
const count = (key) => Object.entries(rows.reduce((m, r) => ((m[key(r)] = (m[key(r)] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(", ");
const pending = rows.filter((r) => r.holder.kind === "pending");
console.log(`rows: ${rows.length}`);
console.log(`marks: ${count((r) => r.mark)}`);
console.log(`binding: ${count((r) => r.binding)}`);
console.log(`scope: ${count((r) => r.scope)}`);
console.log(`holders: ${count((r) => r.holder.kind)}`);
console.log(`pending: ${pending.length} (${Object.entries(pending.reduce((m, r) => ((m[r.holder.unit] = (m[r.holder.unit] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(", ")})`);
console.log(`pending, by what it becomes: ${count((r) => (r.holder.kind === "pending" ? r.holder.then.split(":").slice(0, r.holder.then.startsWith("check:") ? 2 : 1).join(":") : "(bound now)"))}`);
console.log(`held by prose alone: ${rows.filter((r) => r.holder.kind === "brief" && r.holder.observation === null).map((r) => r.id).join(", ")}`);
console.log(`every-game rows that will hold a gate: ${rows.filter((r) => gateOf(r) && r.scope === "every-game").length}`);
console.log(`† numbers in rows: ${daggers}; targets: ${targets.length} (${Object.entries(targets.reduce((m, [, t]) => ((m[`${t.source} ${t.cls}`] = (m[`${t.source} ${t.cls}`] ?? 0) + 1), m), {})).map(([k, n]) => `${k} ${n}`).join(", ")}); limits: ${Object.keys(LIMITS).length}, ${Object.values(LIMITS).filter((l) => l.proposed).length} proposed`);
if (!noQuotes && checked) console.log(`quotes checked against the ledger and the brief: ${checked}`);
if (fails.length) {
  console.error(`\nFAIL: ${fails.length}`);
  for (const f of fails) console.error(`  ${f}`);
  process.exit(1);
}
console.log("\nok");
