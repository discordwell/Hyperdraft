// What the road hands out: whoever has an artifact is never offered it again.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { modulesOf, newRun, observe, relicId, seed } from "../../../packages/core/src/index.ts";
import type { EventHub } from "../../../packages/mechanics/src/events/index.ts";
import { eventAt } from "../../../packages/mechanics/src/events/index.ts";
import { EVENTS } from "../content/events.ts";
import { after, enc, game } from "./fight.ts";

/** Every artifact this page offers, wherever on it: a drawer, a machine, a developer's hands, the last of an act, the stable, an event. */
function offers(s: GameState): readonly string[] {
  const o = observe(game, s), out: string[] = [];
  const look = (x: unknown): void => {
    if (x === null || typeof x !== "object") return;
    const { relic, sold } = x as { relic?: unknown; sold?: unknown };
    if (typeof relic === "string" && sold !== true) out.push(relic);
    Object.values(x).forEach(look);
  };
  look(o.screen);
  const hub = (o.screen as { hub?: Parameters<typeof eventAt>[1] }).hub;
  for (const c of eventAt(game, hub)?.def.choices ?? []) for (const g of c.gets) if ("relic" in g) out.push(g.relic);
  return out;
}

// Regression (the owner, 25 December 2026): he had the Rubber Duck, and the road brought the event that hands it out.
it("whoever has every artifact but one is never offered one he has, by any event or any place that hands them out", () => {
  const all = Object.keys(game.content.relics), named = EVENTS.flatMap((e) => e.choices.flatMap((c) => c.gets.flatMap((g) => ("relic" in g ? [g.relic] : []))));
  const seen = new Set<string>(), twice = new Set<string>();
  expect(modulesOf(game).some((m) => (m.hub as Partial<EventHub> | undefined)?.events !== undefined)).toBe(true);
  for (const [i, missing] of [...named, "bao", "stapler", "opus", "luca", "sonnet"].entries()) {
    let s: GameState = newRun(game, { seed: seed(100 + i), difficulty: "regular", relics: all.filter((r) => r !== missing).map(relicId) });
    for (let n = 0; n < 900 && s.screen.screen !== "over"; n++) {
      Object.assign(s.run, { hp: 60, gold: 300 });
      if (s.screen.screen === "encounter") for (const e of enc(s).enemies) e.hp = 1;
      for (const r of offers(s)) { seen.add(`${s.screen.screen}`); if (s.run.relics.includes(relicId(r))) twice.add(`${r} on ${s.screen.screen}, act ${s.run.act}`); }
      const { legal } = observe(game, s), plays = legal.filter((l) => l.action.t === "play");
      s = after(s, (plays[n % Math.max(1, plays.length)] ?? legal[(n * 7) % legal.length])!.action);
    }
  }
  expect([...twice]).toEqual([]);
  expect(seen.size).toBeGreaterThan(1);
}, 120_000);
