// The encounter's life and playing cards: rules 5-9, 15-16, 46-48, 71, 94, 95, 97, 99, 139, 146.
// Unit: engine (U1).

import { beforeAll, describe, expect, it, vi } from "vitest";
import { A, C, E, F, K, R, capture, eid, labels, sim, uid } from "./harness.ts";
import { drive, setFinishCardPlay } from "./fakes/interpreter.ts";
import { closed } from "./fakes/run.ts";
import { canPlayCard, finishCardPlay, finishEncounter, needsTarget, playCard, startEncounter } from "../../src/engine/encounter.ts";
import { actionDef, effectiveAction, HESITATE, refreshSwappedIntents, showEnemyIntent } from "../../src/engine/intents.ts";
import { encounterKey, rngKeys } from "../../src/rng-keys.ts";
import { actionId } from "../../src/ids.ts";
import type { EncSim } from "../../src/rules.ts";
import type { CardFace } from "../../src/content.ts";
import type { Screen } from "../../src/state.ts";
import type { Spec } from "./harness.ts";

vi.mock("../../src/engine/interpreter.ts", () => import("./fakes/interpreter.ts"));
vi.mock("../../src/engine/zones.ts", () => import("./fakes/zones.ts"));
vi.mock("../../src/run/difficulty.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes/run.ts")).difficulty }));
vi.mock("../../src/run/rewards.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes/run.ts")).rewards }));

beforeAll(() => setFinishCardPlay(finishCardPlay));

/** Read through a call: TypeScript still believes the screen is the board set just before. */
const screenOf = (es: EncSim): Screen => es.state.screen;

/** Starts `caseId` from the board screen; returns the started encounter's EncSim and its events. */
function start(spec: Spec, caseId: typeof K.plain, prepare: (es: EncSim) => void = () => {}): { es: EncSim; events: string[] } {
  const base = sim(spec);
  prepare(base);
  base.state.screen = { screen: "board" };
  const events = labels(capture(base, () => startEncounter(base, { caseId, soured: false, street: null })));
  const screen = screenOf(base);
  if (screen.screen !== "encounter") throw new Error("not in an encounter");
  return { es: { ...base, enc: screen.enc }, events };
}

