// The train's port and view on the probe pack, through the engine (T4 integrator). Two faults the join found: the port
// bracketed a boarding by a reading of its own, so a Repossessor serving papers on a train of two cars showed no car
// and then boarded the rear one; and the train's view read every coupled card at tier 0, so an upgraded car's chip
// showed the plain card's numbers.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, GameState } from "../../../packages/core/src/index.ts";
import { enemyDef, observe, step, toExhausted } from "../../../packages/core/src/index.ts";
import { encounterState, seedsOf } from "../../../packages/sim/src/index.ts";
import { renderObservation } from "../../../packages/protocol/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { card, fight, foe } from "../content/keys.ts";
import { train } from "../mechanics/train/index.ts";
import { portOf } from "../mechanics/train/port.ts";
import type { TrainView } from "../mechanics/train/view.ts";
import type { TrainState } from "../mechanics/types.ts";
import { TRAIN, carsNamed } from "../mechanics/types.ts";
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

describe("the port names the carriage a boarder will board", () => {
  it("a Repossessor serving papers on the third carriage of a two-carriage train is shown on the back carriage, and boards it", () => {
    const s = coupled(start("a2_repo", [["brace", 0], ["brace", 0], ["headbutt", 0], ["headbutt", 0], ["headbutt", 0]]), ["brace", "brace"]);
    const repo = read(s, game).enc.enemies.find((e) => e.enemy === foe("repo_man"))!;
    const shown = portOf(read(s, game)).names(repo.uid);
    expect(shown).toEqual([2]);
    const after = endTurn(s, "", game).state;
    expect(trainIn(after, game).boarders).toEqual({ "2": repo.uid });
  });
});

describe("a move hidden in the smoke", () => {
  // Regression (random trains, 2026-12-24): the Drovers went for the middle carriage unseen, an Armour Plate counted it, and
  // the page, which cannot know the move, promised less Block than the plate gave.
  it("is counted by no card and shown on no carriage until a hit lets it be seen", () => {
    let s = coupled(start("a3_drovers", [["brace", 0], ["brace", 0], ["brace", 0], ["headbutt", 0], ["headbutt", 0]]), ["brace", "brace", "brace"]);
    s = endTurn(endTurn(s, "", game).state, "", game).state;
    const drover = read(s, game).enc.enemies[0]!;
    const named = (at: GameState): readonly number[] => (observe(game, at).screen as unknown as { mech: { train: TrainView } }).mech.train.named;
    expect([portOf(read(s, game)).names(drover.uid), named(s)]).toEqual([[], []]);
    const hit = read(s, game).enc.piles.hand.find((h) => read(s, game).run.deck[h.uid]!.card === card("headbutt"))!;
    const seen = step(game, s, { t: "play", card: hit.uid, target: drover.uid });
    if (!seen.ok) throw new Error(JSON.stringify(seen.rejected));
    expect([portOf(read(seen.state, game)).names(drover.uid), named(seen.state)]).toEqual([[2], [2]]);
  });
});

describe("the train's view reads each carriage at its tier", () => {
  it("an upgraded Coal Shovel's chip says its tier's Heat", () => {
    const s = coupled(start("a1_gate", [["coal_shovel", 1], ["brace", 0], ["brace", 0], ["headbutt", 0], ["headbutt", 0]]), ["coal_shovel"]);
    const es = read(s, game);
    expect(es.run.deck[trainIn(s, game).cars["1"] as CardUid]!.tier).toBe(1);
    const view = train.observe!(es, es.enc.mech![TRAIN]!) as unknown as TrainView;
    expect(view.flatcars[0]!.chip).toBe("Generate 5 Heat.");
  });
});

/** The flatcars every foe's shown intent names now, in order. */
const bracketed = (s: GameState): number[] => carsNamed(portOf(read(s, game)));

