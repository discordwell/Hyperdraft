// A run that goes through releases (kept/tale.ts), in every game the shell draws. We release several times a day, and a player
// plays on through it; a run is kept with all that happened in it, whichever build played which part of it.

import { describe, expect, it, vi } from "vitest";
import { readManifest } from "../../core/node/manifest.ts";
import { readRunLog } from "../../protocol/src/runlog/format.ts";
import { loadShellClient, shellGameIds } from "../node/load.ts";
import { StoreContext } from "../src/app/context.tsx";
import { Store } from "../src/app/store.ts";
import type { GameClient, GameShape } from "../src/game.ts";
import { KeepRun } from "../src/kept/Keep.tsx";
import type { KeptStory } from "../src/kept/story.ts";
import { RunLogBox } from "../src/session/runlog.ts";
import type { KeyValueStore } from "../src/session/save.ts";
import { memoryStore } from "../src/session/save.ts";
import { ManualClock, fakeReplayer } from "./fixture/replayer.ts";
import { rand } from "./helpers.ts";
import { mounted } from "./mounted.ts";

type Page = Store<GameShape>;

/** A page of the build called `made`, whose rules are the game's as they are. */
function pageOf(client: GameClient<GameShape>, storage: KeyValueStore, made: string): Page {
  const game: GameClient<GameShape> = { ...client, engine: { ...client.engine, contentHash: () => made, migrateSave: (s) => s as never } };
  const runlog = new RunLogBox({ ns: game.ns, storage, url: null, transport: null, commit: made, now: () => Date.parse("2026-12-28T10:00:00Z"), randomId: () => "0000-kept-0001", enabled: true });
  const store = new Store<GameShape>({ game, clock: new ManualClock(), storage, strict: false, randomSeed: () => 1, replayer: fakeReplayer, runlog, by: made });
  store.setSettings({ speed: "instant" });
  return store;
}

const over = (page: Page): boolean => page.endedRun() !== null;
function press(page: Page, key: string): void {
  if (page.press(key) !== null) throw new Error(`refused: ${key}`);
  page.settleNow();
}

/** The next press of somebody who plays by chance, his cards mostly. */
function choice(page: Page, r: () => number): string {
  const { legal } = page.getSnapshot(), plays = legal.filter((l) => l.key.startsWith("play")), of = plays.length > 0 && r() < 0.9 ? plays : legal;
  return of[Math.floor(r() * of.length)]!.key;
}

/** Presses the ending's button, and what lies in the browser of the run then. */
async function kept(page: Page): Promise<{ readonly keys: readonly string[]; readonly story: KeptStory }> {
  const { run } = page.endedRun()!, ending = await mounted(<StoreContext.Provider value={page}><KeepRun /></StoreContext.Provider>);
  await ending.clicked("data-control", {});
  await expect.poll(() => page.shelf.story(run.runId), { timeout: 20_000 }).not.toBeNull();
  await ending.away();
  return { keys: readRunLog(page.shelf.text(run.runId)!).log.actions.map((a) => a.key), story: page.shelf.story(run.runId)! };
}

/** A run played by chance, with a step gone back over now and then, through a release after each so many presses. */
async function through(client: GameClient<GameShape>, every: number) {
  const storage = memoryStore(), r = rand(7919);
  let builds = 1, page = pageOf(client, storage, "build 1");
  page.newRun("regular", { seed: 1, intro: false });
  page.settleNow();
  for (let n = 1; !over(page) && n < 3_000; n++) {
    if (r() < 0.08 && page.undo()) page.settleNow();
    press(page, choice(page, r));
    if (over(page) || n % every !== 0) continue;
    page = pageOf(client, storage, `build ${++builds}`);
    expect(page.continueRun()).toBe(true);
    page.settleNow();
  }
  expect(over(page)).toBe(true);
  return { builds, ...(await kept(page)) };
}

/** The same run in one build, by the keys that stand of it. */
async function atOnce(client: GameClient<GameShape>, keys: readonly string[]): Promise<KeptStory> {
  const page = pageOf(client, memoryStore(), "one build");
  page.newRun("regular", { seed: 1, intro: false });
  page.settleNow();
  for (const key of keys) press(page, key);
  return (await kept(page)).story;
}

// Regression (players of four games and the owner's own runs, 28 December 2026): nearly every longer run went through a release,
// and its page said "How this run went, step by step, can't be told any more." and nothing else.
describe("a run that went through releases is kept as it was played", () => {
  it.each(shellGameIds().filter((id) => !id.startsWith("bench")))("%s", async (id) => {
    vi.stubGlobal("location", new URL("http://play.test/"));
    const client = (await loadShellClient(readManifest(id))) as unknown as GameClient<GameShape>;
    // The fight it was lost in is kept beside a run that no build can step to it from its start: "Why did I lose?" is asked about that.
    const { builds, keys, story: { lost: _, ...story } } = await through(client, 17);
    expect(builds).toBeGreaterThan(2);
    expect(story).toEqual(await atOnce(client, keys));
    expect(story.whole).toBe(true);
    expect(story.own ?? story.stops.length > 1).toBeTruthy();
  });
});
