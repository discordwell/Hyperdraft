// `yard new`'s loop proof under load (harness unit HW): the proof ran `pnpm game` once at a load of 78 on 16 cores and
// failed on two steps that passed alone. It now runs the loop with `--rerun-failed-alone` (loops/steps.ts
// rerunFailures), and its evidence says the load it began at and each step that passed only alone. A stand-in loop here.

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { proveLoopAlone } from "../cmd/new.ts";

const root = mkdtempSync(join(tmpdir(), "yard-hw-proof-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

function loop(name: string, body: string): string[] {
  const file = join(root, `${name}.mjs`);
  writeFileSync(file, `import { writeFileSync } from "node:fs";\nwriteFileSync(${JSON.stringify(join(root, `${name}.args`))}, process.argv.slice(2).join(" "));\n${body}\n`);
  return [process.execPath, file];
}

describe("yard new's loop proof", () => {
  it("runs the loop with every failed step run again alone, and says which passed only alone", () => {
    const p = proveLoopAlone(root, "g", 2, loop("green", `console.log("FAIL fast tests (90.0 s): Tests 2 failed"); console.log("fast tests: a.test.ts failed under load, run again alone: passed alone in 3.0 s"); console.log("pnpm game: ok in 99.0 s");`));
    expect(readFileSync(join(root, "green.args"), "utf8")).toBe("--game g --workers 2 --rerun-failed-alone");
    expect(p.ok).toBe(true);
    expect(p.evidence).toMatch(/^pnpm game --game g --workers 2, begun at a load of [\d.]+: pnpm game: ok in 99\.0 s; passed only alone: fast tests: a\.test\.ts failed under load, run again alone$/);
  });

  it("fails with the steps that failed alone too", () => {
    const p = proveLoopAlone(root, "g", 2, loop("red", `console.log("FAIL art tool tests (14.2 s): Tests 1 failed"); console.log("pnpm game: 1 of 30 steps FAILED in 99.0 s"); process.exit(1);`));
    expect(p.ok).toBe(false);
    expect(p.evidence).toContain("; failed: art tool tests (14.2 s): Tests 1 failed");
  });
});
