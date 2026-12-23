// `yard new`: the folder it writes is a game of its own name that plays, and a name that cannot be used is refused.

import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import type { EnemyView, Game, Observation } from "../../packages/core/src/index.ts";
import { NEW_PROFILE } from "../../packages/core/src/index.ts";
import { walkRun } from "../../packages/sim/bin/walk-run.ts";
import { checkFrames } from "../../packages/shell/gfx/frames.ts";
import { typeErrors } from "../../packages/shell/node/type-errors.ts";
import type { Engine, GameShape } from "../../packages/shell/src/engine.ts";
import type { Intent } from "../../packages/shell/src/game.ts";
import { testDir } from "../../packages/tmp/src/test.ts";
import { refusal, titleOf, writeGame } from "../cmd/new.ts";
import { worldOf } from "../run/own.ts";
import { YARD } from "./git.ts";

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
    expect(worldOf(readFileSync(join(dir, "own.md"), "utf8"))).toBe(LAMPS.sentence);
    // The frames the picture steps open (`pnpm gfx:hand`), each under a name of its own.
    const { frames } = (await import(pathToFileURL(join(dir, "client/facts.tsx")).href)) as { readonly frames: { scripted(variant: null): readonly unknown[] } };
    expect(checkFrames(frames.scripted(null), "the new game").length).toBeGreaterThan(10);
    for (const seed of [1, 2]) expect(walkRun(game, { arm: "real", player: "greedy", difficulty: "regular", seed, variant: null })).toMatchObject({ finding: null });
  });

  it("shows the rule of its own: the number a foe's word adds, the count it adds to, and its page of RULES", async () => {
    const yard = emptyYard();
    writeGame(yard, LAMPS);
    const from = async (file: string): Promise<unknown> => import(pathToFileURL(join(yard, "games/relit-lamps", file)).href);
    const { engine } = (await from("client/engine.tsx")) as { readonly engine: Engine<GameShape> };
    const { intentOf } = (await from("client/table.tsx")) as { readonly intentOf: (i: EnemyView["intent"], hidden: boolean) => Intent | null };
    const { terms, glyphOf } = (await from("client/pack.tsx")) as { readonly terms: { readonly terms: readonly { readonly id: string; readonly page: readonly string[] }[] }; readonly glyphOf: (id: string, tier: number) => string };
    const { game } = (await from("content/index.ts")) as { readonly game: Game };

    let state = engine.newRun({ seed: 3, difficulty: "regular", variant: null }, NEW_PROFILE);
    const chips = new Set<string>();
    const counted = new Set<number>();
    for (let i = 0; i < 200 && counted.size < 2; i++) {
      const obs = engine.observe(state) as Observation & { readonly counts?: readonly { readonly id: string; readonly n: unknown }[] };
      const cold = obs.counts?.find((c) => c.id === "cold");
      if (typeof cold?.n === "number") counted.add(cold.n);
      for (const e of obs.screen.view === "encounter" ? obs.screen.enemies : []) for (const c of intentOf(e.intent, false)?.chips ?? []) if (c.glyph === "cold") chips.add(`${c.n} ${c.tip}`);
      const keys = engine.legal(obs).map((l) => l.key);
      const r = engine.step(state, keys.find((k) => k.startsWith("endTurn")) ?? keys[0]!);
      if (!r.ok) throw new Error(r.reason);
      state = r.state;
    }
    expect([...chips]).toEqual(["4 Howl: adds 4 to your Cold."]);
    expect([...counted]).toEqual([0, 4]);
    expect(terms.terms.find((t) => t.id === "cold")?.page.join(" ")).toContain("At 10 Cold you take 10 damage");

    // A shield stands only on a card that gives Block: it is all a new game's card has for a picture.
    const shields = Object.values(game.content.cards).filter((c) => glyphOf(c.id, 0) === "guard");
    expect(shields.map((c) => c.name).sort()).toEqual(["Heavy Coat", "Repack"]);
  });

  it("is clean for the compiler, and a word the pack misspells is named with its file and line", async () => {
    const yard = emptyYard();
    writeGame(yard, LAMPS);
    expect(await typeErrors(yard, LAMPS.id)).toBe("");
    const file = join(yard, "games/relit-lamps/content/index.ts");
    writeFileSync(file, readFileSync(file, "utf8").replace('{ op: "scry", n: 3 }', '{ op: "scry", many: 3 }'));
    expect(await typeErrors(yard, LAMPS.id)).toMatch(/^Type error: games\/relit-lamps\/content\/index\.ts\(\d+,\d+\): error TS\d+: .*'many'/);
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
