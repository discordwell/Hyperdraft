// A stage's end runs the game's client typecheck and suite when its merge changes the game's rules (run/client-suite.ts;
// WHY.md ask 8: the second game's mechanic stage renamed an operation its client had no line for, and the client reached
// the trunk red). On a scratch repository: a stage whose rules add an operation the client does not know is refused with
// the line that names it; a client already red on the trunk refuses no stage that leaves it as red; a stage that changes
// no rules, or a graphics stage whose own loop runs the client, runs nothing here.

import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { execFileSync } from "node:child_process";
import { afterEach, describe, expect, it } from "vitest";
import { carryClientRed, clientAtEnd, failedTests, nextDrawingStage, rulesChanged } from "../run/client-suite.ts";
import { readLateNotes } from "../brief/late-notes.ts";
import { readAsks } from "../run/asks.ts";
import { MACHINE_FAULTS, askSlow, clientFaultAt, processesUnder } from "../run/stage.ts";

const YARD = join(import.meta.dirname, "../..");

const OPS = (ops: readonly string[]) => `export type Op = ${ops.map((o) => JSON.stringify(o)).join(" | ")};\nexport const OPS: readonly Op[] = ${JSON.stringify(ops)};\n`;
/** The client's table of operations: a line for each it knows, and the compiler's word when the rules hold one more. */
const CLIENT = (known: readonly string[]) => `import type { Op } from "../content/rules.ts";
export function opLine(op: Op): string {
  switch (op) {
${known.map((k) => `    case ${JSON.stringify(k)}:\n      return ${JSON.stringify(k)};`).join("\n")}
    default: {
      const none: never = op;
      return none;
    }
  }
}
`;
const TSCONFIG = JSON.stringify({ compilerOptions: { strict: true, noEmit: true, module: "esnext", moduleResolution: "bundler", allowImportingTsExtensions: true, jsx: "preserve", lib: ["es2023"], types: [] }, include: ["**/*.tsx"] });

let root: string | null = null;
afterEach(() => {
  if (root !== null) rmSync(root, { recursive: true, force: true });
  root = null;
});

const git = (wt: string, ...args: string[]): string => execFileSync("git", args, { cwd: wt, encoding: "utf8" }).trim();
function write(wt: string, path: string, text: string): void {
  mkdirSync(dirname(join(wt, path)), { recursive: true });
  writeFileSync(join(wt, path), text);
}

/** A repository whose trunk holds the game's rules and client, as given; returns the worktree and the trunk's commit. */
function repo(ops: readonly string[], known: readonly string[]): { readonly wt: string; readonly trunk: string } {
  root = mkdtempSync(join(tmpdir(), "yard-client-suite-"));
  const wt = join(root, "repo");
  mkdirSync(join(wt, "yard"), { recursive: true });
  git(wt, "init", "-q", "-b", "trunk");
  git(wt, "config", "user.email", "test@example.com");
  git(wt, "config", "user.name", "test");
  symlinkSync(join(YARD, "node_modules"), join(wt, "yard", "node_modules"));
  write(wt, ".gitignore", "yard/node_modules\n");
  write(wt, "yard/games/g/game.json", JSON.stringify({ id: "g", client: "yard/games/g/client/index.tsx" }));
  write(wt, "yard/games/g/content/rules.ts", OPS(ops));
  write(wt, "yard/games/g/client/tsconfig.json", TSCONFIG);
  write(wt, "yard/games/g/client/index.tsx", CLIENT(known));
  git(wt, "add", "-A");
  git(wt, "commit", "-qm", "trunk");
  return { wt, trunk: git(wt, "rev-parse", "HEAD") };
}

const end = (wt: string, trunk: string, gfx = false, writes = true) => clientAtEnd({ wt, game: "g", trunk, gfx, writes, report: join(root!, "report.json"), limitMs: 120_000 });

