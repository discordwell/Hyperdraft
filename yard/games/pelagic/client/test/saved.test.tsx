// A run saved by one build and opened by the next (packages/shell/src/game.ts `openEnvelope`). Regression (the lead's play
// and the lead harness, 2026-12-22): no game filled in `migrateSave`, so every new build threw away the run its player was
// in the middle of. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/saved.test.tsx

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { openEnvelope } from "../../../../packages/shell/src/game.ts";
import { expectOf } from "../../../../packages/shell/src/session/session.ts";
import { engine } from "../engine.tsx";
import type { PgObs, PgState } from "../shape.tsx";
import { readKey } from "../shape.tsx";
import { busyTurn, fallView } from "./held.ts";

const now = expectOf({ ns: "pelagic", engine } as never);
const busy = busyTurn(engine);

/** The slot as a build with other content left it: a turn of a fight, its first change of the draft or play still there to undo. */
function left(change: (s: GameState) => GameState = (s) => s): string {
  const old = (s: PgState): PgState => ({ ...s, inner: change({ ...s.inner, contentHash: "an-earlier-build" }) });
  const key = engine.legal(engine.observe(busy)).map((l) => l.key).find((k) => !(k as string).startsWith("endTurn"))!;
  const r = engine.step(busy, key);
  if (!r.ok) throw new Error(r.reason);
  return JSON.stringify({ v: 2, game: "pelagic", schema: engine.schema, contentHash: "an-earlier-build", variant: null, state: old(r.state), profile: null, kept: null, rec: null, undo: { base: old(busy), keys: [key] } });
}

describe("a run an earlier build saved", () => {
  it("is opened in the fight it stood in, with its undo, and the turn can be ended", () => {
    const slot = left();
    const o = openEnvelope<never>(slot, now);
    expect(o.kind).toBe("ok");
    if (o.kind !== "ok") return;
    const state = o.envelope.state as PgState;
    const was = (JSON.parse(slot) as { state: PgState }).state;
    expect(state.inner.run).toEqual(was.inner.run);
    expect(state.inner.screen).toEqual(was.inner.screen);
    expect(o.envelope.undo?.keys).toHaveLength(1);
    const obs = engine.observe(state) as PgObs;
    expect(obs.turn).not.toBeNull();
    const end = engine.legal(obs).find((l) => (l.key as string).startsWith("endTurn"));
    expect(end).toBeDefined();
    expect(engine.step(state, end!.key).ok).toBe(true);
  });

  it("is opened with the orders given in a turn half planned, but for those that nobody can follow any more", () => {
    const ordered = fallView(engine, busy).followers.reduce((s, { id }) => {
      const key = engine.legal(engine.observe(s)).map((l) => l.key).find((k) => { const c = readKey(k); return c?.t === "order" && c.follower === id && c.order.kind !== "w"; });
      const r = key === undefined ? null : engine.step(s, key);
      return r?.ok ? r.state : s;
    }, busy);
    const given = ordered.draft!.orders.filter((o) => o.kind !== "w");
    expect(given.length).toBeGreaterThan(0);
    const carried = (s: PgState) => (engine.migrateSave!({ ...s, inner: { ...s.inner, contentHash: "an-earlier-build" } }, "an-earlier-build", "now") as PgState).draft;
    expect(carried(ordered)).toEqual(ordered.draft);
    const nobody = { follower: 999, kind: "s" as const };
    expect(carried({ ...ordered, draft: { ...ordered.draft!, orders: [...ordered.draft!.orders, nobody] } })).toEqual(ordered.draft);
  });

  it("goes on in a fight whose hunter was about to take a turn this build has not", () => {
    const slot = left((s) => (s.screen.screen !== "encounter" ? s : { ...s, screen: { ...s.screen, enc: { ...s.screen.enc, enemies: s.screen.enc.enemies.map((e) => (e.intent === null ? e : { ...e, intent: { ...e.intent, action: "turn_99_old" as never } })) } } }));
    const o = openEnvelope<never>(slot, now);
    expect(o.kind).toBe("ok");
    if (o.kind !== "ok") return;
    const obs = engine.observe(o.envelope.state as PgState) as PgObs;
    const end = engine.legal(obs).find((l) => (l.key as string).startsWith("endTurn"))!;
    expect(engine.step(o.envelope.state as PgState, end.key).ok).toBe(true);
  });

  it("is refused, and not half opened, when it holds a card this build has not", () => {
    const gone = left((s) => ({ ...s, run: { ...s.run, deck: Object.fromEntries(Object.entries(s.run.deck).map(([k, c]) => [k, { ...c, card: "gone" }])) as never } }));
    expect(openEnvelope(gone, now).kind).toBe("stale");
  });
});
