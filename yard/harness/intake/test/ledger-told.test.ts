// `yard ledger check` fails a row told while it waits that carry.json carries to no stage: such a row is told to nobody
// (DESIGN 1.5, "Told while it waits"). On a copy of the harness's ledger, targets, registry and graph.

import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { afterAll, describe, expect, it } from "vitest";

const HARNESS = join(import.meta.dirname, "..", "..");
const YARD = join(HARNESS, "..");
const root = mkdtempSync(join(tmpdir(), "yard-ho-ledger-told-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

function harness(name: string, carry: (c: Record<string, unknown>) => Record<string, unknown>): string {
  const dir = join(root, name);
  mkdirSync(join(dir, "ledger"), { recursive: true });
  mkdirSync(join(dir, "intake"), { recursive: true });
  copyFileSync(join(HARNESS, "ledger", "rows.json"), join(dir, "ledger", "rows.json"));
  copyFileSync(join(HARNESS, "targets.ts"), join(dir, "targets.ts"));
  writeFileSync(join(dir, "package.json"), '{ "type": "module" }\n');
  for (const d of ["checks", "plants"]) symlinkSync(join(HARNESS, d), join(dir, d));
  writeFileSync(join(dir, "graph.ts"), `export * from ${JSON.stringify(join(HARNESS, "graph.ts"))};\n`);
  writeFileSync(join(dir, "intake", "carry.json"), JSON.stringify(carry(JSON.parse(readFileSync(join(HARNESS, "intake", "carry.json"), "utf8")) as Record<string, unknown>)));
  return dir;
}
const check = (dir: string) => spawnSync(process.execPath, [join(HARNESS, "bin", "yard.ts"), "ledger", "check", "--harness", dir], { cwd: YARD, encoding: "utf8" });

describe("a row told while it waits", () => {
  it("passes carried to its stages, and fails carried to none", () => {
    const whole = check(harness("whole", (c) => c));
    expect(whole.status, whole.stderr).toBe(0);
    expect(whole.stdout).toMatch(/told meanwhile, in the briefs of the stages they bear on: \d+ of the \d+ pending/);
    const none = check(harness("none", ({ "B5.23-balance-read": _, ...rest }) => rest));
    expect(none.status).toBe(1);
    expect(none.stderr).toContain("B5.23-balance-read: is told while it waits, and harness/intake/carry.json names no stage whose briefs carry it");
  });
});
