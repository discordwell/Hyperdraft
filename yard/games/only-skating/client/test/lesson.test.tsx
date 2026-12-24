// The first lesson (lesson.ts): every way through each of its positions, by the game's own rules and with the orders the
// step leaves open. The asked act solves it and nothing else does, and every way that is over says what came of it.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalActions } from "../../../../packages/core/src/index.ts";
import type { Step } from "../../../../packages/shell/src/lesson/lead.ts";
import { opens, played, told } from "../../../../packages/shell/src/lesson/lead.ts";
import { game } from "../../content/index.ts";
import type { At } from "../lesson.ts";
import { lesson, press, steps } from "../lesson.ts";
import client from "../index.tsx";
import type { SkateObs } from "../shape.tsx";
import { mechOf } from "../shape.tsx";
import { encounterOf } from "../table.tsx";

const six = steps();
type Way = { readonly did: string; readonly good: boolean; readonly says: string };

/** Every way through a step: what is done, in cards' names and ends of the turn, until it is over. */
function ways(l: Step<At>): Way[] {
  const out: Way[] = [];
  const go = (s: GameState, did: readonly string[]): void => {
    const now = lesson.at(client.engine.observe(s) as SkateObs);
    // The fight is never over: the box would have nothing to say.
    if (now === null) throw new Error(`${did.join(", ")}: the fight is over`);
    if (played(l, now)) {
      const { text, good } = told(l, now);
      return void out.push({ did: did.join(", "), good: good!, says: text });
    }
    const seen = new Set<string>();
    for (const a of legalActions(game, s)) {
      const order = lesson.order(a.key as never);
      if (order === null || !opens(l, now, order)) continue;
      const word = a.action.t === "play" ? (s.run.deck[a.action.card]!.card as string) : order;
      if (!seen.has(word)) go(press(s, a.key), [...did, word]);
      seen.add(word);
    }
  };
  go(lesson.run(l.state) as GameState, []);
  return out;
}
const all = six.map(ways);
const solve = (i: number): string[] => all[i]!.filter((w) => w.good).map((w) => w.did);

describe("the lesson", () => {
  it("is solved by the asked act in each step, and by no other", () => {
    expect(solve(0)).toEqual(["ollie_flip"]);
    // Whichever of the two she lands on goes down.
    expect(solve(1)).toEqual(["ollie_180, land:1", "ollie_180, land:2"]);
    expect(solve(2)).toEqual(["end"]);
    expect(solve(3)).toEqual(["ollie_flip, ollie_180, land:1", "ollie_180, ollie_flip, land:1"]);
    // The card that adds to the line and blocks is the one: the bigger trick leaves the blow, and the bigger Block leaves both of them up.
    expect(solve(4)).toEqual(["boneless, land:1"]);
    expect(solve(5)).toEqual(["end"]);
    // The first cannot go wrong; the others can, by what they leave open.
    expect(all.map((w) => w.some((x) => !x.good))).toEqual([false, true, true, true, true, true]);
  });

  it("says what the rules did", () => {
    const say = (i: number, did: string): string => all[i]!.find((w) => w.did === did)!.says;
    expect(six.map((l) => told(l, l.state).text)).toEqual([
      "Click Ollie Flip, then the stage.",
      "One energy left. Play the one that drops somebody.",
      "He has 45 left, and this only hits for 20. RIDE ON: the line stays.",
      "Same two again.",
      "One energy. Drop the front one, and don't let the other one hurt me.",
      "Every place has a trick. Read this one's, then do it.",
    ]);
    expect(say(1, "ollie_180, land:1")).toBe("A flip and a spin hit for 20. Two flips are only 15.");
    expect(say(1, "ollie_flip, land:1")).toBe("Two flips are only 15. A flip and a spin hit for 20.");
    expect(say(3, "ollie_flip, ollie_180, land:1")).toBe("He's down. Landed twice, it's only 40.");
    expect(say(4, "ollie, land:1")).toBe("He's down, but the other one got me for 3.");
    // A plain card's damage goes on after the multiplier, and the step says so while both numbers stand on the page.
    const boneless = legalActions(game, lesson.run(six[4]!.state) as GameState).find((a) => a.action.t === "play" && (lesson.run(six[4]!.state) as GameState).run.deck[a.action.card]!.card === "boneless")!;
    const line = lesson.at(client.engine.observe(press(lesson.run(six[4]!.state) as GameState, boneless.key)) as SkateObs)!;
    expect(told(six[4]!, line).text).toBe("The white 4 isn't multiplied. LAND it on the front one.");
    expect(say(5, "land:1")).toBe("All three hit me, for 15.");
    // "One energy less", and the line up, after the ride.
    const next = encounterOf(six[3]!.state.obs)!;
    expect(next.energy).toBe(next.energyPerTurn - 1);
    expect(mechOf(six[3]!.state.obs)!.line.cards).toHaveLength(2);
    // And the flip that was on its bar is spent, while the spin it saved is still there.
    const bar = (i: number) => mechOf(six[i]!.state.obs)!.line.bar;
    expect([bar(2).flip, bar(2).spin, bar(3).flip, bar(3).spin]).toEqual([1, 1, 0, 1]);
  });
});
