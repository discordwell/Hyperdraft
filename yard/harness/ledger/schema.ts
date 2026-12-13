// A ledger row (DESIGN 1.5, 3.8; BUILD.md H1): one remark of the owner's, with its mark, how strongly it is held
// (binding), what game it binds (scope) and what makes sure of it (holder). `rows.json` holds every row.
//
// `parseRows` is the boundary: rows.json is data people and intake write, so it is read here once and every later
// step trusts the type.

export type RowId = string;

export const MARKS = ["example", "complaint", "instruction", "guideline", "owner-number", "verdict", "philosophy", "direction", "question"] as const;
export type Mark = (typeof MARKS)[number];

export type Holder =
  | { readonly kind: "check"; readonly id: string }
  | { readonly kind: "default"; readonly path: string; readonly example: string }
  | { readonly kind: "edge"; readonly from: string; readonly to: string }
  | { readonly kind: "brief"; readonly line: string; readonly observation: string | null }
  | { readonly kind: "stop"; readonly part: string }
  /**
   * Held by a judge and no check: `proxy` says who reads it and where, on every stop page. `told`: the line the briefs of
   * the stages carry.json names carry, so the seats that judge it hear it (harness unit HW: a theme, story or look row
   * is bound so as it is made, never left waiting on a census no unit will write).
   */
  | { readonly kind: "none"; readonly proxy: string; readonly told?: string }
  /**
   * Waits on `unit` for what `then` names. `told`: the line the briefs of the stages carry.json names carry meanwhile,
   * the lesson's sentence, so a new game hears a kept remark at once and not only once its check is built (BRIEF 5.27;
   * the HN check, 2026-12-10). Absent: nothing is told while it waits.
   */
  | { readonly kind: "pending"; readonly unit: string; readonly then: string; readonly told?: string };

export type LedgerRow = {
  readonly id: RowId; // "L72", "P3", "B5.14-rarity"
  readonly date: string;
  readonly quote: string; // the owner's words, about the game or the method only
  readonly rule: string; // one sentence
  readonly mark: Mark;
  readonly binding: "kept" | "loose";
  readonly scope: "every-game" | `game:${string}`;
  /**
   * Why a row of one game is that game's alone and no lesson for the next: its theme, its world, its own content or
   * numbers, a verdict on its build. What the owner says while one game is built is a lesson for every game unless its
   * row says why it is not (BRIEF 5.27, row LN20): `yard ledger check` fails a game's row with none, and an every-game
   * row has none. Where a game's fact and the lesson differ, the fact is the game's row with its reason and the lesson is
   * an every-game row of its own.
   */
  readonly alone?: string;
  readonly holder: Holder;
  readonly proposed: readonly string[]; // every † number in the row, as written
  /** Where two readings stand: the other one, and what it would change. The marks page lists these rows first. */
  readonly otherReading?: string;
};

/** Each holder kind with exactly its fields (beside `kind`), and those it may have. */
const HOLDER_OPTIONAL: Readonly<Partial<Record<Holder["kind"], readonly string[]>>> = { pending: ["told"], none: ["told"] };
const HOLDER_FIELDS: Readonly<Record<Holder["kind"], readonly string[]>> = {
  check: ["id"],
  default: ["path", "example"],
  edge: ["from", "to"],
  brief: ["line", "observation"],
  stop: ["part"],
  none: ["proxy"],
  pending: ["unit", "then"],
};

/**
 * The unit a pending check waits on when no build unit (BUILD.md) is named: the harness, the one writer of checks,
 * asked in the run's asks.jsonl. A game's stage is never it: a stage writes no check (T1-census-holders, 2026-12-10).
 */
export const HARNESS_UNIT = "harness";

/** The parts of a stop page (DESIGN 1.3), which a `stop` holder names. */
export const STOP_PARTS = ["Play", "Your play", "The grade", "Changes", "Read as", "Decided in your seat", "Look", "Not measured", "Questions", "Spoilers"] as const;

