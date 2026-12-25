// The cage's counts go with what a replay has told (fight.tsx `cageNow`; 2026-12-23). From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts games/beast/client/test/cage-counts.test.tsx

import { expect, it } from "vitest";
import type { EventBlock } from "../../../../packages/core/src/index.ts";
import { cloneState, createLog, legalActions, newRun, observe, playerEvents, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { engine } from "../engine.tsx";
import { cageNow } from "../fight.tsx";
import type { BeastEvent, BeastObs, BeastState, CageTold, Model } from "../shape.tsx";
import { toldAfter } from "../slice.tsx";

const enemiesOf = (o: BeastObs) => (o.screen.view === "encounter" ? o.screen.enemies : []);
const cagedIn = (o: BeastObs) => (o.screen.view === "encounter" ? (o.screen.caged ?? []).map((c) => c.uid) : []);
/** The page over a replay: the view names who is `shut` in a cell by uid, and the cage's bars stand until one is (fight.tsx `atDoor`). */
const modelOf = (obs: BeastObs, shown: BeastObs, told: CageTold | null, shut = cagedIn(obs)): Model => ({ obs, shown, view: { encounter: { enemies: enemiesOf(obs), caged: shut } }, told }) as unknown as Model;
const toldOf = (events: readonly BeastEvent[]): CageTold | null => events.reduce<CageTold | null>((t, event) => toldAfter(t, { cue: { t: "event", event, within: [] } as never }), null);

const flat = (xs: readonly (BeastEvent | EventBlock)[]): BeastEvent[] => xs.flatMap((x) => ("children" in x ? flat(x.children as never) : [x as BeastEvent]));

/** The `k`th room, with half his deck taken from all there is. */
function room(k: number): { readonly id: string; readonly s: ReturnType<typeof newRun> } {
  const cases = Object.entries(game.content.cases);
  const [id, c] = cases[(k * 7) % cases.length]!;
  const s = cloneState(newRun(game, { seed: seed(k), difficulty: "regular" }));
  const map = s.run.map!;
  const first = map.stops.find((x) => x.row === 0)!;
  map.at = first.id;
  map.taken.push(first.id);
  s.run.act = c.act;
  const cards = Object.keys(game.content.cards);
  for (const u of Object.keys(s.run.deck)) if (Number(u) % 2 === 0) (s.run.deck as unknown as Record<string, { card: string }>)[u]!.card = cards[(k * 13 + Number(u) * 5) % cards.length]!;
  startEncounter({ game, state: s, log: createLog(false) }, { caseId: id as never, soured: false, street: { act: c.act, day: 1 } });
  return { id, s };
}
const seenOf = (s: ReturnType<typeof newRun>): BeastObs => engine.observe(s as unknown as BeastState) as BeastObs;

// Regression (seen in the Site Director's room, 2026-12-23): the new bars were heard at 0.7 s and counted at 2 s, as the
// replay ended. Once all is told the count has nowhere left to go, whatever put the bars up.
it("have every bar told by the time a step is told, over random turns", () => {
  const off: string[] = [];
  let moved = 0;
  for (let k = 0; k < 16; k++) {
    let { id, s } = room(k), before = seenOf(s);
    for (let i = 0; i < 24 && s.screen.screen === "encounter"; i++) {
      const legal = legalActions(game, s);
      const l = legal[(k * 31 + i * 17) % legal.length]!;
      const r = step(game, s, l.action);
      if (!r.ok) break;
      const was = before, after = seenOf(r.state);
      [s, before] = [r.state, after];
      if (after.screen.view !== "encounter" || was.turn == null || after.turn == null) continue;
      const events = flat(playerEvents(r.events, was, after) as never);
      // Who is let out of the cell again in the same step (SCP-8647) was shut in it all the same.
      const shut = cagedIn(after);
      const [now, then] = [cageNow(modelOf(after, was, toldOf(events), shut.length > 0 ? shut : events.some((e) => e.e === "mech" && e.ev === "shut") ? [enemiesOf(was)[0]!.uid] : shut))!, after.turn.cage];
      if (was.turn.cage.bars !== then.bars) moved++;
      if (now.bars !== then.bars) off.push(`${id} ${JSON.stringify(l.action)}: ${was.turn.cage.bars} to ${now.bars}, not ${then.bars}: ${events.flatMap((e) => (e.e === "mech" ? [`${e.ev} ${e.n}`] : [])).join(", ")}`);
    }
  }
  expect(moved).toBeGreaterThan(20);
  expect(off).toEqual([]);
});

it("have the bars that went up before a door shut there for its cell to take, and all of them stand until it has them", () => {
  const obs = seenOf(room(0).s), bars = obs.turn!.cage.bars;
  const by = (ev: string, n: number) => ({ e: "mech", by: "cage", ev, n }) as unknown as BeastEvent;
  const told = toldOf([by("barsUp", 6), by("shut", 1), by("taken", bars + 6)]);
  expect(cageNow(modelOf(obs, obs, told, []))!.bars).toBe(bars + 6);
  expect(cageNow(modelOf(obs, obs, told, [enemiesOf(obs)[0]!.uid]))!.bars).toBe(0);
});
