// Examples of the bill (bible part 1 rules 165-174; the owner's "play now,
// pay later", 2026-12-03): drink now, and Drunk above 2 is read as your next
// turn starts. Blur and Reeling are rolled from the example's fixed seed, as
// any roll an example does not state; the checks say how they fell.

import type { RunExample } from "@yard/core";
import { relicId } from "@yard/core";
import { after, card, endTurn, expect, inCase, play } from "./dsl.ts";

const NINTH = "ninth_street_shakedown";
const ninthFoes = { Mugger: 1, Pickpocket: 2 };

/** A night at Drunk 4 is billed as the next turn starts: a Blurred card, a miss, and the bill after it. */
export const billPaid: RunExample = {
  kind: "run",
  id: "bill-paid",
  title: "The bill: Blurred cards and a miss",
  teaches: [13, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174],
  setup: inCase(NINTH, {
    relics: [relicId("hair_of_the_dog")],
    deck: [
      card("GinA", "bathtub_gin"),
      card("GinB", "bathtub_gin"),
      card("DuckA", "duck"),
      card("SnoopA", "snoop"),
      card("SweetTalk", "sweet_talk"),
      card("NeedleBeer", "needle_beer"),
      card("CaseFile", "case_file"),
      card("SnoopB", "snoop"),
      card("Haymaker", "haymaker"),
      card("Jab", "jab"),
      card("DuckB", "duck"),
      card("DuckC", "duck"),
    ],
    shuffles: [["GinA", "GinB", "DuckA", "SnoopA", "SweetTalk", "NeedleBeer", "CaseFile", "SnoopB", "Haymaker", "Jab", "DuckB", "DuckC"]],
    enemies: ninthFoes,
  }),
  script: [
    // Two drinks: 6 more energy now, and Drunk 4. Nothing is billed on the turn you drink.
    play("GinA"),
    play("GinB"),
    expect(
      { check: "drunk", is: 4 },
      { check: "energy", is: 9 },
      { check: "spendLimit", is: 2 },
      { check: "nextBill", is: "Next turn: bill 2, each drawn card 40% Blurred, 50% Reeling; then bill 1" },
    ),
    endTurn("SweetTalk"),
    after({ check: "drunk", is: 4 }),
    // Turn 2 reads Drunk 4 before it drops: a bill of 2. On this seed the fourth card drawn comes up Blurred, and you are Reeling.
    expect(
      { check: "turn", is: 2 },
      { check: "drunk", is: 3 },
      { check: "hand", is: ["NeedleBeer", "CaseFile", "SnoopB", "Haymaker", "Jab"] },
      { check: "blurred", are: ["Haymaker"] },
      { check: "reeling", is: true },
      { check: "canPlay", card: "Haymaker", is: false },
      { check: "canSpend", card: "Haymaker", is: false },
      // A Blurred card keeps its pair: Haymaker and Jab show boot side by side.
      { check: "paired", are: ["CaseFile", "SnoopB", "Haymaker", "Jab"] },
      { check: "nextBill", is: "Next turn: bill 1, each drawn card 20% Blurred, 25% Reeling; then no bill" },
    ),
    // The punch to throw first: it misses, and the rest of its text happens. Hair of the Dog then finds no Reeling to end.
    play("NeedleBeer", "Mugger"),
    expect({ check: "enemyHp", enemy: "Mugger", is: 26 }, { check: "reeling", is: false }, { check: "energy", is: 4 }, { check: "drunk", is: 4 }, { check: "hand", is: ["CaseFile", "SnoopB", "Haymaker", "Jab"] }),
    // Cards drawn later in the turn are never Blurred.
    play("CaseFile"),
    expect({ check: "hand", is: ["SnoopB", "Haymaker", "Jab", "DuckB", "DuckC"] }, { check: "blurred", are: ["Haymaker"] }),
    play("Jab", "Mugger"),
    expect({ check: "enemyHp", enemy: "Mugger", is: 20 }),
    endTurn("SnoopB"),
    // Blur ends with the turn: Haymaker went to the discard pile with the rest of the hand.
    expect({ check: "turn", is: 3 }, { check: "drunk", is: 3 }),
  ],
};

/** Drink for the turn that ends the fight: the encounter ends before the bill comes, so it is never paid. */
export const burstAndGone: RunExample = {
  kind: "run",
  id: "bill-never-paid",
  title: "Drinking on the turn that ends the fight",
  teaches: [83],
  setup: inCase("the_ragmans_cart_act1", {
    deck: [
      card("JabA", "jab"),
      card("Duck", "duck"),
      card("Snoop", "snoop"),
      card("CaseFile", "case_file"),
      card("SweetTalk", "sweet_talk"),
      card("Gin", "bathtub_gin"),
      card("Bourbon", "bourbon"),
      card("Haymaker", "haymaker"),
      card("JabB", "jab"),
      card("JabC", "jab"),
    ],
    shuffles: [["JabA", "Duck", "Snoop", "CaseFile", "SweetTalk", "Gin", "Bourbon", "Haymaker", "JabB", "JabC"]],
    enemies: { Ragpicker: 1, YardBull: 2 },
  }),
  script: [
    play("JabA", "Ragpicker"),
    play("Duck"),
    endTurn("Snoop", "CaseFile"),
    expect({ check: "case", steps: ["done", [1, 3]] }, { check: "enemyHp", enemy: "Ragpicker", is: 8 }),
    // Two drinks pay for the burst: 8 energy, and Drunk 3, which the next turn would pay for.
    play("Gin"),
    play("Bourbon"),
    expect({ check: "energy", is: 8 }, { check: "drunk", is: 3 }, { check: "nextBill", is: "Next turn: bill 1, each drawn card 20% Blurred, 25% Reeling; then no bill" }),
    play("Haymaker", "YardBull"),
    play("JabB", "Ragpicker"),
    play("JabC", "Ragpicker"),
    // The Ragpicker falls, so The good coat fills and the case closes on the drinking turn: Drunk clears with the encounter and the bill is never paid.
    expect({ check: "ended", result: "victory" }, { check: "turn", is: 2 }),
  ],
};

export const billExamples: readonly RunExample[] = [billPaid, burstAndGone];