/** What a pending holder becomes: `check:<class>:<id>`, `default:<what>`, `edge:<from>><to>`, `brief:<line> | observation:<what a tool prints>`. */
export const THEN = /^(check:(gate|band|advisory):[a-z0-9]+(\.[a-z0-9-]+)+|default:.+|edge:[A-Z]\d>[A-Z]\d|brief:.+ \| observation:.+)$/;

const ROW_FIELDS = ["id", "date", "quote", "rule", "mark", "binding", "scope", "holder", "proposed"] as const;
const OPTIONAL_FIELDS = ["otherReading", "alone"] as const;

/** What a game's row with no reason is told, wherever it is refused: the ledger check, intake, `yard note`. */
export const NO_REASON = "a row of one game says why it is that game's alone (`alone`: its theme, its world, its own content or numbers, a verdict on its build); else it is every game's lesson (BRIEF 5.27)";

/** Why a row's scope and its reason disagree, or null. The ledger check, intake and `yard note` all ask it. */
export function scopeFault(row: { readonly scope: string; readonly alone?: string | undefined }): string | null {
  const reason = row.alone?.trim() ?? "";
  if (row.scope === "every-game") return row.alone === undefined ? null : "an every-game row is no game's alone: it has no `alone`";
  return reason === "" ? NO_REASON : null;
}

const isString = (v: unknown): v is string => typeof v === "string";
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Reads rows.json. A row that does not fit the type is a fault and is left out of `rows`. */
export function parseRows(raw: unknown): { readonly rows: readonly LedgerRow[]; readonly faults: readonly string[] } {
  const faults: string[] = [];
  const fail = (at: string, message: string) => void faults.push(`${at}: ${message}`);
  if (!Array.isArray(raw)) return { rows: [], faults: ["rows.json: is not an array"] };
  const rows: LedgerRow[] = [];
  const seen = new Set<string>();
  for (const r of raw as unknown[]) {
    const at = isObject(r) && isString(r["id"]) ? r["id"] : "(a row with no id)";
    if (!isObject(r)) {
      fail(at, "is not an object");
      continue;
    }
    const keys = Object.keys(r);
    const extra = keys.filter((k) => !(ROW_FIELDS as readonly string[]).includes(k) && !(OPTIONAL_FIELDS as readonly string[]).includes(k));
    const missing = ROW_FIELDS.filter((k) => !(k in r));
    if (extra.length > 0 || missing.length > 0) {
      fail(at, `fields are not those of LedgerRow${missing.length ? `; missing ${missing.join(", ")}` : ""}${extra.length ? `; unknown ${extra.join(", ")}` : ""}`);
      continue;
    }
    const before = faults.length;
    const { id, date, quote, rule, mark, binding, scope, holder, proposed } = r;
    if (!isString(id) || !/^[A-Z]+\d+(\.\d+)?(-[a-z0-9-]+)?$/.test(id)) fail(at, "id is not L<n>, P<n>, B<section>-<name> or the like");
    else if (seen.has(id)) fail(at, "id used twice");
    else seen.add(id);
    if (!isString(date) || !/^(\d{4}-\d{2}-\d{2}|undated)$/.test(date)) fail(at, "date is not YYYY-MM-DD or 'undated'");
    if (!isString(quote)) fail(at, "quote is not a string");
    if (!isString(rule) || rule.length < 10) fail(at, "rule is missing");
    else if (!/\.$/.test(rule) || /[.!?]\s+[A-Z]/.test(rule)) fail(at, "rule is not one sentence");
    if (!(MARKS as readonly unknown[]).includes(mark)) fail(at, `mark '${String(mark)}' is not one of ${MARKS.join(", ")}`);
    if (binding !== "kept" && binding !== "loose") fail(at, `binding '${String(binding)}' is not kept or loose`);
    if (scope !== "every-game" && !(isString(scope) && /^game:[a-z0-9-]+$/.test(scope))) fail(at, `scope '${String(scope)}' is not every-game or game:<id>`);
    if (!Array.isArray(proposed) || !proposed.every((p) => isString(p) && p.endsWith("†"))) fail(at, "proposed is not a list of † numbers as written");
    if ("otherReading" in r && !(isString(r["otherReading"]) && r["otherReading"].trim().length > 0)) fail(at, "otherReading is empty");
    // A reason that is not a string, or a reason on an every-game row, does not read. A game's row with no reason reads,
    // so the briefs still carry it, and the ledger check fails it (check.ts).
    if ("alone" in r && !isString(r["alone"])) fail(at, "alone is not a string");
    else if ("alone" in r && scope === "every-game") fail(at, "an every-game row is no game's alone: it has no `alone`");
    holderFaults(holder).forEach((m) => fail(at, m));
    if (faults.length === before) rows.push(r as unknown as LedgerRow);
  }
  return { rows, faults };
}

