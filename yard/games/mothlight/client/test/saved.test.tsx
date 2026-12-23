// A run saved by one build and opened by the next (packages/shell/src/game.ts `openEnvelope`). Regression (2026-12-22):
// every new build refused the run its player was in the middle of, and the first step of a new run was written over it.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { openEnvelope } from "../../../../packages/shell/src/game.ts";
import { expectOf } from "../../../../packages/shell/src/session/session.ts";
import client from "../index.tsx";
import type { Shape } from "../engine.tsx";

const { engine } = client;
const now = expectOf<Shape>(client);

/** A fight one card old, its first card still there to undo, as a build with other content left it. */
function left(change: (s: GameState) => void = () => {}): { readonly slot: string; readonly state: GameState; readonly uid: string } {
  const press = (s: GameState, what: RegExp) => {
    const r = engine.step(s, engine.legal(engine.observe(s)).find((l) => what.test(l.key))!.key);
    if (!r.ok) throw new Error(r.reason);
    return r.state;
  };
  const fight = [/^takeRelic:/, /^travel/].reduce(press, engine.newRun({ seed: 7, difficulty: "hard", variant: null }, engine.profiles.fresh));
  const key = engine.legal(engine.observe(fight)).find((l) => /^play:/.test(l.key))!.key;
  const old = (s: GameState): GameState => { const o = { ...structuredClone(s), contentHash: "an-earlier-build" }; change(o); return o; };
  const state = old(press(fight, new RegExp(`^${key}$`)));
  return { state, uid: key, slot: JSON.stringify({ v: 2, game: client.ns, schema: engine.schema, contentHash: "an-earlier-build", variant: null, state, profile: null, kept: null, rec: null, undo: { base: old(fight), keys: [key] } }) };
}

describe("a run an earlier build saved", () => {
  it("goes on where it stands, in the middle of a fight, with its undo", () => {
    const was = left(), o = openEnvelope<Shape>(was.slot, now);
    if (o.kind !== "ok") throw new Error(o.kind);
    expect(o.envelope.state.run).toEqual(was.state.run);
    expect(o.envelope.undo?.keys).toEqual([was.uid]);
    expect(engine.step(o.envelope.state, "endTurn:" as never).ok).toBe(true);
  });

  // A fight saved on the morning of that day kept no line of who comes next, and was refused.
  it("goes on where a module has come to keep more of a fight since", () => {
    const o = openEnvelope<Shape>(left((s) => {
      const { mech } = (s.screen as { enc: { mech: Record<string, Record<string, unknown>> } }).enc;
      for (const key of ["next", "rising", "righted"]) delete mech["foes"]![key];
    }).slot, now);
    if (o.kind !== "ok") throw new Error(o.kind);
    expect(engine.step(o.envelope.state, "endTurn:" as never).ok).toBe(true);
  });

  // Money became buttons on 2026-12-23, ten gold to one.
  it("changes its gold for buttons once, and keeps buttons as they are", () => {
    const opened = (change: (s: GameState) => void) => {
      const o = openEnvelope<Shape>(left(change).slot, now);
      if (o.kind !== "ok") throw new Error(o.kind);
      return o.envelope.state.run;
    };
    const gold = opened((s) => { s.run.gold = 102; delete (s.run.mech!["wick"] as Record<string, unknown>)["money"]; });
    expect([gold.gold, (gold.mech!["wick"] as { money?: string }).money]).toEqual([11, "buttons"]);
    expect(opened((s) => { s.run.gold = 12; }).gold).toBe(12);
  });

  // Regression (a stranger, 2026-12-23): "I closed the page with 9 buttons and came back to 1, in the same fight." A won fight
  // dropped the mark that a run is paid in buttons, and from then on each opening took its money for gold.
  it("has the same money after a won fight, however often it is opened", () => {
    let { state: s } = left((x) => { for (const e of (x.screen as { enc: { enemies: { hp: number }[] } }).enc.enemies) e.hp = 1; });
    for (let k = 0; k < 40 && s.screen.screen === "encounter"; k++) {
      const legal = engine.legal(engine.observe(s)), r = engine.step(s, (legal.find((l) => /^play:.*:e/.test(l.key)) ?? legal.find((l) => /^endTurn/.test(l.key)) ?? legal[0]!).key);
      if (!r.ok) throw new Error(r.reason);
      s = r.state;
    }
    expect([s.screen.screen, s.run.hp > 0]).toEqual(["reward", true]);
    const slot = { v: 2, game: client.ns, schema: engine.schema, contentHash: "an-earlier-build", variant: null, profile: null, kept: null, rec: null, undo: null };
    const opened = (state: GameState): GameState => {
      const o = openEnvelope<Shape>(JSON.stringify({ ...slot, state: { ...structuredClone(state), contentHash: "an-earlier-build" } }), now);
      if (o.kind !== "ok") throw new Error(o.kind);
      return o.envelope.state;
    };
    (s.run as { gold: number }).gold = 102;
    expect(opened(s).run.gold).toBe(102);
    // One the fault has already been at: few buttons, and no mark.
    (s.run as { gold: number }).gold = 9;
    delete (s.run.mech!["wick"] as Record<string, unknown>)["money"];
    expect(opened(opened(s)).run.gold).toBe(9);
  });

  it("is refused, and not half opened, when it holds a card the game has not", () => {
    const { slot } = left((s) => { for (const c of Object.values(s.run.deck)) (c as { card: string }).card = "gone"; });
    expect(openEnvelope<Shape>(slot, now).kind).toBe("stale");
  });
});
