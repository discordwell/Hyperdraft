// A foe takes from the fall what its intent shows and no more (2026-12-22), over real fights of the pack with
// every keepsake held in turn: a keepsake that changes how much the hunt eats must change what the intent shows.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { greedyPolicy, rand } from "../../../packages/sim/src/index.ts";
import { fightId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { STARTER } from "../content/keys.ts";
import { fallKeepsakes, idOf } from "../mechanics/fall/data.ts";
import { fall } from "../mechanics/fall/index.ts";
import { FALL, FALL_EV } from "../mechanics/types.ts";
import { fallIn, fightOf, flat } from "./helpers/fight.ts";
import { withFallModule } from "./helpers/fixture.ts";

/** What each foe's intent says it will eat, by uid, as the page and the text game read it: 0 for any other move. */
function shownEats(g: Game, s: GameState): ReadonlyMap<number, number> {
  const o = observe(g, s);
  if (o.screen.view !== "encounter") throw new Error("no fight to read");
  return new Map(o.screen.enemies.map((e) => [e.uid as number, (e.intent?.parts ?? []).reduce((n, p) => n + (p.part === "mech" && p.ev === "eat" ? p.n : 0), 0)]));
}

/** Plays a fight to its end or its eighth turn, holding every foe's meal to what it showed; how many meals left food over, so a foe that takes more would have been seen to. */
function mealsAsShown(g: Game, fight: string, keepsake: string, runSeed: number): number {
  const pick = rand(runSeed);
  let s = fightOf(g, fightId(fight), STARTER.map(idOf), { seed: runSeed, keepsakes: [keepsake] });
  let unfinished = 0;
  for (let turn = 1; turn <= 8 && s.screen.screen === "encounter"; ) {
    const l = greedyPolicy(pick, legalActions(g, s), s, g);
    const shown = shownEats(g, s);
    const r = step(g, s, l.action, { events: true });
    if (!r.ok) throw new Error(`${fight}: ${l.key} was refused: ${r.rejected.reason}`);
    s = r.state;
    if (l.action.t !== "endTurn") continue;
    turn++;
    const took = new Map<number, number>();
    for (const e of flat(r.events as never)) if (e.e === "mech" && e.by === FALL && e.ev === FALL_EV.huntEats) took.set(e.about!.foe as number, (took.get(e.about!.foe as number) ?? 0) + e.n);
    for (const [uid, n] of took) expect(n, `${fight}, ${keepsake}, turn ${turn - 1}: foe ${uid} showed ${shown.get(uid)}`).toBeLessThanOrEqual(shown.get(uid) ?? 0);
    if (took.size > 0 && s.screen.screen === "encounter" && fallIn(g, s).fall > 0) unfinished += took.size;
  }
  return unfinished;
}

const FIGHTS_THAT_EAT = ["boss-3", "a3-first-slime", "a1-shark"] as const;
const keepsakes = Object.keys(game.content.relics);

/** Regression (the owner, 2026-12-22): a Squid that showed Eat 2 ate 4, since Hollow Stone doubled the hunt's Eats in secret. */
function noFoeEatsMoreThanItShows(g: Game, held: readonly string[]): void {
  for (const k of held) {
    let unfinished = 0;
    for (const [i, f] of FIGHTS_THAT_EAT.entries()) unfinished += mealsAsShown(g, f, k, 11 + i);
    expect([k, unfinished > 0]).toEqual([k, true]);
  }
}

describe("a foe takes no more food than its intent shows", () => {
  it("with every keepsake held, one at a time, in fights where the hunt eats", () => {
    expect(keepsakes).toContain("hollow_stone");
    noFoeEatsMoreThanItShows(game, keepsakes);
  }, 240_000);

  it("break: Hollow Stone doubling the hunt's Eats as the intent goes on showing the single, caught by the check above", () => {
    const op = fall.enemyOp!;
    const doubled = withFallModule(game, {
      enemyOp: { ...op, apply: (es, s, ev, n, by) => op.apply(es, s, ev, ev === "eat" && fallKeepsakes(es.game, es.run).some((k) => k.k === "hollowStone") ? 2 * n : n, by) },
    });
    expect(() => noFoeEatsMoreThanItShows(doubled, ["hollow_stone"])).toThrow(/hollow_stone, turn \d+: foe \d+ showed 4: expected 8/);
  });
});
