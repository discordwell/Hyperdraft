// Rule 129 for what a run makes as it goes: "a choice you make never changes
// how an unrelated roll falls". A card gained or skipped earlier must not move
// a later card in a deal, and an enemy that arrived earlier must not change a
// later arrival's picks. A uid counts every card or arrival before it, so the
// rolls read each one's origin instead. Check findings F1 and F2
// (notes/fixes-check.md); the whole-run probe is sim/test/rule129-probe.test.ts.

import { describe, expect, it } from "vitest";
import type { ActionId, EncSim, EnemyUid, GameState, RunState } from "../../src/index.ts";
import { seed } from "../../src/ids.ts";
import { encounterKey, rngKeys } from "../../src/rng-keys.ts";
import { rollShuffle } from "../../src/rng.ts";
import { createCard, enemyDef, gainPlace } from "../../src/engine/lookup.ts";
import { addEnemy, arrivalOrigin, defeatEnemy } from "../../src/engine/encounter.ts";
import { nextAction } from "../../src/engine/intents.ts";
import { C, E, K, game, runState, sim } from "./harness.ts";

const deck = [C.jab, C.duck, C.jab, C.duck, C.bluff, C.rumor];
const key = rngKeys.shuffle(encounterKey(K.plain, null), 1);
const SEEDS = 30;

/** `run` on the reward screen of `day`. */
function atReward(run: RunState, day: number): GameState {
  run.day = day;
  return { schema: 12, contentHash: "test", run, screen: { screen: "reward", queue: [], later: [], followUps: [], bossClosed: false } };
}

const deal = (run: RunState) => rollShuffle(run, key, Object.values(run.deck).map((c) => c.uid));

describe("F1: a card's place in a deal", () => {
  it("does not move when a card was taken or skipped at an earlier reward", () => {
    for (let s = 1; s <= SEEDS; s++) {
      const a = { ...runState({ deck }), seed: seed(s) };
      const b = { ...runState({ deck }), seed: seed(s) };
      // Day 3's reward: A takes a Bluff, B skips it. Day 5's: both take a Duck.
      const bluff = createCard(a, C.bluff, false, "run", gainPlace(atReward(a, 3), 0));
      const duckA = createCard(a, C.duck, false, "run", gainPlace(atReward(a, 5), 0));
      const duckB = createCard(b, C.duck, false, "run", gainPlace(atReward(b, 5), 0));
      // B's deal is A's without the Bluff, B's Duck where A's is.
      expect(deal(b), `seed ${s}`).toEqual(deal(a).filter((u) => u !== bluff).map((u) => (u === duckA ? duckB : u)));
    }
  });

  it("does not move when an encounter made two cards in the other order", () => {
    for (let s = 1; s <= SEEDS; s++) {
      const a = sim({ deck });
      const b = sim({ deck });
      for (const es of [a, b]) (es.run as { seed: RunState["seed"] }).seed = seed(s);
      createCard(a.run, C.bluff, false, "encounter", gainPlace(a.state));
      createCard(a.run, C.rumor, false, "encounter", gainPlace(a.state));
      createCard(b.run, C.rumor, false, "encounter", gainPlace(b.state));
      createCard(b.run, C.bluff, false, "encounter", gainPlace(b.state));
      const names = (es: EncSim) => deal(es.run).map((u) => es.run.deck[u]!.card);
      expect(names(b), `seed ${s}`).toEqual(names(a));
    }
  });
});

describe("F2: an enemy's picks", () => {
  /** The Goon's next ten picks, from `turn` on. */
  function picks(es: EncSim, uid: EnemyUid, turn: number): ActionId[] {
    const e = es.enc.enemies.find((x) => x.uid === uid)!;
    const pattern = enemyDef(game.content, E.goon).pattern;
    return Array.from({ length: 10 }, (_, i) => nextAction(es, { actor: "enemy", uid }, pattern, e.cursor, turn + i));
  }
  /** A Goon arrives now, in the enemy turn of `turn`. */
  function goonArrives(es: EncSim, turn: number): EnemyUid {
    es.enc.turn = turn;
    es.enc.phase = "enemy";
    return addEnemy(es, E.goon, { origin: arrivalOrigin(es, E.goon), cast: null, ownStep: null, from: null });
  }
  const fight = (s: number) => {
    const es = sim({ caseId: K.plain });
    (es.run as { seed: RunState["seed"] }).seed = seed(s);
    return es;
  };

  it("do not change when another enemy arrived on an earlier turn (Big Sal's Goons)", () => {
    for (let s = 1; s <= SEEDS; s++) {
      const a = fight(s);
      const b = fight(s);
      // A: a Goon arrives in turn 1's enemy turn and is killed. B never had it.
      defeatEnemy(a, goonArrives(a, 1), "killed");
      const later = picks(a, goonArrives(a, 2), 3);
      expect(picks(b, goonArrives(b, 2), 3), `seed ${s}`).toEqual(later);
    }
  });

  it("do not change when an enemy that arrived before it was killed", () => {
    for (let s = 1; s <= SEEDS; s++) {
      const a = fight(s);
      const b = fight(s);
      // Both: a Goon arrives in turn 2's enemy turn, and A's is killed before a second Goon arrives then.
      defeatEnemy(a, goonArrives(a, 2), "killed");
      goonArrives(b, 2);
      const later = picks(a, goonArrives(a, 2), 3);
      expect(picks(b, goonArrives(b, 2), 3), `seed ${s}`).toEqual(later);
    }
  });

  it("are their own when two of one type arrive at one moment", () => {
    let differ = 0;
    for (let s = 1; s <= SEEDS; s++) {
      const es = fight(s);
      const first = goonArrives(es, 2);
      const second = goonArrives(es, 2);
      if (picks(es, first, 3).join() !== picks(es, second, 3).join()) differ += 1;
    }
    // Two fair ten-pick runs match about 1 time in 100.
    expect(differ).toBeGreaterThan(SEEDS - 3);
  });
});
