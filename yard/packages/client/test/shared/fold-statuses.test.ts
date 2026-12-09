// X4c (ask T4-fold-client): core's foldEvents takes the game's status table, and the client's timeline folded without
// it, so for a game with statuses of its own a fight's start and every foe that came in showed the classic four. The
// store gives the timeline its game's table; the first game's is the classic four's ids, so its replays are unchanged.

import { describe, expect, it } from "vitest";
import type { EventBlock, StatusTable, View } from "@yard/core";
import { caseId, enemyId, enemyUid, foldEvents, stepKey } from "@yard/core";
import { noir } from "@yard/content-noir";
import { Store } from "../../src/shared/app/store.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { Timeline } from "../../src/shared/timeline/timeline.ts";

const OWN: StatusTable = [{ id: "rise", behaviour: "hitBonus", ticks: "never", name: "Rise" }];

const EVENTS: readonly EventBlock[] = [
  {
    block: "play",
    label: "",
    children: [
      { e: "encounterStarted", case: caseId("x"), beats: [], meter: null, augie: stepKey("start"), opening: null },
      { e: "arrived", enemy: enemyUid(3), def: enemyId("x"), hp: 10, cast: null, from: null },
    ],
  },
];
const BOARD: View = { hp: 60, gold: 0, deck: [], encounter: null };

/** Plays the fight's start and an arrival through `timeline` to its end (strict: a fold that differs throws). */
function replayed(timeline: Timeline): View {
  timeline.speed = "instant";
  timeline.reset(BOARD);
  timeline.play({ events: EVENTS, expected: foldEvents(BOARD, EVENTS, OWN), kind: "other" });
  return timeline.view();
}

describe("the client's fold of a game with a status of its own", () => {
  it("the timeline holds the game's status at a fight's start and on a foe coming in, not the classic four", () => {
    const v = replayed(new Timeline(new ManualClock(), BOARD, { strict: true, statuses: OWN }));
    expect(v.encounter?.statuses).toEqual({ rise: 0 });
    expect(v.encounter?.enemies.map((e) => e.statuses)).toEqual([{ rise: 0 }]);
  });

  it("the store gives its timeline the game's table", () => {
    const store = new Store({ game: { ...noir, statuses: OWN }, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1 });
    expect(replayed(store.timeline).encounter?.statuses).toEqual({ rise: 0 });
  });
});
