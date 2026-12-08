// BUILD.md Y1: the scaffold's pack compiles where `yard new` puts it, `yard/games/<id>/`, and not only where it is kept.
// harness/scaffold/content is typechecked by `tsc -p harness`, but a relative import that resolves there and not from a
// game's folder (found by the wave's plant: `../../run/lanes.ts`) left `pnpm game` green and every later `yard new`
// failing its first proof. The files are written by `gameFiles` into a scratch tree shaped like the repository, whose
// package.json, packages, base config and modules are links to this yard's, and `tsc -p` runs on the game's project.
//
// The scaffold's own pack test (harness/scaffold/test/pack.test.ts) runs in this config too (vitest.config.ts here), so a
// scaffold that compiles and never ends a run fails here, not at the next game's start.

import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { gameFiles, writeFiles } from "../scaffold/scaffold.ts";
import { YARD } from "./toy.ts";

const roots: string[] = [];
afterEach(() => {
  for (const r of roots.splice(0)) rmSync(r, { recursive: true, force: true });
});

describe("the scaffold's pack in a game's folder", () => {
  it("compiles as yard new writes it, at yard/games/<id>/", () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "yard-scaffold-test-")));
    roots.push(root);
    const yard = join(root, "yard");
    mkdirSync(yard);
    for (const l of ["package.json", "packages", "node_modules", "tsconfig.base.json"]) symlinkSync(join(YARD, l), join(yard, l));
    writeFiles(root, gameFiles({ id: "scratch", title: "Scratch", theme: "A scratch theme.", stops: [1, 2, 3], date: "2026-12-07" }));
    const r = spawnSync(join(YARD, "node_modules", ".bin", "tsc"), ["-p", "games/scratch"], { cwd: yard, encoding: "utf8", timeout: 5 * 60_000 });
    expect(r.status, `${r.stdout}${r.stderr}`).toBe(0);
  });
});
