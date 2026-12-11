// The fixture plan read by the route band's own measure (harness unit HR-A; harness-HP.md "Not built"): fights that
// hurt (the dummy's Swing at 9), each hard fight walked past one more enemy at the gate, the reference player under the
// plan's own play rates (a census of its Hard runs, as `pnpm sim:fit` measures them and the band's command passes with
// `--policy`). Its planner once routed round every hard fight: 0% of runs won against a random route's 2%, a gain of
// -2.0 [-4.8, 0.8], read as a map whose choices do not matter. Now it takes them: 13% against 2%, 11.0 [4.2, 17.8].

import { describe, expect, it } from "vitest";
import type { Game } from "../../../packages/core/src/index.ts";
import { BOT_DEFAULTS, PRIOR_RATES, RUN_WEIGHTS, RandomRoute, SearchBot, censusRuns, newStats, playMeasuredRun, ratesOf, routeGain } from "../../../packages/sim/src/index.ts";
import { game as plan } from "../content/plan.ts";

const hurt: Game = {
  ...plan,
  content: {
    ...plan.content,
    enemies: Object.fromEntries(Object.entries(plan.content.enemies).map(([k, e]) => [k, { ...e, pattern: { ...e.pattern, actions: [{ ...e.pattern.actions[0]!, effect: [{ op: "attack" as const, amount: 9, times: 1 }] }, ...e.pattern.actions.slice(1)] } }])) as Game["content"]["enemies"],
  },
};

describe("the route band on the fixture plan with fights that hurt", () => {
  it("reads the planned route as the better one: more runs won than at random", () => {
    // The census as the fit takes it: every other job follows each hard fight offered, so a hard fight's cost is read.
    const sums = [0, 1].map((i) => censusRuns(hurt, { game: "stub-map" as never, difficulty: "hard", spec: i === 0 ? { bot: "t2" } : ({ bot: "t2", run: { elite: 1000 } } as never), seeds: Array.from({ length: 20 }, (_, k) => 5000 + 2 * k + i) }));
    const rates = ratesOf(sums, PRIOR_RATES);
    const bot = () => new SearchBot(hurt, { ...BOT_DEFAULTS, run: { weights: RUN_WEIGHTS, rates } });
    const run = (b: SearchBot | RandomRoute) => Array.from({ length: 100 }, (_, i) => playMeasuredRun(hurt, i + 1, b, newStats(), { difficulty: "hard", cap: 20_000, tier0: "off" }));
    const g = routeGain(run(bot()), run(new RandomRoute(bot(), 17)));
    expect(g.gain.won.lo).toBeGreaterThan(0);
    expect(g.planned.won).toBeGreaterThan(g.random.won);
  }, 1_800_000);
});
