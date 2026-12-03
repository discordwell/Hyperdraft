// Action names, command parsing and the text screen, on a hand-built observation.

import { describe, expect, it } from "vitest";
import type { Observation } from "@yard/core";
import { buildExampleState, cardId, caseId, leadId, observe, relicId } from "@yard/core";
import { noir } from "@yard/content-noir";
import { actionNames, narrate, parseCommand, renderObservation } from "../src/index.ts";
import { encounterObservation, key, LEGAL, uid } from "./fixtures.ts";

describe("action names", () => {
  it("names each legal action readably, in legal order", () => {
    expect(actionNames(encounterObservation()).map((n) => n.name)).toEqual([
      "play Jab #1 -> Sewer Rat 1",
      "play Jab #1 -> Sewer Rat 2",
      "play Snoop #2",
      "end turn",
      "spend Snoop #2 + Shot of Rye #3",
    ]);
  });

  it("keeps names unique: two actions that would share a name get their keys", () => {
    const obs = encounterObservation();
    const twice: Observation = {
      ...obs,
      legal: [...LEGAL, { key: key("endTurn:::opt"), action: { t: "endTurn", spend: [], optionalFirst: true } }, { key: key("endTurn::b"), action: { t: "endTurn", spend: [], optionalFirst: false } }],
    };
    const names = actionNames(twice).map((n) => n.name);
    expect(new Set(names).size).toBe(names.length);
    expect(names).toContain("end turn, optional step first");
    expect(names).toContain("end turn [endTurn::]");
    expect(names).toContain("end turn [endTurn::b]");
  });

  it("names board, reward and fence actions from what the screen shows", () => {
    const base = encounterObservation();
    const board: Observation = {
      run: base.run,
      screen: {
        view: "board",
        offDutyLeft: 4,
        mustFollow: null,
        leads: [
          {
            lead: leadId("letter"),
            title: "Her Employer's Letter",
            text: "A letter.",
            hints: ["key"],
            routes: ["the docks", "the house"],
            lastDay: 5,
            reward: "15 gold and a card",
            cold: "the letter burns",
            redPencil: false,
            soured: false,
            sameCase: [],
            pushedOutNext: false,
          },
        ],
      },
      legal: [
        { key: key("follow:letter:0"), action: { t: "follow", lead: leadId("letter"), route: 0 } },
        { key: key("follow:letter:1"), action: { t: "follow", lead: leadId("letter"), route: 1 } },
        { key: key("offDuty:rest"), action: { t: "offDuty", what: "rest" } },
      ],
    };
    expect(actionNames(board).map((n) => n.name)).toEqual(["follow Her Employer's Letter by the docks", "follow Her Employer's Letter by the house", "rest"]);

    const fence: Observation = {
      run: base.run,
      screen: {
        view: "fence",
        cards: [{ card: (({ uid: _uid, ...face }) => face)(base.run.deck[3]!), price: 50, sold: false }],
        relics: [{ relic: relicId("matchbook"), name: "Matchbook", text: "Text.", price: 150, sold: false }],
        removalPrice: 75,
        removalUsed: false,
      },
      legal: [
        { key: key("buyCard:duck"), action: { t: "buyCard", card: base.run.deck[3]!.card } },
        { key: key("buyRelic:matchbook"), action: { t: "buyRelic", relic: relicId("matchbook") } },
        { key: key("removeCard:1"), action: { t: "removeCard", card: uid(1) } },
        { key: key("leaveFence"), action: { t: "leaveFence" } },
      ],
    };
    expect(actionNames(fence).map((n) => n.name)).toEqual(["buy Duck for 50", "buy Matchbook for 150", "remove Jab #1 for 75", "leave the fence"]);
  });
});

describe("parsing commands", () => {
  const named = actionNames(encounterObservation());

  it("accepts the number shown on screen, counting from 1", () => {
    expect(parseCommand("2", named)).toEqual({ ok: true, legal: LEGAL[1] });
    expect(parseCommand(" 5 ", named)).toEqual({ ok: true, legal: LEGAL[4] });
  });

  it("accepts the exact name, the name in any case, and the ActionKey", () => {
    expect(parseCommand("play Snoop #2", named)).toEqual({ ok: true, legal: LEGAL[2] });
    expect(parseCommand("END TURN", named)).toEqual({ ok: true, legal: LEGAL[3] });
    expect(parseCommand("endTurn:2,3:", named)).toEqual({ ok: true, legal: LEGAL[4] });
  });

  it("rule 27: accepts spent cards named in any order", () => {
    expect(parseCommand("spend Shot of Rye #3 + Snoop #2", named)).toEqual({ ok: true, legal: LEGAL[4] });
  });

  it("rejects numbers out of range, unknown text and an empty line", () => {
    expect(parseCommand("0", named).ok).toBe(false);
    expect(parseCommand("6", named)).toEqual({ ok: false, error: "no action 6: choose 1 to 5" });
    expect(parseCommand("punch the rat", named).ok).toBe(false);
    expect(parseCommand("   ", named)).toEqual({ ok: false, error: "empty command" });
  });
});

