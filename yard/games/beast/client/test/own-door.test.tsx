// What the end of the turn does to the Doorman is on the page before the press (mechanics/cage/gate.ts `DoorsDo`,
// client/own-door.tsx; 2026-12-22). From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/own-door.test.tsx

import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { cageIn, edit, read } from "../../test/helpers/cage-fixture.ts";
import { game as pack } from "../../content/index.ts";
import { DOOR_SWINGS } from "../../content/act3/things.ts";
import type { CageTurn } from "../shape.tsx";
import { turnOf } from "../turn.tsx";
import { endLine } from "../cage.tsx";

const deck = ["duck", "duck", "duck", "duck", "duck"].map((k) => ({ card: `beast_${k}`, upgraded: false, tier: 0 as const }));
const cageOf = (s: GameState) => cageIn(s, pack);
type Setup = { readonly block?: number; readonly nerve?: number; /** The places on the board of those in the cage, with bars for them. */ readonly caged?: readonly number[] };
const given = (s: GameState, x: Setup): GameState =>
  edit(s, (es, cage) => {
    es.run.hp = es.run.maxHp;
    es.enc.player.block = x.block ?? 0;
    if (x.nerve !== undefined) es.enc.enemies[0]!.hp = x.nerve;
    for (const i of x.caged ?? []) {
      es.enc.enemies[i]!.hp = 0;
      cage.inCage.push(es.enc.enemies[i]!.uid);
      cage.bars = 200;
    }
  }, pack);
const end = (s: GameState, payload = "press"): GameState => {
  const r = step(pack, s, { t: "endTurn", payload }, { events: false });
  if (!r.ok) throw new Error("refused");
  return r.state;
};
const one = encounterState(pack, { caseId: "beast_a3_gate" as CaseId, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 70 } as never, 1);
/** His second form on a turn he hits, with somebody he let in beside him. */
const two = ((): GameState => {
  let s = end(given(one, { caged: [0] }));
  for (let i = 0; i < 8 && !(cageOf(s).gate?.hits === true && read(s, pack).enc.enemies.length > 1); i++) s = end(given(s, { block: 300 }));
  return s;
})();

/** What the step did to him, in the forecast's own terms. */
function did(before: GameState, after: GameState): Pick<NonNullable<CageTurn["doors"]>, "gives" | "back"> & { readonly shut: boolean } {
  const him = read(before, pack).enc.enemies[0]!;
  const now = after.screen.screen === "encounter" ? read(after, pack).enc.enemies.find((e) => e.uid === him.uid) : undefined;
  return { gives: him.hp - (now?.hp ?? 0), shut: now === undefined, back: cageOf(before).gate!.stage === "one" && after.screen.screen === "encounter" && cageOf(after).gate!.stage === "two" };
}

describe("the Doorman's own doors, before END TURN", () => {
  const forms = [["his first form", one, "gate_one"], ["the Doorman Unlocked", two, "gate_two"]] as const;

  // Regression (a fresh player, 2026-12-22): blocking his whole hit gave him 65 Fright, and that ended his first form and
  // brought in the second. END TURN had said only that Block stopped all of it.
  it.each(forms)("shows on %s what the press then does to him", (_name, s, key) => {
    const cases: readonly Setup[] = [{ block: 300 }, { block: 0 }, { block: 300, nerve: DOOR_SWINGS + 1 }, { block: 300, nerve: DOOR_SWINGS }, { block: 300, nerve: 1 }, { block: 1, nerve: 1 }, { caged: [0] }, ...(key === "gate_two" ? [{ block: 300, caged: [1] }, { block: 300, nerve: 100, caged: [1] }, { block: 0, caged: [1] }] : [])];
    for (const x of cases) {
      const before = given(s, x);
      const offer = turnOf(pack, before)!.ends.find((o) => o.payload === "press")!;
      const now = did(before, end(before));
      const inCage = x.caged?.includes(0) === true;
      expect({ gives: offer.doors?.gives ?? 0, back: offer.doors?.back ?? false, shut: inCage || (offer.doors?.shuts ?? false) }, JSON.stringify(x)).toEqual(now);
      expect(turnOf(pack, before)!.doors).toEqual(offer.doors);
      const says = endLine(offer);
      const door = "the Doorman's door";
      if (x.block === 300 && !inCage) expect(says).toContain(now.shut ? `${door} shuts on him${now.back ? " and he comes back changed" : " for good"}` : `${door} gives him ${offer.doors!.swings} Fright`);
      else expect(says).not.toContain(door);
      expect(says.includes("comes back changed")).toBe(now.back);
    }
  });
});
