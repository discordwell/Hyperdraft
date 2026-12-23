// The run-level example runner (core/src/examples/run-level.ts) on the noir
// game: a stated run, board, reward, Fence and Study actions through the real
// `step`, and checks that report what they found.

import { describe, expect, it } from "vitest";
import type { CardDef, CardId, Game, RunExample } from "@yard/core";
import { buildRunExampleState, caseId, leadId, observe, runRunExample, starterEntries } from "@yard/core";
import * as noirContent from "@yard/content-noir";
import { noir } from "@yard/content-noir";
import { card, endTurn, inCase } from "../src/examples/dsl.ts";
import { hitsMoveOn, rags } from "../src/examples/case.ts";
import { drinkThenScry, formExamples, habitHearsItsOwnText, scryMoreWhenDrunk } from "../src/examples/forms.ts";
import { wikiExamples } from "../src/examples/index.ts";
import { fence, morning } from "../src/examples/run.ts";
import { viewExample } from "../src/examples.ts";
import { contentExamples } from "../src/game.ts";

/** The first game with shop-only copies of two of its cards and a second shelf of two (LN538). */
function shelved(): Game {
  const c = noir.content;
  const own = Object.fromEntries(["canvass", "peephole"].map((id): [string, CardDef] => [`shelf_${id}`, { ...c.cards[id as CardId]!, id: `shelf_${id}` as CardId, name: `Shelf ${c.cards[id as CardId]!.name}`, fenceOnly: true } as CardDef]));
  return { ...noir, content: { ...c, cards: { ...c.cards, ...own }, economy: { ...c.economy, fence: { ...c.economy.fence, secondShelf: { cards: 2 } } } } } as Game;
}

const board = (day: number): RunExample["setup"] => ({ difficulty: "regular", seed: 1, start: { at: "board", day }, board: [{ lead: leadId("a1_midpoint_the_jungle_under_the_viaduct"), lastDay: 11, soured: false }], offDutyLeft: 2 });

// Each worked example by its own name, in seconds: what the wiki's build checks in two minutes. A card, a foe or a table that
// changes breaks the examples that play it (2026-12-22: five were red on the trunk, found by another game's lead).
describe("every worked example holds as the game stands", () => {
  it.each([...contentExamples(noirContent), ...wikiExamples].map((e) => [e.id, e] as const))("%s", (_, e) => {
    expect(viewExample(noir, e).failures.map((f) => `step ${f.at}: ${f.check === null ? "" : `${JSON.stringify(f.check)} -> `}${f.actual}`)).toEqual([]);
  });
});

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

  it("pass through the shop and report a wrong check with what was found", () => {
    expect(runRunExample(noir, fence).ok).toBe(true);
    const wrong: RunExample = { ...fence, script: [{ act: { do: "fence" } }, { expect: [{ check: "fence", cards: 5, halfPrice: 1, relics: 4, removal: 75 }, { check: "day", is: 9 }] }] };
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
    expect(said[1]).toMatch(/^Buy the shop's seventh card \(Shelf [A-Za-z ]+, \d+ gold\)\.$/);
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

  // The doubled pool's forms F0 to F6 (2026-12-19): each has a worked example on the wiki, and each example reads the
  // form, so the reading the game had before it fails.
  it("show each of the doubled pool's seven forms, and fail on the reading the game had before the form", () => {
    const forms = [hitsMoveOn, ...formExamples];
    expect(forms.map((x) => x.id)).toEqual(["hits-move-on", "scry-more-when-drunk", "a-wild-is-a-boot-card", "damage-equal-to-your-block", "whenever-you-gain-grit", "a-habit-answers-its-own-text", "a-drink-that-scries"]);
    for (const ex of forms) {
      expect(wikiExamples.some((x) => x.id === ex.id), ex.id).toBe(true);
      expect(ex.teaches.length, ex.id).toBeGreaterThan(0);
      const report = runRunExample(noir, ex);
      expect(report.ok, `${ex.id}: ${JSON.stringify(report.failures)}`).toBe(true);
    }
    const with_ = (ex: RunExample, at: number, step: RunExample["script"][number]): RunExample => ({ ...ex, script: ex.script.map((x, i) => (i === at ? step : x)) });
    // F1 without its condition's bonus: Snoop at Drunk 2 would reveal 3.
    expect(runRunExample(noir, with_(scryMoreWhenDrunk, 7, { expect: [{ check: "scry", window: ["DuckB", "DuckC"], revealed: ["JabB", "JabC", "SweetTalk"] }] })).ok).toBe(false);
    // F5 with the Habit in play only after its text: its own Grit would deal nothing.
    expect(runRunExample(noir, with_(habitHearsItsOwnText, 2, { expect: [{ check: "enemyHp", enemy: "Mugger", is: 32 }] })).ok).toBe(false);
    // F6 with the scry after the watchers: Bar Tab would have drawn before the scry showed.
    expect(runRunExample(noir, with_(drinkThenScry, 1, { expect: [{ check: "hand", is: ["Jab", "DuckA", "Snoop", "SweetTalk", "CaseFile"] }] })).ok).toBe(false);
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
