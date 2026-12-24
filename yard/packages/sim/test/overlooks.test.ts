// A player that overlooks a thing or two in every turn of a fight (`--overlooks N`; src/overlooks.ts), on the smithy, whose
// turn is made of cards and of buttons: what it overlooks it neither plays nor reckons with, it draws anew each turn, and
// it finds the card that lies there alone as it would end its turn.

import { describe, expect, it } from "vitest";
import type { Effect, Game, GameState } from "@yard/core";
import { legalAction, legalActions, observe, step } from "@yard/core";
import type { Bot } from "../src/index.ts";
import { makeBot, parseFlags, publicModel, splitFlags } from "../src/index.ts";
import type { Thing } from "../src/overlooks.ts";
import { Overlooked, Overlooks, inFront, overlooksOf } from "../src/overlooks.ts";
import { BIG, CALL, GUARD, JAB, LOOK, SWING, TWO, smithyGame, smithyTurn } from "./ways-game.ts";

const { spec } = parseFlags(splitFlags("--game stub-map --bot t2 --beam 4 --max-nodes 30"));
const searching = (game: Game): Bot => makeBot(game, spec);
const HAND = [SWING, SWING, GUARD, JAB, CALL];
const REST = [SWING, SWING, GUARD, GUARD, CALL, JAB, LOOK, SWING];

type Turn = { readonly drawn: readonly Thing[]; readonly made: string[] };

/** A fight played to its end: what was overlooked as each turn began, and what was done in it. No overlooked thing is played before it is seen. */
function fight(game: Game, start: GameState, share: number | null): Turn[] {
  const overlooked = new Overlooked(share ?? 1);
  const bot = share === null ? searching(game) : new Overlooks(game, searching, overlooked);
  const turns: Turn[] = [];
  let at = 0;
  let s = start;
  while (s.screen.screen === "encounter" && s.screen.enc.turn < 9) {
    const obs = observe(game, s);
    const model = publicModel(game, s);
    const drawn = share === null ? [] : overlooked.at(obs, model);
    if (s.screen.enc.turn !== at) turns.push({ drawn, made: [] });
    at = s.screen.enc.turn;
    const { key } = bot.decide(obs, model);
    const { action } = legalAction(game, s, key)!;
    const still = share === null ? [] : overlooked.at(obs, model);
    if (action.t === "play") expect(still).not.toContainEqual({ thing: "card", card: action.card });
    if (action.t === "mech") expect(still).not.toContainEqual({ thing: "button", button: `act:smithy ${action.payload.split(":")[0]}` });
    turns.at(-1)!.made.push(key);
    const r = step(game, s, action, { events: false });
    if (!r.ok) throw new Error("refused");
    s = r.state;
  }
  return turns;
}

const starts = (game: Game): GameState[] => [1, 2, 3, 4].flatMap((seed) => [TWO, BIG].map((at) => smithyTurn(game, HAND, { at, rest: REST, seed })));

