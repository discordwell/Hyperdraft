// A game's manifest (KEPT.md, bug 33 and ruling 17): what is wrong with one is said by name, and no tool takes one game for another.

import { describe, expect, it } from "vitest";
import type { Game, StatusTable } from "../src/index.ts";
import { CLASSIC_STATUSES, statusTableFaults } from "../src/index.ts";
import { clientOf, gameArg, gameIds, needPart, onCore, packUrl, parseManifest, readManifest } from "../node/manifest.ts";

const toy = { id: "toy", title: "Toy", pack: { module: "yard/games/toy/content/src/index.ts", export: "toy" } };
const parse = (more: object, exists: (p: string) => boolean = () => true) => parseManifest({ ...toy, ...more }, "toy", "yard/games/toy/game.json", "/repo", exists);

it("every game of the repository has one, whose pack is there and holds a game", async () => {
  expect(gameIds().length).toBeGreaterThan(5);
  for (const id of gameIds()) {
    const m = readManifest(id), game = ((await import(packUrl(m))) as Record<string, Game | undefined>)[m.pack.export];
    expect(m.rules === "own" ? typeof game : [typeof game?.content, typeof game?.rules], id).toEqual(m.rules === "own" ? "object" : ["object", "object"]);
  }
});

describe("a manifest", () => {
  it.each<[string, object, string]>([
    // 2026-12-08: a client that is not on disk was read as a game with one.
    ["a client that is not there", { client: "yard/games/toy/gone.tsx" }, "its client yard/games/toy/gone.tsx does not exist"],
    ["a pack that is not there", { pack: { module: "yard/games/toy/gone.ts", export: "toy" } }, "its pack module yard/games/toy/gone.ts does not exist"],
    ["a part misspelt", { wikki: "yard/x.ts" }, "unknown key 'wikki'"],
    ["another folder's id", { id: "four-dollars" }, "its folder is 'toy'"],
    ["a path out of the repository", { trace: "yard/../../trace.txt" }, "must be a path from the repository's root"],
    ["an empty sentence of what it is (LN12)", { hook: "" }, "hook must be a non-empty string"],
  ])("with %s is refused by name", (_what, more, says) => expect(() => parse(more, (p) => !p.includes("gone"))).toThrow(says));

  it("keeps the sentence of what the game is (LN12), its client, and that it has none", () => {
    const m = parse({ hook: "A toy wants its box back.", client: "yard/games/toy/client/index.ts" });
    expect([m.hook, clientOf(m)?.kind, clientOf(parse({}))]).toEqual(["A toy wants its box back.", "shell", null]);
  });
});

it("a tool says which game or part it lacks, and never takes the first game for another", () => {
  expect([gameArg(["--runs", "2"]), gameArg(["--game", "probe"]), gameArg(["--game=stub"])]).toEqual(["four-dollars", "probe", "stub"]);
  expect(() => gameArg(["--game", "--runs"])).toThrow("needs a game's id");
  expect(() => gameArg(["--game", "stub", "--game=probe"])).toThrow("given twice");
  expect(() => readManifest("no-such-game")).toThrow(`no game 'no-such-game'; the games are ${gameIds().join(", ")}`);
  expect(() => needPart(readManifest("probe"), "wiki", "the check")).toThrow("probe has no wiki");
  expect(() => onCore(parse({ rules: "own" }), "the text game")).toThrow("toy is played by its own rules");
});

it("a table of statuses that the engine cannot play is refused, with every reason", () => {
  const bad: StatusTable = [
    { id: "a", behaviour: "hitBonus", ticks: "afterHurt", name: "A" },
    { id: "a", behaviour: "takesMore", ticks: "never", sparesFresh: true, name: "A again" },
    { id: "b", behaviour: "dealsLess", ticks: "sideEnd", cap: 0, name: " " },
  ];
  expect([statusTableFaults(CLASSIC_STATUSES).length, statusTableFaults(bad).length]).toEqual([0, 5]);
});
