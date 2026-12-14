// A way back from the fix list at a stop of one thing or another (ask only-skating T5-fix-back). At a Rest, choosing to
// fix a card opened the fix list whose only way out, "leave without fixing a card", left the Rest with neither a fix nor
// the rest: a player who opened it to look could not go back and rest (only-skating T5 r1, model-c run 1, at 49 of 70
// health before the Act 1 boss). Now, until a card is fixed, finishing goes back to the stop's choices; once one is,
// finishing ends the day as before. A study on a stop that offers only it, or off a map, is as before.

import { describe, expect, it } from "vitest";
import type { Game, GameState, MapRules } from "../../src/index.ts";
import { legalActions, newRun, observe, seed, step } from "../../src/index.ts";
import { MAP, game } from "../../../../games/stub-map/content/index.ts";

const RULES: MapRules = { ...MAP, kinds: { ...MAP.kinds, rest: { does: { does: "either", of: ["rest", "study"] }, word: "Rest room", weight: 2 } } };
const rooms: Game = { ...game, content: { ...game.content, map: RULES } };

const act = (g: Game, s: GameState, key: string): GameState => {
  const l = legalActions(g, s).find((x) => x.key === key);
  if (l === undefined) throw new Error(`${key} is not legal: ${legalActions(g, s).map((x) => x.key).join(" ")}`);
  const r = step(g, s, l.action, { events: false });
  if (!r.ok) throw new Error(`${key} refused`);
  return r.state;
};

function atRoom(g: Game, n: number): GameState | null {
  let s = newRun(g, { seed: seed(n), difficulty: "regular" });
  for (let i = 0; i < 3000 && s.screen.screen !== "over"; i++) {
    const map = s.run.map;
    if (s.screen.screen === "board" && map !== undefined) {
      const room = legalActions(g, s).find((l) => l.action.t === "travel" && map.stops.find((x) => x.id === (l.action as { stop: string }).stop)?.kind === "rest");
      if (room !== undefined) return act(g, s, room.key);
    }
    s = act(g, s, legalActions(g, s)[0]!.key);
  }
  return null;
}

describe("the fix list at a Rest that offers a rest or a fix", () => {
  const s = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => atRoom(rooms, n)).find((x): x is GameState => x !== null)!;

  it("goes back to the Rest's two choices while no card is fixed, the day not ended", () => {
    const studied = act(rooms, s, "offDuty:study");
    expect(studied.screen).toMatchObject({ screen: "study", back: true });
    expect(observe(rooms, studied).screen).toMatchObject({ view: "study", back: true });
    const back = act(rooms, studied, "finishStudy");
    expect(back.screen.screen).toBe("board");
    expect(back.run.day).toBe(s.run.day);
    expect(legalActions(rooms, back).map((l) => l.key).filter((k) => !k.startsWith("mech:"))).toEqual(["offDuty:rest", "offDuty:study"]);
    // The rest is still there to take.
    const hurt = { ...back, run: { ...back.run, hp: 10 } };
    expect(act(rooms, hurt, "offDuty:rest").run.hp).toBeGreaterThan(10);
  });

  it("once a card is fixed the choice is made: finishing ends the day, as before", () => {
    const studied = act(rooms, s, "offDuty:study");
    const fix = legalActions(rooms, studied).find((l) => l.action.t === "upgrade")!;
    const fixed = act(rooms, studied, fix.key);
    if (fixed.screen.screen !== "study") return; // the Study's last upgrade ended the day by itself
    expect(fixed.screen.back).toBeUndefined();
    const done = act(rooms, fixed, "finishStudy");
    expect(done.run.day).toBe(s.run.day + 1);
  });

  it("a study at a stop that offers only it ends the day on finishing, with no way back", () => {
    const studyOnly: Game = { ...game, content: { ...game.content, map: { ...MAP, kinds: { ...MAP.kinds, rest: { does: { does: "study" }, word: "Study", weight: 2 } } } } };
    const t = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => atRoom(studyOnly, n)).find((x): x is GameState => x !== null)!;
    expect(t.screen).toEqual({ screen: "study", left: expect.any(Number) });
    expect(act(studyOnly, t, "finishStudy").run.day).toBe(t.run.day + 1);
  });
});
