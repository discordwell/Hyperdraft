// A run that was under way when builds began to tell runs as they are played (kept/tale.ts `taleFrom`): its save has no story.

import { expect, it } from "vitest";
import type { Store } from "../src/app/store.ts";
import type { GameClient, GameShape } from "../src/game.ts";
import { KEY, storageKey } from "../src/game.ts";
import type { RunLook } from "../src/kept/look.ts";
import { keepEnded } from "../src/kept/telling.ts";
import { RunLogBox } from "../src/session/runlog.ts";
import type { KeyValueStore } from "../src/session/save.ts";
import { memoryStore } from "../src/session/save.ts";
import type { TinyObs, TinyShape, TinyState } from "./fixture/engine.ts";
import { engine } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

const name = (fights: number): string => `Stop of act ${Math.min(fights, 1) + 1}`;
/** Each of its two fights is an act, with one stop on its map. */
const look = (o: TinyObs): RunLook => {
  const act = Math.min(o.fights, 1) + 1;
  return { act, map: { stops: [{ id: "a", kind: "fight", row: 0, col: 0, name: name(o.fights), been: "taken" }], paths: [], kinds: { fight: "Fight" }, at: "a", next: [] }, hp: o.hp, most: o.maxHp, gold: 0, deck: [], relics: [], ...(o.page === "fight" ? { fight: { turn: 1, foes: [] } } : {}) };
};
const fights: Pick<GameClient<TinyShape>["engine"], "marks" | "opening"> = {
  opening: (o) => (o.page === "fight" ? { t: "fight", id: `f${o.fights}`, name: name(o.fights), hp: o.hp } : null),
  marks: (_, was, now) => [
    ...(was.page === "fight" && now.page !== "fight" ? [{ t: "fought" as const, result: now.result === "lost" ? ("lost" as const) : ("won" as const), hp: now.hp, turns: 1 }] : []),
    ...(was.page !== "fight" && now.page === "fight" ? [{ t: "fight" as const, id: `f${now.fights}`, name: name(now.fights), hp: now.hp }] : []),
  ],
};
function pageOf(made: string, storage: KeyValueStore) {
  const game: GameClient<TinyShape> = { ...tiny, kept: { look }, lookback: () => ({}) as Worker, engine: { ...engine, ...fights, contentHash: () => made, migrateSave: (s) => s as TinyState } };
  const runlog = new RunLogBox({ ns: tiny.ns, storage, url: "http://play.test/runlog", transport: { post: () => Promise.resolve(200), beacon: () => true }, commit: made, now: () => Date.parse("2026-12-28T10:00:00Z"), randomId: () => "0000-kept-0002", enabled: true });
  return testStore({ storage, runlog, game }).store;
}
type Page = ReturnType<typeof pageOf>;
/** Plays on until `there`, hitting whenever it can. */
function plays(p: Page, there: () => boolean): void {
  for (let i = 0; i < 400 && !there(); i++) {
    const o = p.obs()!, hit = o.hand.find((h) => h.card === "hit");
    expect(p.press(o.page === "reward" ? "skip" : hit !== undefined ? `play:${hit.uid}` : o.pile > 0 ? "draw" : "end")).toBeNull();
    p.settleNow();
  }
}
/** The save as a build of before 28 December 2026 wrote it: no story, and the maps of the acts behind it. */
function untold(storage: KeyValueStore): void {
  const key = storageKey(tiny.ns, KEY.save), { tale, undo, run, ...env } = JSON.parse(storage.getItem(key)!);
  if (undo !== null) delete undo.tale;
  storage.setItem(key, JSON.stringify({ ...env, undo, run: { ...run, acts: tale.acts.slice(0, -1) } }));
}
function keeps(page: Page) {
  const store = page as unknown as Store<GameShape>, ended = store.endedRun()!;
  expect(keepEnded(store, ended, page.obs())).toBe("kept");
  return store.shelf.story(ended.run.runId)!;
}

// Regression (played by hand, 2026-12-28): a whole run, won over several builds, was kept with the map of its last act alone.
it("is told from there on, and of what came before it has the maps and what each fight cost", () => {
  const storage = memoryStore(), first = pageOf("one", storage);
  first.newRun("regular", { seed: 2 });
  plays(first, () => first.obs()!.fights === 1 && first.obs()!.page === "fight");
  untold(storage);
  const page = pageOf("two", storage);
  expect(page.continueRun()).toBe(true);
  plays(page, () => page.endedRun() !== null);
  const story = keeps(page);
  expect(story).toMatchObject({ whole: false, late: 2, acts: [{ act: 1, map: { stops: [{ name: name(0) }] } }, { act: 2, map: { stops: [{ name: name(1) }] } }] });
  expect(story.stops.map((s) => [s.act, s.name, s.parts.map((p) => p.t === "fight" && p.turns.length > 0)])).toEqual([[1, name(0), [false]], [2, name(1), [true]]]);
});

it("that had ended by then has its fights and what it ended with", () => {
  const storage = memoryStore(), first = pageOf("one", storage);
  first.newRun("regular", { seed: 2 });
  plays(first, () => first.endedRun() !== null);
  untold(storage);
  const page = pageOf("one", storage);
  expect(page.continueRun()).toBe(true);
  const { stops, end, summed } = keeps(page);
  expect([summed, stops.map((s) => [s.act, s.name]), end!.hp]).toEqual([true, [[1, name(0)], [2, name(1)]], page.obs()!.hp]);
});
