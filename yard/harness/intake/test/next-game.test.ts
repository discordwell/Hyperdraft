// What the owner says during one game reaches the next (BRIEF 5.27, row LN20: "take all of the iterations that I've
// done on both this and her mark and use that"). The HN check (2026-12-10) filed an every-game remark through intake for
// one scratch game and found it in none of a second scratch game's briefs: intake bound every remark but an example as
// waiting on a check nobody had written, and a brief prints no such row. A kept remark of every game is now told at
// once, in the briefs of the stages its reading names, until a check is bound to it.
//
// Two scratch games, alpha and beta, on copies of the ledger and carry.json: a remark filed for alpha, through intake
// and through `yard note`, and beta's first-round briefs generated after, with no step by hand between.

import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type BriefIndex, briefIndex, briefText } from "../../brief/generate.ts";
import { castOf, seatsOf, workOf } from "../../brief/cast.ts";
import { main as noteMain } from "../../cmd/note.ts";
import { type Shape, stageOf } from "../../graph.ts";
import { type LedgerRow, parseRows } from "../../ledger/schema.ts";
import { initRun } from "../../run/state.ts";
import { readCarry } from "../carry.ts";
import { main as applyMain } from "../cli.ts";

const HARNESS = join(import.meta.dirname, "..", "..");
const AGENT_WORK = new Set(["solo", "several", "build", "author", "look-fix", "review", "tune-round", "play", "art-batch"]);
const scratch = mkdtempSync(join(tmpdir(), "yard-ho-next-game-"));
const runs = join(scratch, "runs");
const worker = join(scratch, "poteto-mode");
let base: BriefIndex;

beforeAll(async () => {
  mkdirSync(worker, { recursive: true });
  writeFileSync(join(worker, "worker.md"), "You are working for the operator.\n");
  for (const game of ["alpha", "beta"]) initRun(join(runs, game), { game, theme: `The ${game} game's own theme, in one sentence.`, stops: [1, 2, 3], created: "2026-12-10T00:00:00.000Z" });
  base = await briefIndex();
}, 120_000);
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

/** A copy of the ledger and of carry.json, for one test. */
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

/** Every seat's brief of beta's first round at `stage`, read with the ledger and carry map given. */
function betaBriefs(stage: string, c: { readonly ledger: string; readonly carry: string }): readonly string[] {
  const index: BriefIndex = { ...base, rows: rowsOf(c.ledger), carry: readCarry(c.carry) };
  return workOf(stage, "first").flatMap((w, part) => {
    if (!AGENT_WORK.has(w)) return [];
    const cast = castOf(stage, w as Shape, "first");
    return seatsOf(w as Shape, cast).map((seat) => briefText({ game: "beta", dir: join(runs, "beta"), id: stage, round: 1, part, role: "first", shape: w as Shape, index, worker }, cast, seat));
  });
}

const QUOTE = "Whatever I still owe, I should be able to see it on the screen.";
const RULE = "What the player still owes is always on screen where he can see it.";
const remark = (alone: string | null, stages: readonly string[]) => ({
  restate: ["The owner wants what he owes in view."],
  remarks: [{ quote: QUOTE, rule: RULE, mark: "instruction", why: "A flat sentence about what the game shows.", name: "owed-on-screen", gate: null, alone, instances: [], stages, conflicts: [] }],
});

/** Files one message for alpha through intake (`yard note apply`), as the session does; returns its exit code. */
async function intakeFor(c: { readonly ledger: string; readonly carry: string }, reading: unknown, name: string): Promise<number> {
  const msg = join(scratch, `${name}.txt`);
  const read = join(scratch, `${name}.json`);
  writeFileSync(msg, `${QUOTE}\n`);
  writeFileSync(read, JSON.stringify(reading));
  return applyMain(["--game", "alpha", "--message", msg, "--reading", read, "--runs", runs, "--ledger", c.ledger, "--carry", c.carry, "--inbox", join(scratch, "inbox"), "--now", "2026-12-10T12:00:00.000Z"]);
}

const newRow = (c: { readonly ledger: string }): LedgerRow => {
  const before = new Set(rowsOf(join(HARNESS, "ledger", "rows.json")).map((r) => r.id));
  const made = rowsOf(c.ledger).filter((r) => !before.has(r.id));
  expect(made).toHaveLength(1);
  return made[0]!;
};