describe("starting an encounter", () => {
  it("rule 95 (order): draw pile shuffled, start-of-encounter effects, first intents, then turn 1 starts", () => {
    const { es, events } = start({ deck: [C.jab, C.duck, C.jab], relics: [R.opener] }, K.rats);
    expect(events).toEqual([
      "[play]",
      "[encounterStart]",
      "encounterStarted",
      "arrived:1",
      "arrived:2",
      "shuffled",
      "triggered:relic_opener",
      "block:player:4",
      "intent:1:bite",
      "intent:2:bite",
      "intent:scene:rats",
      "[turnStart]",
      "turnStarted",
      // Rule 13 keeps Block gained before your first turn: no Block is removed on turn 1.
      "energy:3",
      "move:1:unseen>hand",
      "move:2:unseen>hand",
      "move:3:unseen>hand",
    ]);
    expect(es.enc.turn).toBe(1);
    expect(es.enc.enemies.map((e) => [e.uid, e.hp, e.intent?.action])).toEqual([[eid(1), 5, A.bite], [eid(2), 5, A.bite]]);
  });

  it("a slot's `skip` starts its foe that many moves into its order, its first moves counted, so two of a kind are a move apart", () => {
    const base = sim({});
    const slot = (enemy: typeof E.dummy, skip?: number) => ({ enemy, cast: null, ownStep: null, ...(skip === undefined ? {} : { skip }) });
    const kase = { ...base.game.content.cases[K.cast]!, enemies: [slot(E.mugger), slot(E.mugger, 1), slot(E.dummy), slot(E.dummy, 1)] };
    const es = { ...base, game: { ...base.game, content: { ...base.game.content, cases: { ...base.game.content.cases, [K.cast]: kase } } } };
    es.state.screen = { screen: "board" };
    startEncounter(es, { caseId: K.cast, soured: false, street: null });
    const screen = screenOf(es);
    if (screen.screen !== "encounter") throw new Error("not in an encounter");
    expect(screen.enc.enemies.map((e) => e.intent?.action)).toEqual([A.sizeUp, A.swing, A.jab, A.guard]);
  });

  it("rule 146: a cast name is fixed, or chosen from closed cases with a fallback, and changes nothing else", () => {
    expect(start({}, K.cast).es.enc.enemies.map((e) => e.cast)).toEqual(["Big Sal", "Stranger", null]);
    const { es } = start({}, K.cast, (b) => b.run.closed.push(K.fight));
    expect(es.enc.enemies.map((e) => e.cast)).toEqual(["Big Sal", "Smoky", null]);
    expect(es.enc.enemies.map((e) => e.hp)).toEqual([20, 20, 20]);
    expect(es.enc.enemies[0]!.ownStep).toBe("s1");
  });

  it("rule 146: with several closed choices the name is a keyed roll, which a forced index states", () => {
    const key = rngKeys.cast(encounterKey(K.cast, null), 1);
    const pick = (index: number) =>
      start({}, K.cast, (b) => {
        b.run.closed.push(K.fight, K.rats);
        (b.run as { forced: Record<string, unknown> }).forced = { [key]: { forced: "index", index } };
      }).es.enc.enemies[1]!.cast;
    // The closed choices in the case's order: Ratking, Smoky.
    expect(pick(0)).toBe("Ratking");
    expect(pick(1)).toBe("Smoky");
  });

  it("rule 139: a flag swap is in force from the start of the encounter", () => {
    const { es } = start({ flags: [F.lampOut] }, K.study);
    expect(es.enc.enemies[0]!.intent?.action).toBe(A.sulk);
  });

  it("rule 139: a flag set during the encounter does not swap", () => {
    const { es } = start({}, K.study);
    es.run.flags.push(F.lampOut);
    capture(es, () => refreshSwappedIntents(es));
    expect(es.enc.enemies[0]!.intent?.action).toBe(A.feed);
  });

  it("rule 139: when a named step fills, a shown intent of the old action changes at once", () => {
    const { es } = start({}, K.study);
    es.enc.progress.beats[0]!.steps[0]!.filled = true;
    const events = labels(capture(es, () => refreshSwappedIntents(es)));
    expect(events).toEqual(["[play]", "intent:1:douse"]);
    expect(es.enc.enemies[0]!.intent).toEqual({ action: A.douse, hesitate: false });
    expect(effectiveAction(es, { actor: "enemy", uid: eid(1) }, A.feed)).toBe(A.douse);
  });
});

describe("patterns (rules 46-48, 57)", () => {
  it("rule 48: an opener runs once in order, then the cycle repeats", () => {
    const es = sim({ enemies: [{ enemy: E.mugger, taken: 0, intent: null }] });
    const shown: string[] = [];
    capture(es, () => {
      for (let t = 1; t <= 4; t++) {
        showEnemyIntent(es, eid(1), t);
        shown.push(es.enc.enemies[0]!.intent!.action);
      }
    });
    expect(shown).toEqual([A.sizeUp, A.swing, A.swing, A.swing]);
  });

  it("rule 57: Hesitate is a built-in intent that does nothing; an unknown action is a content error", () => {
    expect(actionDef(null, HESITATE.id)).toBe(HESITATE);
    expect(HESITATE.effect).toEqual([]);
    expect(() => actionDef(null, actionId("nope"))).toThrow();
  });
});

