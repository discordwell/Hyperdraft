// Asks out of the look-and-fix loop (state.ts afterGate). The second game's slice, 2026-12-09: a fixer left items open
// that only another lane or the harness could fix, filed their asks, and each item still opened another look-fix round
// up to the limit. An item that names a filed, open ask opens no round and is listed with its ask at the stage's end; one
// that names an ask never filed fails the round; one naming no ask, or an ask since closed, goes round as before.

import { describe, expect, it } from "vitest";
import { DEFAULT_PLAN } from "../run/bill.ts";
import type { GateInput, RunState } from "../run/state.ts";
import { Tx, afterGate, asksNamedIn, initState, parseResult } from "../run/state.ts";
import type { VerdictFile } from "../run/verdict.ts";

const run = { game: "x", theme: "x", stops: [], harness: "N1", plan: DEFAULT_PLAN, restartJob: false, proved: [], created: "2026-12-09T00:00:00.000Z" };
const ID = "T7";
/** A gate that passed: one check, green. */
const passed = { game: "x", ran: { stage: ID }, at: run.created, classes: { "screen.glyphs": "gate" }, verdicts: [{ check: "screen.glyphs", state: "pass", examined: 5, evidence: "ok" }], refused: [] } as unknown as VerdictFile;
const FILED = [
  { id: "T7-card-name-ink", status: "open" },
  { id: "T7-unread-chip", status: "closed" },
];

async function gate(open: readonly Record<string, unknown>[]): Promise<{ readonly s: RunState; readonly t: Tx }> {
  const s = initState(run, run.created);
  s.stages[ID]!.status = "running";
  const t = new Tx("2026-12-09T01:00:00.000Z");
  const input: GateInput = { run, id: ID, file: passed, gateError: null, results: [parseResult({ open })], asks: [], filed: FILED, lineOf: () => ({ value: 0, half: 0 }) as never, flatGame: async () => null, evidence: "verdicts/T7.json", commit: "abc" };
  await afterGate(s, t, input);
  return { s, t };
}

describe("an open item that waits on an ask", () => {
  it("reads the asks an item names, by its field or its words", () => {
    expect(parseResult({ open: [{ what: "titles cut at 1024 until ask `T7-card-name-ink` lands", worst: 2 }] }).open[0]!.asks).toEqual(["T7-card-name-ink"]);
    expect(parseResult({ open: [{ what: "titles cut", worst: 2, ask: "T7-card-name-ink" }] }).open[0]!.asks).toEqual(["T7-card-name-ink"]);
    expect(asksNamedIn("an A3-style wall, the ask is open")).toEqual([]);
  });

  it("opens no round for an item whose ask is filed and open, and lists it with its ask", async () => {
    const { s, t } = await gate([{ what: "card titles cut at 1024", worst: 2, ask: "T7-card-name-ink" }]);
    expect(s.stages[ID]!.round).toBe(1);
    expect(s.stages[ID]!.status).toBe("done");
    expect(s.stages[ID]!.outcome).toBe("listed");
    expect(s.stages[ID]!.listed.defects).toEqual(["card titles cut at 1024 (waits on ask T7-card-name-ink)"]);
    expect(t.rows.some((r) => r.key === `listed|waiting|${ID}|r1`)).toBe(true);
  });

  it("still goes round for an item that names no ask, or an ask since closed; the waiting one is listed beside", async () => {
    const { s } = await gate([
      { what: "card titles cut at 1024", worst: 2, ask: "T7-card-name-ink" },
      { what: "a hidden intent drawn as nothing", worst: 2, ask: "T7-unread-chip" },
      { what: "the wolves touch", worst: 1 },
    ]);
    expect(s.stages[ID]!.round).toBe(2);
    expect([s.stages[ID]!.role, s.stages[ID]!.loop.look]).toEqual(["look-fix", 1]);
    expect(s.stages[ID]!.why).toBe("2 defects still open: a hidden intent drawn as nothing; the wolves touch");
    expect(s.stages[ID]!.listed.defects).toEqual(["card titles cut at 1024 (waits on ask T7-card-name-ink)"]);
  });

  it("reads a filed ask's id in backticks as the item naming it", async () => {
    const { s } = await gate([{ what: "card titles cut at 1024 until `T7-card-name-ink` lands", worst: 2 }, { what: "a `T7-not-an-ask` word", worst: 0 }]);
    expect(s.stages[ID]!.listed.defects).toContain("card titles cut at 1024 until `T7-card-name-ink` lands (waits on ask T7-card-name-ink)");
    expect(s.stages[ID]!.why).toBe("1 defects still open: a `T7-not-an-ask` word");
  });

  it("fails the round for an item that names an ask never filed", async () => {
    const { s } = await gate([{ what: "the plate's shield words", worst: 2, ask: "T7-plate-words" }]);
    expect(s.stages[ID]!.round).toBe(2);
    // A fix round, counted as the gate's failure and not as a look round.
    expect([s.stages[ID]!.loop.fix, s.stages[ID]!.loop.look]).toEqual([1, 0]);
    expect(s.stages[ID]!.why).toBe("open items name asks that are not filed: the plate's shield words (names ask T7-plate-words, which is not filed)");
  });
});
