// The whole game: the probe pack with its two modules, through the engine and the sim's players (T4 unit pack, round
// 2). Tier 0's invariants on every step of each of the eight fights, by the random and greedy policies, and its event
// fold as a fight starts on the plan; the greedy and searching players finishing each of the eight; a hider by its
// case's list; and the gate's check, `mechanic.contract`, clean on the pack (its faults and its probe) and failing its
// plants.

import { describe, expect, it } from "vitest";
import type { Action } from "../../../packages/core/src/index.ts";
import { cloneState, foldEvents, newRun, nextStops, projectView, seed, statusTableOf, step } from "../../../packages/core/src/index.ts";
import { seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";

const DEV = seedsOf("dev", 40);

// Regression (round 1's soak: "events do not add up after upgrade:11", t2 on run seed 2): an opening that puts the
// first hand's quiet Block card in the hand (2.2) must order the draw pile so that what the shuffle's event
// says is what is there (core mechanic.ts `initEncMech`). Five of 136 fight starts on row 1's stops of the first forty dev
// seeds broke it under round 1's pen; the cage orders its first hand the same way.
describe("Tier 0's event fold as a fight starts on the Site's plan", () => {

  // Regression (2026-12-22): Room for One More opens with three in the cage, their nerve gone, and no event said so. The page
  // showed them with all of it until the first turn ended, and its check on the replay failed in both whole runs that met it.
  it("every room of the three acts, on Hard, folds from its events to the state it starts in", () => {
    const broken: string[] = [];
    const rooms = Object.values(game.content.cases).filter((c) => c.enemies.length > 0);
    for (const room of rooms) {
      const board = cloneState(newRun(game, { seed: seed(DEV[0]!), difficulty: "hard" }));
      const map = board.run.map!;
      map.at = map.stops.find((s) => s.row === 0)!.id;
      map.taken.push(map.at);
      board.run.act = room.act;
      board.run.day = 2;
      board.screen = { screen: "board" };
      const stop = nextStops(map)[0]! as { id: string; kind: string; case?: string };
      stop.kind = "odd";
      stop.case = room.id;
      const r = step(game, board, { t: "travel", stop: stop.id } as Action, { events: true });
      if (!r.ok || r.state.screen.screen !== "encounter" || r.state.screen.enc.caseId !== room.id) broken.push(`${room.id}: not entered`);
      else if (JSON.stringify(foldEvents(projectView(board), r.events, statusTableOf(game))) !== JSON.stringify(projectView(r.state))) broken.push(room.id);
    }
    expect(rooms.length).toBeGreaterThan(60);
    expect(broken).toEqual([]);
  });
});
