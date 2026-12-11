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
import { clientAtEnd, failedTests, rulesChanged } from "../run/client-suite.ts";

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

const end = (wt: string, trunk: string, gfx = false) => clientAtEnd({ wt, game: "g", trunk, gfx, report: join(root!, "report.json"), limitMs: 120_000 });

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

  it("reads a failing test by its name and a file that fails before any test runs", () => {
    const report = JSON.stringify({
      testResults: [
        { name: "/x/yard/games/g/client/test/a.test.tsx", status: "failed", assertionResults: [{ fullName: "the hand draws Drive Home", status: "failed", failureMessages: ["TypeError: Cannot read properties of undefined (reading 'replaceAll')\n    at opLine"] }] },
        { name: "/x/yard/games/g/client/test/b.test.tsx", status: "failed", message: "Failed to resolve import ../gone.ts", assertionResults: [] },
      ],
    });
    expect(failedTests(report).map((r) => r.line)).toEqual(["the hand draws Drive Home: TypeError: Cannot read properties of undefined (reading 'replaceAll')", "yard/games/g/client/test/b.test.tsx: Failed to resolve import ../gone.ts"]);
  });
});
