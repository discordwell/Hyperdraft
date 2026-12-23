// What a model player reads on every turn, kept short without hiding
// anything: spends on one line when they are exactly every set of 1 to k
// cards, the brief form's card text left out once shown, and narration of
// what the screen alone would not say happened.

import { describe, expect, it } from "vitest";
import type { EventBlock, Observation, UnitRef } from "@yard/core";
import { actElites, cardUid, newRun, observe, parseSpendPayload, relicId, seed } from "@yard/core";
import { noir } from "@yard/content-noir";
import { actionNames, cardTextKey, narrate, parseCommand, renderObservation, shownCardTexts } from "../src/index.ts";
import type { NamedAction } from "../src/index.ts";
import { encounterObservation } from "./fixtures.ts";

const opening = (): Observation => observe(noir, newRun(noir, { seed: seed(3), difficulty: "regular" }));
const isSpend = (n: NamedAction) => n.legal.action.t === "endTurn" && parseSpendPayload(n.legal.action.payload)!.spend.length > 0;
const actionLines = (text: string) => text.split("\n").slice(text.split("\n").indexOf("Actions:") + 1);

// Regression (test players of Mothlight's, 2026-12-23): nineteen lines for one choice, and a full hand that said nothing.
describe("a choice of a card, and the hand's limit", () => {
  it("tells the choices that differ in the card alone in one line, each with its number in the list", () => {
    const board = opening();
    const cards = board.run.deck.slice(0, 5);
    const legal = [...cards.map((c) => ({ key: `removeCard:${c.uid}`, action: { t: "removeCard", card: c.uid } })), { key: "leaveFence", action: { t: "leaveFence" } }];
    const fence = { ...board, legal, screen: { view: "fence", cards: [], relics: [], removalPrice: 60, removalUsed: false } } as unknown as Observation;
    const named = actionNames(fence);
    const said = actionLines(renderObservation(fence));
    expect(said).toHaveLength(2);
    expect(said[0]).toMatch(/^  remove a card for 60\. Type the card's number: 1 \S/);
    for (const [i, c] of cards.entries()) expect(said[0]).toContain(`${i + 1} ${c.name} #${c.uid}`);
    expect(said[1]).toBe(`  6. ${named[5]!.name}`);
    const few = { ...fence, legal: legal.slice(2) } as unknown as Observation;
    expect(actionLines(renderObservation(few))).toEqual(actionNames(few).map((n, i) => `  ${i + 1}. ${n.name}`));
  });

  it("says what a full hand does while a draw or two would fill it", () => {
    const obs = encounterObservation();
    const at = (handCap: number) => renderObservation({ ...obs, screen: { ...obs.screen, handCap } } as Observation);
    const held = obs.screen.view === "encounter" ? obs.screen.hand.length : 0;
    expect(at(held + 2)).toContain(`Your hand holds ${held + 2} cards at most`);
    expect(at(held + 3)).not.toContain("cards at most");
  });
});

describe("compact spends", () => {
  it("lists every set of 1 to k cards as one line and keeps the other actions' numbers", () => {
    const obs = opening();
    const named = actionNames(obs);
    const spends = named.filter(isSpend);
    expect(spends.length).toBeGreaterThan(1);
    const most = Math.max(...spends.map((n) => (n.legal.action.t === "endTurn" ? parseSpendPayload(n.legal.action.payload)!.spend.length : 0)));
    const cards = [...new Set(spends.flatMap((n) => n.name.replace(/^spend /, "").split(" + ")))];
    const actions = actionLines(renderObservation(obs, { compactSpends: true }));
    expect(actions.filter((l) => !l.startsWith("  spend "))).toEqual(named.flatMap((n, i) => (isSpend(n) ? [] : [`  ${i + 1}. ${n.name}`])));
    const line = actions.filter((l) => l.startsWith("  spend "));
    expect(line).toHaveLength(1);
    expect(line[0]).toMatch(new RegExp(`^  spend 1 to ${most} of: `));
    for (const c of cards) expect(line[0]).toContain(c);
    // Every spend the line describes is one the parser accepts, its cards in any order (rule 27).
    for (const n of spends) expect(parseCommand(`spend ${n.name.replace(/^spend /, "").split(" + ").reverse().join(" + ")}`, named).ok).toBe(true);
  });

  it("lists each spend when they are not every set of the cards", () => {
    const obs = opening();
    const missing = obs.legal.findIndex((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length === 2);
    const partial = { ...obs, legal: obs.legal.filter((_, i) => i !== missing) };
    const actions = actionLines(renderObservation(partial, { compactSpends: true }));
    expect(actions.some((l) => l.startsWith("  spend "))).toBe(false);
    expect(actions).toEqual(actionNames(partial).map((n, i) => `  ${i + 1}. ${n.name}`));
  });

  it("changes nothing without the option", () => {
    const obs = opening();
    expect(actionLines(renderObservation(obs))).toEqual(actionNames(obs).map((n, i) => `  ${i + 1}. ${n.name}`));
  });
});

describe("the brief form", () => {
  it("leaves out the text of a card already shown, and shows a card whose text changed", () => {
    const obs = opening();
    if (obs.screen.view !== "encounter") throw new Error("a run opens on an encounter");
    const [known, changed] = obs.screen.hand.filter((h, i, all) => all.findIndex((x) => x.name === h.name) === i);
    expect(shownCardTexts(obs)).toContain(cardTextKey(known!));
    const text = renderObservation(obs, { known: new Set([cardTextKey(known!), `${changed!.name}: some older text`]) }).split("\n");
    const lineOf = (uid: number) => text.find((l) => new RegExp(`^  [^ ].* #${uid}( |$)`).test(l) && !/^\s+(\d+\.|spend )/.test(l))!;
    expect(lineOf(known!.uid)).not.toContain(known!.text);
    expect(lineOf(changed!.uid)).toContain(`: ${changed!.text}`);
    expect(text).toContain("(Brief: a card's text shown earlier this encounter is left out; `show` prints every text.)");
  });
});

describe("the play count", () => {
  it("rule 160: shows the plays this turn against the limit once the screen carries them", () => {
    const obs = encounterObservation();
    if (obs.screen.view !== "encounter") throw new Error("fixture");
    expect(renderObservation(obs)).not.toContain("Plays this turn");
    const near = { ...obs, screen: { ...obs.screen, plays: { played: 20, limit: 30, text: "Plays this turn: 20 of 30" } } };
    expect(renderObservation(near).split("\n")).toContain("Plays this turn: 20 of 30.");
  });
});

describe("narration of what the screen alone does not say", () => {
  const obs = encounterObservation();
  const player = { unit: "player" as const };

  it("says Block gained, never Block lost (a hit says that)", () => {
    const events: EventBlock[] = [
      { block: "play", label: "Duck", children: [{ e: "block", unit: player, delta: 5, after: 5 }] },
      { block: "enemyAct", label: "Goon 2", children: [{ e: "block", unit: player, delta: -5, after: 0 }] },
    ];
    // The words table: a total reads ", to 5" (noirWords.totals, 2026-12-09; the cold read took "(5)" for a template's part).
    expect(narrate(events, obs, obs)).toEqual(["You gain 5 Block, to 5."]);
  });

  it("says a trigger fired and the energy it gave, but not the turn's own refill", () => {
    const matchbook = relicId("matchbook");
    const events: EventBlock[] = [
      {
        block: "turnStart",
        label: "Turn 2",
        children: [
          { e: "turnStarted", turn: 2 },
          { e: "energy", delta: 3, after: 3 },
          { e: "triggered", by: { src: "relic", relic: matchbook }, on: "turnStart" },
          { e: "energy", delta: 1, after: 4 },
        ],
      },
    ];
    expect(narrate(events, obs, obs)).toEqual(["Turn 2.", "Matchbook triggers.", "You gain 1 energy (4)."]);
  });
});

// Wording a Codex newcomer reported in the smoke playtest (playtests/smoke-2026-12-03, codex-seed-7).
describe("what the smoke playtest found hard to read", () => {
  const obs = encounterObservation();
  const hit = (target: UnitRef, amount: number, absorbed: number): EventBlock[] => [{ block: "enemyAct", label: "Ragpicker", children: [{ e: "hit", target, amount, attack: true, absorbed }] }];
  const player = { unit: "player" as const };

  it("line 3: a hit Block stops entirely says no HP was lost, and a partial one says how much reached HP", () => {
    expect(narrate(hit(player, 5, 5), obs, obs)).toEqual(["Ragpicker: your Block stops all 5; no HP lost."]);
    expect(narrate(hit(player, 5, 2), obs, obs)).toEqual(["Ragpicker: you take 5: 2 into Block, 3 off your HP."]);
    expect(narrate(hit(player, 5, 0), obs, obs)).toEqual(["Ragpicker: you take 5."]);
  });

  it("rules 86-87 (2026-12-06): a scry's reveals are one line, and so are its discards, a window card's included", () => {
    const moved = (card: number, from: "unseen" | "revealed" | "window", to: "revealed" | "discard" | "window", index: number) => ({ e: "cardMoved" as const, card: cardUid(card), from, to, index });
    const events: EventBlock[] = [
      { block: "play", label: "Snoop", children: [moved(2, "unseen", "revealed", 0), moved(1, "unseen", "revealed", 1)] },
      { block: "play", label: "scry", children: [moved(1, "window", "discard", 0), moved(2, "revealed", "discard", 1)] },
    ];
    expect(narrate(events, obs, obs)).toEqual(["Scry reveals Snoop, Jab.", "Scry discards Jab, Snoop."]);
  });

  it("line 7: lost symbols say why", () => {
    const events: EventBlock[] = [{ block: "endTurn", label: "", children: [{ block: "spend", label: "spend", children: [{ e: "spent", cards: [cardUid(2)], symbols: ["lens"] }, { e: "symbolsLost", n: 1, symbols: ["lens"], wilds: 0 }] }] }];
    expect(narrate(events, obs, obs)).toEqual(["Spent Snoop: lens.", "1 spent symbol lost: no step could take it."]);
  });

  it("line 11 (rules 86-87, 2026-12-06): a pending scry lists the window and the new cards in draw order, and says how to answer once", () => {
    if (obs.screen.view !== "encounter") throw new Error("fixture");
    const [jab, snoop] = obs.run.deck;
    const scrying = { ...obs, screen: { ...obs.screen, window: [jab!], pending: { choice: "scryPlace" as const, window: [jab!], revealed: [snoop!], shuffledAt: null, by: null } } };
    const lines = renderObservation(scrying).split("\n");
    const at = lines.indexOf("Scry: your window and the cards this scry revealed, in the order you would draw them now:");
    expect(lines.slice(at + 1, at + 3)).toEqual(["  1. window: Jab #1", "  2. new: Snoop #2 (1) [lens]: Scry 3."]);
    expect(lines[at + 3]).toMatch(/^ {2}Answer once with "scry: keep"/);
  });

  it("line 11: a scry that shuffled the discard pile in marks no card for it (the owner, 2026-12-06, BRIEF 5.14)", () => {
    if (obs.screen.view !== "encounter") throw new Error("fixture");
    const [jab, snoop] = obs.run.deck;
    const scrying = { ...obs, screen: { ...obs.screen, window: [], pending: { choice: "scryPlace" as const, window: [], revealed: [snoop!, jab!], shuffledAt: 1, by: null } } };
    const lines = renderObservation(scrying).split("\n");
    const at = lines.indexOf("Scry: your window and the cards this scry revealed, in the order you would draw them now:");
    expect(lines[at + 1]).toBe("  1. new: Snoop #2 (1) [lens]: Scry 3.");
    expect(lines[at + 2]).toMatch(/^ {2}2\. new: Jab #1 /);
    expect(lines.filter((l) => l.includes("shuffled"))).toEqual([]);
  });
});

// act1-tuned (2026-12-07; break-bleed met rules 120 and 132 only on the forced morning, and was sent into Big Sal at 29
// HP): the text game's board says from the first day that a lead that never goes cold must be followed on its last day,
// as the client's lead card does ("It never goes cold, but on day 10 it must be followed.").
describe("leads that must be followed", () => {
  it("names the day and the rule on Hard's first elite and on the midpoint, before the forced morning", () => {
    const state = newRun(noir, { seed: seed(3), difficulty: "hard" });
    const act = noir.content.acts[0]!;
    state.screen = { screen: "board" };
    state.run.day = 4;
    state.run.leads = [{ lead: actElites(noir, state.run)[0]!, lastDay: 10, soured: false }, { lead: act.midpoint, lastDay: 11, soured: false }];
    const text = renderObservation(observe(noir, state));
    expect(text).toContain("Open until day 10. Reward: 28 to 40 gold, a relic and a card of 5: a power, a rare and 3 at elite odds. It never goes cold, but on day 10 it must be followed (rule 132).");
    expect(text).toContain("Open until day 11. Reward: 12 to 20 gold and a card. It never goes cold, but on day 11 it must be followed (rule 120).");
    expect(text).not.toContain("Today you can only follow");
  });
});
