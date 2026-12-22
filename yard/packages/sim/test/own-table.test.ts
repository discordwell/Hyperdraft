// A run policy table fitted on another game is refused, and a player that names none plays by one that is this game's
// (own-table.ts). Before 2026-12-22 every player that named no table drafted every game by the first game's.

import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { Game } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { LiftTable, PolicyTable } from "../src/index.ts";
import { OWN_TABLE, RUN_DEFAULTS, RUN_TABLE, foreignTo, gameRefOf, loadGame, loadTable, makeBot, makeDrafter, manifestOf, newStats, parseFlags, playMeasuredRun, tableFor } from "../src/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { testDir } from "../../tmp/src/test.ts";

const GAMES = fileURLToPath(new URL("../../../games/", import.meta.url));
const dir = testDir("yard-own-table-");
const prior = loadTable("prior");
const spec = (...flags: string[]) => parseFlags(flags).spec;

/** A table written to disk: the prior with these cards priced, and what else it says. */
const written = (name: string, cards: readonly string[], more: Partial<PolicyTable> = {}): string => {
  const path = join(dir, `${name}.json`);
  writeFileSync(path, JSON.stringify({ ...prior, ...more, weights: { ...prior.weights, ...Object.fromEntries(cards.map((c) => [`card.${c}`, 1])) } }));
  return path;
};
const some = (game: Game, n: number): string[] => Object.keys(game.content.cards).slice(0, n);

describe("the table a player drafts by when it names none", () => {
  it("is the shipped one on the game it was fitted on", () => {
    expect(tableFor(noir)).toBe(RUN_TABLE);
    expect(makeBot(noir, spec("--skill", "expert"))).toBeDefined();
  });

  it("is a game's own where its folder holds one, and the prior where it holds none and the shipped one is another's", async () => {
    const read: Record<string, boolean> = {};
    // A game played by its own rules (its manifest's "rules": "own") has no run of core's, and none of our players.
    for (const id of readdirSync(GAMES).filter((g) => existsSync(join(GAMES, g, "game.json")) && manifestOf(g).rules !== "own")) {
      const game = await loadGame(gameRefOf(manifestOf(id)));
      const own = join(GAMES, id, OWN_TABLE);
      const table = tableFor(game);
      expect(foreignTo(game, table), id).toBeNull();
      if (table !== RUN_TABLE) expect(table, id).toEqual(existsSync(own) ? loadTable(own) : prior);
      read[id] = table !== RUN_TABLE;
    }
    expect(Object.values(read).filter(Boolean).length).toBeGreaterThan(1);
  });

  it("plays the same run as the prior named, on a game with no table", () => {
    const run = (...flags: string[]) => {
      const { seconds: _s, botSeconds: _b, ...row } = playMeasuredRun(scaffold, 7, makeBot(scaffold, spec("--skill", "expert", ...flags)), newStats(), { ...RUN_DEFAULTS, difficulty: "hard" });
      return row;
    };
    expect(run()).toEqual(run("--policy", "prior"));
  });
});

describe("a table a player names", () => {
  it("is refused when it says it was fitted on another game, with what to do", () => {
    expect(() => makeBot(scaffold, spec("--policy", "run-policy"))).toThrow(/run-policy is not this game's .*it was fitted on four-dollars.*Leave --policy out.*--policy prior/);
    const other = written("other", [], { fitted: { game: "elsewhere", name: "elsewhere" } });
    expect(() => makeBot(noir, spec("--policy", other))).toThrow(/fitted on elsewhere/);
  });

  it("is refused when it says nothing and most of the cards it prices are not this game's", () => {
    const theirs = some(scaffold, 6).filter((c) => !Object.hasOwn(noir.content.cards, c));
    const path = written("theirs", [...theirs, ...some(noir, 1)]);
    expect(() => makeBot(noir, spec("--policy", path))).toThrow(new RegExp(`1 of the ${theirs.length + 1} cards it prices are this game's`));
    expect(() => makeBot(scaffold, spec("--policy", path))).not.toThrow();
  });

  it("is played by when most of its cards are this game's, or it prices none and names no game", () => {
    expect(() => makeBot(noir, spec("--policy", written("retuned", [...some(noir, 5), "a_card_since_cut"])))).not.toThrow();
    expect(() => makeBot(scaffold, spec("--policy", "prior"))).not.toThrow();
  });
});

describe("a lift table read on any content", () => {
  it("is still refused when most of its cards are another game's", () => {
    const at = (game: Game, name: string): string => {
      const path = join(dir, `${name}.json`);
      const table: LiftTable = { tool: "a test", game: name, contentHash: "0", difficulty: "hard", player: "none", unit: "points", contexts: [{ deck: [], cards: Object.fromEntries(some(game, 4).map((c) => [c, { lift: 1, lo: 1, n: 1 }])) }] } as unknown as LiftTable;
      writeFileSync(path, JSON.stringify(table));
      return path;
    };
    expect(() => makeDrafter(noir, { kind: "lift", table: at(noir, "mine"), anyContent: true })).not.toThrow();
    expect(() => makeDrafter(noir, { kind: "lift", table: at(scaffold, "elsewhere"), anyContent: true })).toThrow(/it was read on elsewhere, and 0 of the 4 cards/);
  });
});
