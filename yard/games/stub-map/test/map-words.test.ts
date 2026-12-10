// The map's words in the text game, read by hand on the settled plan (HP check): the key of what lies ahead names each
// thing once, though several kinds share its word (the plan's spine rooms are each a "Fight" of their own kind); and a
// prize of one relic is offered as one ("Take it, or leave it"), not as a choice among several.

import { describe, expect, it } from "vitest";
import type { Game, GameState, LegalAction } from "../../../packages/core/src/index.ts";
import { legalActions, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { actionNames, renderObservation } from "../../../packages/protocol/src/index.ts";
import { game } from "../content/plan.ts";

/** The key line of a screen's map. */
const ahead = (text: string): string => text.split("\n").find((l) => l.trim().startsWith("Ahead:")) ?? "";

/** The first state of a seeded run that `stop` holds, walking to a Stores stop whenever one is a way on. */
function first(g: Game, s: number, stop: (st: GameState) => boolean): GameState | null {
  let st = newRun(g, { seed: seed(s), difficulty: "regular" });
  let a = s >>> 0;
  for (let i = 0; i < 4000 && st.screen.screen !== "over"; i++) {
    if (stop(st)) return st;
    const legal = legalActions(g, st);
    const stores = legal.find((l) => l.action.t === "travel" && st.run.map!.stops.find((x) => x.id === (l.action as { stop: string }).stop)?.kind === "stores");
    const plays = legal.filter((l) => l.action.t === "play");
    a = (Math.imul(a, 1103515245) + 12345) >>> 0;
    const l: LegalAction = stores ?? (plays.length > 0 ? plays : legal)[(a >>> 8) % (plays.length > 0 ? plays.length : legal.length)]!;
    const r = step(g, st, l.action);
    if (!r.ok) throw new Error("refused");
    st = r.state;
  }
  return null;
}

describe("the map's words in the text game", () => {
  it("names each thing ahead once, though several kinds share its word", () => {
    for (let s = 1; s <= 20; s++) {
      const line = ahead(renderObservation(observe(game, first(game, s, (st) => st.screen.screen === "board")!)));
      const items = line.replace(/^\s*Ahead: /, "").replace(/\.$/, "").split("; ");
      expect(new Set(items).size, `seed ${s}: ${line}`).toBe(items.length);
      expect(items.filter((x) => x.startsWith("Fight,")).length, `seed ${s}: ${line}`).toBe(1);
    }
  });

  it("offers a prize of one relic as one, and of several as a choice", () => {
    const two: Game = { ...game, content: { ...game.content, map: { ...game.content.map!, kinds: { ...game.content.map!.kinds, stores: { ...game.content.map!.kinds["stores"]!, does: { does: "prize", relics: 2 } } } } } };
    for (const [g, head, leave] of [
      [game, "Take it, or leave it:", "leave it"],
      [two, "Take a relic, or leave them:", "leave them"],
    ] as const) {
      const st = [1, 2, 3, 4, 5, 6].map((s) => first(g, s, (x) => x.screen.screen === "reward" && x.screen.queue[0]?.choice === "prizeRelic")).find((x) => x !== null);
      expect(st).toBeDefined();
      const obs = observe(g, st!);
      expect(renderObservation(obs)).toContain(head);
      expect(actionNames(obs).map((n) => n.name)).toContain(leave);
    }
  });
});
