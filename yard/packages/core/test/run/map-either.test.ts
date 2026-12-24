// A stop that offers one thing or another (harness unit HR's not-built; ask beast T3-map-rules (2), the story's Rest room:
// rest or study, one or the other). Entering it waits on the player's choice before the next row: the board lists the
// stop's own actions, its off-duty ones, and no path on; the one taken does what a stop of that kind does.

import { describe, expect, it } from "vitest";
import type { Game, GameState, MapRules } from "../../src/index.ts";
import { legalActions, newRun, observe, seed, step } from "../../src/index.ts";
import { MAP, game } from "../../../../games/stub-map/content/index.ts";

/** The fixture's rests made a Rest room: rest or study, at the same weight, and every map holds one. */
const RULES: MapRules = { ...MAP, kinds: { ...MAP.kinds, rest: { does: { does: "either", of: ["rest", "study"] }, word: "Rest room", weight: 2 } } };
const rooms: Game = { ...game, content: { ...game.content, map: RULES } };

const act = (s: GameState, key: string): GameState => {
  const l = legalActions(rooms, s).find((x) => x.key === key);
  if (l === undefined) throw new Error(`${key} is not legal: ${legalActions(rooms, s).map((x) => x.key).join(" ")}`);
  const r = step(rooms, s, l.action, { events: false });
  if (!r.ok) throw new Error(`${key} refused`);
  return r.state;
};

/** A run walked to its first Rest room: the first row's fight won by a bare loop of first-listed actions, then a path to the room. */
function atRoom(n: number): GameState | null {
  let s = newRun(rooms, { seed: seed(n), difficulty: "regular" });
  for (let i = 0; i < 3000 && s.screen.screen !== "over"; i++) {
    const map = s.run.map;
    if (s.screen.screen === "board" && map !== undefined) {
      const next = legalActions(rooms, s).filter((l) => l.action.t === "travel");
      const room = next.find((l) => { const a = l.action; return a.t === "travel" && map.stops.find((x) => x.id === a.stop)?.kind === "rest"; });
      if (room !== undefined) return act(s, room.key);
    }
    s = act(s, legalActions(rooms, s)[0]!.key);
  }
  return null;
}

describe("a stop of rest or study, one or the other", () => {
  const states = [1, 2, 3, 4, 5, 6, 7, 8].map(atRoom).filter((s): s is GameState => s !== null);

  it("is met on the fixture's maps", () => {
    expect(states.length).toBeGreaterThan(0);
  });

  it("waits on the choice: the board lists its two actions and no path on, and the map shows no next stop, only those open after", () => {
    for (const s of states) {
      expect(s.screen.screen).toBe("board");
      expect(legalActions(rooms, s).map((l) => l.key).filter((k) => !k.startsWith("mech:"))).toEqual(["offDuty:rest", "offDuty:study"]);
      const { next, after, at, stops, paths } = observe(rooms, s).run.map!, here = stops.find((x) => x.id === at)!;
      expect(next).toEqual([]);
      expect(after).toEqual(stops.filter((x) => x.row === here.row + 1 && paths.some(([a, b]) => a === at && b === x.id)).map((x) => x.id));
      expect(after).not.toHaveLength(0);
    }
  });

  it("the choice made, the ways on are the ones it showed", () => {
    for (const s of states) {
      const { after } = observe(rooms, s).run.map!, on = act(s, "offDuty:rest");
      if (on.screen.screen !== "board") continue;
      const { next, after: none } = observe(rooms, on).run.map!;
      expect([next, none]).toEqual([after, undefined]);
    }
  });

  it("rest heals and the run goes on to the next row; study opens the study screen", () => {
    const s = { ...states[0]!, run: { ...states[0]!.run, hp: 10 } };
    const rested = act(s, "offDuty:rest");
    expect(rested.run.hp).toBeGreaterThan(10);
    // The day ends and the next row's starts: a path on is listed, or the one way on is gone straight on along.
    expect(rested.run.day).toBe(s.run.day + 1);
    if (rested.screen.screen === "board") expect(legalActions(rooms, rested).some((l) => l.action.t === "travel")).toBe(true);
    else expect(rested.run.map!.at).not.toBe(s.run.map!.at);
    const studied = act(states[0]!, "offDuty:study");
    expect(studied.screen.screen).toBe("study");
  });

  it("the map says what it offers before it is reached, both ways", () => {
    const s = newRun(rooms, { seed: seed(1), difficulty: "regular" });
    const room = observe(rooms, s).run.map!.stops.find((x) => x.kind === "rest");
    if (room === undefined) return;
    expect((room as { says?: string }).says).toMatch(/^heal \d+ at most, or make \d+ cards? better$/);
  });
});
