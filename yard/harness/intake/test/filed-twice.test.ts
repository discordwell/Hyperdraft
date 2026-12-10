// The same remark filed twice is one row (the HO check, 2026-12-10). Intake wrote a second row for a message filed
// again, and `yard note` a second row for a note written again, each told in the briefs of the stages it bears on: every
// seat of every later game then read the owner's rule twice. A remark already in the ledger, in the same words, with
// the same rule and for the same game or every game, is not written again, and the run is told which row holds it.

import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { main as noteMain } from "../../cmd/note.ts";
import { type LedgerRow, parseRows } from "../../ledger/schema.ts";
import { readLateNotes } from "../../brief/late-notes.ts";
import { initRun } from "../../run/state.ts";
import { main as applyMain } from "../cli.ts";

const HARNESS = join(import.meta.dirname, "..", "..");
const scratch = mkdtempSync(join(tmpdir(), "yard-ho-filed-twice-"));
const runs = join(scratch, "runs");

beforeAll(() => {
  initRun(join(runs, "alpha"), { game: "alpha", theme: "The alpha game's own theme, in one sentence.", stops: [1, 2, 3], created: "2026-12-10T00:00:00.000Z" });
});
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

function copies(name: string): { readonly ledger: string; readonly carry: string } {
  const at = join(scratch, name);
  mkdirSync(at, { recursive: true });
  const ledger = join(at, "rows.json");
  const carry = join(at, "carry.json");
  copyFileSync(join(HARNESS, "ledger", "rows.json"), ledger);
  copyFileSync(join(HARNESS, "intake", "carry.json"), carry);
  return { ledger, carry };
}
const rowsOf = (ledger: string): readonly LedgerRow[] => parseRows(JSON.parse(readFileSync(ledger, "utf8"))).rows;
const withRule = (ledger: string, rule: string) => rowsOf(ledger).filter((r) => r.rule === rule);

const QUOTE = "Before I rest I want to know how much it heals.";
const RULE = "A rest shows how much it heals before it is taken.";
const reading = {
  restate: ["A rest shows its heal before it is taken."],
  remarks: [{ quote: QUOTE, rule: RULE, mark: "instruction", why: "A flat sentence about what the game shows.", name: "rest-heal-shown", gate: null, alone: null, instances: [], stages: ["G2"], conflicts: [] }],
};

async function intakeFor(c: { readonly ledger: string; readonly carry: string }, at: string): Promise<number> {
  const msg = join(scratch, "message.txt");
  const read = join(scratch, "reading.json");
  writeFileSync(msg, `${QUOTE}\n`);
  writeFileSync(read, JSON.stringify(reading));
  return applyMain(["--game", "alpha", "--message", msg, "--reading", read, "--runs", runs, "--ledger", c.ledger, "--carry", c.carry, "--inbox", join(scratch, "inbox"), "--now", at]);
}

describe("the same remark filed twice", () => {
  it("through intake is one row, and the second filing writes nothing", async () => {
    const c = copies("intake");
    expect(await intakeFor(c, "2026-12-10T12:50:00.000Z")).toBe(0);
    const once = readFileSync(c.ledger, "utf8");
    const notes = readLateNotes(join(runs, "alpha")).length;
    expect(await intakeFor(c, "2026-12-10T12:51:00.000Z")).toBe(0);
    expect(withRule(c.ledger, RULE)).toHaveLength(1);
    expect(readFileSync(c.ledger, "utf8")).toBe(once);
    expect(readLateNotes(join(runs, "alpha"))).toHaveLength(notes);
  });

  it("through `yard note` is one row, and the second note writes nothing", async () => {
    const c = copies("note");
    const note = (at: string) => noteMain(["--game", "alpha", "--by", "owner", "--quote", QUOTE, "--mark", "instruction", "--held", "pending:harness | then:check:advisory:screen.rest-heal-census", "--carry", "G2", "--runs", runs, "--ledger", c.ledger, "--carry-file", c.carry, "--now", at, RULE]);
    expect(await note("2026-12-10T13:00:00.000Z")).toBe(0);
    const once = readFileSync(c.ledger, "utf8");
    const notes = readLateNotes(join(runs, "alpha")).length;
    expect(await note("2026-12-10T13:01:00.000Z")).toBe(0);
    expect(withRule(c.ledger, RULE)).toHaveLength(1);
    expect(readFileSync(c.ledger, "utf8")).toBe(once);
    expect(readLateNotes(join(runs, "alpha"))).toHaveLength(notes);
  });

  it("in other words, or with another rule, is a row of its own", async () => {
    const c = copies("other");
    expect(await intakeFor(c, "2026-12-10T14:00:00.000Z")).toBe(0);
    const code = await noteMain(["--game", "alpha", "--by", "owner", "--quote", QUOTE, "--mark", "instruction", "--held", "pending:harness | then:check:advisory:screen.rest-heal-census", "--carry", "G2", "--runs", runs, "--ledger", c.ledger, "--carry-file", c.carry, "--now", "2026-12-10T14:01:00.000Z", "A rest says what it heals in numbers."]);
    expect(code).toBe(0);
    expect(rowsOf(c.ledger).filter((r) => r.quote === QUOTE)).toHaveLength(2);
  });
});
