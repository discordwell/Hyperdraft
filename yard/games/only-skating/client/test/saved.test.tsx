// A run saved by one build and opened by the next (packages/shell/src/game.ts `openEnvelope`; packages/core/src/tunings.ts `continueRetired`).
// Regression (2026-12-22, found by the harness's lead): every new build refused the run its player was in the middle of.

import { describe, expect, it } from "vitest";
import type { GameState, Json } from "../../../../packages/core/src/index.ts";
import { openEnvelope } from "../../../../packages/shell/src/game.ts";
import { memoryStore, readSlot, writeSlot } from "../../../../packages/shell/src/session/save.ts";
import { expectOf } from "../../../../packages/shell/src/session/session.ts";
import { STARTER } from "../../content/keys.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";

const { engine } = client;
const now = expectOf({ ns: "only-skating", engine } as never);
const fresh = engine.newRun({ seed: 7, difficulty: "regular", variant: null } as never, engine.profiles.fresh) as GameState;
const fight = fightOf(game, "a1_boss", STARTER);

/** The slot as a build with other content left it: a run one step in, the first step still there to undo. */
function left(from: GameState, change: (s: GameState) => GameState = (s) => s): string {
  const old = (s: GameState): GameState => change({ ...structuredClone(s), contentHash: "an-earlier-build" });
  const key = engine.legal(engine.observe(from as never))[0]!.key;
  const r = engine.step(from as never, key);
  if (!r.ok) throw new Error(r.reason);
  return JSON.stringify({ v: 2, game: "only-skating", schema: engine.schema, contentHash: "an-earlier-build", variant: null, state: old(r.state as GameState), profile: null, kept: null, rec: null, undo: { base: old(from), keys: [key] } });
}
const opened = (raw: string): GameState => {
  const o = openEnvelope<never>(raw, now);
  if (o.kind !== "ok") throw new Error(o.kind);
  return o.envelope.state as GameState;
};

