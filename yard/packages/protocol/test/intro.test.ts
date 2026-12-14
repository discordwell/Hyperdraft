// The text game opens a new run on the pack's introduction (asks delve A1-text-intro, beast T5-text-intro: a text seat
// met "That was the Porter at your door" cold), screen by screen before its first screen, as the shell draws it; an
// example's stated setup, which is no run's start, and a pack with none print no introduction.

import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { renderIntro } from "../src/index.ts";

const YARD = join(import.meta.dirname, "../../..");
const play = (args: readonly string[]): string => spawnSync(process.execPath, ["packages/protocol/bin/play.ts", ...args], { cwd: YARD, input: "quit\n", encoding: "utf8" }).stdout;

describe("the text game's introduction", () => {
  it("renders each screen as a paragraph, a person's line quoted with their name", () => {
    expect(renderIntro(scaffold.content.intro)).toBe("You are the hero, sent down into the dark.\n\nDig down through the grid, row by row.\n\nFight what you find, and win the last fight at the bottom.\nScaffold Dummy: “Nobody gets past me.”");
    expect(renderIntro({ who: "you", doing: "this", lines: ["One page.", "Of words."] })).toBe("One page.\nOf words.");
    expect(renderIntro(undefined)).toBeNull();
  });

  it("prints the pack's introduction at a new run, before the first screen", () => {
    const out = play(["--game", "stub", "--seed", "1"]);
    const intro = out.indexOf("You are the hero, sent down into the dark.");
    expect(intro, out).toBeGreaterThan(out.indexOf("HYPERDRAFT YARD"));
    expect(out.indexOf("Scaffold Dummy: “Nobody gets past me.”")).toBeGreaterThan(intro);
    // The first screen comes after the introduction.
    expect(out.indexOf("Health"), out).toBeGreaterThan(out.indexOf("Nobody gets past me."));
  });

  it("gives it first in the JSON a model seat reads", () => {
    const first = JSON.parse(play(["--game", "stub", "--seed", "1", "--json"]).split("\n")[0]!) as { readonly intro?: readonly string[] };
    expect(first.intro).toHaveLength(3);
  });
});
