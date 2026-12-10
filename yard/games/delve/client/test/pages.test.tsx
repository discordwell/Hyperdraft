// Delve's pages between fights (views.tsx, grid.tsx): the run layer has one cell for each way on the board offers and
// keeps the cell dug, the reward and the run layer give every legal action a control (the cards, skip, the forge), the
// forge's offers are read as cards of the deck with a price in ore, and an act's layer holds only that act's rows. Each
// page's model is built from the pack's own run as the contract types it (shape.tsx `DelveObs`, inner actions wrapped).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalAction, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Legal, ShellState } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { CASES } from "../../content/fights.ts";
import { oreOf } from "../../mechanics/course/forge.ts";
import { cellsOf, dugOf, foesOf, layerOf } from "../grid.tsx";
import type { DelveObs, Dug, Model, Shape } from "../shape.tsx";
import { forgeOffers, rewardParts, runParts } from "../views.tsx";

/** The pack's observation as the client's engine gives it off a fight: the row empty, no turn, every action wrapped. */
function obsOf(s: GameState): DelveObs {
  const inner = observe(game, s);
  const legal = inner.legal.map((l): Legal<Shape> => ({ key: l.key as unknown as ActionKey, action: { t: "inner", action: l.action } }));
  return { inner, row: [], ore: oreOf((s.run.mech?.["course"] ?? null) as never), turn: null, legal };
}

const modelOf = (o: DelveObs, dug: readonly Dug[] = []): Model => ({ obs: o, shown: o, view: null, legal: o.legal, aim: null, dug, raised: null, opening: null, shell: {} as ShellState });

/** Each fight turn, the hand laid left to right on the first block that keeps the row one the pack takes; else the next step `pick` chooses. */
function play(seedN: number, stop: (o: DelveObs) => boolean, pick: (o: DelveObs) => string = (o) => o.inner.legal[0]!.key): GameState | null {
  let s = newRun(game, { seed: seed(seedN), difficulty: "regular" });
  for (let i = 0; i < 400 && s.screen.screen !== "over"; i++) {
    const o = obsOf(s);
    if (stop(o)) return s;
    if (o.inner.screen.view === "encounter") {
      const len = (o.inner.screen.mech?.["course"] as { readonly len: number }).len;
      let row: { readonly uid: number; readonly at: number }[] = [];
      for (const h of o.inner.screen.hand)
        for (let at = 0; at < len; at++) {
          const next = [...row, { uid: h.uid, at }].sort((a, b) => a.at - b.at);
          if (legalAction(game, s, `endTurn:${next.map((l) => `${l.uid}@${l.at}`).join(",")}`) !== null) {
            row = next;
            break;
          }
        }
      const r = step(game, s, { t: "endTurn", payload: row.map((l) => `${l.uid}@${l.at}`).join(",") });
      if (!r.ok) throw new Error(`a row the pack took was refused: ${JSON.stringify(r.rejected)}`);
      s = r.state;
      continue;
    }
    const a = legalAction(game, s, pick(o));
    if (a === null) throw new Error(`not legal: ${pick(o)}`);
    const r = step(game, s, a.action);
    if (!r.ok) throw new Error(`refused: ${JSON.stringify(r.rejected)}`);
    s = r.state;
  }
  return null;
}

/** The first run's first reward that offers the forge, and the board after it. */
function pages(): { readonly reward: DelveObs; readonly board: GameState } {
  for (let n = 1; n <= 12; n++) {
    const r = play(n, (o) => o.inner.screen.view === "reward" && (o.inner.screen.hub?.length ?? 0) > 0);
    // Skip the card, so the forge's ore is still there on the board.
    const b = play(n, (o) => o.inner.screen.view === "board", (o) => o.inner.legal.find((l) => l.action.t === "skipCard")?.key ?? o.inner.legal[0]!.key);
    if (r !== null && b !== null) return { reward: obsOf(r), board: b };
  }
  throw new Error("no seed of 1 to 12 reached a reward with the forge and a board");
}

const { reward, board } = pages();

const keysOf = (legal: readonly Legal<Shape>[]) => legal.map((l) => l.key as string).sort();

