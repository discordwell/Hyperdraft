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

const flat = (xs: readonly (BeastEvent | EventBlock)[]): BeastEvent[] => xs.flatMap((x) => ("children" in x ? flat(x.children as never) : [x as BeastEvent]));

// Regression (seen in the Site Director's room, 2026-12-23): the new bars were heard at 0.7 s and counted at 2 s, as the
// replay ended. Once all is told the count has nowhere left to go, whatever put the bars up.
it("have every bar told by the time a step is told, over random turns", () => {
  const cases = Object.entries(game.content.cases);
  const off: string[] = [];
  let moved = 0;
  for (let k = 0; k < 60; k++) {
    const [id, c] = cases[(k * 7) % cases.length]!;
    let s = cloneState(newRun(game, { seed: seed(k), difficulty: "regular" }));
    const map = s.run.map!;
    const first = map.stops.find((x) => x.row === 0)!;
    map.at = first.id;
    map.taken.push(first.id);
    s.run.act = c.act;
    const cards = Object.keys(game.content.cards);
    for (const u of Object.keys(s.run.deck)) if (Number(u) % 2 === 0) (s.run.deck as unknown as Record<string, { card: string }>)[u]!.card = cards[(k * 13 + Number(u) * 5) % cards.length]!;
    startEncounter({ game, state: s, log: createLog(false) }, { caseId: id as never, soured: false, street: { act: c.act, day: 1 } });
    for (let i = 0; i < 24 && s.screen.screen === "encounter"; i++) {
      const legal = legalActions(game, s);
      const l = legal[(k * 31 + i * 17) % legal.length]!;
      const r = step(game, s, l.action);
      if (!r.ok) break;
      const [before, after] = [engine.observe(s as unknown as BeastState), engine.observe(r.state as unknown as BeastState)] as [BeastObs, BeastObs];
      s = r.state;
      if (after.screen.view !== "encounter" || before.turn == null || after.turn == null) continue;
      const events = flat(playerEvents(r.events, before, after) as never);
      const told = events.reduce<CageTold | null>((t, event) => toldAfter(t, { cue: { t: "event", event, within: [] } as never }), null);
      const m = { obs: after, shown: before, view: { encounter: { enemies: after.screen.enemies, caged: after.screen.caged } }, told } as unknown as Model;
      const [now, then] = [cageNow(m)!, after.turn.cage];
      if (before.turn.cage.bars !== then.bars) moved++;
      if (now.bars !== then.bars) off.push(`${id} ${JSON.stringify(l.action)}: ${before.turn.cage.bars} to ${now.bars}, not ${then.bars}: ${events.flatMap((e) => (e.e === "mech" ? [`${e.ev} ${e.n}`] : [])).join(", ")}`);
    }
  }
  expect(moved).toBeGreaterThan(100);
  expect(off).toEqual([]);
});
