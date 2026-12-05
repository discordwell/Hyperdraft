// The Floor's wild as the clip draws it (rule 29; ui-v2 D19): "+N wild" under
// the spend slots is a gain, so it is drawn only for the Floor's wilds that a
// step takes at the end of the turn. When no step takes them they are in the
// held or lost tray with the rest, and nothing else says the Floor gave
// anything.
//
// Regression (screen look 2, 2026-12-04, defect 9): on Big Sal's turn 4, with
// only his Defeat open, a staged lips and boot drew the lost tray (boot, lips
// and a wild, struck) and then "+1 wild": the Floor's wild that the struck
// wild was, so the tray read as a loss and then a gain. truth.test holds the
// drawn held and lost symbols to the end of turn but never the Floor's, and no
// reference state has a beat whose only open step is a Defeat. This plays the
// look's own game of Big Sal's office (its keys) and stages every legal spend
// at every state of it.

import { describe, expect, it } from "vitest";
import type { EventBlock, GameState, LogEntry } from "@yard/core";
import { observe, step } from "@yard/core";
import { referenceGame, referenceState } from "../../src/shared/hooks/reference.ts";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, frameAt, render } from "./helpers.ts";

/** The look's game of Big Sal's office (notes/screen-look-2-tools/keys-s.json), Talk terms filled on turn 1. */
const LOOK_SAL = ["play:1:e1", "play:10:e1", "play:9", "endTurn:7,8", "play:2:e1", "play:4", "play:12:e2", "endTurn:6", "play:8", "play:5:e2", "play:12:e4", "endTurn:9,13", "play:2:e4", "play:3", "play:4", "endTurn:", "play:1:e3", "play:12:e3", "play:10:e3", "endTurn:", "play:11:e3"];

const isBlock = (x: LogEntry): x is EventBlock => "block" in x && "children" in x;
const flat = (entries: readonly LogEntry[]): LogEntry[] => entries.flatMap((x) => (isBlock(x) ? flat(x.children) : [x]));

/** The Floor's wilds a step took at the end of the turn: the symbols placed after the `floor` event, before any is held or lost. */
function floorLanded(events: readonly EventBlock[]): { readonly gave: number; readonly landed: number } {
  let gave = 0;
  let landed = 0;
  let after = false;
  for (const x of flat(events)) {
    if (isBlock(x)) continue;
    if (x.e === "floor") {
      gave += x.wilds;
      after = true;
    } else if (after && x.e === "placed") landed += x.n;
    else if (after && (x.e === "symbolsLost" || x.e === "held" || x.e === "turnStarted")) after = false;
  }
  return { gave, landed: Math.min(gave, landed) };
}

describe("the Floor's wild is drawn as a gain only when a step takes it", () => {
  it("over every legal spend at every state of the look's game of Big Sal's office", async () => {
    await assets();
    const game = referenceGame("v2-sal");
    let state: GameState = referenceState("v2-sal");
    let gaveAndLost = 0;
    let gaveAndLanded = 0;
    const bad: string[] = [];
    for (const key of ["", ...LOOK_SAL]) {
      if (key !== "") {
        const l = observe(game, state).legal.find((x) => x.key === key)!;
        const r = step(game, state, l.action, { events: false });
        if (!r.ok) throw new Error(`refused ${key}`);
        state = r.state;
      }
      const o = observe(game, state);
      if (o.screen.view !== "encounter" || o.screen.pending !== null) continue;
      const t = testStore();
      t.store.load(new Session(game, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
      t.clock.advance(400);
      for (const l of o.legal) {
        if (l.action.t !== "endTurn" || l.action.spend.length === 0) continue;
        t.store.setStaging(l.action.spend, l.action.optionalFirst);
        const markup = render(t.store, frameAt(1440, 900));
        const drawn = Number(/data-floor="(\d+)"/.exec(markup)?.[1] ?? 0);
        const r = step(game, state, l.action);
        if (!r.ok) throw new Error("refused");
        const f = floorLanded(r.events);
        if (f.gave > 0 && f.landed === 0) gaveAndLost++;
        if (f.landed > 0) gaveAndLanded++;
        if (drawn !== f.landed) bad.push(`after ${key || "nothing"}, ${l.key}: drawn +${drawn} wild, the Floor gave ${f.gave} and a step took ${f.landed}`);
      }
    }
    expect(bad.slice(0, 8)).toEqual([]);
    // The case the look met (the Floor's wild lost with the rest) and the plain one (it lands) are both among them.
    expect(gaveAndLost).toBeGreaterThan(0);
    expect(gaveAndLanded).toBeGreaterThan(0);
  }, 120_000);
});
