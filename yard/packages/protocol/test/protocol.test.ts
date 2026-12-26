// Action names, command parsing and the text screen, on a hand-built observation.

import { describe, expect, it } from "vitest";
import type { LegalAction, Observation } from "@yard/core";
import { actionKey, buildExampleState, cardId, caseId, examplePayload, leadId, observe, relicId, spendAction, step } from "@yard/core";
import { noir, wineCellarExample } from "@yard/content-noir";
import { actionNames, narrate, parseCommand, renderObservation } from "../src/index.ts";
import { NOIR_VOCABULARY, encounterObservation, key, LEGAL, uid } from "./fixtures.ts";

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

  // Regression (ask mothlight, 2026-12-22): burning one of two alike read "… [mech:wick:light:1]" in the list of choices.
  it("keeps names unique: actions that would share a name are numbered, and none shows its key", () => {
    const obs = encounterObservation();
    const twice: Observation = {
      ...obs,
      legal: [...LEGAL, { key: key("endTurn:::opt"), action: spendAction([], true) }, { key: key("endTurn::b"), action: spendAction([]) }],
      endTurnNames: { ...obs.endTurnNames, "endTurn:::opt": "end turn, optional step first", "endTurn::b": "end turn" },
    };
    const names = actionNames(twice).map((n) => n.name);
    expect(new Set(names).size).toBe(names.length);
    expect(names).toContain("end turn, optional step first");
    expect(names).toContain("end turn (1)");
    expect(names).toContain("end turn (2)");
  });

  it("names board, reward and fence actions from what the screen shows", () => {
    const base = encounterObservation();
    const board: Observation = {
      ...NOIR_VOCABULARY,
      run: base.run,
      screen: {
        view: "board",
        offDutyLeft: 4,
        offDutyNot: null,
        offDutyUsable: 4,
        offDutyLosers: [],
        restHeals: 0,
        mustFollow: null,
        leads: [
          {
            lead: leadId("letter"),
            title: "Mr. Ashworth's Letter",
            text: "A letter.",
            hints: ["key"],
            routes: ["the docks", "the house"],
            lastDay: 5,
            reward: "15 gold and a card",
            pays: [{ gold: 15, relic: false, card: true, takes: [] }],
            cold: "the letter burns",
            goesCold: { cold: "consequence", says: "the letter burns", cases: [] },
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
    expect(actionNames(board).map((n) => n.name)).toEqual(["follow Mr. Ashworth's Letter by the docks", "follow Mr. Ashworth's Letter by the house", "rest"]);
    // Rule 109 (ruling 22, 2026-12-04): a day when no day off may be taken says why; the days off are those that can still be taken.
    const barred = renderObservation({ ...board, screen: { ...board.screen, offDutyLeft: 3, offDutyUsable: 2, offDutyNot: "No day off two days running" } as never, legal: board.legal.slice(0, 2) });
    // The words table's name for an off-duty action, "day off" (noirWords.daysOff, 2026-12-09).
    expect(barred.split("\n").slice(1, 3)).toEqual(["Leads (2 days off left):", "  No day off two days running (rule 109)."]);

    const fence: Observation = {
      ...NOIR_VOCABULARY,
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
    expect(actionNames(fence).map((n) => n.name)).toEqual(["buy Duck for 50", "buy Matchbook for 150", "remove Jab #1 for 75", "leave the shop"]);
    // The number and the price may be left out.
    for (const [typed, i] of [["buy Duck", 0], ["buy matchbook", 1], ["remove Jab", 2], ["remove Jab #1", 2]] as const) expect(parseCommand(typed, actionNames(fence))).toEqual({ ok: true, legal: fence.legal[i] });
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

  // Regression (ask only-skating T5-land-match): the module reads a landing by its foe, so "Land on Bailiff 1 for 75"
  // ran the listed "Land on Bailiff 1 for 55" and "Land on Long Mask 2 for 26" ran "Land on Long Mask for 26", with no
  // word: a player whose sum was wrong was never told, and the log kept a command beside another action.
  it("refuses an end of the turn typed with a number the listed one does not say, and names the ends offered", () => {
    const end = (payload: string) => ({ key: actionKey({ t: "endTurn", payload }), action: { t: "endTurn", payload } }) as LegalAction;
    const [land, mask] = [end("land:1"), end("land:2")];
    const obs = { ...encounterObservation(), legal: [LEGAL[3]!, land, mask], endTurnNames: { "endTurn::": "end turn", [land.key]: "Land on Bailiff 1 for 55", [mask.key]: "Land on Long Mask for 26" } } as Observation;
    // The module's reading, as loose as the game's: a landing by its foe's name, whatever sum is typed.
    const read = (typed: string) => (/^land on bailiff/i.test(typed) ? "land:1" : /^land on long mask/i.test(typed) ? "land:2" : null);
    const game = { rules: { mechanics: { defining: { endTurn: { read } } } } } as never;
    const parse = (cmd: string) => parseCommand(cmd, actionNames(obs), obs, game);
    expect(parse("Land on Bailiff 1 for 75")).toEqual({ ok: false, error: '"Land on Bailiff 1 for 75" is not offered now: its 75 is not in "Land on Bailiff 1 for 55". Offered: end turn; Land on Bailiff 1 for 55; Land on Long Mask for 26' });
    expect(parse("Land on Long Mask 2 for 26")).toMatchObject({ ok: false, error: expect.stringMatching(/its 2 is not in "Land on Long Mask for 26"/) });
    // Typed loosely with its own numbers, it stands.
    expect(parse("land on bailiff 1  for 55")).toEqual({ ok: true, legal: land });
    expect(parse("Land on Long Mask for 26")).toEqual({ ok: true, legal: mask });
  });
});

describe("the text screen", () => {
  const text = renderObservation(encounterObservation());
  const lines = text.split("\n");

  it("starts with the run line", () => {
    expect(lines[0]).toBe("Act 1, day 1 (regular). HP 68/70, money 99, deck 4");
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

  // Encounter v2 (2026-12-04; the owner: "I don't want a timer."): the screen names the turn and counts toward nothing.
  it("the encounter's heading is its case and turn, with no Heat turn, and no line speaks of Stalling", () => {
    expect(lines.some((l) => /^.+, turn \d+$/.test(l))).toBe(true);
    expect(lines.some((l) => /Heat|Stalling/.test(l))).toBe(false);
  });

  it("shows the hand left to right with Paired marks", () => {
    const at = lines.indexOf("Hand:");
    expect(lines.slice(at + 1, at + 4)).toEqual([
      "  Jab #1 (1) [boot]: Deal 6 damage.",
      "  Snoop #2 (1) [lens]: Scry 3.",
      // A card that cannot be played says why (tier 2 pilot 1, wording 5).
      "  Shot of Rye #3 (0) [lips]: Gain 1 energy. Drink. [Paired] [cannot play: you refuse another drink at Drunk 10 (rule 81)]",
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
      ...NOIR_VOCABULARY,
      run: base.run,
      screen: { view: "reward", choice: { choice: "bossRelic", options: [{ relic: relicId("matchbook"), name: "Matchbook", text: "Text." }] } },
      legal: [{ key: key("takeRelic:matchbook"), action: { t: "takeRelic", relic: relicId("matchbook") } }],
    });
    expect(reward.split("\n").slice(1)).toEqual(["Take it, or leave it:", "  Matchbook: Text.", "Actions:", "  1. take Matchbook"]);
    // Ruling 23 (2026-12-04): an elite's relic is chosen of two, on the same screen.
    const elite = renderObservation({
      ...NOIR_VOCABULARY,
      run: base.run,
      screen: { view: "reward", choice: { choice: "eliteRelic", options: [{ relic: relicId("matchbook"), name: "Matchbook", text: "Text." }, { relic: relicId("umbrella"), name: "Umbrella", text: "Rain." }] } },
      legal: [{ key: key("takeRelic:matchbook"), action: { t: "takeRelic", relic: relicId("matchbook") } }, { key: key("takeRelic:umbrella"), action: { t: "takeRelic", relic: relicId("umbrella") } }],
    });
    expect(elite.split("\n").slice(1)).toEqual(["Choose a relic:", "  Matchbook: Text.", "  Umbrella: Rain.", "Actions:", "  1. take Matchbook", "  2. take Umbrella"]);
    const over = renderObservation({ ...NOIR_VOCABULARY, run: base.run, screen: { view: "over", result: "won", ending: [] }, legal: [] });
    expect(over.split("\n")).toEqual(["Act 1, day 1 (regular). HP 68/70, money 99, deck 4", "The run is won."]);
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
    // The flags' meanings in the words table's words (2026-12-09).
    expect(lines).toContain("  [now]  Optional: Pocket the cufflink: 1 of key, 0 of 1. Reward: gives $10 and sets *cufflink* (You took a cufflink off Mr. Ashworth's desk).");
    // The Rewrite by its step's name (Words.rewriteBy, 4d item 3).
    expect(lines).toContain('  Rival: The butler burns the letter: "The locked cabinet" now asks 4 of book, and set *letter_burned* (The butler burned the letter). Meter 0 of 2');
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

  // Regression (game2-b2, 2026-12-04, found playing Night Court in the text game): an enemy shown under a cast name acted
  // under its type, "Mugger: you take 4." while the screen listed "the lawyer's man 3". The Anchor's Haller is a Mugger.
  it("names an acting enemy as the screen does, by its cast name", () => {
    const deck = Array.from({ length: 10 }, (_, i) => ({ label: `d${i}`, card: cardId("sweet_talk"), upgraded: false }));
    const first = step(noir, buildExampleState(noir, {
      case: caseId("closing_time_at_the_anchor"), difficulty: "regular", hp: 70, gold: 99, deck, relics: [], flags: [], shuffles: [], enemies: { Haller: 1 }, picks: [],
    }), spendAction([]));
    if (!first.ok) throw new Error("rejected");
    // Nobody swings on turn 1, so his first blow is turn 2's.
    const state = first.state;
    const r = step(noir, state, spendAction([]));
    if (!r.ok) throw new Error("rejected");
    const lines = narrate(r.events, observe(noir, state), observe(noir, r.state));
    expect(lines).toContain("Fritz Haller: you take 4.");
    expect(lines.some((l) => l.startsWith("Mugger:"))).toBe(false);
  });
});

// Regression (B1, 2026-12-04, found playing the Ledger Cage in the text game): a spend that filled a beat's last step and
// then the whole next beat, closing the case, narrated "Next: ." since the screen after it holds no case.
describe("narrating a beat that opens and fills in the spend that closes the case", () => {
  it("names the beat's steps", () => {
    let state = buildExampleState(noir, wineCellarExample.setup);
    const actions = wineCellarExample.script.flatMap((s) => ("act" in s ? [s.act] : []));
    const labels = wineCellarExample.setup.deck.map((d) => d.label);
    const uid = (label: string) => (labels.indexOf(label) + 1) as never;
    for (const a of actions) {
      const before = observe(noir, state);
      const action =
        a.do === "play" ? { t: "play" as const, card: uid(a.card), target: a.target === null ? null : (wineCellarExample.setup.enemies[a.target] as never) } : a.do === "endTurn" ? { t: "endTurn" as const, payload: examplePayload(a, uid) } : null;
      if (action === null) throw new Error("the cellar's script holds no scry");
      const r = step(noir, state, action);
      if (!r.ok) throw new Error("rejected");
      state = r.state;
      if (a === actions.at(-1)) {
        // The cellar's last spend: the key fills The locked door, and the boot moves on and fills Get her out.
        const lines = narrate(r.events, before, observe(noir, state));
        expect(lines).toContain("Next: Get her out.");
        expect(lines).not.toContain("Next: .");
      }
    }
  });
});