describe("the run layer", () => {
  it("has one cell for each lead the board offers, and one for walking on when none is left", () => {
    const o = obsOf(board);
    const follows = o.legal.filter((l) => l.action.t === "inner" && l.action.action.t === "follow");
    expect(follows.length).toBeGreaterThan(0);
    const cells = cellsOf(o, o.legal);
    expect(cells.map((c) => c.key as string).sort()).toEqual(keysOf(follows));
    expect(new Set(cells.map((c) => c.place.col)).size).toBe(cells.length);
    // No lead left: the board offers walking on (the chassis's rule 111), and the row has that one cell.
    const empty = obsOf({ ...board, run: { ...board.run, leads: [] } });
    const walk = empty.legal.filter((l) => l.action.t === "inner" && l.action.action.t === "walkBeat");
    expect(walk).toHaveLength(1);
    const on = cellsOf(empty, empty.legal);
    expect(on.map((c) => [c.key, c.place.kind])).toEqual([[walk[0]!.key, "on"]]);
  });

  it("digs the cell a step took, and no cell for the forge", () => {
    const o = obsOf(board);
    for (const c of cellsOf(o, o.legal)) expect(dugOf(o, c.key)).toEqual({ col: c.place.col, what: c.place.kind });
    for (const f of forgeOffers(o, o.legal)) expect(dugOf(o, f.key)).toBeNull();
  });

  it("holds this act's rows only: the cold open on top, then the rows dug since", () => {
    const o = obsOf(board);
    const day = o.inner.run.day;
    // Rows dug in an act before this one stay in the slice; on this act's first board day none of them is drawn.
    const before: Dug[] = [
      { col: 0, what: "fight" },
      { col: 4, what: "elite" },
      { col: 1, what: "on" },
    ];
    const layer = layerOf(modelOf(o, before));
    expect(layer.passed).toHaveLength(day - 1);
    expect(layer.passed.map((c) => c.col).slice(1)).toEqual(before.slice(before.length - (day - 2)).map((d) => d.col));
    const later = obsOf({ ...board, run: { ...board.run, day: 4 } });
    expect(layerOf(modelOf(later, before)).passed.map((c) => [c.col, c.kind])).toEqual([
      [2, "fight"],
      [4, "elite"],
      [1, "on"],
    ]);
  });

  it("gives every legal action of the board a control", () => {
    const m = modelOf(obsOf(board));
    const { layer, forge, rest } = runParts(m);
    expect(forge.length).toBeGreaterThan(0);
    expect(rest).toEqual([]);
    expect([...layer.open.map((c) => c.key as string), ...forge.map((f) => f.key as string)].sort()).toEqual(keysOf(m.legal));
  });

  it("names each fight's foes as a person would say them", () => {
    for (const c of CASES) {
      const line = foesOf(c.id);
      expect(line, c.name).toMatch(/^[A-Z].*\.$/);
      expect(line, c.name).not.toMatch(/\bx\d/);
    }
    expect(foesOf(CASES[0]!.id)).toBe("Two Starving Wolves, then one more.");
  });
});

describe("the reward", () => {
  it("gives every legal action a control: each card, skip, each forge offer", () => {
    const m = modelOf(reward);
    const { cards, skip, forge, rest } = rewardParts(m);
    expect(cards.length).toBeGreaterThan(0);
    expect(skip).not.toBeNull();
    expect(forge.length).toBeGreaterThan(0);
    expect(rest).toEqual([]);
    const drawn = [...cards.map((c) => c.key), skip, ...forge.map((f) => f.key)].map((k) => k as string).sort();
    expect(drawn).toEqual(keysOf(m.legal));
  });

  it("reads every forge offer as a card of the deck with a price in ore", () => {
    for (const f of forgeOffers(reward, reward.legal)) {
      expect(f.card, f.hub.name).not.toBeNull();
      expect(f.ore, f.hub.price).not.toBeNull();
      expect(reward.inner.run.deck.some((c) => c.uid === f.card!.uid)).toBe(true);
      expect(f.ore!.n).toBeGreaterThan(0);
    }
  });
});