describe("a run an earlier build saved", () => {
  it.each([["before a fight", fresh], ["in a fight", fight]] as const)("is opened %s where it stands, with its undo, and is this build's from then on", (_, from) => {
    const o = openEnvelope<never>(left(from), now);
    expect(o.kind).toBe("ok");
    if (o.kind !== "ok") return;
    const state = o.envelope.state as GameState;
    const was = (JSON.parse(left(from)) as { state: GameState }).state;
    expect([state.run, state.screen]).toEqual([was.run, was.screen]);
    expect(engine.legal(engine.observe(state as never)).length).toBeGreaterThan(0);
    expect(o.envelope.undo?.keys).toHaveLength(1);
    const store = memoryStore();
    writeSlot(store, o.envelope);
    expect(readSlot(store, { ...now, migrateSave: () => null }).kind).toBe("ok");
  });

  it("goes on in a fight saved before the line kept all it keeps today, with what it had", () => {
    // As the build of midday on 2026-12-22 left one: no `company`, no `chips`, no `next`.
    const old = left(fight, (s) => {
      if (s.screen.screen !== "encounter") throw new Error("not in a fight");
      const { company: _c, chips: _p, next: _n, ...line } = s.screen.enc.mech!["line"] as Record<string, Json>;
      s.screen.enc.mech!["line"] = { ...line, grip: 3 };
      return s;
    });
    const state = opened(old);
    if (state.screen.screen !== "encounter") throw new Error("not in a fight");
    const line = state.screen.enc.mech!["line"] as Record<string, Json>;
    expect([line["grip"], line["chips"]]).toEqual([3, []]);
    const key = engine.legal(engine.observe(state as never)).find((l) => String(l.key).startsWith("endTurn"))!.key;
    expect(engine.step(state as never, key).ok).toBe(true);
  });

  it("goes on with three of its worms' meals, two symbols in each, where a build that kept the sum of all of them saved it", () => {
    const eaten = { spin: 5, grind: 1, hands: 0, flip: 2 };
    const state = opened(left(fight, (s) => {
      if (s.screen.screen !== "encounter") throw new Error("not in a fight");
      const line = s.screen.enc.mech!["line"] as Record<string, Json>;
      const { meals: _m, ...company } = line["company"] as Record<string, Json>;
      s.screen.enc.mech!["line"] = { ...line, company: { ...company, eaten } };
      s.run.mech = { ...s.run.mech, line: { bar: null, notches: {}, company: { ...company, eaten } } };
      return s;
    }));
    if (state.screen.screen !== "encounter") throw new Error("not in a fight");
    const kept = [state.run.mech!["line"], state.screen.enc.mech!["line"]].map((l) => (l as unknown as { company: { meals: { bar: unknown }[] } }).company.meals.map((m) => m.bar));
    const meals = [{ spin: 2, grind: 0, hands: 0, flip: 0 }, { spin: 2, grind: 0, hands: 0, flip: 0 }, { spin: 0, grind: 0, hands: 0, flip: 2 }];
    expect(kept).toEqual([meals, meals]);
    const key = engine.legal(engine.observe(state as never)).find((l) => String(l.key).startsWith("endTurn"))!.key;
    expect(engine.step(state as never, key).ok).toBe(true);
  });

  // Regression (2026-12-24, found by the builder of the Deep Pool): a meal kept by the eaten card's place in the deck threw "unknown card 1" at the first look, and the run was gone.
  it("goes on with its worms' meals where a build that kept them by the eaten card's place in the deck saved it", () => {
    const bar = { spin: 3, grind: 0, hands: 1, flip: 0 };
    const state = opened(left(fight, (s) => {
      if (s.screen.screen !== "encounter") throw new Error("not in a fight");
      const line = s.screen.enc.mech!["line"] as Record<string, Json>;
      const company = { ...(line["company"] as Record<string, Json>), meals: [{ card: 1, bar }] };
      s.screen.enc.mech!["line"] = { ...line, company };
      s.run.mech = { ...s.run.mech, line: { bar: null, notches: {}, company } };
      return s;
    }));
    if (state.screen.screen !== "encounter") throw new Error("not in a fight");
    for (const l of [state.run.mech!["line"], state.screen.enc.mech!["line"]]) expect((l as unknown as { company: { meals: unknown } }).company.meals).toEqual([{ card: null, bar }]);
    const key = engine.legal(engine.observe(state as never)).find((l) => String(l.key).startsWith("endTurn"))!.key;
    expect(engine.step(state as never, key).ok).toBe(true);
  });

  // Regression (2026-12-23, found by the harness's lead): a fight saved before the boards came was opened, and threw at the next trick she played.
  it("goes on to her next trick, in a fight saved before the boards came with nothing left to play", () => {
    const keysOf = (s: GameState): string[] => engine.legal(engine.observe(s as never)).map((l) => String(l.key));
    const after = (s: GameState, key: string): GameState => {
      const r = engine.step(s as never, key as never);
      if (!r.ok) throw new Error(r.reason);
      return r.state as GameState;
    };
    const did = (s: GameState): number => (s.screen.screen !== "encounter" ? 0 : Object.values((s.screen.enc.mech!["line"] as { did: Record<string, number> }).did).reduce((x, n) => x + n, 0));
    const play = (s: GameState): string | undefined => keysOf(s).find((k) => k.startsWith("play"));
    let spent = fight;
    for (let card = play(spent); card !== undefined; card = play(spent)) spent = after(spent, card);
    // As the build of midday on 2026-12-22 left one: her tricks in the fight are not counted. No action open now reads the count, so core has nothing to catch.
    const raw = JSON.parse(left(fight)) as { state: GameState; undo: unknown };
    raw.state = structuredClone({ ...spent, contentHash: "an-earlier-build" });
    raw.undo = null;
    if (raw.state.screen.screen !== "encounter") throw new Error("not in a fight");
    const { did: _d, didMost: _m, mostTricks: _t, refused: _r, ...line } = raw.state.screen.enc.mech!["line"] as Record<string, Json>;
    raw.state.screen.enc.mech!["line"] = line;
    let state = opened(JSON.stringify(raw));
    for (let i = 0; i < 100 && state.screen.screen === "encounter" && did(state) === 0; i++) {
      const keys = keysOf(state);
      state = after(state, play(state) ?? keys.find((k) => k.startsWith("endTurn")) ?? keys[0]!);
    }
    expect(did(state)).toBeGreaterThan(0);
  });

  // Regression (2026-12-23, found by a player's second run): a run on a board won on Hard could not be continued once the page was loaded again.
  it.each(engine.deals!.list.map((d) => [d.name, d.tuning] as const))("goes on after the page is loaded again on %s, by this build and by the next", (_, variant) => {
    const state = engine.newRun({ seed: 7, difficulty: "hard", variant } as never, engine.profiles.fresh) as GameState;
    const key = engine.legal(engine.observe(state as never))[0]!.key;
    const slot = { v: 2, game: "only-skating", schema: engine.schema, contentHash: engine.contentHash(variant), variant, state, profile: null, kept: null, rec: null, undo: null };
    for (const s of [slot, { ...slot, contentHash: "an-earlier-build", state: { ...state, contentHash: "an-earlier-build" } }]) {
      const back = opened(JSON.stringify(s));
      expect([engine.variantOf(back as never), engine.step(back as never, key).ok]).toEqual([variant, true]);
    }
  });

  it("is refused, and not half opened, when it holds a card this build has not", () => {
    const gone = left(fresh, (s) => ({ ...s, run: { ...s.run, deck: Object.fromEntries(Object.entries(s.run.deck).map(([k, c]) => [k, { ...c, card: "gone" }])) as never } }));
    expect(openEnvelope(gone, now).kind).toBe("stale");
  });
});
