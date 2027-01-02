// A promise of the game, since 2026-12-25: what the act's last stop says on the map that she gets back of the health she
// has lost is what she then gets, on both settings (docs/yard/only-skating/hard-round-2.md). Held for whoever plays by the text
// too, 2026-12-26: it had only the way to the last fight there, "with the health you have left".

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, observe, stopsTold } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { shareOf } from "../../mechanics/line/effects.ts";
import { nextFight } from "../../test/helpers/fight.ts";
import { keysOf, onward, stepped, until, wonHere } from "../../test/helpers/stops.ts";
import { readsOf, stopWords } from "../grid.tsx";
import { dueBack } from "../kerb-bar.tsx";
import type { SkateObs } from "../shape.tsx";

const last = (s: GameState) => s.run.map?.stops.find((x) => x.kind === LAST_STOP);
const atLast = (s: GameState): boolean => s.screen.screen === "encounter" && last(s)?.id === s.run.map?.at;

it("says at an act's last stop what its end gives back of the health she has lost, and gives that", () => {
  for (const difficulty of ["regular", "hard"] as const)
    for (const act of [1, 2, 3]) {
      const there = until(4, (x) => x.run.act === act && last(x) !== undefined && !atLast(x), difficulty), ahead = observe(game, there), stop = ahead.run.map!.stops.find((x) => x.kind === LAST_STOP)!;
      const says = [stopWords(stop, "Boss", readsOf(ahead)).line, stopsTold(game, there.run, ahead.run.map!).get(stop.id)];
      let s = structuredClone(until(4, (x) => x.run.act === act && atLast(x), difficulty));
      Object.assign(s.run, { hp: 20, maxHp: 120 });
      s = wonHere(nextFight(game, s, fight("a1-first-boots")));
      let before = s;
      for (let i = 0; s.run.act === act; i++) {
        if (i > 60) throw new Error(`act ${act} goes on`);
        before = s;
        s = stepped(s, onward(keysOf(s)));
      }
      const got = (s.run.hp - before.run.hp) / (before.run.maxHp - before.run.hp);
      // And till then it stands beside her health, on each page after him.
      expect(dueBack(observe(game, before) as SkateObs), `act ${act} on ${difficulty}, on the last page of it`).toBe(s.run.hp - before.run.hp);
      for (const said of says) expect(said, `act ${act} on ${difficulty}`).toContain(`After this fight you get back ${got === 1 ? "all " : ""}${shareOf(got, "the health")} you've lost.`);
    }
}, 240_000);
