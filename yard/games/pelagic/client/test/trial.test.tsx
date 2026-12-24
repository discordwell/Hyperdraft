// Every boss opened by the page's address (trial.tsx): his fight, on Hard, with a run's own things before her.

import { describe, expect, it } from "vitest";
import { legalAction, step } from "../../../../packages/core/src/index.ts";
import { BOSS_STARTS, wayIn } from "../trial.tsx";
import { fightId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { FIGHTS } from "../../content/keys.ts";

const bosses = FIGHTS.filter((f) => f.tier === "boss");

describe("a boss opened by its name", () => {
  it("goes by names one can guess, each boss by one of its own", () => {
    expect(Object.keys(BOSS_STARTS)).toEqual(expect.arrayContaining(["broadbill", "gloves", "glim", "holdfast", "carmine"]));
    expect(Object.keys(BOSS_STARTS)).toHaveLength(bosses.length);
  });

  it("is that boss, on every deck she may come with", () => {
    const met = Object.values(BOSS_STARTS).map((start) =>
      [0, 1, 2].map((n) => {
        const { inner } = start(n);
        const into = legalAction(game, inner, wayIn(inner.run.map!.stops));
        const r = step(game, inner, into!.action, { events: false });
        if (!r.ok || r.state.screen.screen !== "encounter") throw new Error("no fight opened");
        expect([r.state.run.difficulty, r.state.screen.enc.piles.hand.length]).toEqual(["hard", 6]);
        return r.state.screen.enc.caseId;
      }),
    );
    expect(met).toEqual(bosses.map((f) => [0, 1, 2].map(() => fightId(f.key))));
  });
});
