// SCP-939 (mechanics/cage/foes/scp_939.ts): it bites him once for each Loud card he plays in a turn, and not at all after a
// turn without one.

import { describe, expect, it } from "vitest";
import { observe } from "../../../../packages/core/src/index.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, moveOf, playIn } from "../helpers/foe-fight.ts";

/** The bites its sign says: how many, and what each would take, said before there is one. */
function bites(f: FoeFight): readonly [number, number] {
  const { screen } = observe(f.game, f.s);
  const part = screen.view === "encounter" ? screen.enemies[0]!.intent!.parts[0] : undefined;
  if (part?.part !== "hit") throw new Error("it shows no bite");
  return [part.hits, part.perHit];
}
const lost = (f: FoeFight): number => asShown(f).lost;
const [LOUD, QUIET, AGAIN] = [0, 1, 2];

describe("SCP-939", () => {
  const f = foeFight(["scp_939"], ["surprise", "put_up_bars", "surprise"], { pile: ["duck", "duck", "duck", "duck", "duck"] });

  it("counts a bite for each Loud card as it is played, and none for a quiet one", () => {
    const each = bites(f)[1];
    expect(each).toBeGreaterThan(0);
    const [quiet, once] = [playIn(f, QUIET), playIn(f, LOUD, 0)];
    const twice = playIn(once, AGAIN, 0);
    expect([f, quiet, once, twice].map(bites)).toEqual([[0, each], [0, each], [1, each], [2, each]]);
    expect([f, quiet, once, twice].map(lost)).toEqual([0, 0, each, 2 * each]);
    expect(moveOf(twice, 0)).toBe(`Follow Your Voice ${each}x2 (once for each Loud card you play this turn)`);
  });

  it("starts from none again the turn after", () => {
    const next = asShown(playIn(f, LOUD, 0)).after;
    expect([bites(next)[0], lost(next)]).toEqual([0, 0]);
  });

  it("does not hear a card whose noise Indoor Voice takes away", () => {
    const g = playIn(foeFight(["scp_939"], ["surprise", "jump_scare"], { trophies: ["indoor"] }), LOUD, 0);
    expect([bites(g)[0], bites(playIn(g, 1, 0))[0]]).toEqual([0, 1]);
  });

  it("bites as often on Hard, and as hard", () => {
    const g = foeFight(["scp_939"], ["surprise"], { hard: true, room: "boss_939" });
    expect(bites(playIn(g, 0, 0))).toEqual([1, bites(f)[1]]);
  });

  it("hears him from inside the cage, and bites for it if the cage bursts", () => {
    const g = foeFight([{ key: "scp_939", in: true }], ["hello"], { bars: 4 });
    const heard = playIn(g, 0);
    expect([bites(g)[0], bites(heard)[0]]).toEqual([0, 1]);
    expect(asShown(heard).lost).toBeGreaterThan(asShown(g).lost);
  });
});
