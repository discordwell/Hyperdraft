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
// reference state has a beat whose only open step is a Defeat. This plays a
// game of Big Sal's office to past the ledger (test/encounter/sal-game.ts: the
// look's own keys stopped replaying under the retuning) and stages every legal
// spend at every state of it.

import { describe, expect, it } from "vitest";
import type { EventBlock, LogEntry } from "@yard/core";
import { observe, parseSpendPayload, step } from "@yard/core";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, frameAt, render } from "./helpers.ts";
import { salSpendGame } from "./sal-game.ts";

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
  it("over every legal spend at every state of a game of Big Sal's office, the ledger read and his Defeat alone open", async () => {
    await assets();
    const { game, states } = salSpendGame();
    let gaveAndLost = 0;
    let gaveAndLanded = 0;
    const bad: string[] = [];
    for (const [i, state] of states.entries()) {
      const key = `turn ${i + 1}`;
      const o = observe(game, state);
      if (o.screen.view !== "encounter" || o.screen.pending !== null) continue;
      const t = testStore();
      t.store.load(new Session(game, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
      t.clock.advance(400);
      for (const l of o.legal) {
        if (l.action.t !== "endTurn" || parseSpendPayload(l.action.payload)!.spend.length === 0) continue;
        t.store.setStaging(parseSpendPayload(l.action.payload)!.spend, parseSpendPayload(l.action.payload)!.optionalFirst);
        const markup = render(t.store, frameAt(1440, 900));
        const drawn = Number(/data-floor="(\d+)"/.exec(markup)?.[1] ?? 0);
        const r = step(game, state, l.action);
        if (!r.ok) throw new Error("refused");
        const f = floorLanded(r.events);
        if (f.gave > 0 && f.landed === 0) gaveAndLost++;
        if (f.landed > 0) gaveAndLanded++;
        if (drawn !== f.landed) bad.push(`at ${key}, ${l.key}: drawn +${drawn} wild, the Floor gave ${f.gave} and a step took ${f.landed}`);
      }
    }
    expect(bad.slice(0, 8)).toEqual([]);
    // The case the look met (the Floor's wild lost with the rest) and the plain one (it lands) are both among them.
    expect(gaveAndLost).toBeGreaterThan(0);
    expect(gaveAndLanded).toBeGreaterThan(0);
  }, 120_000);
});
