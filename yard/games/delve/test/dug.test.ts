// Her way through the run as the last page reads it (2026-12-23; mechanics/course/dug.ts), in runs the pack plays itself:
// every stop with her health in and out, whom she felled and what she took, the biggest Work, and what is left of all that
// for a run begun before the way was kept.
//
// The runs are played with every foe at 1 health, so the engine's quick player wins them in seconds.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { legalAction, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { digOf } from "../mechanics/course/dug.ts";

const quick: Game = { ...game, content: { ...game.content, enemies: Object.fromEntries(Object.entries(game.content.enemies).map(([k, v]) => [k, { ...v, hp: 1 }])) as Game["content"]["enemies"] } };

const press = (s: GameState, key: string): GameState => {
  const a = legalAction(quick, s, key);
  const r = a === null ? null : step(quick, s, a.action, { events: false });
  if (r === null || !r.ok) throw new Error(`${key} is not legal here`);
  return r.state;
};

/** A whole run, state by state; `nights` says how each night of it is spent, in order. */
function played(n: number, nights: readonly RegExp[] = []): readonly GameState[] {
  const bot = makeBot(quick, { bot: "t2", t2: { beam: 2, maxNodes: 6 } });
  const all = [newRun(quick, { seed: seed(n), difficulty: "regular" })];
  let night = 0;
  for (let i = 0; i < 4000 && all.at(-1)!.screen.screen !== "over"; i++) {
    const s = all.at(-1)!, seen = observe(quick, s);
    const wish = nights[night], spend = wish === undefined ? undefined : seen.legal.find((l) => wish.test(l.key));
    if (spend !== undefined) night++;
    const free = seen.legal.filter((l) => l.action.t !== "mech");
    all.push(press(s, spend?.key ?? bot.decide(free.length === 0 ? seen : { ...seen, legal: free }, publicModel(quick, s)).key));
  }
  expect(all.at(-1)!.screen.screen).toBe("over");
  return all;
}

const run = played(1, [/^mech:course:sit:/, /^mech:course:burn:/, /^offDuty:rest/]);
const end = run.at(-1)!;
const dig = digOf(quick, end.run);

describe("the way through the run", () => {
  it("holds every stop of every act once, in order, with its kind on the map", () => {
    expect(end.screen).toMatchObject({ screen: "over", result: "won" });
    expect(dig.stops.map((s) => [s.act, s.row])).toEqual([1, 2, 3].flatMap((act) => [0, 1, 2, 3, 4, 5, 6].map((row) => [act, row])));
    for (const s of run) {
      const map = s.run.map, at = map?.stops.find((x) => x.id === map.at);
      if (at !== undefined) expect(dig.stops.find((x) => x.act === map!.act && x.row === at.row)?.kind).toBe(at.kind);
    }
    expect(dig.ahead).toEqual([]);
  });
});
