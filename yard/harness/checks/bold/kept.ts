// A card the owner's kept row holds as built is read apart by the band checks that read cards (ask delve
// A3-kept-verdict): the second game's Struck Lode reads self-starting and does the starter's work, and its row LN80 says
// "Struck Lode stays as it is", so no stage may change what the checks read, and a band round met the same fault again.
// The plan names each such card with its row (`plan.kept`); a fault on it is listed apart with the row's words, and the
// check fails only on the others. A named row that is no kept row of this game (or of every game) holds nothing: the
// plan's entry is a fault, and the card's faults stand.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { LedgerRow } from "../../ledger/schema.ts";
import { parseRows } from "../../ledger/schema.ts";
import type { Ctx, Fault } from "../types.ts";

/** The ledger the rows are read from: the harness's own. */
const LEDGER = join(import.meta.dirname, "..", "..", "ledger", "rows.json");

/** The faults on cards the plan's kept rows hold, apart from the rest, and the plan's own faults. */
export function keptApart(faults: readonly Fault[], ctx: Ctx, row: string): { readonly faults: Fault[]; readonly apart: { readonly path: string; readonly line: string }[] } {
  const kept = ctx.plan.kept ?? {};
  if (Object.keys(kept).length === 0) return { faults: [...faults], apart: [] };
  let rows: readonly LedgerRow[] = [];
  try {
    rows = parseRows(JSON.parse(readFileSync(LEDGER, "utf8"))).rows;
  } catch {
    rows = [];
  }
  const byId = new Map(rows.map((r) => [r.id, r]));
  const out: Fault[] = [];
  const apart: { path: string; line: string }[] = [];
  const holds = new Map<string, LedgerRow>();
  for (const [card, id] of Object.entries(kept)) {
    const r = byId.get(id);
    if (r !== undefined && r.binding === "kept" && (r.scope === "every-game" || r.scope === `game:${ctx.gameId}`)) holds.set(card, r);
    else
      out.push({
        code: "bold.kept-unheld",
        path: `plan kept.${card}`,
        message: `the plan holds ${card} as built by row ${id}, which is ${r === undefined ? "not in the ledger" : r.binding !== "kept" ? "a loose row" : `${r.scope}'s, not this game's`}: its faults stand`,
        row,
        fix: "name the owner's kept row of this game that keeps the card as it is, or take the card out of plan.kept",
      });
  }
  for (const f of faults) {
    const r = holds.get(f.path);
    if (r === undefined) out.push(f);
    else apart.push({ path: f.path, line: `${f.path}, kept as built by the owner's row ${r.id} ("${r.rule}"), read apart: ${f.code}: ${f.message}` });
  }
  return { faults: out, apart };
}
