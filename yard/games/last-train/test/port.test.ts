// The train's port and view on the probe pack, through the engine (T4 integrator). Two faults the join found: the port
// bracketed a boarding by a reading of its own, so a Repossessor serving papers on a train of two cars showed no car
// and then boarded the rear one; and the train's view read every coupled card at tier 0, so an upgraded car's chip
// showed the plain card's numbers.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, GameState } from "../../../packages/core/src/index.ts";
import { toExhausted } from "../../../packages/core/src/index.ts";
import { encounterState, seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { card, fight, foe } from "../content/keys.ts";
import { train } from "../mechanics/train/index.ts";
import { portOf } from "../mechanics/train/port.ts";
import type { TrainView } from "../mechanics/train/words.ts";
import type { TrainState } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";
import { edit, endTurn, read, trainIn } from "./helpers/train-fixture.ts";

const DEV = seedsOf("dev", 1)[0]!;

/** A fight of the pack on a dev seed, its deck these kinds at these tiers. */
function start(f: Parameters<typeof fight>[0], deck: readonly (readonly [CardKey, number])[]): GameState {
  const cards = deck.map(([k, tier]) => ({ card: card(k), upgraded: tier > 0, tier }));
  return encounterState(game, { caseId: fight(f), difficulty: "regular", soured: false, deck: cards, relics: [], flags: [], hp: game.content.economy.maxHp }, DEV);
}

/** The state with the first hand's cards of these kinds coupled on flatcars 1, 2, ... in that order. */
function coupled(s: GameState, kinds: readonly CardKey[]): GameState {
  return edit(
    s,
    (es: EncSim, t: TrainState) => {
      kinds.forEach((k, i) => {
        const h = es.enc.piles.hand.find((x) => es.run.deck[x.uid]!.card === card(k))!;
        toExhausted(es, h.uid);
        t.cars[String(i + 1)] = h.uid;
      });
    },
    game,
  );
}

describe("the port names the car a boarder will board", () => {
  it("a Repossessor serving papers on the third car of a two-car train is shown on the rear car, and boards it", () => {
    const s = coupled(start("a2_repo", [["brace", 0], ["brace", 0], ["headbutt", 0], ["headbutt", 0], ["headbutt", 0]]), ["brace", "brace"]);
    const repo = read(s, game).enc.enemies.find((e) => e.enemy === foe("repo_man"))!;
    const shown = portOf(read(s, game)).foes().find((f) => f.uid === repo.uid)!.names;
    expect(shown).toEqual([2]);
    const after = endTurn(s, "", game).state;
    expect(trainIn(after, game).boarders).toEqual({ "2": repo.uid });
  });
});

describe("the train's view reads each car at its tier", () => {
  it("an upgraded Coal Shovel's chip says its tier's Heat", () => {
    const s = coupled(start("a1_gate", [["coal_shovel", 1], ["brace", 0], ["brace", 0], ["headbutt", 0], ["headbutt", 0]]), ["coal_shovel"]);
    const es = read(s, game);
    expect(es.run.deck[trainIn(s, game).cars["1"] as CardUid]!.tier).toBe(1);
    const view = train.observe!(es, es.enc.mech![TRAIN]!) as unknown as TrainView;
    expect(view.flatcars[0]!.chip).toBe("Generate 3 Heat.");
  });
});
