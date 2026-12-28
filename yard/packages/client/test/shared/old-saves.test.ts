// Every save this game ever left in somebody's browser, one of each kind it changed under (old-saves/, as the build of its
// day wrote it): the run in it goes on as the run it was, or is refused with the profile kept, and nothing breaks.
//   loose, extra-loose   8 Dec, the two tunings before the one there is
//   her-mark             8 Dec, a relic of another name, and the first intro seen
//   hosted, live         19 and 20 Dec, before the doubled pool; hosted.act2-fight stands in a case with other steps now
//   along                24 Dec, a card played last that came along to the next case for nothing

import { readFileSync, readdirSync } from "node:fs";
import { expect, it } from "vitest";
import type { Difficulty, GameState } from "@yard/core";
import { contentHash } from "@yard/core";
import { noir } from "@yard/content-noir";
import { greedyPolicy, rand } from "@yard/sim";
import { keepsOf } from "../../src/shared/session/kept.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { RunLogBox } from "../../src/shared/session/runlog.ts";
import { saveFormat } from "../../src/shared/session/save-format.ts";
import type { KeyValueStore } from "../../src/shared/session/save.ts";
import { DEFAULT_SETTINGS, SAVE_KEY, memoryStore, readSave, writeSettings } from "../../src/shared/session/save.ts";
import { Session } from "../../src/shared/session/session.ts";
import { assets, render } from "../encounter/helpers.ts";
import { testStore } from "./store-runs.ts";

type Saved = { readonly contentHash: string; readonly state: GameState; readonly profile: { readonly runsPlayed: number } };
const DIR = new URL("./old-saves/", import.meta.url);
const text = (name: string) => readFileSync(new URL(`${name}.json`, DIR), "utf8").trim();
const SAVES = readdirSync(DIR).filter((f) => f.split(".").length === 3 && !f.includes(".pool.")).map((f) => f.slice(0, -5));
const REFUSED = ["hosted.act2-fight", "her-mark.board"];
const now = contentHash(noir.content);

const kept = (what: unknown): KeyValueStore => { const s = memoryStore(); s.setItem(SAVE_KEY, typeof what === "string" ? what : JSON.stringify(what)); return s; };
const opened = (store: KeyValueStore): Session => {
  const l = readSave(store, noir);
  if (l.kind !== "ok") throw new Error(`read as ${l.kind}`);
  // The record of its steps was kept on the old content, and is left behind.
  expect(l.envelope.rec).toBeUndefined();
  return Session.resume(noir, l.envelope, store);
};
const stateOf = (s: Session): GameState => (s as unknown as { readonly state: GameState }).state;
/** The run of a save: whose it is, what he has, and where he stands. */
const runOf = ({ run, screen }: GameState) => [run.seed, run.act, run.day, run.hp, run.gold, run.relics, Object.values(run.deck).map((c) => `${c.uid} ${c.card}`), screen.screen];
/** In a case no card lies in two places, and none for nothing. */
const cardsLieOnce = ({ screen }: GameState): void => {
  if (screen.screen !== "encounter") return;
  const { window, unseen, hand, discard, exhausted, habits } = screen.enc.piles, all = [...window, ...unseen, ...hand.map((h) => h.uid), ...discard, ...exhausted, ...habits];
  expect([hand.filter((h) => h.free === true), new Set(all).size]).toEqual([[], all.length]);
};

it.each(SAVES.filter((s) => !REFUSED.includes(s)))("%s goes on as the run it was, there and back, and is this build's from then on", (name) => {
  const old = JSON.parse(text(name)) as Saved, store = kept({ ...old, rec: { lines: [{ t: "header" }], tentative: [] } }), s = opened(store);
  expect(old.contentHash).not.toBe(now);
  expect(runOf(stateOf(s))).toEqual(runOf(old.state));
  cardsLieOnce(stateOf(s));
  for (let i = 0; i < 12 && s.obs().screen.view !== "over"; i++) {
    const was = s.obs(), depth = s.undoDepth(), { key } = was.legal[0]!;
    expect(s.act(key).ok).toBe(true);
    cardsLieOnce(stateOf(s));
    if (s.undoDepth() <= depth) continue;
    expect(s.undo()).not.toBe(false);
    expect(s.obs()).toEqual(was);
    expect(s.act(key).ok).toBe(true);
  }
  const { state } = JSON.parse(store.getItem(SAVE_KEY)!) as Saved, read = readSave(store, noir);
  expect([state.contentHash, "tuning" in state.run, "along" in state.run]).toEqual([now, false, false]);
  expect(read.kind === "ok" && read.envelope.state).toEqual(stateOf(s));
});

