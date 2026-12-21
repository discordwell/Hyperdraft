// The `yard` command end to end, run as `pnpm yard` runs it: node on harness/bin/yard.ts.

import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { VerdictFile } from "../run/verdict.ts";
import { checkFiles, row, toyHarness, YARD } from "./toy.ts";

const BIN = join(YARD, "harness/bin/yard.ts");
const yard = (args: readonly string[], bin = BIN) => {
  const r = spawnSync(process.execPath, [bin, ...args], { cwd: YARD, encoding: "utf8" });
  return { code: r.status, out: r.stdout, err: r.stderr };
};

const toy = toyHarness([row("T1"), row("T9", { holder: { kind: "stop", part: "Changes" }, proposed: ["3 times†"] })], {
  ...checkFiles({ id: "t.pass" }),
  ...checkFiles({ id: "t.census", cls: "advisory", stages: ["A3"] }),
  ...checkFiles({ id: "t.thin", cls: "gate", stages: ["B1"], least: 3, run: 'return { check: "t.thin", state: "pass", examined: 0, stamp: ctx.stamp, evidence: "looked at nothing" };' }),
});
const runs = mkdtempSync(join(tmpdir(), "yard-runs-"));
const scratch = mkdtempSync(join(tmpdir(), "yard-bin-"));
afterAll(() => {
  toy.remove();
  rmSync(runs, { recursive: true, force: true });
  rmSync(scratch, { recursive: true, force: true });
});

const read = (game: string, name: string): VerdictFile => JSON.parse(readFileSync(join(runs, game, "verdicts", name), "utf8"));

describe("yard check", () => {
  it("--all writes a verdict file with every stamp field, and says a gate that examined 0 of a least of 3 is advice", () => {
    const r = yard(["check", "--all", "--game", "probe", "--harness", toy.dir, "--runs", runs]);
    expect(r.code, r.out + r.err).toBe(0);
    const file = read("probe", "all.json");
    expect(file.verdicts.map((v) => [v.check, v.state])).toEqual([
      ["t.census", "pass"],
      ["t.pass", "pass"],
      ["t.thin", "fail"],
    ]);
    expect(file.sides).toEqual({ "t.thin": "advice" });
    expect(r.out).toContain("ok; 1 finding, advice");
    for (const v of file.verdicts) {
      expect(Object.keys(v.stamp).sort()).toEqual(["acts", "commit", "contentHash", "difficulty", "load", "mechanicsHash", "player", "seeds"]);
      for (const [k, value] of Object.entries(v.stamp)) expect(value === "" || value === null, k).toBe(false);
    }
    expect(file.verdicts[0]!.stamp.contentHash).toMatch(/^[0-9a-f]{16}$/);
    expect(file.verdicts[0]!.stamp.mechanicsHash).toMatch(/^[0-9a-f]{16}$/);
    expect(file.plan.source).toContain("derived from the content");
    expect(r.out).toContain("examined 0 of a least of 3");
  });

  it("--stage runs the checks of that stage and names the file after it; it exits 0 when nothing holds a stage back", () => {
    const r = yard(["check", "--stage", "A3", "--game", "probe", "--harness", toy.dir, "--runs", runs]);
    expect(r.code, r.out + r.err).toBe(0);
    expect(read("probe", "A3.json").verdicts.map((v) => v.check)).toEqual(["t.census"]);
    expect(yard(["check", "--check", "t.pass", "--game", "probe", "--harness", toy.dir, "--runs", runs]).code).toBe(0);
    expect(existsSync(join(runs, "probe", "verdicts", "check.t.pass.json"))).toBe(true);
  });

  it("exits 1 for an unplayable or a private verdict alone, and runs one side or the measured checks when asked", () => {
    const red = (id: string, code: string) => `return { check: "${id}", state: "fail", examined: 1, stamp: ctx.stamp, evidence: "red", faults: [{ code: "${code}", path: "-", message: "red", row: null, fix: null }] };`;
    const h = toyHarness([row("T1")], {
      ...checkFiles({ id: "t.crash", side: "unplayable", run: red("t.crash", "t.red") }),
      ...checkFiles({ id: "t.dull", side: "unplayable", run: red("t.dull", "t.other") }),
      ...checkFiles({ id: "t.key", side: "private", run: red("t.key", "t.any") }),
      ...checkFiles({ id: "t.long", measures: ["census"], run: red("t.long", "t.any") }),
    });
    const own = join(scratch, "sided-runs");
    const run = (...more: string[]) => yard(["check", "--all", "--game", "probe", "--harness", h.dir, "--runs", own, ...more]);
    const sides = () => (JSON.parse(readFileSync(join(own, "probe", "verdicts", "all.json"), "utf8")) as VerdictFile).sides;
    try {
      expect(run().code).toBe(1);
      expect(sides()).toEqual({ "t.crash": "unplayable", "t.dull": "advice", "t.key": "private", "t.long": "advice" });
      expect(run("--side", "private").code).toBe(1);
      expect(sides()).toEqual({ "t.key": "private" });
      expect(run("--measured", "yes").code).toBe(0);
      expect(sides()).toEqual({ "t.long": "advice" });
      expect(run("--side", "private", "--measured", "yes").code).toBe(0);
      expect(sides()).toEqual({});
    } finally {
      h.remove();
    }
  });

  // Wave 1a's integrator planted `ok = blocking.length === 0` and every test stayed green.
  it("exits 1 while a check is refused, though every check that ran passed", () => {
    const refused = toyHarness([row("T1")], { ...checkFiles({ id: "t.pass" }), ...checkFiles({ id: "t.bare" }, false) });
    const own = join(scratch, "refused-runs");
    try {
      const r = yard(["check", "--all", "--game", "probe", "--harness", refused.dir, "--runs", own]);
      expect(r.code, r.out + r.err).toBe(1);
      expect(r.err).toContain("refused t.bare");
      const file: VerdictFile = JSON.parse(readFileSync(join(own, "probe", "verdicts", "all.json"), "utf8"));
      expect(file.verdicts.map((v) => [v.check, v.state])).toEqual([["t.pass", "pass"]]);
      expect(file.sides).toEqual({});
      expect(file.refused.map((x) => x.id)).toEqual(["t.bare"]);
    } finally {
      refused.remove();
    }
  });

  it("refuses an unknown check, more than one of --stage, --check and --all, and a stage that is not a plain id", () => {
    expect(yard(["check", "--check", "t.nowhere", "--game", "probe", "--harness", toy.dir, "--runs", runs]).code).toBe(2);
    expect(yard(["check", "--all", "--stage", "A1", "--harness", toy.dir, "--runs", runs]).code).toBe(2);
    expect(yard(["check", "--stage", "../A1", "--harness", toy.dir, "--runs", runs]).code).toBe(2);
  });
});

