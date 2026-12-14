// The fix list's way back, as the text game says it (ask only-skating T5-fix-back). Core keeps a way back to a Rest's
// choices until a card is fixed (StudyView.back); before the HY check the text game still said the list "ends now" with
// the finish action and named that action "finish training", so a player reading it took the way back for the end of
// the Rest, which is the very loss the ask reported.

import { describe, expect, it } from "vitest";
import type { Game, GameState, MapRules } from "@yard/core";
import { legalActions, newRun, observe, seed, step } from "@yard/core";
import { MAP, game } from "../../../games/stub-map/content/index.ts";
import { actionNames, renderObservation } from "../src/index.ts";

const rooms: Game = { ...game, content: { ...game.content, map: { ...MAP, kinds: { ...MAP.kinds, rest: { does: { does: "either", of: ["rest", "study"] }, word: "Rest room", weight: 2 } } } as MapRules } };

function act(g: Game, s: GameState, pick: (key: string, t: string) => boolean): GameState {
  const l = legalActions(g, s).find((x) => pick(x.key, x.action.t));
  if (l === undefined) throw new Error(`no such action: ${legalActions(g, s).map((x) => x.key).join(" ")}`);
  const r = step(g, s, l.action, { events: false });
  if (!r.ok) throw new Error("refused");
  return r.state;
}

function studying(g: Game): GameState {
  for (let n = 1; n <= 8; n++) {
    let s = newRun(g, { seed: seed(n), difficulty: "regular" });
    for (let i = 0; i < 3000 && s.screen.screen !== "over"; i++) {
      const map = s.run.map;
      if (s.screen.screen === "board" && map !== undefined) {
        const room = legalActions(g, s).find((l) => l.action.t === "travel" && map.stops.find((x) => x.id === (l.action as { stop: string }).stop)?.kind === "rest");
        if (room !== undefined) {
          const at = act(g, s, (k) => k === room.key);
          return act(g, at, (k) => k === "offDuty:study");
        }
      }
      s = act(g, s, (k) => k === legalActions(g, s)[0]!.key);
    }
  }
  throw new Error("no rest room reached");
}

describe("the fix list's way back in the text game", () => {
  it("names the finish action as the way back, and the list says it keeps the other choice", () => {
    const s = studying(rooms);
    const obs = observe(rooms, s);
    expect(obs.screen).toMatchObject({ view: "study", back: true });
    const names = actionNames(obs).map((n) => n.name);
    expect(names).toContain("go back and choose again");
    expect(names).not.toContain("finish training");
    const text = renderObservation(obs);
    expect(text).toContain('"go back and choose again" keeps the other choice');
    expect(text).not.toContain("or now with");
  });

  it("once a card is fixed, finishing ends it as before", () => {
    const s = studying(rooms);
    const fixed = act(rooms, s, (_k, t) => t === "upgrade");
    if (fixed.screen.screen !== "study") return; // the last upgrade ended the day by itself
    const obs = observe(rooms, fixed);
    expect(actionNames(obs).map((n) => n.name)).toContain("finish training");
    expect(renderObservation(obs)).toContain('or now with "finish training"');
  });
});
