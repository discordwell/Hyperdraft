// A play is tried on a copy to say what it leaves each foe with (engine.tsx `triesOf`). A play that draws is not told: the
// page would show what the unseen pile holds before the card is played (the study of 2026-12-22, code/new-plain.md).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { Tried } from "../engine.tsx";
import { engine } from "../engine.tsx";
import { game } from "../../content/index.ts";

/** The run's first fight, with the pack's drawing card as the first card of the hand. */
function firstFight(): { readonly state: GameState; readonly drawing: number } {
  const card = Object.values(game.content.cards).find((c) => "base" in c && c.base.effect.some((op) => op.op === "draw"))!;
  let state = engine.newRun({ seed: 1, difficulty: "regular", variant: null }, engine.profiles.fresh);
  while (state.screen.screen !== "encounter") {
    const r = engine.step(state, engine.legal(engine.observe(state))[0]!.key);
    if (!r.ok) throw new Error(r.reason);
    state = r.state;
  }
  const copy = structuredClone(state) as GameState;
  if (copy.screen.screen !== "encounter") throw new Error("no fight");
  const uid = copy.screen.enc.piles.hand[0]!.uid;
  (copy.run.deck as Record<number, { card: string }>)[uid]!.card = card.id;
  return { state: copy, drawing: uid };
}

describe("what a play would do", () => {
  it("is told for every play but the one that draws", () => {
    const { state, drawing } = firstFight();
    const o = engine.observe(state) as Tried;
    const told = o.legal.flatMap((l) => (l.action.t === "play" ? [{ draws: (l.action.card as number) === drawing, told: o.tries?.[l.key as string] !== undefined }] : []));
    expect(told.some((x) => x.draws)).toBe(true);
    expect(told.length).toBeGreaterThan(1);
    for (const x of told) expect(x.told).toBe(!x.draws);
  });
});
