// A run that goes through releases (kept/tale.ts), in every game the shell draws. We release several times a day, and a player
// plays on through it; a run is kept with all that happened in it, whichever build played which part of it. And one that has ended
// can be kept until the next is begun, though its page was closed: the game's title leads back to it.

import { join } from "node:path";
import type { Plugin } from "vite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { readManifest } from "../../core/node/manifest.ts";
import { readRunLog } from "../../protocol/src/runlog/format.ts";
import { loadClientWith, shellGameIds } from "../node/load.ts";
import { StoreContext } from "../src/app/context.tsx";
import type { StoreDeps } from "../src/app/store.ts";
import { Store } from "../src/app/store.ts";
import type { GameClient, GameShape } from "../src/game.ts";
import { KeepRun } from "../src/kept/Keep.tsx";
import type { KeptStory } from "../src/kept/story.ts";
import { RunLogBox } from "../src/session/runlog.ts";
import type { KeyValueStore } from "../src/session/save.ts";
import { memoryStore } from "../src/session/save.ts";
import { ManualClock, fakeReplayer } from "./fixture/replayer.ts";
import type { Front } from "./front/page.tsx";
import { rand } from "./helpers.ts";
import { mounted } from "./mounted.ts";

type Page = Store<GameShape>;

/** What a page of the build called `made` stands on, whose rules are the game's as they are. */
function depsOf(client: GameClient<GameShape>, storage: KeyValueStore, made: string): StoreDeps<GameShape> {
  const game: GameClient<GameShape> = { ...client, engine: { ...client.engine, contentHash: () => made, migrateSave: (s) => s as never } };
  const runlog = new RunLogBox({ ns: game.ns, storage, url: null, transport: null, commit: made, now: () => Date.parse("2026-12-28T10:00:00Z"), randomId: () => "0000-kept-0001", enabled: true });
  return { game, clock: new ManualClock(), storage, strict: false, randomSeed: () => 1, replayer: fakeReplayer, runlog, by: made };
}
function pageOf(client: GameClient<GameShape>, storage: KeyValueStore, made: string): Page {
  const store = new Store<GameShape>(depsOf(client, storage, made));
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

/** A run played by chance, with a step gone back over now and then, through a release after each so many presses, and one early on, so that a short run meets two as well. */
async function through(client: GameClient<GameShape>, every: number) {
  const storage = memoryStore(), r = rand(7919);
  let builds = 1, page = pageOf(client, storage, "build 1");
  page.newRun("regular", { seed: 1, intro: false });
  page.settleNow();
  for (let n = 1; !over(page) && n < 3_000; n++) {
    if (r() < 0.08 && page.undo()) page.settleNow();
    press(page, choice(page, r));
    if (over(page) || (n % every !== 0 && n !== 5)) continue;
    page = pageOf(client, storage, `build ${++builds}`);
    expect(page.continueRun()).toBe(true);
    page.settleNow();
  }
  expect(over(page)).toBe(true);
  return { builds, ...(await kept(page)) };
}

/** The same run in one build, by the keys that stand of it, on its last page. */
function atOnce(client: GameClient<GameShape>, keys: readonly string[], storage: KeyValueStore = memoryStore()): Page {
  const page = pageOf(client, storage, "one build");
  page.newRun("regular", { seed: 1, intro: false });
  page.settleNow();
  for (const key of keys) press(page, key);
  return page;
}

/** The buttons of a title that lead to the last page of the run that is over: the shell's, and those of a game that names them itself. */
const BACK = ["continue", "ended", "won"];
/** What a title leaves out as the build draws it, for it depends on what this browser holds, it shows here. */
const inABrowser: Plugin = { name: "in-a-browser", enforce: "pre", transform: (code, file) => (file.endsWith("/title.tsx") ? code.replaceAll("!import.meta.env.SSR &&", "true &&") : null) };

describe.each(shellGameIds().filter((id) => !id.startsWith("bench")))("%s", async (id) => {
  const sees = (): void => {
    vi.stubGlobal("location", new URL("http://play.test/"));
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    // A browser may forbid a page to keep anything: then its name alone throws. Regression (HOLD FAST, 2026-12-29): its page was left empty as the run began.
    Object.defineProperty(globalThis, "localStorage", { configurable: true, get: () => { throw new DOMException("The operation is insecure.", "SecurityError"); } });
  };
  let client: GameClient<GameShape>, front: Front, keys: readonly string[];
  beforeAll(async () => {
    sees();
    const part = await loadClientWith<Front>(readManifest(id), join(import.meta.dirname, "front/page.tsx"), undefined, [inABrowser]);
    [client, front] = [part.client as unknown as GameClient<GameShape>, part.other];
    // Nothing is seen or heard here as time goes on: a game that dims its music went on doing it after a test, with no page there.
    vi.spyOn(globalThis, "setInterval").mockImplementation(() => 0 as never);
    // A client is read in seconds, and on a machine full of work in many.
  }, 180_000);
  afterAll(() => void vi.restoreAllMocks());

  // Regression (players of four games, 28 December 2026): nearly every longer run went through a release,
  // and its page said "How this run went, step by step, can't be told any more." and nothing else.
  it("keeps a run that went through releases as it was played", async () => {
    sees();
    // The fight it was lost in is kept beside a run that no build can step to it from its start: "Why did I lose?" is asked about that.
    const { builds, story: { lost: _, ...story }, ...run } = await through(client, 17);
    ({ keys } = run);
    expect(builds).toBeGreaterThan(2);
    expect(story).toEqual((await kept(atOnce(client, keys))).story);
    expect(story.whole).toBe(true);
    expect(story.own ?? story.stops.length > 1).toBeTruthy();
  });

  // Regression (HOLD FAST, 28 December 2026): whoever closed the page before keeping the run found nothing of it on the title, though it
  // lay in the save: neither one that was won nor one that was lost on Hard, and of one lost on Regular only the way back into it.
  it.each(["lost", "won"] as const)("leads from its title to a run that was %s, until another is begun", (how) => {
    sees();
    const storage = memoryStore(), { engine } = client;
    expect(over(atOnce({ ...client, engine: { ...engine, ended: (log) => (engine.ended(log) === null ? null : how) } }, keys, storage))).toBe(true);
    const title = front.open(depsOf(client, storage, "one build"));
    for (const form of ["desk", "phone"] as const) expect(front.buttons(title, form).filter((b) => BACK.includes(b)), form).toHaveLength(1);
    title.send({ kind: "continue" });
    title.settleNow();
    expect(title.endedRun()?.run.result).toBe(how);
  });
});
