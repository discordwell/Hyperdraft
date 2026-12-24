// What one press of undo takes back, as the game says it (Engine.undoSpan; session.ts `undo`), and its name.
// Regression (2026-12-21): in a game whose follower's order is two steps, its ring opened and the order given, one Undo
// took back the order and left the ring open, and a second press shut it: two presses for each order a player gave.

import { describe, expect, it } from "vitest";
import type { ActionKey, Engine } from "../src/game.ts";
import { Session } from "../src/session/session.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { engine } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";

type Span = NonNullable<Engine<TinyShape>["undoSpan"]>;

/** The fixture with a draw (`draw`, which the fixture takes back when it shows nothing) as a step the game's undo may go past. */
function sessionWith(undoSpan?: Span): Session<TinyShape> {
  const e: Engine<TinyShape> = { ...engine, undoable: (a, log, before) => a.t === "draw" || engine.undoable(a, log, before), ...(undoSpan === undefined ? {} : { undoSpan }) };
  return Session.newRun({ ...tiny, engine: e }, { seed: 3, difficulty: "regular", variant: null }, { mode: "fixture", store: null, profile: engine.profiles.fresh });
}

/** The step the player made under any draws on top, and the draws just under it. */
const pastDraws: Span = (keys) => {
  const draw = (k: ActionKey | undefined): boolean => k === "draw";
  let named = keys.length - 1;
  while (named > 0 && draw(keys[named])) named--;
  let from = named;
  while (from > 0 && draw(keys[from - 1])) from--;
  return { steps: keys.length - from, named };
};

const plays = (s: Session<TinyShape>): string[] => s.legal().flatMap((l) => (l.key.startsWith("play:") ? [l.key] : []));

describe("one press of undo", () => {
  it("takes back as many steps as the game says, and is named by the one it says", () => {
    const s = sessionWith(pastDraws);
    const start = JSON.stringify(s.obs());
    const play = plays(s)[0]!;
    for (const k of ["draw", play, "draw"]) expect(s.act(k).ok).toBe(true);
    expect(s.undoDepth()).toBe(3);
    expect(s.undoKey()).toBe(play);
    expect(s.undo()).toBe(true);
    expect(s.undoDepth()).toBe(0);
    expect(JSON.stringify(s.obs())).toBe(start);
  });

  it("stops at the step under: two plays are two presses", () => {
    const s = sessionWith(pastDraws);
    const [a, b] = plays(s);
    for (const k of [a!, "draw", b!]) expect(s.act(k).ok).toBe(true);
    const t = sessionWith(pastDraws);
    t.act(a!);
    expect(s.undoKey()).toBe(b);
    expect(s.undo()).toBe(true);
    expect(JSON.stringify(s.obs())).toBe(JSON.stringify(t.obs()));
    expect(s.undoKey()).toBe(a);
    expect(s.undo()).toBe(true);
    expect(s.undoDepth()).toBe(0);
  });

  it("is the newest step alone for a game that says nothing", () => {
    const s = sessionWith();
    const [a] = plays(s);
    for (const k of ["draw", a!]) expect(s.act(k).ok).toBe(true);
    expect(s.undoKey()).toBe(a);
    expect(s.undo()).toBe(true);
    expect(s.undoDepth()).toBe(1);
  });

  it("is named as the page the step was taken on named it", () => {
    // Regression (Pelagic's undo check, 2026-12-21): named on the page after it, a card played had left the hand, and the
    // name was the key.
    const s = sessionWith();
    const before = s.obs();
    const [a] = plays(s);
    expect(s.act(a!).ok).toBe(true);
    expect(s.undoName()).toBe(engine.name(before, a as ActionKey));
  });
});
