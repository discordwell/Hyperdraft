// The acts of a run kept that this build can't step again (kept/acts.ts).

import { expect, it } from "vitest";
import type { Store } from "../src/app/store.ts";
import type { GameClient, GameShape } from "../src/game.ts";
import type { RunLook } from "../src/kept/look.ts";
import { tellKept } from "../src/kept/telling.ts";
import { RunLogBox } from "../src/session/runlog.ts";
import type { KeyValueStore } from "../src/session/save.ts";
import { memoryStore } from "../src/session/save.ts";
import type { TinyObs, TinyShape, TinyState } from "./fixture/engine.ts";
import { engine } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

/** Each of its two fights is an act, with one stop on its map. */
const look = (o: TinyObs): RunLook => {
  const act = Math.min(o.fights, 1) + 1;
  return { act, map: { stops: [{ id: "a", kind: "fight", row: 0, col: 0, name: `Stop of act ${act}` }], paths: [], kinds: { fight: "Fight" }, at: "a", next: [] }, hp: o.hp, most: o.maxHp, gold: 0, deck: [], relics: [] };
};
function pageOf(made: string, storage: KeyValueStore) {
  const game: GameClient<TinyShape> = { ...tiny, kept: { look }, engine: { ...engine, contentHash: () => made, migrateSave: (s) => s as TinyState } };
  const runlog = new RunLogBox({ ns: tiny.ns, storage, url: "http://play.test/runlog", transport: { post: () => Promise.resolve(200), beacon: () => true }, commit: made, now: () => Date.parse("2026-12-28T10:00:00Z"), randomId: () => "0000-kept-0002", enabled: true });
  return testStore({ storage, runlog, game }).store;
}
/** Plays on until `there`, hitting whenever it can. */
function plays(p: ReturnType<typeof pageOf>, there: () => boolean): void {
  for (let i = 0; i < 400 && !there(); i++) {
    const o = p.obs()!, hit = o.hand.find((h) => h.card === "hit");
    expect(p.press(o.page === "reward" ? "skip" : hit !== undefined ? `play:${hit.uid}` : o.pile > 0 ? "draw" : "end")).toBeNull();
    p.settleNow();
  }
}

// Regression (played by hand, 2026-12-28): a whole run, won over several builds, was kept with the map of its last act alone.
it("a run begun on an older build than it ends on keeps the map of every act it went through", async () => {
  const storage = memoryStore(), first = pageOf("one", storage);
  first.newRun("regular", { seed: 2 });
  plays(first, () => first.obs()!.fights === 1);
  const page = pageOf("two", storage);
  expect(page.continueRun()).toBe(true);
  plays(page, () => page.endedRun() !== null);
  const store = page as unknown as Store<GameShape>, { run, lines, acts } = store.endedRun()!;
  expect(store.shelf.keep(lines)).toBe("kept");
  const told = await tellKept(store, run.runId, run.endedAt, page.obs(), acts);
  expect(told).toMatchObject({ from: "summed", story: { acts: [{ act: 1, map: { stops: [{ name: "Stop of act 1" }] } }, { act: 2, map: { stops: [{ name: "Stop of act 2" }] } }] } });
});
