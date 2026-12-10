// The research's measured references, recorded for the art check by the harness at T1's gate (ask T1-refs,
// 2026-12-10), and the guard that lets T1 change that one check file only to the harness's record. On a scratch
// repository holding a fixture game, `orbit`: no test here reads a live game.

import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { asReferences, referencesText } from "../../tools/art/check/references.ts";
import { BANDS } from "../../tools/art/check/pixels.ts";
import { guard } from "../run/guard.ts";
import { recordFaults, recordReferences, recordedPath } from "../run/references.ts";

const YARD = resolve(import.meta.dirname, "..", "..");
const spread = (mean: number) => ({ mean, p10: mean / 2, median: mean, p90: mean * 1.5 });
/** A research stage's measures, in measure_refs.py's shape: two references, one picture each, and their summary. */
const MEASURED = {
  game: "orbit",
  method: "fixture000000",
  refs: ["vault", "stage"].map((family, i) => ({
    id: `ref-${i + 1}`,
    name: `Reference ${i + 1}`,
    family,
    pictures: [{ source: { kind: "commons", title: `File:Fixture ${i + 1}.jpg` }, colour: { pixels: 100, chroma: 9, saturated: 0.2, bands: Object.fromEntries(BANDS.map((b) => [b, 0.05])) } }],
  })),
  summary: { n: 2, bands: Object.fromEntries(BANDS.map((b) => [b, spread(0.05)])), redOrange: spread(0.1), chroma: spread(9), saturated: spread(0.2) },
  failed: [],
};
const RESEARCH = "docs/yard/orbit/research/references/references.json";

const made: string[] = [];
afterAll(() => made.forEach((d) => rmSync(d, { recursive: true, force: true })));

/** A repository with the fixture game's manifest and research measures committed on `main`, and a stage branch. */
function repo(): { readonly dir: string; readonly git: (...a: string[]) => string; readonly write: (p: string, s: string) => void } {
  const dir = mkdtempSync(join(tmpdir(), "yard-refs-"));
  made.push(dir);
  const git = (...a: string[]) => {
    const r = spawnSync("git", ["-c", "user.name=fixture", "-c", "user.email=fixture@example.invalid", "-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null", ...a], { cwd: dir, encoding: "utf8" });
    if (r.status !== 0) throw new Error(`git ${a.join(" ")}: ${r.stderr}`);
    return r.stdout.trim();
  };
  const write = (p: string, s: string) => {
    mkdirSync(dirname(join(dir, p)), { recursive: true });
    writeFileSync(join(dir, p), s);
  };
  git("init", "-q", "-b", "main");
  write("yard/games/orbit/game.json", JSON.stringify({ id: "orbit", title: "Orbit", pack: { module: "yard/games/orbit/content/index.ts", export: "game" }, docs: "docs/yard/orbit" }));
  write("yard/harness/check-files.txt", "tools/art/check/references/**\n");
  write(RESEARCH, JSON.stringify(MEASURED));
  mkdirSync(join(dir, "yard/tools/art/check/references"), { recursive: true });
  git("add", "-A");
  git("commit", "-q", "-m", "base");
  git("switch", "-q", "-c", "yard/orbit/T1");
  return { dir, git, write };
}
const want = referencesText(asReferences(MEASURED, "orbit", RESEARCH));

describe("the research's references, recorded at T1's gate", () => {
  it("are written by record.ts from the research's measures, as the art check's file for the game", async () => {
    const r = repo();
    const out = await recordReferences(r.dir, "orbit", join(YARD, "tools/art/check/record.ts"));
    expect(out.faults).toEqual([]);
    expect(out.lines[0]).toMatch(/^references: wrote .*orbit\.json: 2 references/);
    expect(readFileSync(join(r.dir, recordedPath("orbit")), "utf8")).toBe(want);
  });

  it("record nothing for a game whose research has no measures yet", async () => {
    const r = repo();
    r.git("rm", "-q", RESEARCH);
    r.git("commit", "-q", "-m", "no measures");
    expect(await recordReferences(r.dir, "orbit", join(YARD, "tools/art/check/record.ts"))).toEqual({ lines: [`references: no ${RESEARCH} at the lane's head; nothing recorded`], faults: [] });
  });
});

describe("the guard on T1's diff", () => {
  const base = (r: ReturnType<typeof repo>) => r.git("rev-parse", "main");
  const head = (r: ReturnType<typeof repo>) => r.git("rev-parse", "HEAD");

  it("lets T1 merge the harness's record of its research's measures, and refuses a file written by hand", () => {
    const r = repo();
    r.write(recordedPath("orbit"), want);
    r.git("add", "-A");
    r.git("commit", "-q", "-m", "recorded");
    expect(guard({ repo: r.dir, base: base(r), head: head(r), stage: "T1", game: "orbit", lanes: ["words"] }).faults).toEqual([]);
    r.write(recordedPath("orbit"), want.replace('"n": 2', '"n": 3'));
    r.git("commit", "-q", "-am", "by hand");
    expect(guard({ repo: r.dir, base: base(r), head: head(r), stage: "T1", game: "orbit", lanes: ["words"] }).faults.map((f) => f.code)).toEqual(["references.not-recorded"]);
    expect(recordFaults(r.dir, head(r), "orbit", [recordedPath("orbit")])[0]!.message).toMatch(/is not the record record\.ts makes/);
  });

  it("refuses the same file from any other stage, as a check file", () => {
    const r = repo();
    r.write(recordedPath("orbit"), want);
    r.git("add", "-A");
    r.git("commit", "-q", "-m", "recorded");
    expect(guard({ repo: r.dir, base: base(r), head: head(r), stage: "T2", game: "orbit", lanes: ["gameplay"] }).faults.map((f) => f.code)).toEqual(["path.outside", "check-file"]);
  });
});
