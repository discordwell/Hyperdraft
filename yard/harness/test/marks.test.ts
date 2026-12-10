// The marks page (DESIGN 1.3): every row once, in one line, the rows where two readings stand first.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Registry } from "../checks/registry.ts";
import { marksPage, renderMarks, rowLine } from "../ledger/render.ts";
import type { LedgerRow } from "../ledger/schema.ts";
import { parseRows } from "../ledger/schema.ts";
import { YARD, row } from "./toy.ts";

const EMPTY: Registry = { checks: new Map(), plants: new Map(), files: new Map(), refused: [] };

describe("the marks page", () => {
  const rows = [
    row("T1", { scope: "game:four-dollars", quote: "I don't want a timer." }),
    row("T2", { holder: { kind: "pending", unit: "D1", then: "check:gate:content.x" } }),
    row("T3", { mark: "guideline", binding: "loose", otherReading: "An instruction, kept." }),
    row("T4"),
    row("T5", { scope: "game:other-game", holder: { kind: "brief", line: "Say it.", observation: null } }),
  ];
  const page = marksPage(rows, EMPTY);

  it("lists the rows with two readings first, then every-game gates, every game, then each game", () => {
    expect(page.sections.map((s) => [s.title, s.lines.map((l) => l.split(" ")[0])])).toEqual([
      ["Two readings stand (1)", ["T3"]],
      ["Every game, held by a gate (1)", ["T2"]],
      ["Every game, the rest (1)", ["T4"]],
      ["Four Dollars (1)", ["T1"]],
      ["Other Game (1)", ["T5"]],
    ]);
  });

  it("gives each row its reading in one line: mark, binding, scope, holder, words, rule, and the other reading", () => {
    expect(rowLine(rows[2]!, EMPTY)).toBe("T3 · guideline, loose · every game · default: a toy default (pending H1) · (no words kept) → A toy rule for a test. Or: An instruction, kept.");
    expect(rowLine(rows[1]!, EMPTY)).toContain("· gate content.x (pending D1) ·");
    expect(rowLine(rows[4]!, EMPTY)).toContain("· a brief line, prose alone ·");
    // A game's row says why it is that game's alone, so a wrong reason is caught in one word (BRIEF 5.27).
    expect(rowLine({ ...rows[0]!, alone: "the first game's theme" }, EMPTY)).toContain("· Four Dollars alone, as the first game's theme ·");
    expect(page.head.join("\n")).toContain('"L53 Four Dollars because <why it is that game\'s alone>"');
    expect(renderMarks(page).split("\n").filter((l) => /^ {2}T\d /.test(l))).toHaveLength(rows.length);
  });

  it("on the real rows with the other readings H2 settled, lists exactly those rows first, and every row once", () => {
    const real: LedgerRow[] = JSON.parse(readFileSync(join(YARD, "harness/ledger/rows.json"), "utf8"));
    const other: Record<string, string> = JSON.parse(readFileSync(join(import.meta.dirname, "fixtures/other-readings.json"), "utf8"));
    for (const id of Object.keys(other)) expect(real.some((r) => r.id === id), id).toBe(true);
    const { rows: merged, faults } = parseRows(real.map((r) => (other[r.id] === undefined ? r : { ...r, otherReading: other[r.id] })));
    expect(faults).toEqual([]);
    const p = marksPage(merged, EMPTY);
    // H2's settled readings, and any reading intake wrote on a row since (the trunk's LN70, 2026-12-10, came with one).
    expect(p.sections[0]!.lines.map((l) => l.split(" ")[0]).sort()).toEqual(merged.filter((r) => r.otherReading !== undefined).map((r) => r.id).sort());
    for (const id of Object.keys(other)) expect(p.sections[0]!.lines.some((l) => l.startsWith(`${id} `)), id).toBe(true);
    const ids = p.sections.flatMap((s) => s.lines.map((l) => l.split(" ")[0]));
    expect(ids.sort()).toEqual(real.map((r) => r.id).sort());
  });
});
