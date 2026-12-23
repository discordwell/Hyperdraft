// Every sim command takes a game (docs/yard/harness/BUILD.md X1): `--game <id>` read from its manifest, the first game
// by default and by name never in another's place. Before X1 the commands named the first game on 42 lines.

import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { PROBE_FIGHTS, probe1 } from "../../content-probe/src/index.ts";
import { gameIds } from "../../core/node/manifest.ts";
import { describeSpec, findLoops, needBench, oneGame, parseFlags, probeDefaults, rand, randomEncounterSetup } from "../src/index.ts";
import { testDir } from "../../tmp/src/test.ts";
import { ownLock } from "./own-lock.ts";

ownLock();

const BIN = fileURLToPath(new URL("../bin/", import.meta.url));

describe("parseFlags --game", () => {
  it("plays the first game when no game is named, and the named one when it is", () => {
    const first = parseFlags(["--runs", "2"]);
    expect(first.gameId).toBe("four-dollars");
    expect(first.game.module).toMatch(/\/yard\/packages\/content-noir\/src\/index\.ts$/);
    expect(first.game.export).toBe("noir");
    const probe = parseFlags(["--game", "probe", "--runs", "2"]);
    expect(probe.gameId).toBe("probe");
    expect(probe.game.module).toMatch(/\/yard\/packages\/content-probe\/src\/index\.ts$/);
    expect(probe.game.export).toBe("probe1");
  });

  it("refuses an unknown game with the known ones, and two games in one command", () => {
    expect(() => parseFlags(["--game", "no-such-game"])).toThrow(`no game 'no-such-game'; the games are ${gameIds().join(", ")}`);
    // sim:ab's arm parse: the shared flags, then the arm's.
    expect(() => parseFlags(["--game", "stub", "--bot", "t2", "--game", "probe"])).toThrow("--game is given twice: stub, probe");
  });

  it("refuses a paired command whose arms play two games", () => {
    expect(() => oneGame([parseFlags([]), parseFlags(["--game", "stub"])])).toThrow("the arms play different games (four-dollars, stub)");
    expect(() => oneGame([parseFlags(["--game", "stub"]), parseFlags(["--game", "stub", "--hard"])])).not.toThrow();
  });

  it("names another game in a label, and leaves the first game's labels as they were", () => {
    expect(describeSpec(parseFlags(["--skill", "expert"]))).toBe("expert: t2 boss-c3=4,6,4");
    expect(describeSpec(parseFlags(["--skill", "expert", "--game", "stub"]))).toBe("game=stub expert: t2 boss-c3=4,6,4");
  });
});

describe("needBench", () => {
  it("refuses a game that lacks the STAND-IN bench's cases, naming them", () => {
    expect(() => needBench(noir, "four-dollars", "pnpm sim:bench")).not.toThrow();
    expect(() => needBench(probe1, "probe", "pnpm sim:bench")).toThrow(/probe has no STAND-IN bench: its content lacks the bench's cases wine_cellar, /);
  });
});

describe("the sim's commands", () => {
  it("name no game: each takes the one --game reads (the class of the 42 lines that named the first game)", () => {
    const named = readdirSync(BIN)
      .filter((f) => f.endsWith(".ts"))
      .flatMap((f) => {
        const text = readFileSync(`${BIN}${f}`, "utf8");
        // A game constant, or a game package imported for its values (a type import names no game a command plays).
        const hits = [...text.matchAll(/\bNOIR\b|^import (?!type )[^;]*from "@yard\/content-[a-z]+"/gm)].map((m) => m[0]);
        return hits.length === 0 ? [] : [`${f}: ${hits.join(", ")}`];
      });
    expect(named).toEqual([]);
  });

  it("play the game --game names, not the first one, on this thread and on a worker's", () => {
    const r = spawnSync(process.execPath, [`${BIN}random-runs.ts`, "4", "1", "--game", "probe"], { encoding: "utf8", env: { ...process.env, YARD_DEEP: "0" } });
    expect(r.status, r.stderr).toBe(0);
    const played = [...r.stdout.matchAll(/^ {2}(\S+)\s+\d+ played/gm)].map((m) => m[1]);
    expect(played.length).toBeGreaterThan(0);
    for (const id of played) expect(PROBE_FIGHTS).toContain(id);
    // A task carries the game to a worker thread, which loads it from the manifest's module.
    const out = join(testDir("yard-game-arg-"), "runs.json");
    const w = spawnSync(process.execPath, [`${BIN}sim-runs.ts`, "--game", "probe", "--bot", "greedy", "--runs", "1", "--workers", "1", "--out", out], { encoding: "utf8" });
    rmSync(dirname(out), { recursive: true, force: true });
    expect(w.status, w.stderr).toBe(0);
    expect(w.stdout).toContain("== game=probe greedy on dev[0..1)");
    // The encounter table: the rows under its header, to the blank line.
    const lines = w.stdout.split("\n");
    const head = lines.findIndex((l) => l.trimStart().startsWith("encounter "));
    const end = lines.findIndex((l, i) => i > head && l.trim() === "");
    const fought = lines.slice(head + 1, end).map((l) => l.trim().split(/\s+/)[0]);
    expect(fought.length).toBeGreaterThan(0);
    for (const id of fought) expect(PROBE_FIGHTS).toContain(id);
  });
});

// Found running every command on the probe pack: the sampled encounter drew a relic from a game with none (a crash) and
// HP up to the first game's 70 past the probe's 60 (a broken invariant), and the loop finder held an undefined relic.
describe("a sampled encounter of a game unlike the first", () => {
  it("draws no relic from none, and HP within the game's own max", () => {
    for (let s = 1; s <= 200; s++) {
      const setup = randomEncounterSetup(probe1, rand(s));
      expect(setup.relics).toEqual([]);
      expect(setup.hp).toBeGreaterThanOrEqual(30);
      expect(setup.hp).toBeLessThanOrEqual(probe1.content.economy.maxHp);
    }
  });

  it("draws the first game's setups as it always did", () => {
    const setup = randomEncounterSetup(noir, rand(7_300_001));
    expect(setup.hp).toBeGreaterThanOrEqual(30);
    expect(setup.hp).toBeLessThanOrEqual(70);
    expect(new Set(setup.relics).size).toBe(setup.relics.length);
  });

  it("finds loops in a game with no relics without holding an undefined one", () => {
    const found = findLoops(probe1, { trials: 300, seed: 1, minCards: 2, maxCards: 6, maxRelics: 2, upgraded: 0.4 }, probeDefaults(probe1));
    for (const l of found) expect(l.set.relics).toEqual([]);
  });
});
