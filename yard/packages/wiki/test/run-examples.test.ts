// The run-level example runner (core/src/examples/run-level.ts) on the noir
// game: a stated run, board, reward, Fence and Study actions through the real
// `step`, and checks that report what they found.

import { describe, expect, it } from "vitest";
import type { CardDef, CardId, Game, RunExample } from "@yard/core";
import { buildRunExampleState, caseId, leadId, observe, runRunExample, starterEntries } from "@yard/core";
import { noir } from "@yard/content-noir";
import { card, endTurn, inCase } from "../src/examples/dsl.ts";
import { rags } from "../src/examples/case.ts";
import { fence, morning } from "../src/examples/run.ts";
import { viewExample } from "../src/examples.ts";

/** The first game with shop-only copies of two of its cards and a second shelf of two (LN538). */
function shelved(): Game {
  const c = noir.content;
  const own = Object.fromEntries(["canvass", "peephole"].map((id): [string, CardDef] => [`shelf_${id}`, { ...c.cards[id as CardId]!, id: `shelf_${id}` as CardId, name: `Shelf ${c.cards[id as CardId]!.name}`, fenceOnly: true } as CardDef]));
  return { ...noir, content: { ...c, cards: { ...c.cards, ...own }, economy: { ...c.economy, fence: { ...c.economy.fence, secondShelf: { cards: 2 } } } } } as Game;
}

const board = (day: number): RunExample["setup"] => ({ difficulty: "regular", seed: 1, start: { at: "board", day }, board: [{ lead: leadId("a1_midpoint_the_jungle_under_the_viaduct"), lastDay: 11, soured: false }], offDutyLeft: 2 });

describe("run examples", () => {
  it("label the starter deck by name, numbering repeats", () => {
    expect(starterEntries(noir, { difficulty: "hard" }).map((d) => d.label)).toEqual(["Jab1", "Jab2", "Duck1", "Duck2", "RoughUp", "Snoop", "SweetTalk", "ShotofRye", "CaseFile", "Gumshoe", "Hangover"]);
  });

  it("start on the board exactly as stated, without running the morning", () => {
    const { state } = buildRunExampleState(noir, board(6));
    const obs = observe(noir, state);
    expect(obs.screen.view === "board" ? obs.screen.leads.map((l) => l.lead) : null).toEqual(["a1_midpoint_the_jungle_under_the_viaduct"]);
    expect(state.run.day).toBe(6);
  });

  it("run a morning as the game runs it, and keep its events for the page", () => {
    const report = runRunExample(noir, morning);
    expect(report.ok, JSON.stringify(report.failures)).toBe(true);
    expect(report.start?.events.length).toBeGreaterThan(0);
  });

  it("pass through the Fence and report a wrong check with what was found", () => {
    expect(runRunExample(noir, fence).ok).toBe(true);
    const wrong: RunExample = { ...fence, script: [{ act: { do: "fence" } }, { expect: [{ check: "fence", cards: 5, halfPrice: 1, relics: 3, removal: 75 }, { check: "day", is: 9 }] }] };
    expect(runRunExample(noir, wrong).failures.map((f) => f.actual)).toEqual(["Fence: 6 cards, removal 100", "day 6"]);
  });

  // An example buys by place, both shelves in one row (core `cardsForSale`): the seventh card is the second shelf's first.
  it("buy a second-shelf card by its place after the first shelf's, and name it on the page", () => {
    const g = shelved();
    const ex: RunExample = { ...fence, id: "shelf", script: [{ act: { do: "fence" } }, { act: { do: "buyCard", at: 6, label: "Shelf" } }, { expect: [{ check: "card", card: "Shelf", inDeck: true }] }] };
    const report = runRunExample(g, ex);
    expect(report.ok, JSON.stringify(report.failures)).toBe(true);
    expect(report.cards.get("Shelf")?.card).toMatch(/^shelf_/);
    const said = viewExample(g, ex).steps.flatMap((st) => (st.kind === "act" ? [st.text] : []));
    expect(said[1]).toMatch(/^Buy the Fence's seventh card \(Shelf [A-Za-z ]+, \d+ gold\)\.$/);
  });

  it("stop at an action with nothing at that place, saying so", () => {
    const ex: RunExample = { kind: "run", id: "x", title: "x", teaches: [], setup: board(6), script: [{ act: { do: "takeCard", at: 0, label: "New" } }] };
    expect(runRunExample(noir, ex).failures.map((f) => f.actual)).toEqual(["nothing to takeCard at that place on this screen (board)"]);
  });

  it("name a card the game adds, so a check can find it", () => {
    const report = runRunExample(noir, rags);
    expect(report.ok, JSON.stringify(report.failures)).toBe(true);
    expect(report.cards.get("Bruise")?.card).toBe("bruise");
  });

  it("name a card taken from an offer by its label", () => {
    const ex: RunExample = {
      kind: "run",
      id: "take",
      title: "take",
      teaches: [],
      setup: inCase("wine_cellar", {
        deck: [card("CrossRef", "cross_reference"), card("IndexCards", "index_cards"), card("Jab", "jab"), card("Duck", "duck"), card("Snoop", "snoop")],
        shuffles: [["CrossRef", "IndexCards", "Jab", "Duck", "Snoop"]],
      }),
      script: [endTurn("CrossRef", "IndexCards"), { act: { do: "takeCard", at: 1, label: "Taken" } }, { expect: [{ check: "card", card: "Taken", inDeck: true }, { check: "deck", size: 6 }] }],
    };
    const report = runRunExample(noir, ex);
    expect(report.ok, JSON.stringify(report.failures)).toBe(true);
    expect(report.cards.get("Taken")).toBeDefined();
  });

  it("refuse a board start on day 1 or 12", () => {
    const report = runRunExample(noir, { kind: "run", id: "x", title: "x", teaches: [], setup: { ...board(12) }, script: [] });
    expect(report.failures[0]?.actual).toBe("setup failed: the board is shown on days 2 to 11, not day 12");
  });

  it("state a street case's rolls by its day", () => {
    const setup = inCase("rats_in_the_coal_cellar_act1", { day: 7, deck: [card("A", "jab"), card("B", "duck")], shuffles: [["B", "A"]] });
    const { state } = buildRunExampleState(noir, setup);
    const obs = observe(noir, state);
    expect(obs.screen.view === "encounter" ? obs.screen.hand.map((h) => h.name) : null).toEqual(["Duck", "Jab"]);
    expect(state.screen.screen === "encounter" ? state.screen.enc.caseId : null).toBe(caseId("rats_in_the_coal_cellar_act1"));
  });
});