describe("--overlooks", () => {
  it("plays no card and presses no button it overlooks, and draws anew every turn, the same way for the same start", () => {
    const game = smithyGame();
    const played = starts(game).map((s) => fight(game, s, 1));
    expect(starts(game).map((s) => fight(game, s, 1))).toEqual(played);
    const turns = played.flat();
    expect(turns.every((t) => t.drawn.length === 1)).toBe(true);
    expect(new Set(turns.map((t) => t.drawn[0]!.thing))).toEqual(new Set(["card", "button"]));
    const next = played.flatMap((ts) => ts.slice(1).map((t, i) => [ts[i]!.drawn, t.drawn]));
    expect(next.filter(([a, b]) => JSON.stringify(a) !== JSON.stringify(b)).length).toBeGreaterThan(next.length / 2);
    const without = starts(game).map((s) => fight(game, s, null));
    expect(played.filter((ts, i) => JSON.stringify(ts[0]!.made) !== JSON.stringify(without[i]![0]!.made)).length).toBeGreaterThan(0);
    // Two things are the one and another.
    for (const [i, s] of starts(game).entries()) expect(fight(game, s, 2)[0]!.drawn).toEqual([played[i]![0]!.drawn[0], expect.anything()]);
  });

  it("on a turn it draws nothing it is the player under it, move for move", () => {
    const game = smithyGame();
    for (const s of starts(game)) expect(fight(game, s, 1e-9)).toEqual(fight(game, s, null));
  });

  /** The first thing drawn on `s` that `is` holds of, over the luck of many turns: the player that drew it, on that turn's model. */
  const drawing = (game: Game, s: GameState, is: (t: Thing) => boolean, make: (game: Game) => Bot) => {
    const obs = observe(game, s);
    for (let i = 0; i < 200; i++) {
      const model = { ...publicModel(game, s), key: i };
      const overlooked = new Overlooked(1);
      if (is(overlooked.at(obs, model)[0]!)) return { obs, model, bot: new Overlooks(game, make, overlooked) };
    }
    throw new Error("never drawn");
  };

  it("finds the card that lies there alone as it would end its turn, and none while it leaves another", () => {
    const game = smithyGame();
    // A player that ends its turn whatever it holds: how many cards it was shown each time it was asked.
    const ends = (): Bot => ({ name: "ends", reset: () => {}, decide: (o) => ({ key: o.legal.find((l) => l.action.t === "endTurn")!.key, steps: 0, search: null }) });
    const seen: number[] = [];
    const counts = (): Bot => ({ ...ends(), decide: (o, m) => (seen.push(o.legal.filter((l) => l.action.t === "play").length), ends().decide(o, m)) });
    for (const hand of [[SWING], [SWING, SWING]]) {
      const at = drawing(game, smithyTurn(game, hand, { rest: REST }), (t) => t.thing === "card", counts);
      at.bot.decide(at.obs, at.model);
      seen.push(-1);
    }
    expect(seen).toEqual([0, 2, -1, 2, -1]);
  });

  it("plans with a foe whose move does its damage alone, and with a button closed for this turn; the fight's own game is as it was", () => {
    const plain = smithyGame();
    const marked = (effect: Effect): Effect => [...effect.map((op) => (op.op === "attack" ? { ...op, flags: ["reach"] } : op)), { op: "gainBlock", amount: 7, target: { sel: "self" } } as unknown as Effect[number]];
    const enemies = Object.fromEntries(Object.entries(plain.content.enemies).map(([k, e]) => [k, { ...e, pattern: { ...e.pattern, actions: e.pattern.actions.map((a) => ({ ...a, effect: marked(a.effect) })) } }])) as unknown as Game["content"]["enemies"];
    const game: Game = { ...plain, content: { ...plain.content, enemies } };
    const s = smithyTurn(game, HAND, { rest: REST });
    const planned: Game[] = [];
    const watch = (g: Game): Bot => ({ name: "watch", reset: () => {}, decide: (o) => (planned.push(g), { key: o.legal.find((l) => l.action.t === "endTurn")!.key, steps: 0, search: null }) });
    const effects = (g: Game): unknown => Object.values(g.content.enemies).find((e) => e.name === "rat")!.pattern.actions.map((a) => a.effect);
    const foe = drawing(game, s, (t) => t.thing === "foe", watch);
    foe.bot.decide(foe.obs, foe.model);
    expect(effects(planned.at(-1)!)).toEqual(Object.values(plain.content.enemies).find((e) => e.name === "rat")!.pattern.actions.map((a) => a.effect));
    expect(effects(game)).toEqual([[{ op: "attack", amount: 5, times: 1, flags: ["reach"] }, { op: "gainBlock", amount: 7, target: { sel: "self" } }]]);
    // A foe that does nothing but hit has nothing to overlook.
    expect(inFront(observe(plain, smithyTurn(plain, HAND, { rest: REST }))).filter((t) => t.thing === "foe")).toEqual([]);

    const button = drawing(game, s, (t) => t.thing === "button", watch);
    button.bot.decide(button.obs, button.model);
    const stokes = (turn: number): boolean => {
      if (s.screen.screen !== "encounter") throw new Error("no fight");
      return legalActions(planned.at(-1)!, { ...s, screen: { ...s.screen, enc: { ...s.screen.enc, turn } } }).some((l) => l.key === "mech:smithy:stoke");
    };
    expect([stokes(1), stokes(2)]).toEqual([false, true]);
  });

  it("takes a number above 0", () => {
    expect(["1", "2", "0.5", "0", "-1", "two", ""].map(overlooksOf)).toEqual([1, 2, 0.5, null, null, null, null]);
  });
});
