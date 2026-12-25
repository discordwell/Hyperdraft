// What a fight leaves behind it. bible/rules.json names promise 17 by this file and its title.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { newRun, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { CINDER } from "../content/keys.ts";
import { firstFight, take, walkTo, winFight } from "./helpers/chart-walk.ts";
import { edit, read, trainIn } from "./helpers/train-fixture.ts";

const cinders = (s: GameState): number => Object.values(s.run.deck).filter((c) => c.card === CINDER).length;
/** What a fight builds, of the fight on the page. */
const built = (s: GameState) => ((t) => ({ heat: t.heat, drag: t.drag, carriages: Object.keys(t.cars).length, cinders: cinders(s) }))(trainIn(s, game));
const NOTHING = { heat: 0, drag: 0, carriages: 0, cinders: 0 };

// A promise, 17.
it("promise 17: lingering earns nothing: Heat, Cinders, Drag and the carriages are gone when the fight ends", () => {
  const opens = firstFight(newRun(game, { seed: seed(2), difficulty: "regular" }));
  let late = take(opens, `endTurn:${read(opens, game).enc.piles.hand[0]!.uid}@1:hb`).state;
  // The Cinder comes out of the ash pan as the draw pile is shuffled; the foes have had the carriage by then.
  for (let i = 0; i < 6 && cinders(late) === 0; i++) late = take(late, "endTurn:").state;
  late = edit(late, (es, t) => {
    const { uid } = es.enc.piles.hand.shift()!;
    es.enc.piles.exhausted.push(uid);
    Object.assign(t, { heat: 9, drag: 2, cars: { "1": uid }, order: [uid] });
  }, game);
  for (const [what, n] of Object.entries(built(late))) expect(n, what).toBeGreaterThan(0);
  const won = winFight(late).state;
  expect(cinders(won)).toBe(0);
  const next = walkTo(won, won.run.map!.stops.find((x) => x.row === 1 && x.kind === "fight")!.id).state;
  expect(built(next)).toEqual(NOTHING);
});
