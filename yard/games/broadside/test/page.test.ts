// A run as the shell plays it: what UNDO takes back, that a page closed and opened again stands where it stood, and that
// what a player did can be played again from its record.

import { describe, expect, it } from "vitest";
import { readRunLog } from "../../../packages/protocol/src/index.ts";
import { replayShellRun } from "../../../packages/shell/node/replay.ts";
import { namespaceOf } from "../../../packages/shell/src/game.ts";
import type { KeyValueStore } from "../../../packages/shell/src/session/save.ts";
import { memoryStore, readSlot } from "../../../packages/shell/src/session/save.ts";
import { RunLogBox } from "../../../packages/shell/src/session/runlog.ts";
import { Session } from "../../../packages/shell/src/session/session.ts";
import type { Shape } from "../client/engine.ts";
import { engine } from "../client/engine.ts";
import { pilot } from "../players/run.ts";
import type { Difficulty } from "../../../packages/run/src/types.ts";
import type { RunState } from "../content/types.ts";

const game = { id: "broadside", ns: namespaceOf("broadside"), engine };

const begin = (seed: number, store: KeyValueStore = memoryStore(), difficulty: Difficulty = "regular", runlog: RunLogBox | null = null): Session<Shape> =>
  Session.newRun(game, { seed, difficulty, variant: null }, { mode: "run", store, profile: engine.profiles.fresh, runlog });

/** The run as it was saved, which the test player reads. */
function saved(store: KeyValueStore): Session<Shape> {
  const slot = readSlot<Shape>(store, { game: game.ns, schema: engine.schema, contentHash: engine.contentHash });
  if (slot.kind !== "ok") throw new Error(`the save is ${slot.kind}`);
  return Session.resume(game, slot.envelope, { store });
}
const stateIn = (store: KeyValueStore): RunState => {
  const slot = readSlot<Shape>(store, { game: game.ns, schema: engine.schema, contentHash: engine.contentHash });
  if (slot.kind !== "ok") throw new Error(`the save is ${slot.kind}`);
  return slot.envelope.state;
};

describe("a run on the page", () => {
  it("opens again on the same page with the same steps to take back, at every step of a whole run", () => {
    const store = memoryStore();
    const s = begin(11, store);
    const next = pilot();
    const pages = new Set<string>();
    while (s.legal().length > 0) {
      const { page } = s.obs();
      pages.add("ask" in page ? page.ask : page.at);
      expect(s.act(next(stateIn(store))).ok).toBe(true);
      const again = saved(store);
      expect(again.obs()).toEqual(s.obs());
      expect(again.undoDepth()).toBe(s.undoDepth());
    }
    expect(s.obs().page).toMatchObject({ at: "end" });
    for (const page of ["offer", "pick", "chart", "fight", "shop", "rest", "event"]) expect(pages).toContain(page);
  });

  it("takes back every step since the last thing it was shown, one at a time, and none before that", () => {
    const store = memoryStore();
    const s = begin(4, store);
    const next = pilot();
    let taken = 0;
    for (let i = 0; i < 250 && s.legal().length > 0; i++) {
      const before = s.obs();
      const depth = s.undoDepth();
      const r = s.act(next(stateIn(store)));
      if (!r.ok) throw new Error(r.reason);
      const now = r.committed.shown.at(-1);
      const reveals = now !== undefined && "e" in now && now.e === "now" && now.reveals;
      expect(s.undoDepth()).toBe(reveals || r.committed.ended !== null ? 0 : depth + 1);
      if (reveals) continue;
      s.undo();
      expect(s.obs()).toEqual(before);
      taken++;
      s.act(r.committed.key);
    }
    expect(taken).toBeGreaterThan(20);
  });

  it("is told by its record: played again from its keys it ends the same, and says each fight and how it went", () => {
    const store = memoryStore();
    let ids = 0;
    const box = new RunLogBox({ ns: game.ns, storage: memoryStore(), url: "http://play.test/runlog", transport: { post: () => Promise.resolve(200), beacon: () => true }, commit: null, now: () => 1_700_000_000_000, randomId: () => `0000-test-${String(++ids).padStart(4, "0")}`, enabled: true });
    const s = begin(7, store, "hard", box);
    const next = pilot();
    while (s.legal().length > 0) s.act(next(stateIn(store)));
    const { log } = readRunLog((s.recordLines() ?? []).map((l) => `${JSON.stringify(l)}\n`).join(""));
    const r = replayShellRun(game, log, null);
    if (!r.ok) throw new Error(r.refusal.reason);
    expect(engine.observe(r.run.final)).toEqual(s.obs());
    const { tally } = s.obs();
    const marks = r.run.steps.flatMap((x) => x.marks ?? []);
    expect(marks.filter((m) => m.t === "fought" && m.result === "won")).toHaveLength(tally.won.fight + tally.won.hard + tally.won.boss);
    expect(marks.filter((m) => m.t === "fight")).toHaveLength(marks.filter((m) => m.t === "fought").length);
  });
});
