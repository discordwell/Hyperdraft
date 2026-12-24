// Examples of drinking's third design (bible part 1 rules 165-174; the owner's
// numbers, BRIEF 5.3, 2026-12-04): a drink does nothing on the turn you take
// it, and your Drunk is read as your next turn starts. Misses and dead symbols
// are rolled from the example's fixed seed, as any roll an example does not
// state; the checks say how they fell.

import type { RunExample } from "@yard/core";
import { relicId } from "@yard/core";
import { card, endTurn, expect, inCase, play } from "./dsl.ts";

const NINTH = "ninth_street_shakedown";
const ninthFoes = { Mugger: 1, Pickpocket: 2 };

/** Five drinks are read as the next turn starts: an Attack that misses, a card with dead symbols, and cards drawn later that are clear. */
export const nightAfter: RunExample = {
  kind: "run",
  id: "drunk-the-night-after",
  title: "Five drinks: a miss and dead symbols the next turn",
  teaches: [13, 165, 166, 167, 168, 169, 170, 172, 174],
  setup: inCase(NINTH, {
    deck: [
      card("GinA", "bathtub_gin"),
      card("GinB", "bathtub_gin"),
      card("Shot", "shot_of_rye"),
      card("DuckA", "duck"),
      card("SweetTalk", "sweet_talk"),
      card("NeedleBeer", "needle_beer"),
      card("Jab", "jab"),
      card("Snoop", "snoop"),
      card("Haymaker", "haymaker"),
      card("CaseFile", "case_file"),
      card("DuckB", "duck"),
      card("DuckC", "duck"),
    ],
    shuffles: [["GinA", "GinB", "Shot", "DuckA", "SweetTalk", "NeedleBeer", "Jab", "Snoop", "Haymaker", "CaseFile", "DuckB", "DuckC"]],
    enemies: ninthFoes,
    // A seed on which turn 2's draw marks Needle Beer to miss and Case File's symbols dead, and nothing else.
    seed: 189,
  }),
  script: [
    // Five drinks: 7 more energy now, and Drunk 5. Nothing happens on the turn you drink.
    play("GinA"),
    play("GinB"),
    play("Shot"),
    expect(
      { check: "drunk", is: 5 },
      { check: "energy", is: 10 },
      { check: "debuff", is: "Drunk 5: 40% miss, 20% dead symbols" },
      { check: "nextDrunk", is: "Next turn reads Drunk 5: 40% miss, 20% dead symbols; then Drunk 4: 20% miss, 20% dead symbols" },
    ),
    endTurn("SweetTalk", "DuckA"),
    // Turn 2 reads Drunk 5 before it drops to 4. On this seed Needle Beer will miss and Case File's symbols are dead.
    expect(
      { check: "turn", is: 2 },
      { check: "drunk", is: 4 },
      { check: "hand", is: ["NeedleBeer", "Jab", "Snoop", "Haymaker", "CaseFile"] },
      { check: "misses", are: ["NeedleBeer"] },
      { check: "dead", are: ["CaseFile"] },
      { check: "canPlay", card: "CaseFile", is: true },
      { check: "canSpend", card: "CaseFile", is: false },
      { check: "canSpend", card: "NeedleBeer", is: true },
      { check: "debuff", is: "Drunk 4: 20% miss, 20% dead symbols" },
    ),
    // The miss: no damage, and the rest of its text happens.
    play("NeedleBeer", "Mugger"),
    expect({ check: "enemyHp", enemy: "Mugger", is: 32 }, { check: "energy", is: 3 }, { check: "drunk", is: 5 }),
    // A card with dead symbols can still be played, and the cards it draws are never marked.
    play("CaseFile"),
    expect({ check: "hand", is: ["Jab", "Snoop", "Haymaker", "DuckB", "DuckC"] }, { check: "misses", are: [] }, { check: "dead", are: [] }),
    play("Jab", "Mugger"),
    expect({ check: "enemyHp", enemy: "Mugger", is: 26 }),
    endTurn("Snoop", "DuckB"),
    // Turn 3 reads the 5 that Needle Beer brought back, and drops it to 4.
    expect({ check: "turn", is: 3 }, { check: "drunk", is: 4 }),
  ],
};

