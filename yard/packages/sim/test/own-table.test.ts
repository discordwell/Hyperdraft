// A run policy table fitted on another game is refused, and a player that names none plays by one that is this game's
// (own-table.ts). Before 2026-12-22 every player that named no table drafted every game by the first game's.

import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import type { Game } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { Bot, LiftTable, PolicyTable } from "../src/index.ts";
import { BOT_DEFAULTS, OWN_TABLE, RUN_DEFAULTS, RUN_TABLE, SearchBot, foreignTo, gameRefOf, loadGame, loadTable, makeBot, makeDrafter, manifestOf, newStats, ownTable, parseFlags, playMeasuredRun, tableFor } from "../src/index.ts";
import { game as stubMap } from "../../../games/stub-map/content/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { testDir } from "../../tmp/src/test.ts";

const GAMES = fileURLToPath(new URL("../../../games/", import.meta.url));
const dir = testDir("yard-own-table-");
const prior = loadTable("prior");
const spec = (...flags: string[]) => parseFlags(flags).spec;

/** The prior without its word that it was fitted on no game. */
const { fitted: _, ...unsaid } = prior;

/** A table written to disk: `table` with these cards priced. */
const written = (name: string, cards: readonly string[], table: PolicyTable = unsaid): string => {
  const path = join(dir, `${name}.json`);
  writeFileSync(path, JSON.stringify({ ...table, weights: { ...table.weights, ...Object.fromEntries(cards.map((c) => [`card.${c}`, 1])) } }));
  return path;
};
const some = (game: Game, n: number): string[] => Object.keys(game.content.cards).slice(0, n);

describe("the table a player drafts by when it names none", () => {
  it("is the shipped one on the game it was fitted on", () => {
    expect(tableFor(noir)).toBe(RUN_TABLE);
    expect(makeBot(noir, spec("--skill", "expert"))).toBeDefined();
  });

  // Stays: every player drafted every game by the first game's table, 22 December 2026.
  it("is a game's own where its folder holds one, and the prior where it holds none and the shipped one is another's", async () => {
    const read: Record<string, boolean> = {};
    // A game played by its own rules (its manifest's "rules": "own") has no run of core's, and none of our players.
    for (const id of readdirSync(GAMES).filter((g) => existsSync(join(GAMES, g, "game.json")) && manifestOf(g).rules !== "own")) {
      const game = await loadGame(gameRefOf(manifestOf(id)));
      const own = join(GAMES, id, OWN_TABLE);
      const table = tableFor(game);
      expect(foreignTo(game, table, own), id).toBeNull();
      if (table !== RUN_TABLE) expect(table, id).toEqual(existsSync(own) ? loadTable(own) : prior);
      read[id] = table !== RUN_TABLE;
    }
    expect(Object.values(read).filter(Boolean).length).toBeGreaterThan(1);
  });

  const run = (game: Game, n: number, bot: Bot) => {
    const { seconds: _s, botSeconds: _b, ...row } = playMeasuredRun(game, n, bot, newStats(), { ...RUN_DEFAULTS, difficulty: "hard" });
    return row;
  };

  it("plays the same run as the prior named, on a game with no table", () => {
    const expert = (...flags: string[]) => makeBot(scaffold, spec("--skill", "expert", ...flags));
    expect(run(scaffold, 7, expert())).toEqual(run(scaffold, 7, expert("--policy", "prior")));
  });

  it("is the same for a search bot built with no options as for one built from flags", () => {
    const runs = (make: () => Bot) => [1, 2, 3].map((n) => run(stubMap, n, make()));
    const bare = runs(() => new SearchBot(stubMap));
    expect(bare).toEqual(runs(() => makeBot(stubMap, spec("--bot", "t2", "--policy", "prior"))));
    // The first game's table plays these runs another way, so the line above can tell.
    expect(bare).not.toEqual(runs(() => new SearchBot(stubMap, BOT_DEFAULTS)));
  });

  // Stays: a torn table is said, not passed over, 22 December 2026.
  it("is never passed over where it does not read: a game that may own it throws, with the file's name", () => {
    const keep = (games: string, id: string, text: string): string => {
      const path = join(dir, games, id, OWN_TABLE);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, text);
      return path;
    };
    const mine = { ...prior, fitted: { game: "mine", name: scaffold.content.name } };
    const torn = `<<<<<<< HEAD\n${JSON.stringify(mine)}`;

    keep("whole", "mine", JSON.stringify(mine));
    expect(ownTable(scaffold, join(dir, "whole"))).toEqual(mine);
    expect(ownTable(noir, join(dir, "whole"))).toBeNull();

    const path = keep("torn", "mine", torn);
    expect(() => ownTable(scaffold, join(dir, "torn"))).toThrow(path);

    // A game whose own table reads plays on: the torn one is another's.
    keep("theirs-torn", "another", torn);
    keep("theirs-torn", "mine", JSON.stringify(mine));
    expect(ownTable(scaffold, join(dir, "theirs-torn"))).toEqual(mine);
  });
});

