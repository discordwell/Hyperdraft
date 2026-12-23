// A step between fights that leaves one way on goes on (asks delve A1-fence-one-choice, G2-fence-one-way, G2-fence-buy,
// G2-after-raise; WORDS.md rule 8, a page with one choice): a buy or a removal at the Fence that leaves nothing to pay
// for leaves it, as leaving does, and a module's act on the board that leaves one stop ahead travels to it, on a map and
// where the content says so (`oneWay`). The first game's Fence keeps its page, so its records do not move.

import { describe, expect, it } from "vitest";
import type { Game, GameState, Mechanic } from "../../src/index.ts";
import { LAST_STOP, cloneState, createLog, legalActions, newRun, openFence, seed, step } from "../../src/index.ts";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";
import { game as mapGame } from "../../../../games/stub-map/content/index.ts";

/** The scaffold's pack with the rule unstated: the first game's play. */
const { oneWay: _, ...plainContent } = scaffold.content;
const plain = { ...scaffold, content: plainContent } as Game;

/** A run of `game` standing at the Fence, with gold for its cheapest card and not for anything after it. */
function atFence(game: Game): GameState {
  const s = cloneState(newRun(game, { seed: seed(4), difficulty: "regular" }));
  openFence({ game, state: s, log: createLog(false) });
  if (s.screen.screen !== "fence") throw new Error("no fence");
  const cheapest = Math.min(...s.screen.stock.cards.map((c) => c.price));
  s.run.gold = cheapest;
  return s;
}

const buyCheapest = (game: Game, s: GameState): GameState => {
  const buy = legalActions(game, s).find((l) => l.action.t === "buyCard")!;
  const r = step(game, s, buy.action);
  if (!r.ok) throw new Error("buy refused");
  return r.state;
};

describe("a buy at the Fence that leaves nothing to pay for", () => {
  it("leaves the Fence on a map", () => {
    const after = buyCheapest(mapGame, atFence(mapGame));
    expect(after.screen.screen).not.toBe("fence");
  });

  it("leaves it on the lead board where the content says so, and keeps its page with one way out where it does not", () => {
    expect(buyCheapest(scaffold, atFence(scaffold)).screen.screen).not.toBe("fence");
    const kept = buyCheapest(plain, atFence(plain));
    expect(kept.screen.screen).toBe("fence");
    expect(legalActions(plain, kept).map((l) => l.action.t)).toEqual(["leaveFence"]);
  });

  // delve ADDENDUM-15 item 3 (2026-12-20): a game may keep its shop open until the player leaves (`FenceDef.stays`).
  it("keeps the Fence open on a map where the content keeps the shop open, until the player leaves", () => {
    const eco = mapGame.content.economy;
    const open = { ...mapGame, content: { ...mapGame.content, economy: { ...eco, fence: { ...eco.fence, stays: "open" } } } } as Game;
    const kept = buyCheapest(open, atFence(open));
    expect(kept.screen.screen).toBe("fence");
    expect(legalActions(open, kept).map((l) => l.action.t)).toEqual(["leaveFence"]);
    const left = step(open, kept, { t: "leaveFence" });
    if (!left.ok) throw new Error("leave refused");
    expect(left.state.screen.screen).not.toBe("fence");
    expect(left.state.screen.screen).toBe(buyCheapest(mapGame, atFence(mapGame)).screen.screen);
  });
});

describe("a module's act on the board that leaves one stop ahead", () => {
  // The smith: one raise between fights, listed until it is taken.
  const smith: Mechanic = {
    ...scaffold.rules.mechanics.defining,
    hub: {
      menu: (_g, _run, r) => ((r as { raised?: boolean } | null)?.raised === true ? [] : [{ payload: "raise", name: "Raise", price: "free" }]),
      apply: () => ({ raised: true }),
    },
  };
  const game: Game = { ...mapGame, rules: { ...mapGame.rules, mechanics: { ...mapGame.rules.mechanics, defining: smith } } };

  it("travels to it, as arriving at such a stop does", () => {
    const s = cloneState(newRun(game, { seed: seed(2), difficulty: "regular" }));
    const map = s.run.map!;
    // A stop of the row before the last fight: its one way on is the last fight.
    const before = map.stops.find((x) => x.to.length === 1 && map.stops.find((y) => y.id === x.to[0])?.kind === LAST_STOP)!;
    map.at = before.id;
    s.screen = { screen: "board" };
    expect(legalActions(game, s).map((l) => l.action.t).sort()).toEqual(["mech", "travel"]);
    const raise = legalActions(game, s).find((l) => l.action.t === "mech")!;
    const r = step(game, s, raise.action);
    expect(r.ok && r.state.screen.screen).toBe("encounter");

    // Where the map says "acted", the act ends on the board, and that one way on waits for the press.
    const waiting: Game = { ...game, content: { ...game.content, map: { ...game.content.map!, waits: ["acted"] } } };
    const kept = step(waiting, s, raise.action);
    if (!kept.ok) throw new Error("the act was refused");
    expect(kept.state.screen.screen).toBe("board");
    expect(legalActions(waiting, kept.state).map((l) => l.action.t)).toEqual(["travel"]);
  });
});

// HubOffer.forced (only-skating T4 fixer, 2026-12-13; LN318, LN319): an act the game gives is taken before going on.
describe("a module's act the game gives", () => {
  const given = (forced: boolean): Game => {
    const smith: Mechanic = {
      ...scaffold.rules.mechanics.defining,
      hub: {
        menu: (_g, _run, r) => ((r as { raised?: boolean } | null)?.raised === true ? [] : [{ payload: "raise", name: "Raise", price: "free", ...(forced ? { forced: true as const } : {}) }]),
        apply: () => ({ raised: true }),
      },
    };
    return { ...mapGame, rules: { ...mapGame.rules, mechanics: { ...mapGame.rules.mechanics, defining: smith } } };
  };
  const board = (game: Game): GameState => {
    const s = cloneState(newRun(game, { seed: seed(2), difficulty: "regular" }));
    const map = s.run.map!;
    map.at = map.stops.find((x) => x.row === 0)!.id;
    s.screen = { screen: "board" };
    return s;
  };

  it("is all the board offers until it is taken, and the ways on come back after", () => {
    const game = given(true);
    const s = board(game);
    expect(legalActions(game, s).map((l) => l.action.t)).toEqual(["mech"]);
    const r = step(game, s, legalActions(game, s)[0]!.action);
    if (!r.ok) throw new Error("the act was refused");
    expect(legalActions(game, r.state).some((l) => l.action.t === "travel") || r.state.screen.screen !== "board").toBe(true);
  });

  it("stands beside the ways on when it is not forced", () => {
    const game = given(false);
    const types = legalActions(game, board(game)).map((l) => l.action.t);
    expect(types).toContain("mech");
    expect(types).toContain("travel");
  });
});
