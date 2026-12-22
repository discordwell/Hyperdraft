// A run saved by one build and opened by the next (packages/shell/src/game.ts `openEnvelope`). Regression (the lead of
// the harness, 2026-12-22): Last Train had no `migrateSave`, so every new build refused the run its player was in the
// middle of, several times a day. The runs in saves/ are ones the build of 22 December 2026 (f66d3a9a5) wrote in a
// browser, played by mouse: a later build must go on with them, so they stay as they were written. The older ones are of
// that day's 18:00 (the trunk at 4ceb03594), whose engine played runs by random steps, its player's health kept full.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Envelope } from "../../../../packages/shell/src/game.ts";
import { openEnvelope } from "../../../../packages/shell/src/game.ts";
import { memoryStore, readSlot, writeSlot } from "../../../../packages/shell/src/session/save.ts";
import { expectOf } from "../../../../packages/shell/src/session/session.ts";
import { client } from "../index.tsx";
import type { LtState, Shape } from "../shape.tsx";

const { engine } = client;
const now = expectOf(client);

type Saved = Envelope<Shape>;
/** The run as that build left it, under a content hash no build has. */
function left(name: string, change: (s: LtState) => LtState = (s) => s): string {
  const e = JSON.parse(readFileSync(new URL(`saves/${name}.json`, import.meta.url), "utf8")) as Saved;
  const old = (s: LtState): LtState => change({ ...s, inner: { ...s.inner, contentHash: "an-earlier-build" } });
  return JSON.stringify({ ...e, contentHash: "an-earlier-build", state: old(e.state), undo: e.undo === null ? null : { ...e.undo, base: old(e.undo.base) } });
}

describe("a run an earlier build saved", () => {
  it.each([["map", "board"], ["cards", "reward"], ["fight", "encounter"], ["burnt", "encounter"], ["older-fight-1", "encounter"], ["older-fight-2", "encounter"], ["older-fight-3", "encounter"], ["older-off-duty", "study"]])("is opened where it stands: %s", (name, screen) => {
    const o = openEnvelope<Shape>(left(name), now);
    expect(o.kind).toBe("ok");
    if (o.kind !== "ok") return;
    const { state, undo } = o.envelope;
    const was = JSON.parse(left(name)) as Saved;
    expect(state.inner.screen.screen).toBe(screen);
    expect(state.inner.run.deck).toEqual(was.state.inner.run.deck);
    expect(state.lays).toEqual(was.state.lays);
    expect(undo?.keys).toEqual(was.undo?.keys);
    // It is played on, and is this build's own from then on.
    const next = engine.legal(engine.observe(state))[0]!;
    expect(engine.step(state, next.key).ok).toBe(true);
    const store = memoryStore();
    writeSlot(store, o.envelope);
    expect(readSlot(store, { ...now, migrateSave: () => null }).kind).toBe("ok");
  });

  it("is refused, and not half opened, when it holds a card this build has not", () => {
    const gone = left("map", (s) => ({ ...s, inner: { ...s.inner, run: { ...s.inner.run, deck: Object.fromEntries(Object.entries(s.inner.run.deck).map(([k, c]) => [k, { ...c, card: "gone" }])) as never } } }));
    expect(openEnvelope(gone, now).kind).toBe("stale");
  });
});
