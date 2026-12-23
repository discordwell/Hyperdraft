// The lessons before a new player's first run (lesson.ts): every way through each position, to the end of its turns, by the
// game's own rules. The asked act solves it and nothing else does, and every way that is over says what came of it.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalActions } from "../../../../packages/core/src/index.ts";
import type { LessonSeen } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { fightIn, lessons, press } from "../lesson.ts";
import client from "../index.tsx";
import type { Shape, SkateObs } from "../shape.tsx";

type Way = { readonly did: string; readonly state: GameState; readonly good: boolean; readonly says: string };

const lesson = (id: string) => lessons.find((l) => l.id === id)!;
const seenOf = (from: GameState, now: GameState): LessonSeen<Shape> => ({ from: client.engine.observe(from) as SkateObs, obs: client.engine.observe(now) as SkateObs, input: "mouse" });

/** Every way through a lesson: what is done, in cards' names and ends of the turn, until something has come of it. */
function ways(id: string): Way[] {
  const l = lesson(id), from = l.state(), out: Way[] = [];
  const go = (s: GameState, did: readonly string[]): void => {
    const came = l.came(seenOf(from, s));
    if (came !== null) return void out.push({ did: did.join(", "), state: s, ...came });
    const seen = new Set<string>();
    for (const a of legalActions(game, s)) {
      const word = a.action.t === "play" ? (s.run.deck[a.action.card]!.card as string) : a.key.replace("endTurn:", "");
      if (!seen.has(word)) go(press(s, a.key), [...did, word]);
      seen.add(word);
    }
  };
  go(from, []);
  return out;
}
const solve = (id: string): string[] => ways(id).filter((w) => w.good).map((w) => w.did);

describe("the lessons", () => {
  it("are solved by the asked act and by no other", () => {
    expect(solve("line")).toEqual(["ollie_flip"]);
    expect(solve("mix")).toEqual(["ollie_180"]);
    // Whichever of the two she lands on goes down; riding on leaves both.
    expect(solve("land")).toEqual(["land:1", "land:2"]);
    expect(solve("ride")).toEqual(["ride, ollie_flip, ollie_180, land:1", "ride, ollie_180, ollie_flip, land:1"]);
    // The card that adds to the line and blocks is the one: the bigger trick leaves the blow, and the bigger Block leaves both of them up.
    expect(solve("block")).toEqual(["boneless, land:1"]);
    expect(solve("spot")).toEqual(["ride"]);
  });

  it("never win the fight, and always have a wrong way that says what it did", () => {
    for (const l of lessons) {
      const all = ways(l.id);
      expect(all.filter((w) => !w.good).length, l.id).toBeGreaterThan(0);
      for (const w of all) expect([w.state.screen.screen, w.says.length > 0], `${l.id}: ${w.did}`).toEqual(["encounter", true]);
    }
  });

  it("say the position's own numbers", () => {
    const ride = ways("ride").find((w) => w.good)!;
    expect(lesson("ride").asks(seenOf(lesson("ride").state(), lesson("ride").state())).says).toBe("He has 45 left, and this only hits for 20. RIDE ON: the line stays.");
    expect(ride.says).toBe("49 in one line. Landed twice, it's only 40.");
    expect(ways("mix").find((w) => w.good)!.says).toBe("A flip and a spin hit for 20. Two flips are only 15.");
  });

  it("offer nothing but what they need", () => {
    for (const l of lessons) expect(fightIn(l.state()).piles.hand.length, l.id).toBeLessThanOrEqual(3);
    for (const w of lessons.flatMap((l) => ways(l.id))) expect(w.says.split(/\s+/).length, w.says).toBeLessThanOrEqual(16);
  });
});
