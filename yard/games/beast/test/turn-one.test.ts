// Turn one in Act 1's rooms (content/act1 `slotsOf`, 2026-12-22): how much may hit on it, and that what a thing winds up
// for is what it then does.

import { describe, expect, it } from "vitest";
import type { Difficulty, EncounterView, GameState } from "../../../packages/core/src/index.ts";
import { observe, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { ACT_ONE_PIECES, pieceCaseId } from "../content/act1/index.ts";
import { game } from "../content/index.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";
import { signIn } from "../mechanics/cage/foes/forecast.ts";
import { CAGE } from "../mechanics/types.ts";
import { act, flat } from "./helpers/cage-fixture.ts";

const DEALT = ACT_ONE_PIECES.filter((p) => p.kind !== "probe");

const enter = (key: string, difficulty: Difficulty): GameState =>
  encounterState(game, { caseId: pieceCaseId({ key }), difficulty, soured: false, deck: STARTER.map((k) => ({ card: kindId(k), upgraded: false, tier: 0 })), relics: [], flags: [], hp: 70 }, 1);
const view = (s: GameState): EncounterView => {
  const { screen } = observe(game, s);
  if (screen.view !== "encounter") throw new Error("the fight is over");
  return screen;
};
/** The game's own order for a kind, by its moves' names, and the moves a slot has it open with. */
const kindOf = (id: string) => game.content.enemies[id as keyof typeof game.content.enemies]!;
/** What each thing's sign says: what it hits for this turn, and what it winds up for. A hider's is read off its move, as a card aimed at it would show it. */
function signs(s: GameState): readonly { readonly name: string; readonly hits: number; readonly winds: number | null }[] {
  const enc = s.screen.screen === "encounter" ? s.screen.enc : null;
  return enc!.enemies.map((e) => {
    const move = kindOf(e.enemy).pattern.actions.find((a) => a.id === e.intent!.action)!;
    const hit = move.effect.find((o) => o.op === "attack");
    const wind = move.effect.find((o) => o.op === "mech" && o.id === CAGE && o.ev === "winds");
    return { name: move.name, hits: hit?.op === "attack" ? (hit.amount as number) * (hit.times as number) : 0, winds: wind?.op === "mech" ? (wind.n as number) : null };
  });
}
function endTurn(s: GameState): GameState {
  const r = step(game, s, { t: "endTurn", payload: "press" });
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
}

describe.each(["regular", "hard"] as const)("turn one in Act 1 on %s", (difficulty) => {
  it("has one thing hit at most, for what a Duck stops, and in a Hard fight or the boss's two, for twice that", () => {
    const over = DEALT.filter((p) => {
      const big = p.kind === "hard" || p.kind === "boss";
      const hits = signs(enter(p.key, difficulty)).map((x) => x.hits).filter((n) => n > 0);
      return hits.length > (big ? 2 : 1) || hits.reduce((a, b) => a + b, 0) > (big ? 10 : 5);
    });
    expect(over.map((p) => p.key)).toEqual([]);
  });

  it("has a thing that winds up hit nobody, and next turn hit for just what its sign said", () => {
    const wound = DEALT.filter((p) => signs(enter(p.key, difficulty)).some((x) => x.winds !== null));
    expect(wound.length).toBeGreaterThan(DEALT.length / 2);
    for (const p of wound) {
      const first = enter(p.key, difficulty);
      const said = signs(first);
      expect(first.run.hp - endTurn(first).run.hp, p.key).toBe(said.reduce((n, x) => n + x.hits, 0));
      const second = signs(endTurn(first));
      for (const [i, x] of said.entries()) if (x.winds !== null) expect([p.key, second[i]!.hits, second[i]!.winds]).toEqual([p.key, x.winds, null]);
    }
  });
});

describe("a thing that winds up", () => {
  it("says so as it does it, once each, for what it will hit for", () => {
    const s = enter("guards", "regular");
    const said = flat(act(s, "endTurn:press", game).events).flatMap((e) => signIn(e) ?? []);
    expect(said.map((x) => [x.foe, x.kind, x.n])).toEqual(view(s).enemies.map((e) => [e.uid, "winds", 15]));
  });

  it("goes round its own order from the start once the blow is done, and says the wind-up on the screen", () => {
    let s = enter("guards", "regular");
    expect(view(s).enemies.map((e) => e.intent!.text)).toEqual(Array(2).fill("Roll Up His Sleeves: winds up, and hits for 15 next turn"));
    expect(view(s).incoming).toMatchObject({ total: 0 });
    const names: string[] = [];
    for (let t = 0; t < 4; t++) {
      s = endTurn(s);
      if (s.screen.screen === "encounter") names.push(view(s).enemies[0]!.intent!.name);
    }
    expect(names).toEqual(["Baton and Net", "Baton", "Throw the Net", "Baton"]);
  });
});