// T4 r1 verifier, finding 9: the hook's "hooks your rear car" and the Devil's reach named no car, so Armour Plate ("for
// each car a foe's intent names") left them out.
describe("the port names the carriage the hook and the Devil's reach will take", () => {
  it("the Hook Car's first move brackets the back carriage, and the hook takes it", () => {
    const s = coupled(start("a1_hangman", [["brace", 0], ["brace", 0], ["headbutt", 0], ["headbutt", 0], ["headbutt", 0]]), ["brace", "headbutt"]);
    expect(bracketed(s)).toEqual([2]);
    const rear = trainIn(s, game).cars["2"];
    expect(trainIn(endTurn(s, "", game).state, game).hook).toEqual([rear]);
  });

  it("the Devil's Reach brackets the carriage that hit hardest last pass, and the front carriage when none hit", () => {
    const base = coupled(start("a3_devil", [["brace", 0], ["brace", 0], ["headbutt", 0], ["headbutt", 0], ["headbutt", 0]]), ["brace", "headbutt", "brace"]);
    const reach = (lastRun: Record<string, number>) =>
      edit(
        base,
        (es, t) => {
          const devil = es.enc.enemies[0]!;
          const move = enemyDef(es.game.content, devil.enemy).pattern.actions.find((a) => a.name === "Reach")!;
          devil.intent = { ...devil.intent!, action: move.id };
          t.lastRun = lastRun;
        },
        game,
      );
    expect(bracketed(reach({ [String(trainIn(base, game).cars["2"])]: 2 }))).toEqual([2]);
    expect(bracketed(reach({}))).toEqual([1]);
  });
});

// T4 r1 verifier, finding 7: two Heelers' Nip the Heels ("on your rear car") took two cars while the intents bracketed
// one: the second hit landed on the car ahead once the first knocked the rear one loose.
describe("a hit on a named carriage lands on the carriage the intent bracketed", () => {
  it("two Heelers nipping at the back carriage take only the carriage bracketed; the second nip finds it gone and lands on Daisy", () => {
    const turn2 = endTurn(start("a1_heelers", [["brace", 0], ["brace", 0], ["brace", 0], ["brace", 0], ["brace", 0]]), "", game).state;
    const s = edit(
      coupled(turn2, ["brace", "brace"]),
      (x) => {
        for (const e of x.enc.enemies) e.intent = { ...e.intent!, action: enemyDef(x.game.content, e.enemy).pattern.actions.find((a) => a.name === "Nip the Heels")!.id };
      },
      game,
    );
    const es = read(s, game);
    const moveOf = (e: (typeof es.enc.enemies)[number]) => enemyDef(es.game.content, e.enemy).pattern.actions.find((a) => a.id === e.intent?.action)?.name;
    expect(es.enc.enemies.map(moveOf)).toEqual(["Nip the Heels", "Nip the Heels"]);
    expect(bracketed(s)).toEqual([2]);
    const front = trainIn(s, game).cars["1"];
    const hp = s.run.hp;
    const after = endTurn(s, "", game).state;
    expect(trainIn(after, game).cars["1"]).toBe(front);
    expect(trainIn(after, game).cars["2"]).toBeUndefined();
    expect(after.run.hp).toBeLessThan(hp);
  });
});

// T4 r1 verifier, finding 6: with two models standing the screen said "Beat the 3 standing to win the fight.", while
// felling the Town alone wins it, and that choice is the fight's whole question (10.2).
describe("the Company Town's goal line", () => {
  it("names the Town, not a count of those standing, while its models stand", () => {
    let s = start("a2_town", [["brace", 0], ["brace", 0], ["brace", 0], ["brace", 0], ["brace", 0]]);
    for (let i = 0; i < 4 && read(s, game).enc.enemies.length < 3; i++) s = endTurn(s, "", game).state;
    expect(read(s, game).enc.enemies).toHaveLength(3);
    // Its fall is no win before it has thrown its house: that comes in then.
    expect(renderObservation(observe(game, s))).toContain("Clear the room and 1 Company House comes in.");
    const screen = renderObservation(observe(game, edit(s, (_es, t) => void (t.thrown = { foe: 99, turn: 1, down: true }), game)));
    expect(screen).toContain("Beat the Company Town to win the fight.");
    expect(screen).not.toMatch(/Beat the \d+ standing/);
  });
});