describe("yard status", () => {
  it("prints each check's last verdict and whether it is current", () => {
    const r = yard(["status", "--game", "probe", "--harness", toy.dir, "--runs", runs]);
    expect(r.code, r.err).toBe(0);
    expect(r.out).toMatch(/fail\s+gate\s+t\.thin\s+\d{4}-\d\d-\d\d \d\d:\d\d, current/);
    expect(r.out).toMatch(/pass\s+gate\s+t\.pass/);
  });
});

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

describe("yard ledger check and yard marks, on the real ledger", () => {
  it("ledger check exits 0 and prints the pending count and the rows held by prose alone", () => {
    const r = yard(["ledger", "check"]);
    expect(r.code, r.out + r.err).toBe(0);
    expect(r.out).toMatch(/^pending: \d+ \(/m);
    expect(r.out).toMatch(/^held by prose alone: \d+/m);
    expect(r.out.trim().endsWith("ok")).toBe(true);
  });

  it("ledger check --zero-pending fails exactly while a row is pending", () => {
    const r = yard(["ledger", "check", "--zero-pending"]);
    const pending = Number(/^pending: (\d+)/m.exec(r.out)?.[1]);
    expect(r.code).toBe(pending > 0 ? 1 : 0);
  });

  it("marks lists every row once", () => {
    const r = yard(["marks"]);
    expect(r.code, r.err).toBe(0);
    const rows: { id: string }[] = JSON.parse(readFileSync(join(YARD, "harness/ledger/rows.json"), "utf8"));
    const lines = r.out.split("\n").filter((l) => l.startsWith("  "));
    expect(lines.map((l) => l.trim().split(" ")[0]).sort()).toEqual(rows.map((x) => x.id).sort());
  });
});
