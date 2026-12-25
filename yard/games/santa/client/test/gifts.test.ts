// The owner, 2026-12-25: "on the map there should be a toggle to show which presents do what, help me plan out my route". So he goes to a house for what
// its sign says, three acts ahead, and that is a promise of the map: at the desk behind that fight the present brings this and nothing else.

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { createLog, ensureMap, newRun, observe, seed } from "../../../../packages/core/src/index.ts";
import { DEVELOPERS } from "../../content/developers.ts";
import { END, after, enc, game } from "../../test/fight.ts";
import { type Tried, engine } from "../engine.tsx";
import { giftOf } from "../gifts.ts";

/** The house he comes to this one from: null where it is one of the first, undefined where only an office or a skylight is before it, which want something first. */
const before = (s: GameState, stop: string): string | null | undefined => { const { stops } = s.run.map!; return stops.find((x) => x.id === stop)!.row === 0 ? null : stops.find((x) => x.to.includes(stop as never) && (x.kind === "fight" || x.kind === "hard"))?.id; };
/** The fight at this house, won, and his way on to the desk behind it. */
function atTheDesk(s: GameState, stop: string): GameState {
  const map = s.run.map!, { row } = map.stops.find((x) => x.id === stop)!;
  Object.assign(map, { at: before(s, stop) });
  Object.assign(s.run, { day: row + 1 });
  let on = after(s, { t: "travel", stop } as never);
  for (const e of enc(on).enemies) e.hp = 1;
  while (on.screen.screen === "encounter") on = after(on, observe(game, on).legal.find((l) => l.action.t === "play" && l.action.target !== null)?.action ?? END);
  while (offers(on).length === 0) on = after(on, observe(game, on).legal.at(-1)!.action);
  return on;
}
const offers = (s: GameState) => { const { screen } = observe(game, s); return screen.view === "board" ? (screen.hub ?? []).filter((h) => `${h.key}`.endsWith("desk:leave")) : []; };

it("a present brings what the house's sign on the map says, from every developer there is", () => {
  const met = new Set<string>();
  for (let n = 1; n <= 40 && met.size < DEVELOPERS.length; n++) for (const act of [1, 2, 3]) {
    const s = newRun(game, { seed: seed(n), difficulty: "regular", hp: 4000 } as never);
    Object.assign(s.run, { act, map: undefined, mech: { ...s.run.mech, limit: { ...(s.run.mech!["limit"] as object), all34: true } } });
    ensureMap({ game, state: s, log: createLog(false) });
    s.screen = { screen: "board" };
    for (const [stop, who] of Object.entries((engine.observe(s) as Tried).lives!)) {
      if (met.has(who) || before(s, stop) === undefined) continue;
      met.add(who);
      const sign = giftOf(DEVELOPERS.find((d) => d.id === who)!), desk = atTheDesk(structuredClone(s), stop), then = after(desk, { t: "mech", id: "limit", payload: "desk:leave" } as never);
      expect(offers(desk).map((o) => o.gives), stop).toEqual([sign.words]);
      if (sign.page !== null) expect(observe(game, then).run.relics.filter((r) => !observe(game, desk).run.relics.some((x) => x.relic === r.relic)).map((r) => r.name)).toEqual([sign.name]);
    }
  }
  expect(met.size).toBe(DEVELOPERS.length);
});
