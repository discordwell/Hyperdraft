// What `yard new` writes (cmd/new.ts) is a game: under its own name, clean for the compiler, and played to its end by the
// test players. Of both kinds: on core's rules, and on rules of its own (`--ground`).

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import type { Game } from "../../packages/core/src/index.ts";
import { packOf, pilotsOf } from "../../packages/run/src/index.ts";
import type { RunState } from "../../packages/run/src/index.ts";
import { typeErrors } from "../../packages/shell/node/type-errors.ts";
import { Store } from "../../packages/shell/src/app/store.ts";
import type { Engine, GameShape } from "../../packages/shell/src/engine.ts";
import type { GameClient, Gesture } from "../../packages/shell/src/game.ts";
import { playLesson } from "../../packages/shell/src/lesson/play.ts";
import { memoryStore } from "../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../packages/shell/test/fixture/replayer.ts";
import { walkRun } from "../../packages/sim/bin/walk-run.ts";
import { refusal, writeGame } from "../cmd/new.ts";
import { emptyYard } from "./empty-yard.ts";

/** Its title is words the shell has no use for: "The Lamps" was said of light in its comments, and the name was refused. */
const LAMPS = { id: "relit-lamps", title: "Relit Lamps", sentence: `a keeper sails out to relight the "last" lamps` };
const SAID = `A keeper sails out to relight the "last" lamps.`;

/** A new game's folder, and its modules. */
function made(ground: boolean) {
  const yard = emptyYard(), dir = join(yard, "games/relit-lamps");
  writeGame(yard, ground ? { ...LAMPS, ground } : LAMPS);
  return { yard, dir, from: async <T>(file: string): Promise<T> => (await import(pathToFileURL(join(dir, file)).href)) as T };
}

describe.each([["on core's rules", false], ["with rules of its own", true]] as const)("a new game %s", (_kind, ground) => {
  it("has its own name, its sentence for its first words, and no word of the starter it was copied from", async () => {
    const { dir, from } = made(ground);
    expect(JSON.parse(readFileSync(join(dir, "game.json"), "utf8"))).toMatchObject({ id: "relit-lamps", title: "Relit Lamps", hook: SAID });
    const files = readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name));
    expect(files.filter((f) => /first-door|First door|second-door|Low Cellar/.test(readFileSync(f, "utf8")))).toEqual([]);
    const pack = await from<{ readonly game: Game; readonly OPENING?: readonly string[] }>("content/index.ts");
    expect(ground ? pack.OPENING![0] : pack.game.content.intro?.lines?.[0]).toBe(SAID);
  });

  it("compiles", { timeout: 180_000 }, async () => expect(await typeErrors(made(ground).yard, LAMPS.id)).toBe(""));
});

it("a new game on core's rules is played to its end", async () => {
  const { game } = await made(false).from<{ readonly game: Game }>("content/index.ts");
  for (const seed of [1, 2]) expect(walkRun(game, { arm: "real", player: "greedy", difficulty: "regular", seed, variant: null })).toMatchObject({ finding: null });
});

it("a new game with rules of its own is played to its end, and END TURN says the health that the turn leaves", async () => {
  const { content: book, rules } = packOf((await made(true).from<{ readonly game: unknown }>("content/index.ts")).game)!;
  const forecast = (s: RunState): number | null => (s.place.at === "fight" && s.asks.length === 0 ? book.door.health(book.door.forecast(s.place.fight)).you : null);
  for (const seed of [1, 2, 3]) {
    const player = pilotsOf(book, rules).knows(seed);
    let s = rules.newRun({ seed, difficulty: "regular" });
    for (let n = 0; rules.ended(s) === null; n++) {
      expect(n, `seed ${seed} goes on for ever`).toBeLessThan(2000);
      const key = player(s), will = forecast(s), r = rules.step(s, key);
      if (!r.ok) throw new Error(r.why);
      s = r.state;
      if (key === "f:end" && forecast(s) !== null) expect(book.door.health((s.place as { readonly fight: unknown }).fight).you).toBe(will);
    }
  }
});

// Bug (2026-12-23): a lead's own fight called its places otherwise, and the page's gestures still named the starter's.
it("a card is dragged to the place the board names, whatever the board calls it", async () => {
  const { dir, from } = made(true), board = join(dir, "fight/board.tsx");
  writeFileSync(board, readFileSync(board, "utf8").replace("`sq-${s}`", "`landing-${s}`"));
  const { default: client } = await from<{ readonly default: { readonly engine: Engine<GameShape>; gestures(l: { readonly key: string }): Gesture } }>("client/index.tsx");
  expect(client.gestures({ key: "f:play:c4@12" })).toMatchObject({ kind: "drag", to: '[data-drop="landing-12"]' });
});

it("its lesson is played by what each step asks for, can be left at any moment, and the run stands as it stood", async () => {
  const { default: game } = await made(true).from<{ readonly default: GameClient<GameShape> }>("client/index.tsx"), clock = new ManualClock();
  const store = new Store<GameShape>({ game, clock, storage: memoryStore(), strict: true, randomSeed: () => 7, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.newRun("regular");
  store.closeIntro();
  const run = store.obs(), go = (word: string) => store.lesson()!.buttons.find((b) => b.word === word)!.go();
  const act = (key: string): boolean => {
    const no = store.send({ kind: "act", key: key as never });
    clock.advance(1000);
    return no === null;
  };
  playLesson(store);
  for (const [i, keys] of [["f:play:c1@19", "f:end"], ["f:play:c1@17", "f:end"], ["f:play:c1@20"]].entries()) {
    expect([act("f:end"), ...keys.map(act)]).toEqual([false, ...keys.map(() => true)]);
    await new Promise((done) => setTimeout(done));
    expect(store.lesson()).toMatchObject({ waits: null, good: true });
    go(i === 2 ? "Done" : "Next");
  }
  expect([store.lesson(), store.sessionMode(), store.obs()]).toEqual([null, "run", run]);
  playLesson(store);
  act("f:play:c1@19");
  go("Skip");
  expect([store.lesson(), store.sessionMode(), store.obs()]).toEqual([null, "run", run]);
});

it("a name that is taken, that no folder can have, or that the shell says already is refused, and nothing is written", () => {
  const yard = emptyYard();
  for (const over of [{ title: "Continue" }, { id: "Relit Lamps" }]) expect(refusal(yard, { ...LAMPS, ...over })).not.toBeNull();
  expect([refusal(yard, LAMPS), existsSync(join(yard, "games/relit-lamps"))]).toEqual([null, false]);
  writeGame(yard, LAMPS);
  expect(refusal(yard, LAMPS)).toMatch(/is there already/);
});
