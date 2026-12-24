// `yard new`: the folder it writes is a game of its own name that plays, and a name that cannot be used is refused.

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import type { EnemyView, Game, Observation } from "../../packages/core/src/index.ts";
import { NEW_PROFILE } from "../../packages/core/src/index.ts";
import { walkRun } from "../../packages/sim/bin/walk-run.ts";
import { checkFrames } from "../../packages/shell/gfx/frames.ts";
import { typeErrors } from "../../packages/shell/node/type-errors.ts";
import type { Engine, GameShape } from "../../packages/shell/src/engine.ts";
import type { GameClient, Gesture, Intent } from "../../packages/shell/src/game.ts";
import { KEY, storageKey } from "../../packages/shell/src/game.ts";
import { Store } from "../../packages/shell/src/app/store.ts";
import { lessonKey, playLesson } from "../../packages/shell/src/lesson/play.ts";
import { memoryStore } from "../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../packages/shell/test/fixture/replayer.ts";
import type { RunState } from "../../packages/run/src/index.ts";
import { packOf, pilotsOf } from "../../packages/run/src/index.ts";
import { refusal, titleOf, writeGame } from "../cmd/new.ts";
import { worldOf } from "../run/own.ts";
import { emptyYard } from "./empty-yard.ts";

/** Its title is words the shell has no use for: "The Lamps" was said of light in its comments, and the name was refused. */
const LAMPS = { id: "relit-lamps", title: "Relit Lamps", sentence: `a keeper sails out to relight the "last" lamps` };

const GROUND = { ...LAMPS, ground: true };

