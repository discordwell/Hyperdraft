// Every iteration carried (BRIEF 5.27, the owner: "I want you to take all of the iterations that I've done on both this
// and her mark and use that because ultimately what I want to do is be able to one-shot these roguelikes"). A census of
// the ledger (`ledger/rows.json`), the registry and the carried lines (`intake/carry.json`): what a new game is not told.
// It lists:
//
// - **Waiting**: a row for every game whose holder is still pending, so no check, default, edge or brief holds it.
// - **One game's, held by a check**: a game's own row a registered check holds; the check runs on every game, so the
//   lesson is every game's and the row's scope says otherwise.
// - **One game's, told in a brief**: a game's own row with a carried line (a brief generator drops another game's rows
//   from a new game's briefs), so only that game is told.
//
// A game's row that says why it is that game's alone (`alone`: its plot, its numbers, its premise) is decided, counted and
// not listed; a game's row with no reason is listed (the ledger check fails it too: ledger/schema.ts `scopeFault`).

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { LedgerRow } from "../../ledger/schema.ts";
import { parseRows } from "../../ledger/schema.ts";
import type { Check, Verdict } from "../types.ts";

export type Carry = Readonly<Record<string, readonly string[] | "every" | string>>;

export function carriedCensus(rows: readonly LedgerRow[], checks: ReadonlySet<string>, carry: Carry): { readonly entries: string[]; readonly counts: Readonly<Record<string, number>> } {
  const waiting: string[] = [];
  const checked: string[] = [];
  const told: string[] = [];
  let decided = 0;
  for (const r of rows) {
    const h = r.holder;
    if (r.scope === "every-game") {
      if (h.kind === "pending") waiting.push(`${r.id} (every game): waits on ${h.unit}, then ${h.then}: ${r.rule}`);
      continue;
    }
    if ((r.alone ?? "").trim() !== "") {
      decided++;
      continue;
    }
    if (h.kind === "check" && checks.has(h.id)) checked.push(`${r.id} (${r.scope}): held by ${h.id}, which runs on every game: ${r.rule}`);
    const c = carry[r.id];
    if (c !== undefined) told.push(`${r.id} (${r.scope}): carried to ${Array.isArray(c) ? c.join(" ") : String(c)} for that game alone: ${r.rule}`);
  }
  return { entries: [...waiting, ...checked, ...told], counts: { waiting: waiting.length, checked: checked.length, told: told.length, decided } };
}

const check: Check = {
  id: "content.iterations-carried-census",
  rows: ["LN20"],
  level: "data",
  cls: "advisory",
  holds: { stage: false, why: "a census" },
  stages: ["T0", "F8"],
  plants: ["content.lesson-kept-to-one-game"],
  async run(_game, ctx): Promise<Verdict> {
    const dir = join(ctx.root, "harness");
    const { rows } = parseRows(JSON.parse(readFileSync(join(dir, "ledger", "rows.json"), "utf8")));
    const carryFile = join(dir, "intake", "carry.json");
    const carry = existsSync(carryFile) ? (JSON.parse(readFileSync(carryFile, "utf8")) as Carry) : {};
    // The checks registered: this harness's own.
    const { openHarness } = await import("../registry.ts");
    const h = await openHarness(join(import.meta.dirname, "..", ".."));
    const r = carriedCensus(rows, new Set(h.registry.checks.keys()), carry);
    return {
      check: check.id,
      state: r.entries.length === 0 ? "pass" : "fail",
      examined: rows.length,
      stamp: ctx.stamp,
      entries: r.entries.map((path) => ({ path })),
      evidence: `${rows.length} rows: ${r.counts["waiting"]} for every game wait on a holder; ${r.counts["checked"]} of one game's are held by a check that runs on every game; ${r.counts["told"]} of one game's are told in that game's briefs alone; ${r.counts["decided"]} of one game's say why they are that game's alone`,
    };
  },
};

export default check;
