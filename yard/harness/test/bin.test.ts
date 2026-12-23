// The `yard` command end to end, run as `pnpm yard` runs it: node on harness/bin/yard.ts.

import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { testDir } from "../../packages/tmp/src/test.ts";
import { YARD } from "./git.ts";

const BIN = join(YARD, "harness/bin/yard.ts");
const yard = (args: readonly string[], bin = BIN) => {
  const r = spawnSync(process.execPath, [bin, ...args], { cwd: YARD, encoding: "utf8" });
  return { code: r.status, out: r.stdout, err: r.stderr };
};

const scratch = testDir("yard-bin-");
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

describe("the yard command", () => {
  it("finds a new cmd/x.ts with no edit to any other file", () => {
    mkdirSync(join(scratch, "bin"), { recursive: true });
    mkdirSync(join(scratch, "cmd"), { recursive: true });
    writeFileSync(join(scratch, "package.json"), '{ "type": "module" }\n');
    copyFileSync(BIN, join(scratch, "bin", "yard.ts"));
    writeFileSync(join(scratch, "cmd", "x.ts"), 'export const about = "a toy command";\nexport async function main(argv) { console.log(`x ran ${argv.join(" ")}`); return 0; }\n');
    const r = yard(["x", "a", "b"], join(scratch, "bin", "yard.ts"));
    expect(r.code, r.err).toBe(0);
    expect(r.out.trim()).toBe("x ran a b");
    expect(yard([], join(scratch, "bin", "yard.ts")).out).toContain("x          a toy command");
    expect(yard(["nowhere"], join(scratch, "bin", "yard.ts")).code).toBe(2);
  });

  it("lists every command of harness/cmd", () => {
    const listed = yard(["help"]).out;
    for (const f of readdirSync(join(YARD, "harness/cmd"))) expect(listed).toContain(`  ${f.replace(/\.ts$/, "")} `);
  });
});