/** A suite for the client whose one test takes `ms` (never ends when null), and red when `red`. */
function suite(wt: string, ms: number | null, red = false): void {
  // vitest keeps its cache in the client's own node_modules, which a game's checkout ignores.
  write(wt, ".gitignore", "yard/node_modules\nnode_modules/\n");
  write(wt, "yard/games/g/client/vitest.config.ts", `import { fileURLToPath } from "node:url";\nimport { defineConfig } from "vitest/config";\nexport default defineConfig({ test: { root: fileURLToPath(new URL(".", import.meta.url)), include: ["*.test.ts"], testTimeout: 600_000 } });\n`);
  write(wt, "yard/games/g/client/slow.test.ts", `import { expect, it } from "vitest";\nit("takes its time", async () => {\n  await new Promise((r) => ${ms === null ? "void r" : `setTimeout(r, ${ms})`});\n  expect(${red ? 1 : 2}).toBe(2);\n});\n`);
}

describe("the client at a stage's end", () => {
  it("refuses a stage whose rules add an operation the client has no line for, naming it", async () => {
    const { wt, trunk } = repo(["hit", "guard"], ["hit", "guard"]);
    write(wt, "yard/games/g/content/rules.ts", OPS(["hit", "guard", "hitStanding"]));
    git(wt, "commit", "-qam", "the stage: a new operation");
    expect(rulesChanged(wt, "g", trunk, "yard/games/g/client")).toEqual(["yard/games/g/content/rules.ts"]);
    const r = await end(wt, trunk);
    expect(r.fault?.code).toBe("client.red");
    expect(r.fault?.message).toMatch(/"hitStanding"/);
    expect(r.fault?.message).toMatch(/yard\/games\/g\/client|client\/index\.tsx/);
    // The lane is as the stage left it: the trunk's rules were put back as HEAD holds them.
    expect(git(wt, "status", "--porcelain")).toBe("");
  }, 180_000);

  // Regression (HS check, 2026-12-11): a gameplay stage was refused for client red it cannot mend: the client is the
  // graphics lane's, and the stage that draws the game comes after it. The second game's slice lane left 42 tests red.
  it("carries the red of a stage that cannot write the client to the next stage that draws the game, once, and merges", async () => {
    const { wt, trunk } = repo(["hit", "guard"], ["hit", "guard"]);
    write(wt, "yard/games/g/content/rules.ts", OPS(["hit", "guard", "hitStanding"]));
    git(wt, "commit", "-qam", "the stage: a new operation");
    const r = await end(wt, trunk, false, false);
    expect(r.fault).toBeNull();
    expect(r.carried?.length).toBeGreaterThan(0);
    expect(r.lines.join(" ")).toMatch(/cannot write the client, so they are carried to the next stage that draws the game/);
    expect(nextDrawingStage("T5")).toBe("T7");
    const runDir = join(root!, "runs", "g");
    mkdirSync(runDir, { recursive: true });
    const first = carryClientRed(runDir, "g", "T5", r.carried!, "2026-12-11T00:00:00.000Z");
    const again = carryClientRed(runDir, "g", "T5", r.carried!, "2026-12-11T01:00:00.000Z");
    expect(first?.stage).toBe("T7");
    expect(again?.note.id).toBe(first?.note.id);
    const notes = readLateNotes(runDir);
    expect(notes.length).toBe(1);
    expect(notes[0]!.rule).toMatch(/^The g client is mended for the rules T5 merged: \d+ of its typecheck lines and tests are red with them and green with the rules before \(.*hitStanding/);
    expect(notes[0]!.placed).toBe("T7");
    expect(git(wt, "status", "--porcelain")).toBe("");
  }, 180_000);

  it("passes a stage that leaves a client red on the trunk as red, and says so", async () => {
    const { wt, trunk } = repo(["hit", "guard"], ["hit"]);
    write(wt, "yard/games/g/content/more.ts", "export const MORE = 1;\n");
    git(wt, "add", "-A");
    git(wt, "commit", "-qm", "the stage: a rule of its own");
    const r = await end(wt, trunk);
    expect(r.fault).toBeNull();
    expect(r.lines.join(" ")).toMatch(/red with the trunk's rules too: the client was red before this stage/);
    expect(git(wt, "status", "--porcelain")).toBe("");
  }, 180_000);

  it("runs nothing for a stage that changes no rules of its game, or one whose loop is pnpm gfx", async () => {
    const { wt, trunk } = repo(["hit", "guard", "hitStanding"], ["hit", "guard"]);
    write(wt, "yard/games/g/client/more.tsx", "export const MORE = 1;\n");
    git(wt, "add", "-A");
    git(wt, "commit", "-qm", "the stage: the client alone");
    expect(await end(wt, trunk)).toEqual({ fault: null, lines: [] });
    write(wt, "yard/games/g/content/rules.ts", OPS(["hit", "guard", "hitStanding", "lift"]));
    git(wt, "commit", "-qam", "the stage: rules");
    expect(await end(wt, trunk, true)).toEqual({ fault: null, lines: [] });
  }, 180_000);

  // 2026-12-17 (BRIEF 5.47, the owner, 2026-12-15): a green loop past its budget is carried, not a failed end.
  it("carries a suite that ends green past its limit as slow, and merges", async () => {
    const { wt, trunk } = repo(["hit", "guard"], ["hit", "guard"]);
    // Past the 1 s a run of the suite is given at the least, so the gate's run below is stopped.
    suite(wt, 1100);
    write(wt, "yard/games/g/content/more.ts", "export const MORE = 1;\n");
    git(wt, "add", "-A");
    git(wt, "commit", "-qm", "the stage: a rule of its own, and the client's suite");
    const r = await clientAtEnd({ wt, game: "g", trunk, gfx: false, writes: true, report: join(root!, "report.json"), limitMs: 300, hardStop: 120 });
    expect(r.fault).toBeNull();
    expect(r.slow).toBeGreaterThan(1100);
    expect(r.lines).toHaveLength(1);
    expect(r.lines[0]).toMatch(/^the g client's typecheck and suite: green in [\d.]+ s at the merged head, which changes 1 of the game's rules files, past their limit of 0\.3 s: carried as slow, not a fault of the stage's$/);
    // At the gate, with no hard stop, the suite is stopped at its limit as before: the end runs it again.
    const gate = await clientAtEnd({ wt, game: "g", trunk, gfx: false, writes: true, report: join(root!, "report.json"), limitMs: 300 });
    expect(gate.fault?.code).toBe("client.over-budget");
    expect(gate.fault?.message).toBe("the g client's typecheck and suite ran past 0.3 s at the merged head and were stopped");
  }, 180_000);

  it("refuses a suite red past its limit for its red, as before", async () => {
    const { wt, trunk } = repo(["hit", "guard"], ["hit", "guard"]);
    write(wt, "yard/games/g/content/rules.ts", OPS(["hit", "guard", "hitStanding"]));
    git(wt, "commit", "-qam", "the stage: a new operation");
    suite(wt, 400);
    git(wt, "add", "-A");
    git(wt, "commit", "-qm", "the client's suite");
    const r = await clientAtEnd({ wt, game: "g", trunk, gfx: false, writes: true, report: join(root!, "report.json"), limitMs: 300, hardStop: 120 });
    expect(r.fault?.code).toBe("client.red");
    expect(r.fault?.message).toMatch(/"hitStanding"/);
    expect(r.slow).toBeUndefined();
    expect(git(wt, "status", "--porcelain")).toBe("");
  }, 180_000);

  it("stops a suite still running at its hard stop, as client.over-budget, and leaves none of its processes", async () => {
    const { wt, trunk } = repo(["hit", "guard"], ["hit", "guard"]);
    suite(wt, null);
    write(wt, "yard/games/g/content/more.ts", "export const MORE = 1;\n");
    git(wt, "add", "-A");
    git(wt, "commit", "-qm", "the stage: a rule of its own, and a suite that never ends");
    const r = await clientAtEnd({ wt, game: "g", trunk, gfx: false, writes: true, report: join(root!, "report.json"), limitMs: 300, hardStop: 4 });
    expect(r.fault).toEqual({ code: "client.over-budget", path: "yard/games/g/client", message: "the g client's typecheck and suite ran past their hard stop of 1.2 s, 4 times their limit of 0.3 s, at the merged head and were stopped" });
    expect(r.slow).toBeUndefined();
    expect(processesUnder([wt], [])).toEqual([]);
    // On a machine the bench read as loaded at its cap, the same stop is the machine's.
    expect(clientFaultAt(r.fault!, { capped: true, lines: ["load"] }).code).toBe("machine.loaded");
  }, 180_000);

  it("asks the harness once about a slow suite while the ask is open", () => {
    root = mkdtempSync(join(tmpdir(), "yard-client-suite-"));
    const runs = join(root, "runs");
    const a = { repo: root, game: "g", stage: "T5" };
    askSlow(runs, a, "client", ["the g client's typecheck and suite ran 300 s at the merged head, past their limit of 120 s"], "2026-12-17T12:00:00.000Z");
    askSlow(runs, a, "client", ["the g client's typecheck and suite ran 280 s at the merged head, past their limit of 120 s"], "2026-12-17T13:00:00.000Z");
    const asks = readAsks(join(runs, "g"));
    expect(asks.map((x) => [x.id, x.from, x.to, x.status, x.at])).toEqual([["T5-client-slow", "stage end", "harness", "open", "2026-12-17T12:00:00.000Z"]]);
    expect(asks[0]!.what).toMatch(/^g's T5 end carried as slow, not a fault of the stage's: the g client's typecheck and suite ran 300 s at the merged head, past their limit of 120 s\./);
  });

  it("reads a failing test by its name and a file that fails before any test runs", () => {
    const report = JSON.stringify({
      testResults: [
        { name: "/x/yard/games/g/client/test/a.test.tsx", status: "failed", assertionResults: [{ fullName: "the hand draws Drive Home", status: "failed", failureMessages: ["TypeError: Cannot read properties of undefined (reading 'replaceAll')\n    at opLine"] }] },
        { name: "/x/yard/games/g/client/test/b.test.tsx", status: "failed", message: "Failed to resolve import ../gone.ts", assertionResults: [] },
      ],
    });
    expect(failedTests(report).map((r) => r.line)).toEqual(["the hand draws Drive Home: TypeError: Cannot read properties of undefined (reading 'replaceAll')", "yard/games/g/client/test/b.test.tsx: Failed to resolve import ../gone.ts"]);
  });
  // Regression (the second game's rules stage, 2026-12-12): the client's suite was held to a flat 120 s at a stage's
  // end, where a loop's budget is scaled for load from outside the harness and a loop past it on a loaded machine is
  // the machine's fault. The suite passed in 466 s on a machine at a load of 44 to 71, and the end opened a fix round.
  it("reads a client suite past its time on a machine loaded at the bench's cap as the machine's fault, and no other", () => {
    const over = { code: "client.over-budget", path: "yard/games/x/client", message: "the x client's typecheck and suite ran past 240 s at the merged head and were stopped" };
    const loaded = { capped: true, lines: ["the machine: load 61.2 on 16 cores, 0.9 from outside the harness"] };
    expect(clientFaultAt(over, loaded)).toMatchObject({ code: "machine.loaded", path: "client suite" });
    expect(clientFaultAt(over, loaded).message).toMatch(/ran past 240 s .* the machine's fault, not the stage's$/);
    expect(MACHINE_FAULTS.has(clientFaultAt(over, loaded).code)).toBe(true);
    expect(clientFaultAt(over, { capped: false, lines: [] })).toBe(over);
    const red = { code: "client.red", path: "x", message: "the x client is red" };
    expect(clientFaultAt(red, loaded)).toBe(red);
    // 2026-12-12: short of memory by the system's own report is the machine's too, though the bench read no load.
    const short = { capped: false, lines: [], short: true, memory: { pressure: 2, swapUsedMb: 38899, swapTotalMb: 39936 } };
    expect(clientFaultAt(over, short)).toMatchObject({ code: "machine.memory", path: "client suite" });
    expect(clientFaultAt(over, short).message).toMatch(/short of memory before the suite began \(the memory: the system's pressure level is warning \(2\), swap 38\.0 of 39\.0 GB in use\): the machine's fault, not the stage's$/);
    expect(MACHINE_FAULTS.has("machine.memory")).toBe(true);
    expect(clientFaultAt(red, short)).toBe(red);
  });
});
