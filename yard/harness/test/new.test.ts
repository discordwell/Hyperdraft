// `yard new`: the folder it writes is a game of its own name that plays, and a name that cannot be used is refused.

import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import type { Game } from "../../packages/core/src/index.ts";
import { walkRun } from "../../packages/sim/bin/walk-run.ts";
import { checkFrames } from "../../packages/shell/gfx/frames.ts";
import { testDir } from "../../packages/tmp/src/test.ts";
import { refusal, titleOf, writeGame } from "../cmd/new.ts";
import { YARD } from "./toy.ts";

/** A yard with no games in it, whose every other part is this one's. */
function emptyYard(): string {
  const yard = join(realpathSync(testDir("yard-new-")), "yard");
  mkdirSync(join(yard, "games"), { recursive: true });
  for (const l of ["package.json", "packages", "harness", "node_modules", "tsconfig.base.json"]) symlinkSync(join(YARD, l), join(yard, l));
  return yard;
}

const LAMPS = { id: "relit-lamps", title: "The Lamps", sentence: `a keeper sails out to relight the "last" lamps` };

describe("yard new", () => {
  it("writes a game under its own name, with the sentence as its hook and its first words", async () => {
    const yard = emptyYard();
    writeGame(yard, LAMPS);
    const dir = join(yard, "games/relit-lamps");
    const said = `A keeper sails out to relight the "last" lamps.`;
    expect(JSON.parse(readFileSync(join(dir, "game.json"), "utf8"))).toMatchObject({ id: "relit-lamps", title: "The Lamps", hook: said });
    const files = readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name));
    expect(files.filter((f) => /first-door|First door/.test(readFileSync(f, "utf8")))).toEqual([]);
    const { game } = (await import(pathToFileURL(join(dir, "content/index.ts")).href)) as { readonly game: Game };
    expect(game.content.name).toBe("relit-lamps");
    expect(game.content.intro?.lines?.[0]).toBe(said);
    // The frames the picture steps open (`pnpm gfx:hand`), each under a name of its own.
    const { frames } = (await import(pathToFileURL(join(dir, "client/facts.tsx")).href)) as { readonly frames: { scripted(variant: null): readonly unknown[] } };
    expect(checkFrames(frames.scripted(null), "the new game").length).toBeGreaterThan(10);
    for (const seed of [1, 2]) expect(walkRun(game, { arm: "real", player: "greedy", difficulty: "regular", seed, variant: null })).toMatchObject({ finding: null });
  });

  it("refuses a folder that is there, an id a folder cannot have, and a name the shell says", () => {
    const yard = emptyYard();
    expect(refusal(yard, LAMPS)).toBeNull();
    expect(refusal(yard, { ...LAMPS, title: "Continue" })).toMatch(/the shell says that name already/);
    expect(refusal(yard, { ...LAMPS, id: "Relit Lamps" })).toMatch(/not a game's id/);
    expect(existsSync(join(yard, "games/relit-lamps"))).toBe(false);
    writeGame(yard, LAMPS);
    expect(refusal(yard, LAMPS)).toMatch(/is there already/);
  });

  it("takes a title from the id", () => {
    expect(titleOf("night-ferry")).toBe("Night Ferry");
  });
});