/** Drink for the turn that ends the fight: the encounter ends before the next turn reads it, so it costs nothing. */
export const burstAndGone: RunExample = {
  kind: "run",
  id: "drunk-never-read",
  title: "Drinking on the turn that ends the fight",
  teaches: [83],
  setup: inCase("the_ragmans_cart_act1", {
    // Encounter v2 batch B4 (2026-12-04): Which cart asks 5, so the Slow Typist lets three cards be spent on turn 1.
    relics: [relicId("typewriter")],
    deck: [
      card("JabA", "jab"),
      card("Duck", "duck"),
      card("Snoop", "snoop"),
      card("CaseFile", "case_file"),
      card("CaseFileB", "case_file"),
      card("Gin", "bathtub_gin"),
      card("Bourbon", "bourbon"),
      card("Haymaker", "haymaker"),
      card("JabB", "jab"),
      card("JabC", "jab"),
    ],
    shuffles: [["JabA", "Duck", "Snoop", "CaseFile", "CaseFileB", "Gin", "Bourbon", "Haymaker", "JabB", "JabC"]],
    enemies: { Ragpicker: 1, Debtor: 2 },
  }),
  script: [
    play("JabA", "Ragpicker"),
    endTurn("Snoop", "CaseFile", "CaseFileB"),
    expect({ check: "case", steps: ["done", [0, 2]] }, { check: "enemyHp", enemy: "Ragpicker", is: 12 }),
    // Two drinks pay for the burst: 8 energy, and Drunk 3, which the next turn would read.
    play("Gin"),
    play("Bourbon"),
    expect({ check: "energy", is: 8 }, { check: "drunk", is: 3 }, { check: "nextDrunk", is: "Next turn reads Drunk 3: 20% miss, 0% dead symbols; then Drunk 2: nothing" }),
    play("Haymaker", "Debtor"),
    play("JabB", "Ragpicker"),
    play("JabC", "Ragpicker"),
    // The Ragpicker falls, so The good coat fills and the case closes on the drinking turn: Drunk clears with the encounter and is never read.
    expect({ check: "ended", result: "victory" }, { check: "turn", is: 2 }),
  ],
};

/** A card kept in your hand is clear the next turn: its marks ended with the turn it was marked on. */
export const keptClear: RunExample = {
  kind: "run",
  id: "drunk-kept-clear",
  title: "A kept card is clear the next turn",
  teaches: [171],
  setup: inCase(NINTH, {
    deck: [
      card("GinA", "bathtub_gin"),
      card("GinB", "bathtub_gin"),
      card("Shot", "shot_of_rye"),
      card("DuckA", "duck"),
      card("SweetTalk", "sweet_talk"),
      card("Sleeve", "sleeve_card"),
      card("Jab", "jab"),
      card("Snoop", "snoop"),
      card("DuckB", "duck"),
      card("CaseFile", "case_file"),
      card("DuckC", "duck"),
      card("DuckD", "duck"),
      card("DuckE", "duck"),
      card("DuckF", "duck"),
    ],
    shuffles: [["GinA", "GinB", "Shot", "DuckA", "SweetTalk", "Sleeve", "Jab", "Snoop", "DuckB", "CaseFile", "DuckC", "DuckD", "DuckE", "DuckF"]],
    enemies: ninthFoes,
    // A seed on which turn 2's draw gives Sleeve Card dead symbols, and Snoop none.
    seed: 9,
  }),
  script: [
    play("GinA"),
    play("GinB"),
    play("Shot"),
    endTurn("SweetTalk", "DuckA"),
    // Turn 2 reads Drunk 5: Sleeve Card's symbols are dead, so it cannot be spent; Pocket keeps it in your hand (rule 8).
    expect({ check: "turn", is: 2 }, { check: "dead", are: ["Sleeve"] }, { check: "canSpend", card: "Sleeve", is: false }),
    endTurn("Snoop"),
    // Its marks ended with turn 2, so on turn 3 it is clear, and can be spent.
    expect({ check: "turn", is: 3 }, { check: "canSpend", card: "Sleeve", is: true }),
  ],
};

/** "Whenever you play a Drink card" waits for the drink's own text: Needle Beer's hits take no Grit from Mean Drunk, the next punch does. */
export const watchersAfter: RunExample = {
  kind: "run",
  id: "drunk-mean-drunk",
  title: "Mean Drunk's Grit comes after the drink",
  teaches: [173],
  setup: inCase(NINTH, {
    deck: [card("MeanDrunk", "mean_drunk"), card("NeedleBeer", "needle_beer"), card("Jab", "jab"), card("Duck", "duck"), card("Snoop", "snoop")],
    shuffles: [["MeanDrunk", "NeedleBeer", "Jab", "Duck", "Snoop"]],
    enemies: ninthFoes,
  }),
  script: [
    play("MeanDrunk"),
    play("NeedleBeer", "Mugger"),
    // Needle Beer's two hits of 4 (sober: twice, plus once a Drunk) land before Mean Drunk's Grit, which comes once its
    // text has finished.
    expect({ check: "enemyHp", enemy: "Mugger", is: 24 }, { check: "status", unit: "player", status: "grit", is: 2 }),
    play("Jab", "Mugger"),
    expect({ check: "enemyHp", enemy: "Mugger", is: 16 }),
  ],
};

export const drunkExamples: readonly RunExample[] = [nightAfter, burstAndGone, keptClear, watchersAfter];
