// A card laid this turn, moved by hand (laid.tsx). The owner, 2026-12-22: a card laid on a game's board is moved by hand,
// and held off the board it goes back to the hand. Regression (a player's look, 2026-12-22): dragged to another carriage it
// did nothing and said nothing. Run from yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/laid.test.tsx --maxWorkers 2

import { describe, expect, it } from "vitest";
import { seed } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { startState } from "../../content/starts.ts";
import { aheadWith } from "../ahead.tsx";
import { client } from "../index.tsx";
import type { LaidPlace, LaidTo } from "../laid.tsx";
import { laidAct, laidHeld, laidTo } from "../laid.tsx";
import type { LtState } from "../shape.tsx";

const PLACES: readonly LaidPlace[] = [
  { flatcar: 3, rect: { x: 300, y: 80, w: 100, h: 90 }, free: false },
  { flatcar: 4, rect: { x: 400, y: 80, w: 100, h: 90 }, free: true },
  { flatcar: 5, rect: { x: 500, y: 80, w: 100, h: 90 }, free: false },
];
const laysOn = (s: LtState) => client.engine.observe(s).lays;
const press = (s: LtState, key: string): LtState => {
  const r = client.engine.step(s, key as never);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r.state;
};

describe("a laid card let go", () => {
  it("goes to the free carriage under it, stays where it was over its own or a full one, and goes back to the hand anywhere else", () => {
    expect(laidTo(PLACES, 450, 100)).toEqual({ to: "carriage", flatcar: 4 });
    for (const x of [350, 550]) expect(laidTo(PLACES, x, 100)).toEqual({ to: "back" });
    for (const [x, y] of [[450, 400], [450, 700], [50, 100]] as const) expect(laidTo(PLACES, x, y)).toEqual({ to: "hand" });
  });

  it("is laid there by one act the game takes, for the energy it had cost, and the page forecasts it so before it is let go", () => {
    const s: LtState = { inner: startState(game, "slag", seed(3)), seam: [] };
    const free = client.engine.legal(client.engine.observe(s)).flatMap(({ action: a }) => (a.t === "lay" ? [{ card: a.card, flatcar: a.flatcar }] : []));
    const [a, b] = free.filter((l) => l.card === free[0]!.card);
    const laid = press(s, `lay:${a!.card}@${a!.flatcar}`);
    const go = (to: LaidTo): LtState => {
      const act = laidAct(a!.card, to);
      return act === null ? laid : press(laid, act);
    };
    const moved = go({ to: "carriage", flatcar: b!.flatcar });
    const energy = (x: LtState) => client.engine.observe(x).fight!.energy;
    expect(laysOn(moved)).toEqual([{ card: a!.card, flatcar: b!.flatcar }]);
    expect(energy(moved)).toBe(energy(laid));
    expect(laysOn(go({ to: "hand" }))).toEqual([]);
    expect(energy(go({ to: "hand" }))).toBe(energy(s));
    expect(go({ to: "back" })).toBe(laid);
    // One act, so one press of UNDO puts it back where it stood.
    for (const to of [{ to: "carriage", flatcar: b!.flatcar }, { to: "hand" }] as const) {
      expect(aheadWith(client.engine.observe(laid).fight!, { lever: "end", ...laidHeld(a!.card, to)! })).toEqual(client.engine.observe(go(to)).fight!.end);
    }
  });
});
