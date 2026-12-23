// A module's setting between fights (mechanic.ts Settings; ask T3-settings; LN2066 (2); pelagic's basic sources, LN2005,
// LN2030): added and taken out free, as often as the player likes. It is never in legalActions, so no bot and no walk of
// every action loops on it; the observation and the text game list it, and legalAction(key) and step take it on the
// screens it is listed on, which stay, a map's board with one way on included. A basic card (content `basic`) is the
// setting's: the shop's paid removal and the Study leave it alone.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../src/index.ts";
import { deckCards, legalAction, legalActions, newRun, observe, removableAt, seed, step } from "../../src/index.ts";
import { ADD, BASIC, ID, REMOVE, game, held, set, stubMap, walk } from "./between.ts";

describe("a module's setting between fights", () => {
  const board = walk(1, (s) => s.screen.screen === "board")!;
  const reward = walk(1, (s) => s.screen.screen === "reward")!;
  const fight = walk(1, (s) => s.screen.screen === "encounter")!;

  it("is never in legalActions, and the observation lists it on the board and a reward screen", () => {
    for (const s of [board, reward]) {
      expect(legalActions(game, s).some((l) => l.key.startsWith("setting:"))).toBe(false);
      const v = observe(game, s).screen;
      if (v.view !== "board" && v.view !== "reward") throw new Error(v.view);
      expect(v.settings).toEqual([{ key: ADD, by: ID, name: "Add a Scaffold Basic", now: "0 held" }]);
    }
  });

  it("is taken by its key as often as wanted, and the screen stays", () => {
    for (const s of [board, reward]) {
      let t = s;
      for (let i = 1; i <= 3; i++) {
        t = set(t, ADD);
        expect(held(t)).toBe(i);
        expect(t.screen).toEqual(s.screen);
        expect(legalActions(game, t)).toEqual(legalActions(game, s));
      }
      t = set(t, REMOVE);
      expect(held(t)).toBe(2);
      const v = observe(game, t).screen;
      expect(v.view === "board" || v.view === "reward" ? v.settings?.map((x) => x.now ?? x.name) : null).toEqual(["2 held", "Take out a Scaffold Basic"]);
    }
  });

  it("is refused where it is not listed: in a fight, and a payload the menu does not list now", () => {
    expect(legalAction(game, fight, ADD)).toBeNull();
    const r = step(game, fight, { t: "setting", id: ID, payload: "add" });
    expect(r.ok).toBe(false);
    expect(legalAction(game, board, REMOVE)).toBeNull();
    expect(step(game, board, { t: "setting", id: ID, payload: "remove:1" }).ok).toBe(false);
    expect(legalAction(game, board, `setting:nobody:add`)).toBeNull();
  });

  it("leaves a basic card to the setting: the shop's paid removal and the Study never take it", () => {
    const s = set(set(board, ADD), ADD);
    const deck = deckCards(s.run);
    const may = removableAt(game, deck);
    expect(deck.filter((c) => c.card === BASIC).length).toBe(2);
    expect(deck.filter((c, i) => c.card === BASIC && may[i])).toEqual([]);
    expect(deck.some((c, i) => c.card !== BASIC && may[i])).toBe(true);
    const study: GameState = { ...s, screen: { screen: "study", left: 2 } };
    const upgrades = legalActions(game, study).flatMap((l) => (l.action.t === "upgrade" ? [l.action.card] : []));
    expect(upgrades.length).toBeGreaterThan(0);
    for (const uid of upgrades) expect(s.run.deck[uid]!.card).not.toBe(BASIC);
    const basic = deck.find((c) => c.card === BASIC)!;
    expect(step(game, study, { t: "upgrade", card: basic.uid }).ok).toBe(false);
  });

  it("stands before a travel the board would take by itself: a board with one way on waits while a setting is listed", () => {
    const oneWay = (g: Game) => (s: GameState) => s.screen.screen === "board" && legalActions(g, s).length === 1 && legalActions(g, s)[0]!.action.t === "travel";
    const seeds = [1, 2, 3, 4, 5, 6, 7, 8];
    const waits = seeds.map((n) => walk(n, oneWay(game)));
    expect(waits.some((s) => s !== null)).toBe(true);
    for (const s of waits) if (s !== null) expect(legalAction(game, s, ADD)).not.toBeNull();
    // WORDS.md rule 8 holds for a game with no setting: no board with one way on and nothing else.
    for (const n of seeds) expect(walk(n, oneWay(stubMap), stubMap)).toBeNull();
  });

  it("a game with no setting lists none: its board and reward screens carry no settings field", () => {
    for (const g of [stubMap]) {
      let s = newRun(g, { seed: seed(2), difficulty: "regular" });
      for (let i = 0; i < 400 && s.screen.screen !== "over"; i++) {
        const v = observe(g, s).screen;
        expect("settings" in v).toBe(false);
        s = (step(g, s, legalActions(g, s)[0]!.action, { events: false }) as { state: GameState }).state;
      }
    }
  });
});
