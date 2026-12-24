// The starts to try cards with (client/try-start.ts): each opens where it says, and its cards come when it says.

import { describe, expect, it } from "vitest";
import type { EncounterState, GameState } from "../../../../packages/core/src/index.ts";
import { step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { payloadOf } from "../../mechanics/course/row.ts";
import { TRY_STARTS } from "../try-start.ts";

const SEEDS = [1, 2, 3, 7, 24];
const opened = (name: string, n: number): GameState => TRY_STARTS[name]!(n).inner;
const enc = (s: GameState): EncounterState => {
  if (s.screen.screen !== "encounter") throw new Error(`no fight, but ${s.screen.screen}`);
  return s.screen.enc;
};
const cardIn = (s: GameState, uid: number) => s.run.deck[uid as never]!;
const hand = (s: GameState): string[] => enc(s).piles.hand.map((h) => `${(cardIn(s, h.uid).card as string).slice(6)}@${cardIn(s, h.uid).tier}`);
const plain = (cards: readonly string[]): string[] => cards.map((c) => c.split("@")[0]!);
function work(s: GameState, row: readonly { uid: number; at: number }[]): GameState {
  const r = step(game, s, { t: "endTurn", payload: payloadOf(row) });
  if (!r.ok) throw new Error(JSON.stringify(r.rejected));
  return r.state;
}

describe("the starts to try cards with", () => {
  it("new-ones: in Act 3 on Hard against the Miner, Hound and Mender, the six that came into the pool last come in the first two hands", () => {
    const six = ["isthatall", "putback", "bridge", "runaway", "bone", "downstairs"];
    expect(six.filter((k) => (game.content.notOffered as readonly string[]).includes(`delve_${k}`))).toEqual([]);
    for (const n of SEEDS) {
      const s = opened("new-ones", n);
      expect([s.run.act, s.run.difficulty, enc(s).caseId, enc(s).turn]).toEqual([3, "hard", "delve_fight_301", 1]);
      expect(plain([...hand(s), ...hand(work(s, []))]), `seed ${n}`).toEqual(expect.arrayContaining(six));
    }
  });

  it("one-last-job: against the Adder on Hard, its four in the first hand, and One Last Job and Drive Home again once both Cairns stand", () => {
    for (const n of SEEDS) {
      const s = opened("one-last-job", n);
      expect([s.run.act, s.run.difficulty, enc(s).caseId, enc(s).turn]).toEqual([1, "hard", "delve_a1_boss_adder", 1]);
      expect(hand(s), `seed ${n}`).toEqual(expect.arrayContaining(["lastjob@1", "cairn@1", "cairn@2", "drive@1"]));
      const cairns = enc(s).piles.hand.filter((h) => (cardIn(s, h.uid).card as string) === "delve_cairn");
      expect(plain(hand(work(s, cairns.map((h, at) => ({ uid: h.uid, at }))))), `seed ${n}`).toEqual(expect.arrayContaining(["lastjob", "drive"]));
    }
  });
});
