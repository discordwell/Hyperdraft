// Ask beast T7-rest-seen: a rest at a stop with one way on went straight on, so the rest, the next day and the move
// into the next room were one step and the page opened on the next fight with no word of the rest. The step's heal
// before its fight began is kept, and stands over the page the run came to until it is pressed.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import type { Committed, GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import client from "../index.tsx";
import type { Model, Shape } from "../engine.tsx";
import type { BeastObs } from "../shape.tsx";
import { healedBefore, slice } from "../slice.tsx";

const heal = (n: number): GameEvent => ({ e: "hp", unit: { unit: "player" }, delta: n, after: 50 + n, cause: "heal" }) as GameEvent;
const started = { e: "encounterStarted" } as unknown as GameEvent;

describe("a rest the run went straight on from", () => {
  it("is what the step healed before its fight began, and nothing for a heal inside the fight or none", () => {
    expect(healedBefore([heal(12), started, heal(3)])).toBe(12);
    expect(healedBefore([{ block: "day", label: "", children: [heal(5), heal(2)] }, started])).toBe(7);
    expect(healedBefore([started, heal(3)])).toBeNull();
    expect(healedBefore([])).toBeNull();
  });

  it("stands over the fight the run came to, and goes when pressed", () => {
    const frame = client.frames.scripted(null).find((f) => f.tags.includes("page:fight") && f.save !== null)!;
    const fight: BeastObs = client.engine.observe(frame.save as never);
    const board = { ...fight, turn: null, screen: { view: "board" } } as unknown as BeastObs;
    const step = { key: "travel:x", action: { t: "travel", stop: "x" }, before: { ...board, legal: [] }, after: fight, shown: [heal(12), started], lines: [], ended: null } as unknown as Committed<Shape>;
    const local = slice.onStep!(step, slice.init());
    expect(local.rest).toEqual({ heal: 12 });
    const model: Model = { obs: fight, shown: fight, view: null, legal: [], aim: null, rest: local.rest, scene: 0, shell: {} as never };
    expect(client.views.over(model)?.name).toBe("rested");
    const seen = slice.update(local, { t: "restSeen" }, fight);
    expect(client.views.over({ ...model, rest: seen.rest })).toBeNull();
    // Regression (G2 r1 integrator, 2026-12-17): its control moves the game on, so it says so as the page contract marks
    // it; unmarked, the input loop's play spec pressed the end turn under it.
    const over = client.views.over(model)!;
    const b = boxFor({ w: 1024, h: 768 });
    if (!b.ok) throw new Error("no box");
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(over.view as never, { model, send: () => {}, box: b.box } as never)));
    expect(markup).toMatch(/<button[^>]*data-move-on="rest-seen"[^>]*data-control="go-on"|<button[^>]*data-control="go-on"[^>]*data-move-on="rest-seen"/);
  });
});
