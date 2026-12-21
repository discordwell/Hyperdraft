// An undo goes through the steps a game says it passes (Engine.undoPasses; session.ts `undo`). Regression (Pelagic's
// undo, 2026-12-21): a follower's order is two steps there, its ring opened and the order given, so one Undo took back
// the order and left the ring open, and a second press shut it: two presses for each order a player gave. A press now
// takes back the step the player made, with the passing steps above and under it, and names that step.

import { describe, expect, it } from "vitest";
import type { Engine } from "../src/game.ts";
import { Session } from "../src/session/session.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { engine } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";

/** The fixture with a draw (`draw`, which the fixture takes back when it shows nothing) as a step undo passes. */
function sessionWith(passes: (key: string) => boolean): Session<TinyShape> {
  const e: Engine<TinyShape> = { ...engine, undoable: (a, log) => a.t === "draw" || engine.undoable(a, log), undoPasses: passes };
  return Session.newRun({ ...tiny, engine: e }, { seed: 3, difficulty: "regular", variant: null }, { mode: "fixture", store: null, profile: engine.profiles.fresh });
}

const plays = (s: Session<TinyShape>): string[] => s.legal().flatMap((l) => (l.key.startsWith("play:") ? [l.key] : []));

describe("an undo through the steps a game passes", () => {
  it("takes back one step the player made with the passing steps above and under it, and names it", () => {
    const s = sessionWith((k) => k === "draw");
    const start = JSON.stringify(s.obs());
    const play = plays(s)[0]!;
    // draw (passes), a play (the step), draw (passes): one press goes back to the start.
    for (const k of ["draw", play, "draw"]) expect(s.act(k).ok).toBe(true);
    expect(s.undoDepth()).toBe(3);
    expect(s.undoKey()).toBe(play);
    expect(s.undo()).toBe(true);
    expect(s.undoDepth()).toBe(0);
    expect(JSON.stringify(s.obs())).toBe(start);
  });

  it("stops at the step under: two plays are two presses", () => {
    const s = sessionWith((k) => k === "draw");
    const [a, b] = plays(s);
    for (const k of [a!, "draw", b!]) expect(s.act(k).ok).toBe(true);
    const afterA = (() => {
      const t = sessionWith((k) => k === "draw");
      t.act(a!);
      return JSON.stringify(t.obs());
    })();
    expect(s.undoKey()).toBe(b);
    expect(s.undo()).toBe(true);
    // The draw under b passes too: the page stands as it did after a.
    expect(JSON.stringify(s.obs())).toBe(afterA);
    expect(s.undoKey()).toBe(a);
    expect(s.undo()).toBe(true);
    expect(s.undoDepth()).toBe(0);
  });

  it("takes back passing steps alone where no step is under them", () => {
    const s = sessionWith((k) => k === "draw");
    const start = JSON.stringify(s.obs());
    expect(s.act("draw").ok).toBe(true);
    expect(s.undoKey()).toBe("draw");
    expect(s.undo()).toBe(true);
    expect(JSON.stringify(s.obs())).toBe(start);
  });

  it("is one step a press for a game that passes none", () => {
    const s = sessionWith(() => false);
    const [a] = plays(s);
    for (const k of ["draw", a!]) expect(s.act(k).ok).toBe(true);
    expect(s.undo()).toBe(true);
    expect(s.undoDepth()).toBe(1);
  });
});
