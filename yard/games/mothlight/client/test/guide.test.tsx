// The guide of a first fight (../guide.ts): the one energy saved, a line at a time, each gone when the player has done it.
// From yard/: node_modules/.bin/vitest run --config games/mothlight/client/vitest.config.ts test/guide.test.tsx

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { TutorialSeen } from "../../../../packages/shell/src/game.ts";
import { stepAt } from "../../../../packages/shell/src/wiki/Tutorial.tsx";
import { WICK_TUNING, flameOf } from "../../mechanics/wick.ts";
import { fight, play } from "../../test/table.ts";
import { engine } from "../engine.tsx";
import type { Shape } from "../engine.tsx";
import { tutorial } from "../guide.ts";
import { slice } from "../slice.tsx";

const seen = (s: GameState, key: string | null = null, before = s, aim: number | null = null) => ({ model: { aim }, obs: engine.observe(s), page: "fight", step: key === null ? null : { key, before: engine.observe(before) }, input: "mouse", again: false }) as unknown as TutorialSeen<Shape>;
/** The fight after these plays, and what the guide says then, having been at step `from`. */
function said(from: number, s: GameState, ...keys: string[]): { readonly s: GameState; readonly at: number; readonly id: string | null; readonly words: string } {
  let at = stepAt(tutorial, from, seen(s));
  for (const key of keys) { const before = s; s = play(s, key); at = stepAt(tutorial, at, seen(s, key, before)); }
  const now = seen(s, keys.at(-1) ?? null);
  const step = tutorial[at];
  return { s, at, id: step === undefined || !step.when!(now) ? null : step.id, words: step?.says(now) ?? "" };
}
const first = () => fight(["fold", "fold", "fold", "fold", "fold", "beam", "beam", "beam", "beam", "beam"], { room: "1_shore" });

describe("the first fight's guide", () => {
  it("says to stop at 1, then what the Flame does, then what a win on 1 does, and is gone", () => {
    const start = said(0, first());
    expect([start.id, start.words]).toEqual(["save", "Play cards until 1 energy is left."]);
    const two = said(start.at, start.s, "play:1");
    expect(two.words).toBe(start.words);
    const one = said(two.at, two.s, "play:2");
    expect([one.id, one.words]).toEqual(["save", "You have 1 energy left. End your turn now and the wick lights."]);
    const lit = said(one.at, one.s, "endTurn:");
    expect(lit.id).toBe("flame");
    expect(lit.words).toContain(`Every hit of your cards does ${WICK_TUNING.spark} more`);
    const hit = said(lit.at, lit.s, "play:6:e1");
    expect(hit.id).toBe("lantern");
    expect(hit.words).toContain(`${flameOf(1)} Flame`);
    expect(said(hit.at, hit.s, "endTurn:").id).toBeNull();
  });

  it("waits for a turn that ends on 1, and says why the wick stayed dark", () => {
    const none = said(0, first(), "play:1", "play:2", "play:3");
    expect(none.words).toBe("No energy is left, so the wick stays dark. Next turn, stop at 1.");
    const next = said(none.at, none.s, "endTurn:");
    expect([next.id, next.words]).toEqual(["save", "Play cards until 1 energy is left."]);
    expect(said(next.at, next.s, "play:6:e1", "play:7:e1", "endTurn:").id).toBe("flame");
  });

  it("is silent while a card is held", () => {
    expect(tutorial[0]!.when!(seen(first(), null, undefined, 1))).toBe(false);
  });

  // Regression (filmed 2026-12-23): the first words stood over the chart, and jumped about until the hand was dealt.
  it("is silent until the hand of a new fight or a new turn is dealt, and speaks on as a card is played", () => {
    const step = (s: GameState, key: string) => { const after = play(s, key); return { before: engine.observe(s), after: engine.observe(after), action: engine.legal(engine.observe(s)).find((l) => l.key === key)!.action, shown: [] } as unknown as Parameters<NonNullable<typeof slice.onStep>>[0]; };
    const s = first(), local = slice.init(), turned = slice.onStep!(step(s, "endTurn:"), local);
    const says = (waits: boolean) => { const now = seen(s); return tutorial[0]!.when!({ ...now, model: { ...now.model, waits } } as typeof now); };
    expect([says(true), says(false)]).toEqual([false, true]);
    expect([turned.waits, slice.onStep!(step(s, "play:1"), local).waits, slice.onSettle!(engine.observe(s), turned).waits]).toEqual([true, false, false]);
  });
});