describe("playing cards", () => {
  it("rule 16: a played card leaves the hand at once and reaches the discard pile only after its text finishes", () => {
    const es = sim({ deck: [C.study, C.jab], hand: [1, 2] });
    capture(es, () => playCard(es, uid(1), null));
    // The fake scry paused the effect: the card is resolving, in neither the hand nor the discard pile.
    expect(es.enc.piles.resolving).toBe(uid(1));
    expect(es.enc.piles.hand.map((h) => h.uid)).toEqual([uid(2)]);
    expect(es.enc.piles.discard).toEqual([]);
    const stack = es.enc.pending!.stack;
    es.enc.pending = null;
    es.stack.push(...stack);
    capture(es, () => drive(es));
    expect(es.enc.piles.resolving).toBeNull();
    expect(es.enc.piles.discard).toEqual([uid(1)]);
  });

  it("rules 15, 17: playing pays its cost in energy", () => {
    const es = sim({ deck: [C.jab], hand: [1], energy: 3, enemies: [{ enemy: E.dummy }] });
    const events = labels(capture(es, () => playCard(es, uid(1), eid(1))));
    expect(events.slice(0, 3)).toEqual(["[play]", "move:1:hand>resolving", "energy:-1"]);
    expect(es.enc.player.energy).toBe(2);
    expect(es.enc.enemies[0]!.hp).toBe(14);
  });

  it("rule 94: Paired text reads whether the card was Paired as it left the hand", () => {
    const paired = sim({ deck: [C.pick], hand: [1] });
    paired.enc.piles.hand[0]!.paired = true;
    capture(paired, () => playCard(paired, uid(1), null));
    expect(paired.enc.player.block).toBe(9);
    const plain = sim({ deck: [C.pick], hand: [1] });
    capture(plain, () => playCard(plain, uid(1), null));
    expect(plain.enc.player.block).toBe(1);
  });

  it("rules 5-7: a Habit stays in play, an Exhaust card leaves the deck for the encounter, a Both card is recorded for the spend", () => {
    const es = sim({ deck: [C.bulwark, C.bluff, C.gun], hand: [1, 2, 3], enemies: [{ enemy: E.dummy }] });
    capture(es, () => {
      playCard(es, uid(1), null);
      playCard(es, uid(2), eid(1));
      playCard(es, uid(3), eid(1));
    });
    expect(es.enc.piles.habits).toEqual([uid(1)]);
    expect(es.enc.piles.exhausted).toEqual([uid(2)]);
    expect(es.enc.piles.discard).toEqual([uid(3)]);
    expect(es.enc.turnState.bothPlayed).toEqual([uid(3)]);
  });

  it("rules 9, 15, 71: Junk, unaffordable cards and targeted cards with no enemy cannot be played", () => {
    const es = sim({ deck: [C.bruise, C.jab, C.duck], hand: [1, 2, 3], energy: 1 });
    expect(canPlayCard(es, uid(1))).toBe(false);
    // No enemy on the board: Jab needs a target, Duck does not.
    expect(canPlayCard(es, uid(2))).toBe(false);
    expect(canPlayCard(es, uid(3))).toBe(true);
    es.enc.player.energy = 0;
    expect(canPlayCard(es, uid(3))).toBe(false);
  });

  it("no card can be played while a choice is pending", () => {
    const es = sim({ deck: [C.duck], hand: [1] });
    es.enc.pending = { choice: { choice: "scryPlace", revealed: [uid(1)], shuffledAt: null }, stack: [] };
    expect(canPlayCard(es, uid(1))).toBe(false);
  });

  it("rule 71: a card targets an enemy when any part names the chosen enemy, inside Paired branches too", () => {
    const face = (effect: CardFace["effect"]): CardFace => ({ cost: 0, keywords: [], effect });
    expect(needsTarget(face([{ op: "block", amount: 5 }]))).toBe(false);
    expect(needsTarget(face([{ op: "if", cond: { cond: "paired" }, then: [{ op: "damage", amount: 7, times: 1, target: { sel: "chosen" } }], else: [] }]))).toBe(true);
    expect(needsTarget(face([{ op: "damage", amount: 4, times: 2, target: { sel: "allEnemies" } }]))).toBe(false);
  });
});

describe("ending an encounter (rules 97, 99)", () => {
  it("rule 97: victory records the result, temporary cards leave the deck, and the case closes", () => {
    const es = sim({ deck: [C.jab, C.bruise], hand: [1, 2], turn: 3 });
    es.enc.progress.beats[0]!.steps[0]!.filled = true;
    es.enc.outcome = "victory";
    closed.length = 0;
    const events = labels(capture(es, () => finishEncounter(es)));
    expect(events).toEqual(["[play]", "[encounterEnd]", "encounterEnded", "cardRemoved"]);
    expect(Object.keys(es.run.deck)).toEqual(["1"]);
    expect(es.run.lastEncounter).toEqual({ case: K.plain, result: "victory", way: "cracked", turns: 3 });
    expect(closed).toEqual([K.plain]);
    expect(es.state.screen.screen).toBe("board");
  });

  it("rule 99: at 0 HP the run is lost", () => {
    const es = sim({ hp: 0 });
    es.enc.outcome = "loss";
    const events = labels(capture(es, () => finishEncounter(es)));
    expect(events).toContain("runEnded");
    expect(es.state.screen).toEqual({ screen: "over", result: "lost" });
  });
});