describe("a table a player names", () => {
  // Stays: a table of one game is not read on another, 22 December 2026.
  it("is refused when it says it was fitted on another game, with what to do", () => {
    expect(() => makeBot(scaffold, spec("--policy", "run-policy"))).toThrow(/run-policy is not this game's .*it was fitted on four-dollars.*Leave --policy out.*--policy prior/);
    const other = written("other", [], { ...prior, fitted: { game: "elsewhere", name: "elsewhere" } });
    expect(() => makeBot(noir, spec("--policy", other))).toThrow(/fitted on elsewhere/);
  });

  it("is refused when it says nothing and most of the cards it prices are not this game's", () => {
    const theirs = some(scaffold, 6).filter((c) => !Object.hasOwn(noir.content.cards, c));
    const path = written("theirs", [...theirs, ...some(noir, 1)]);
    expect(() => makeBot(noir, spec("--policy", path))).toThrow(new RegExp(`1 of the ${theirs.length + 1} cards it prices are this game's`));
    expect(() => makeBot(scaffold, spec("--policy", path))).not.toThrow();
  });

  it("is refused when nothing in it says whose it is, as the first game's own table did not before 2026-12-22", () => {
    const { fitted: _said, ...old } = RUN_TABLE;
    const path = written("old-shipped", [], old);
    for (const game of [scaffold, noir]) expect(() => makeBot(game, spec("--policy", path))).toThrow(/old-shipped.json is not this game's .*does not say which game it was fitted on/);
  });

  // 2026-12-22: a game whose table was written by hand, with no card priced and no word of whose it is, could not be played.
  // Stays: a game with a table made by hand could not be played, 22 December 2026.
  it("is played by when it is kept in the game's own folder, whatever it leaves unsaid, and is still refused to another game", async () => {
    const home = join(dir, "yard/games/hand-made");
    const table = join(home, OWN_TABLE);
    for (const d of [join(home, "content"), dirname(table)]) mkdirSync(d, { recursive: true });
    writeFileSync(join(home, "content/index.ts"), `export { game } from ${JSON.stringify(new URL("../../../harness/scaffold/content/index.ts", import.meta.url).href)};\n`);
    writeFileSync(table, JSON.stringify(unsaid));
    expect(() => makeBot(scaffold, spec("--policy", table))).toThrow(/does not say which game/);
    const game = await loadGame({ module: pathToFileURL(join(home, "content/index.ts")).href, export: "game" });
    expect(() => makeBot(game, spec("--policy", table))).not.toThrow();
    expect(ownTable(game, join(dir, "yard/games"))).toEqual(unsaid);
    expect(() => makeBot(noir, spec("--policy", table))).toThrow(/does not say which game/);
  });

  it("is played by when most of its cards are this game's, or it is the prior or a copy of it", () => {
    expect(() => makeBot(noir, spec("--policy", written("retuned", [...some(noir, 5), "a_card_since_cut"])))).not.toThrow();
    for (const p of ["prior", written("prior-copy", [], prior)]) expect(() => makeBot(scaffold, spec("--policy", p))).not.toThrow();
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