function holderFaults(h: unknown): readonly string[] {
  if (!isObject(h) || !isString(h["kind"]) || !Object.hasOwn(HOLDER_FIELDS, h["kind"])) return ["holder is not one of the seven kinds"];
  const kind = h["kind"] as Holder["kind"];
  const fields = HOLDER_FIELDS[kind];
  const optional = (HOLDER_OPTIONAL[kind] ?? []).filter((f) => f in h);
  const keys = Object.keys(h).filter((k) => k !== "kind" && !optional.includes(k));
  if (keys.length !== fields.length || !fields.every((f) => keys.includes(f))) return [`holder '${kind}' does not have exactly the fields ${fields.join(", ")}${HOLDER_OPTIONAL[kind] ? ` (and may have ${HOLDER_OPTIONAL[kind]!.join(", ")})` : ""}`];
  const out: string[] = [];
  for (const f of [...fields, ...optional]) {
    const v = h[f];
    const nullObservation = kind === "brief" && f === "observation" && v === null;
    if (!nullObservation && !(isString(v) && v.trim().length > 0)) out.push(`holder.${f} is empty`);
  }
  if (kind === "pending" && isString(h["then"]) && !THEN.test(h["then"])) out.push(`holder.then '${h["then"]}' is not check:<class>:<id>, default:, edge:<from>><to> or brief: | observation:`);
  if (kind === "pending" && "told" in h && isString(h["then"]) && h["then"].startsWith("brief:")) out.push("holder.told: a row that waits to be a brief line is told by that line already");
  if (kind === "stop" && !(STOP_PARTS as readonly unknown[]).includes(h["part"])) out.push(`'${String(h["part"])}' is no part of the stop page (DESIGN 1.3)`);
  return out;
}

/** The ledger row a suffixed id belongs to: "L13-story" is L13's. */
export const baseId = (id: RowId): string => id.replace(/-.*$/, "");

/** What a pending holder's `then` will be, read from its grammar. */
export type Then =
  | { readonly kind: "check"; readonly cls: "gate" | "band" | "advisory"; readonly id: string }
  | { readonly kind: "default"; readonly what: string }
  | { readonly kind: "edge"; readonly from: string; readonly to: string }
  | { readonly kind: "brief"; readonly line: string; readonly observation: string };

export function parseThen(then: string): Then {
  const check = /^check:(gate|band|advisory):(.+)$/.exec(then);
  if (check) return { kind: "check", cls: check[1] as "gate" | "band" | "advisory", id: check[2]! };
  const edge = /^edge:(.+)>(.+)$/.exec(then);
  if (edge) return { kind: "edge", from: edge[1]!, to: edge[2]! };
  const brief = /^brief:(.+) \| observation:(.+)$/.exec(then);
  if (brief) return { kind: "brief", line: brief[1]!, observation: brief[2]! };
  return { kind: "default", what: then.replace(/^default:/, "") };
}
