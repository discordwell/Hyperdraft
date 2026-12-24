// A run saved by one build and opened by the next (packages/shell/src/game.ts `openEnvelope`). Regression (living,
// 2026-12-22): the template left `migrateSave` out, and most games made from it did too, so every new build refused the
// run its player was in the middle of, and the first step of a new run was written over it.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { openEnvelope } from "../../../../packages/shell/src/game.ts";
import { readSlot, memoryStore, writeSlot } from "../../../../packages/shell/src/session/save.ts";
import { expectOf } from "../../../../packages/shell/src/session/session.ts";
import client from "../index.tsx";

const { engine } = client;
const now = expectOf({ ns: "tryout", engine } as never);
const fresh = engine.newRun({ seed: 7, difficulty: "regular", variant: null } as never, engine.profiles.fresh);

/** The slot as a build with other content left it: a run one step in, the first step still there to undo. */
function left(change: (s: GameState) => GameState = (s) => s): string {
  const old = (s: GameState): GameState => change({ ...s, contentHash: "an-earlier-build" });
  const key = engine.legal(engine.observe(fresh))[0]!.key;
  const r = engine.step(fresh, key);
  if (!r.ok) throw new Error(r.reason);
  return JSON.stringify({ v: 2, game: "tryout", schema: engine.schema, contentHash: "an-earlier-build", variant: null, state: old(r.state), profile: null, kept: null, rec: null, undo: { base: old(fresh), keys: [key] } });
}

describe("a run an earlier build saved", () => {
  it("is opened where it stands, with its undo, and is this build's from then on", () => {
    const o = openEnvelope<never>(left(), now);
    expect(o.kind).toBe("ok");
    if (o.kind !== "ok") return;
    const state = o.envelope.state as GameState;
    expect(state.run).toEqual((JSON.parse(left()) as { state: GameState }).state.run);
    expect(engine.legal(engine.observe(state)).length).toBeGreaterThan(0);
    expect(o.envelope.undo?.keys).toHaveLength(1);
    const store = memoryStore();
    writeSlot(store, o.envelope);
    expect(readSlot(store, { ...now, migrateSave: () => null }).kind).toBe("ok");
  });

  it("is refused, and not half opened, when it holds a card this build has not", () => {
    const gone = left((s) => ({ ...s, run: { ...s.run, deck: Object.fromEntries(Object.entries(s.run.deck).map(([k, c]) => [k, { ...c, card: "gone" }])) as never } }));
    expect(openEnvelope(gone, now).kind).toBe("stale");
  });
});