it.each(REFUSED)("%s is refused as another version's, in words, and its profile is kept", async (name) => {
  await assets();
  const store = kept(text(name)), l = readSave(store, noir), { runsPlayed } = (JSON.parse(text(name)) as Saved).profile;
  expect([l.kind, l.kind === "stale" && l.profile.runsPlayed]).toEqual(["stale", runsPlayed]);
  const title = render(testStore(noir, store).store);
  expect(title).toContain("This save was made by a different version of the game.");
  expect(title).not.toContain('data-control="continue"');
});

it("one of a build nobody listed goes on while the content still has all it names, and the site is told so", () => {
  const env = JSON.parse(text("hosted.board")) as Saved, as = (run: object) => readSave(kept({ ...env, contentHash: "0123456789abcdef", state: { ...env.state, contentHash: "0123456789abcdef", run: { ...env.state.run, ...run } } }), noir).kind;
  expect([as({}), as({ relics: ["a_relic_long_gone"] })]).toEqual(["ok", "stale"]);
  // The site's door read only the build's own hash from save-format.json, so it said Play over a run the title continues.
  const f = saveFormat(noir);
  expect(f.anyBuild).toBe(true);
  for (const hash of new Set(SAVES.filter((s) => !/^(her-mark|along)/.test(s)).map((s) => (JSON.parse(text(s)) as Saved).contentHash))) expect(f.retired).toContain(hash);
});

// Regression (somebody who tried to break UNDO, 2026-12-24): every new build took the way back from the run he had open.
it.each<Difficulty>(["hard", "regular"])("the way back of a run is there on a new build, on %s", (difficulty) => {
  const store = memoryStore(), s = Session.newRun(noir, { seed: 1, difficulty }, { mode: "run", store, profile: NEW_CLIENT_PROFILE }), r = rand(20);
  let before = s.obs();
  // On HARD to a card taken, on REGULAR to the end of a run lost.
  for (let i = 0; i < 3000 && s.obs().screen.view !== "over"; i++) {
    before = s.obs();
    const card = before.legal.find((l) => l.action.t === "takeCard");
    s.act((card ?? greedyPolicy(r, before.legal, stateOf(s), noir)).key);
    if (difficulty === "hard" && card !== undefined && s.undoDepth() > 0) break;
  }
  const { rec: _, ...env } = JSON.parse(store.getItem(SAVE_KEY)!) as Saved & { rec: unknown };
  const again = opened(kept({ ...env, contentHash: "0123456789abcdef", state: { ...env.state, contentHash: "0123456789abcdef" } }));
  expect(again.obs()).toEqual(s.obs());
  expect(again.undo()).not.toBe(false);
  expect(again.obs()).toEqual(before);
});

it("a browser that keeps nothing never stops the game, and is said", () => {
  const blocked: KeyValueStore = { getItem: () => null, setItem: () => { throw new Error("QuotaExceededError"); }, removeItem: () => {} };
  const s = Session.newRun(noir, { seed: 3, difficulty: "regular" }, { mode: "run", store: blocked, profile: NEW_CLIENT_PROFILE });
  expect(s.saveError).toContain("Quota");
  expect(s.act(s.obs().legal[0]!.key).ok).toBe(true);
});

// The site check, 2026-12-08: a second game that changed only the save's key shared the rest.
it("every key it keeps starts with what it publishes: the save, the settings, the player id, the runs kept, the outbox", async () => {
  const store = memoryStore(), { storage } = saveFormat(noir);
  let ids = 0;
  const box = new RunLogBox({ storage: store, url: "http://play.test/runlog", transport: { post: () => Promise.resolve(0), beacon: () => false }, commit: null, now: () => 0, randomId: () => `id-${String(++ids).padStart(8, "0")}`, enabled: true });
  writeSettings(store, DEFAULT_SETTINGS);
  const start = (seed: number) => Session.newRun(noir, { seed, difficulty: "regular" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: box });
  const s = start(2);
  s.act(s.obs().legal[0]!.key);
  s.abandon();
  expect(keepsOf(noir, store).shelf.keep(s.recordLines()!, null)).toBe("kept");
  await box.flush();
  start(3);
  const keys = [...store.data.keys()];
  expect(keys.length).toBeGreaterThanOrEqual(6);
  expect(keys.filter((k) => !k.startsWith(storage))).toEqual([]);
});