describe("an every-game remark filed for one game, in the next game's briefs", () => {
  it("through intake: told in beta's briefs of the stages its reading names, with his words, and in no other stage's", async () => {
    const c = copies("intake");
    expect(await intakeFor(c, remark(null, ["G2", "T7"]), "intake")).toBe(0);
    const row = newRow(c);
    expect(row.scope).toBe("every-game");
    // No measure reads it, so the seats of the stages it bears on hold it, and it is told to them (harness unit HW,
    // HW-intake: such rows waited on a census check no unit wrote).
    expect(row.holder).toEqual({ kind: "none", proxy: "a judge, no check: G2's lookers and T7's lookers read their stage's result against it, row by row", told: RULE });
    for (const stage of ["G2", "T7"]) {
      const briefs = betaBriefs(stage, c);
      expect(briefs.length).toBeGreaterThan(0);
      for (const b of briefs) {
        expect(b, `${stage} (${stageOf(stage).title})`).toContain(`\`${row.id}\``);
        expect(b).toContain(RULE);
        expect(b).toContain(QUOTE);
      }
    }
    for (const b of betaBriefs("A3", c)) expect(b).not.toContain(`\`${row.id}\``);
  });

  it("through `yard note`: the same, with the check it waits for named", async () => {
    const c = copies("note");
    const code = await noteMain(["--game", "alpha", "--by", "owner", "--quote", QUOTE, "--mark", "instruction", "--held", "pending:harness | then:check:advisory:screen.owed-on-screen-census", "--carry", "G2,T7", "--runs", runs, "--ledger", c.ledger, "--carry-file", c.carry, "--now", "2026-12-10T12:05:00.000Z", RULE]);
    expect(code).toBe(0);
    const row = newRow(c);
    expect(row.holder).toMatchObject({ kind: "pending", then: "check:advisory:screen.owed-on-screen-census" });
    for (const stage of ["G2", "T7"]) for (const b of betaBriefs(stage, c)) expect(b).toContain(`\`${row.id}\``);
  });

  it("a remark with its reason, this game's alone, is in none of beta's briefs", async () => {
    const c = copies("alone");
    expect(await intakeFor(c, remark("the ledger of debts is this game's own prop", ["G2", "T7"]), "alone")).toBe(0);
    const row = newRow(c);
    expect(row.scope).toBe("game:alpha");
    const code = await noteMain(["--game", "alpha", "--by", "owner", "--quote", QUOTE, "--mark", "instruction", "--held", "pending:harness | then:check:advisory:screen.owed-census", "--carry", "G2,T7", "--alone", "this game's own prop", "--runs", runs, "--ledger", c.ledger, "--carry-file", c.carry, "--now", "2026-12-10T12:10:00.000Z", RULE]);
    expect(code).toBe(0);
    for (const stage of ["G2", "T7", "A3"]) for (const b of betaBriefs(stage, c)) expect(b).not.toContain(RULE);
  });

  it("once a check holds it, its stages print it with its rule, and the line stays where it was carried and the check does not run", () => {
    const told = { id: "LN900", date: "2026-12-10", quote: QUOTE, rule: RULE, mark: "instruction", binding: "kept", scope: "every-game", holder: { kind: "check", id: "screen.owed-census" }, proposed: [] } as const;
    const index: BriefIndex = { ...base, rows: [...base.rows, told], carry: { ...base.carry, LN900: ["G2", "T7"] }, checks: { ...base.checks, A3: [...(base.checks["A3"] ?? []), { id: "screen.owed-census", cls: "advisory", target: null, rows: ["LN900"] }] } };
    const at = (stage: string) => workOf(stage, "first").flatMap((w, part) => {
      if (!AGENT_WORK.has(w)) return [];
      const cast = castOf(stage, w as Shape, "first");
      return seatsOf(w as Shape, cast).map((seat) => briefText({ game: "beta", dir: join(runs, "beta"), id: stage, round: 1, part, role: "first", shape: w as Shape, index, worker }, cast, seat));
    });
    for (const b of at("G2")) expect(b).toContain(`- \`LN900\` (instruction, kept; held by the check \`screen.owed-census\` at A3): ${RULE}`);
    for (const b of at("A3")) expect(b).toContain(`- \`LN900\` (instruction, kept; held by the check \`screen.owed-census\`): ${RULE}`);
    for (const b of at("A4")) expect(b).not.toContain("`LN900`");
  });

  it("a remark that names no stage is refused, with what to give, and nothing is written", async () => {
    const c = copies("no-stages");
    const before = readFileSync(c.ledger, "utf8");
    expect(await intakeFor(c, remark(null, []), "no-stages")).not.toBe(0);
    expect(readFileSync(c.ledger, "utf8")).toBe(before);
    const code = await noteMain(["--game", "alpha", "--by", "owner", "--quote", QUOTE, "--mark", "instruction", "--held", "pending:harness | then:check:advisory:screen.owed-census", "--runs", runs, "--ledger", c.ledger, "--carry-file", c.carry, "--now", "2026-12-10T12:15:00.000Z", RULE]);
    expect(code).not.toBe(0);
    expect(readFileSync(c.ledger, "utf8")).toBe(before);
  });
});