describe("yard new", () => {
  it("writes a game under its own name, with the sentence as its hook and its first words", async () => {
    const yard = emptyYard();
    writeGame(yard, LAMPS);
    const dir = join(yard, "games/relit-lamps");
    const said = `A keeper sails out to relight the "last" lamps.`;
    expect(JSON.parse(readFileSync(join(dir, "game.json"), "utf8"))).toMatchObject({ id: "relit-lamps", title: "Relit Lamps", hook: said });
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

describe("yard new --ground", () => {
  it("writes a game on packages/run under its own name, whose runs end and whose END TURN says the health the turn leaves", async () => {
    const yard = emptyYard();
    writeGame(yard, GROUND);
    const dir = join(yard, "games/relit-lamps");
    const said = `A keeper sails out to relight the "last" lamps.`;
    expect(JSON.parse(readFileSync(join(dir, "game.json"), "utf8"))).toMatchObject({ id: "relit-lamps", title: "Relit Lamps", hook: said, rules: "own" });
    const files = readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name));
    expect(files.filter((f) => /second-door|Low Cellar/.test(readFileSync(f, "utf8")))).toEqual([]);
    expect(worldOf(readFileSync(join(dir, "own.md"), "utf8"))).toBe(LAMPS.sentence);
    const from = async (file: string): Promise<unknown> => import(pathToFileURL(join(dir, file)).href);
    const pack = (await from("content/index.ts")) as { readonly OPENING: readonly string[]; readonly game: unknown; readonly ask: { readonly game: string; readonly title: string } };
    expect(pack.OPENING[0]).toBe(said);
    expect(pack.ask).toMatchObject({ game: "relit-lamps", title: "Relit Lamps" });

    const { content: book, rules: run } = packOf(pack.game)!;
    const forecast = (s: RunState): number | null => (s.place.at === "fight" && s.asks.length === 0 ? book.door.health(book.door.forecast(s.place.fight)).you : null);
    for (const seed of [1, 2, 3]) {
      let s = run.newRun({ seed, difficulty: "regular" });
      const player = pilotsOf(book, run).knows(seed);
      for (let n = 0; run.ended(s) === null; n++) {
        expect(n, `seed ${seed} goes on for ever`).toBeLessThan(2000);
        const key = player(s);
        const will = forecast(s);
        const r = run.step(s, key);
        if (!r.ok) throw new Error(r.why);
        s = r.state;
        const now = forecast(s) === null ? null : book.door.health((s.place as { readonly fight: unknown }).fight).you;
        if (key === "f:end" && now !== null) expect(now).toBe(will);
      }
    }
  });

  // A lead's own fight called its places otherwise, and the page's gestures still named the starter's (2026-12-23).
  it("drags a card to the place the board names, whatever the board calls it, and goes on with a run an earlier build saved", async () => {
    const yard = emptyYard();
    writeGame(yard, GROUND);
    const board = join(yard, "games/relit-lamps/fight/board.tsx");
    writeFileSync(board, readFileSync(board, "utf8").replace("`sq-${s}`", "`landing-${s}`"));
    const { default: client } = (await import(pathToFileURL(join(yard, "games/relit-lamps/client/index.tsx")).href)) as { readonly default: { readonly engine: Engine<GameShape>; gestures(l: { readonly key: string }): Gesture } };
    expect(client.gestures({ key: "f:play:c4@12" })).toMatchObject({ kind: "drag", to: '[data-drop="landing-12"]' });
    const state = client.engine.newRun({ seed: 1, difficulty: "hard", variant: null }, client.engine.profiles.fresh);
    expect(client.engine.migrateSave!(JSON.parse(JSON.stringify(state)), "an older build's", client.engine.contentHash(null)!)).toEqual(state);
  });

  it("is clean for the compiler, its page and its fight with it", async () => {
    const yard = emptyYard();
    writeGame(yard, GROUND);
    expect(await typeErrors(yard, GROUND.id)).toBe("");
    const file = join(yard, "games/relit-lamps/fight/board.tsx");
    writeFileSync(file, readFileSync(file, "utf8").replace("struck.has(s)", "struck.hass(s)"));
    expect(await typeErrors(yard, GROUND.id)).toMatch(/games\/relit-lamps\/fight\/board\.tsx\(\d+,\d+\): error TS\d+: .*'hass'/);
  });
});

describe("the lesson of a game on the ground", () => {
  async function begun() {
    const yard = emptyYard();
    writeGame(yard, GROUND);
    const { default: game } = (await import(pathToFileURL(join(yard, "games/relit-lamps/client/index.tsx")).href)) as { readonly default: GameClient<GameShape> };
    const storage = memoryStore();
    const clock = new ManualClock();
    const store = new Store<GameShape>({ game, clock, storage, strict: true, randomSeed: () => 7, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.newRun("regular");
    store.closeIntro();
    const act = (key: string): string | null => {
      const no = store.send({ kind: "act", key: key as never });
      clock.advance(1000);
      return no;
    };
    const saved = (): string | null => storage.getItem(storageKey(game.ns, KEY.save));
    return { store, left: () => storage.getItem(lessonKey(game.ns)), act, saved, go: (word: string) => store.lesson()!.buttons.find((b) => b.word === word)!.go() };
  }

  it("is played to its end by what each step asks for, and the run stands as it stood", async () => {
    const { store, left, act, saved, go } = await begun();
    const [before, run] = [saved(), store.obs()];
    playLesson(store);
    for (const [play, ...ends] of [["f:play:c1@19", "f:end"], ["f:play:c1@17", "f:end"], ["f:play:c1@20"]] as const) {
      expect(store.lesson()).toMatchObject({ waits: "order", good: null });
      expect(act("f:end")).not.toBeNull();
      for (const key of [play, ...ends]) expect(act(key)).toBeNull();
      await new Promise((done) => setTimeout(done));
      expect(store.lesson()).toMatchObject({ waits: null, good: true });
      expect(store.getSnapshot().legal).toEqual([]);
      go(store.lesson()!.at === 2 ? "Done" : "Next");
    }
    expect([store.lesson(), store.sessionMode(), saved()]).toEqual([null, "run", before]);
    expect(store.obs()).toBe(run);
    expect(left()).toBe("done");
  });

  it("can be left at every moment: skipped, or for the title, where the run waits", async () => {
    const { store, act, saved, go } = await begun();
    const before = saved();
    playLesson(store);
    act("f:play:c1@19");
    go("Skip");
    expect([store.lesson(), store.sessionMode()]).toEqual([null, "run"]);
    playLesson(store);
    act("f:play:c1@19");
    act("f:end");
    store.toTitle();
    await new Promise((done) => setTimeout(done));
    expect(store.lesson()).toBeNull();
    expect(store.continueRun()).toBe(true);
    expect(saved()).toBe(before);
  });
});