describe("the text screen", () => {
  const text = renderObservation(encounterObservation());
  const lines = text.split("\n");

  it("starts with the run line", () => {
    expect(lines[0]).toBe("Act 1, day 1 (regular). HP 68/70, gold 99, deck 4");
  });

  it("marks the current step and shows progress on the case track", () => {
    expect(lines).toContain("  [done] 1. Calm her: 1 of lips");
    expect(lines).toContain("  [now]  2. Find the bottle: 2 of lens or book, 1 of 2");
  });

  it("rule 47: shows each intent with its computed numbers, and incoming damage after Block", () => {
    expect(lines).toContain("  Sewer Rat 1: HP 5/5, Block 0; intends Bite 2");
    expect(lines).toContain("  Sewer Rat 2: HP 5/5, Block 0, Shaken 2; intends Bite 1");
    expect(lines).toContain("Scene: The Cellar; intends 1 Sewer Rat arrives");
    expect(lines).toContain("Incoming: 3, 3 after Block");
  });

  it("rule 153: shows Stalling like an intent when it will happen", () => {
    const obs = encounterObservation();
    const stalled = { ...obs, screen: { ...obs.screen, stalling: { loss: 2, text: "Stalling: you lose 2 HP" } } } as typeof obs;
    // Rule 153's "ever", which two pilot 1 players could not place: the whole enemy turn, not the encounter.
    expect(renderObservation(stalled).split("\n")).toContain("Stalling: you lose 2 HP at the end of the enemy turn (no enemy will be on the board at any point in that enemy turn)");
    // Rule 159: from the 12th Heat turn Stalling comes with enemies on the board, so the screen gives that reason.
    const late = { ...obs, screen: { ...obs.screen, stalling: { loss: 12, text: "Stalling: you lose 12 HP", why: "longFight" } } } as typeof obs;
    expect(renderObservation(late).split("\n")).toContain("Stalling: you lose 12 HP at the end of the enemy turn (the fight has gone on too long)");
    expect(lines.some((l) => l.startsWith("Stalling"))).toBe(false);
  });

  it("shows the hand left to right with Paired marks", () => {
    const at = lines.indexOf("Hand:");
    expect(lines.slice(at + 1, at + 4)).toEqual([
      "  Jab #1 (1) [boot]: Deal 6 damage.",
      "  Snoop #2 (1) [lens]: Scry 3.",
      // A card that cannot be played says why (tier 2 pilot 1, wording 5).
      "  Shot of Rye #3 (0) [lips]: Gain 1 energy. Drink. [Paired] [cannot play: it would take your Drunk above 4 (rule 81)]",
    ]);
  });

  it("rule 85: the window is always on screen, in order", () => {
    const at = lines.indexOf("Window:");
    expect(at).toBeGreaterThan(0);
    expect(lines[at + 1]).toBe("  Duck #4 (1) [key]: Gain 5 Block.");
    expect(lines).toContain("Draw pile: 2 (1 unseen). Discard: 0. Exhausted: 0.");
  });

  it("ends with the numbered legal actions by name", () => {
    expect(lines.slice(lines.indexOf("Actions:"))).toEqual([
      "Actions:",
      "  1. play Jab #1 -> Sewer Rat 1",
      "  2. play Jab #1 -> Sewer Rat 2",
      "  3. play Snoop #2",
      "  4. end turn",
      "  5. spend Snoop #2 + Shot of Rye #3",
    ]);
  });

  it("renders a reward and the end of a run", () => {
    const base = encounterObservation();
    const reward = renderObservation({
      run: base.run,
      screen: { view: "reward", choice: { choice: "bossRelic", options: [{ relic: relicId("matchbook"), name: "Matchbook", text: "Text." }] } },
      legal: [{ key: key("takeRelic:matchbook"), action: { t: "takeRelic", relic: relicId("matchbook") } }],
    });
    expect(reward.split("\n").slice(1)).toEqual(["Choose a relic:", "  Matchbook: Text.", "Actions:", "  1. take Matchbook"]);
    const over = renderObservation({ run: base.run, screen: { view: "over", result: "won" }, legal: [] });
    expect(over.split("\n")).toEqual(["Act 1, day 1 (regular). HP 68/70, gold 99, deck 4", "The run is won."]);
  });
});

// VERIFY.md section 3: the Ashworth Study as the text game shows it (bible
// section 6.5): the rival's printed result (rule 61), the optional step's
// printed reward (rule 43), and a Scene that otherwise does nothing.
describe("the Ashworth Study screen", () => {
  const deck = Array.from({ length: 10 }, (_, i) => ({ label: `d${i}`, card: cardId("duck"), upgraded: false }));
  const state = buildExampleState(noir, {
    case: caseId("ashworth_study"), difficulty: "regular", hp: 70, gold: 99, deck, relics: [], flags: [], shuffles: [], picks: [], enemies: {},
  });
  const lines = renderObservation(observe(noir, state)).split("\n");

  it("prints the optional step's reward and the rival's result beside the case, each flag with what it records (rule 103)", () => {
    expect(lines).toContain("  [now]  Optional: Pocket the cufflink: 1 of key, 0 of 1. Reward: sets *cufflink* (Augie pocketed the cufflink in the Ashworth study).");
    expect(lines).toContain("  Rival: The letter burns: Rewrite step 3 to 3 of book, and set *letter_burned* (The Ashworth butler burned the Alderman's papers). Meter 0 of 4");
  });

  it("shows the Scene doing nothing on turn 1", () => {
    expect(lines).toContain("Scene: The Study; does nothing");
  });
});

describe("narration", () => {
  it("says what a status change leaves, in words: 'Goon 2: you have 2 Exposed.', and a bare line opens with a capital", () => {
    const obs = encounterObservation();
    const events = [
      { block: "enemyAct" as const, label: "Goon 2", children: [{ e: "status" as const, unit: { unit: "player" as const }, status: "exposed" as const, delta: 2, after: 2 }] },
      { block: "endTurn" as const, label: "", children: [{ e: "status" as const, unit: { unit: "player" as const }, status: "exposed" as const, delta: -2, after: 0 }] },
    ];
    expect(narrate(events, obs, obs)).toEqual(["Goon 2: you have 2 Exposed.", "You have no Exposed."]);
  });
});
