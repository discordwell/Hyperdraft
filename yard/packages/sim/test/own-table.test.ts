// A player drafts by a table that is its game's own. Before 22 December 2026 every player that named no table drafted every
// game by the first game's, and said nothing of it.

import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import type { Game } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { PolicyTable } from "../src/index.ts";
import { OWN_TABLE, RUN_TABLE, foreignTo, gameRefOf, loadGame, loadTable, makeBot, manifestOf, ownTable, parseFlags, tableFor } from "../src/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { testDir } from "../../tmp/src/test.ts";

const GAMES = fileURLToPath(new URL("../../../games/", import.meta.url));
const dir = testDir("yard-own-table-");
const prior = loadTable("prior");
/** The prior without its word that it was fitted on no game. */
const { fitted: _, ...unsaid } = prior;
const put = (path: string, text: string): string => {
  mkdirSync(join(path, ".."), { recursive: true });
  writeFileSync(path, text);
  return path;
};
const playsBy = (game: Game, table: PolicyTable | string, name = "table") => () => makeBot(game, parseFlags(["--policy", typeof table === "string" ? table : put(join(dir, `${name}.json`), JSON.stringify(table))]).spec);

describe("the table a player drafts by when it names none", () => {
  it("is each game's own, or the one that is no game's", async () => {
    let others = 0;
    // A game played by its own rules has no run of core's, and none of our players.
    for (const id of readdirSync(GAMES).filter((g) => existsSync(join(GAMES, g, "game.json")) && manifestOf(g).rules !== "own")) {
      const game = await loadGame(gameRefOf(manifestOf(id)));
      const own = join(GAMES, id, OWN_TABLE);
      expect(foreignTo(game, tableFor(game), own), id).toBeNull();
      if (tableFor(game) === RUN_TABLE) continue;
      expect(tableFor(game), id).toEqual(existsSync(own) ? loadTable(own) : prior);
      others++;
    }
    expect(others).toBeGreaterThan(1);
  });

  it("is not passed over where the file does not read", () => {
    const mine = JSON.stringify({ ...prior, fitted: { game: "mine", name: scaffold.content.name } });
    put(join(dir, "whole/mine", OWN_TABLE), mine);
    expect(ownTable(scaffold, join(dir, "whole"))).toEqual(JSON.parse(mine));
    const torn = put(join(dir, "torn/mine", OWN_TABLE), `<<<<<<< HEAD\n${mine}`);
    expect(() => ownTable(scaffold, join(dir, "torn"))).toThrow(torn);
  });
});

describe("a table a player names", () => {
  it("is refused where it is another game's, or says nothing and prices another's cards", () => {
    expect(playsBy(scaffold, "run-policy")).toThrow(/not this game's/);
    const theirs = { ...unsaid, weights: { ...unsaid.weights, ...Object.fromEntries(Object.keys(noir.content.cards).slice(0, 6).map((c) => [`card.${c}`, 1])) } };
    expect(playsBy(scaffold, theirs, "theirs")).toThrow(/cards it prices/);
    expect(playsBy(noir, theirs, "theirs")).not.toThrow();
    expect(playsBy(scaffold, prior, "copy")).not.toThrow();
  });

  // 22 December 2026: a game whose table was written by hand, with no word of whose it is, could not be played at all.
  it("is played by where it lies in the game's own folder, and is refused to another", async () => {
    const home = join(dir, "yard/games/hand-made");
    const table = put(join(home, OWN_TABLE), JSON.stringify(unsaid));
    const index = put(join(home, "content/index.ts"), `export { game } from ${JSON.stringify(new URL("../../../harness/scaffold/content/index.ts", import.meta.url).href)};\n`);
    expect(playsBy(await loadGame({ module: pathToFileURL(index).href, export: "game" }), table)).not.toThrow();
    expect(playsBy(noir, table)).toThrow(/does not say which game/);
  });
});
