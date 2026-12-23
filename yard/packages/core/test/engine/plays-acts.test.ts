// A module that says how each card is played, acts in the player's turn, sends a played card where it likes and keeps
// cards at home (mechanic.ts Plays, Acts, playedTo, sitsOut): what legalActions lists, what `step` takes though it is not
// listed, what the module is told, and where the cards are after.

import { describe, expect, it } from "vitest";
import type { CardUid, Game, GameState, Json, Mechanic, PlayWay } from "../../src/index.ts";
import { actInTurn, createLog, deckCards, encSim, legalAction, legalActions, newRun, observe, seed, step, turnProblem } from "../../src/index.ts";
import { game as stubMap } from "../../../../games/stub-map/content/index.ts";

function firstFight(g: Game): GameState {
  let s = newRun(g, { seed: seed(1), difficulty: "regular" });
  while (s.screen.screen !== "encounter") {
    const r = step(g, s, legalActions(g, s)[0]!.action, { events: false });
    if (!r.ok) throw new Error("refused");
    s = r.state;
  }
  return s;
}
const fight = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc : (() => { throw new Error("no fight"); })());

/** The stub's game with a module that takes every card two ways, listed or not, and one act. */
function spoken(over: Partial<Mechanic> = {}, acted: string[] = []): Game {
  const m = stubMap.rules.mechanics;
  const defining: Mechanic = {
    ...m.defining,
    plays: {
      menu: (): readonly PlayWay[] => [{ target: null, how: "" }, { target: null, how: "young" }],
      problem: (_es, _s, _card, way) => (["", "young", "on=f2"].includes(way.how) ? null : `nothing is called ${way.how}`),
      name: (_es, _s, _card, way) => way.how,
    },
    acts: {
      menu: () => ["wave"],
      problem: (_es, _s, payload) => (payload.startsWith("wave") ? null : "she cannot"),
      name: (_es, _s, payload) => `do ${payload}`,
      apply: (_es, _s, payload) => void acted.push(payload),
    },
    ...over,
  };
  return { ...stubMap, rules: { ...stubMap.rules, mechanics: { ...m, defining } } };
}

describe("a module that says how its cards are played", () => {
  const g = spoken();
  const s = firstFight(g);
  const card = legalActions(g, s).flatMap((l) => (l.action.t === "play" ? [l.action.card] : []))[0]!;

  it("lists its ways and its acts, each named, and takes one it does not list by its key", () => {
    const keys = legalActions(g, s).map((l) => l.key as string);
    expect(keys).toEqual(expect.arrayContaining([`play:${card}`, `play:${card}>young`, `mech:${g.rules.mechanics.defining.id}:wave`]));
    expect(observe(g, s).playNames).toMatchObject({ [`play:${card}>young`]: "young", [`mech:${g.rules.mechanics.defining.id}:wave`]: "do wave" });
    expect(legalAction(g, s, `play:${card}>on=f2`)?.action).toEqual({ t: "play", card, target: null, how: "on=f2" });
    expect(legalAction(g, s, `play:${card}>on=f9`)).toBeNull();
    const no = step(g, s, { t: "play", card, target: null, how: "on=f9" });
    expect(no.ok ? null : no.rejected).toMatchObject({ reason: "illegal", why: "nothing is called on=f9" });
  });

  it("does its act without ending the turn or spending a card", () => {
    const acted: string[] = [];
    const g2 = spoken({}, acted);
    const r = step(g2, s, { t: "mech", id: g2.rules.mechanics.defining.id, payload: "wave twice" });
    expect(r.ok && [fight(r.state).turn, fight(r.state).piles.hand.length]).toEqual([fight(s).turn, fight(s).piles.hand.length]);
    expect(acted).toEqual(["wave twice"]);
  });

  it("counts the turn's acts, and starts the next turn with none", () => {
    const g2 = spoken();
    const wave = { t: "mech", id: g2.rules.mechanics.defining.id, payload: "wave" } as const;
    const after = (from: GameState, a: Parameters<typeof step>[2]): GameState => {
      const r = step(g2, from, a, { events: false });
      if (!r.ok) throw new Error("refused");
      return r.state;
    };
    const twice = after(after(s, wave), wave);
    expect([fight(s), fight(twice)].map((e) => [e.turnState.played, e.turnState.acts])).toEqual([[0, undefined], [0, 2]]);
    const next = after(twice, legalActions(g2, twice).find((l) => l.action.t === "endTurn")!.action);
    expect(fight(next).turnState.acts).toBeUndefined();
  });

  it("makes a move for a search as `step` does, and says there too why one is refused", () => {
    const acted: string[] = [];
    const g2 = spoken({}, acted);
    const es = encSim({ game: g2, state: structuredClone(s), log: createLog(false) });
    const id = g2.rules.mechanics.defining.id;
    expect(turnProblem(es, { t: "mech", id, payload: "dance" })).toBe("she cannot");
    expect(turnProblem(es, { t: "play", card, target: null, how: "on=f9" })).toBe("nothing is called on=f9");
    expect(turnProblem(es, { t: "play", card, target: null, how: "on=f2" })).toBeNull();
    actInTurn(es, id, "wave");
    expect([acted, es.enc.turnState.acts]).toEqual([["wave"], 1]);
  });

  it.each([["hand", "hand"], ["discard", "discard"], ["exhausted", "exhausted"], ["top", "window"]] as const)("sends the played card to %s", (to, pile) => {
    const r = step(spoken({ playedTo: () => to }), s, { t: "play", card, target: null });
    if (!r.ok) throw new Error("refused");
    const piles = fight(r.state).piles;
    const inPile = pile === "hand" ? piles.hand.map((h) => h.uid) : piles[pile];
    expect(inPile).toContain(card);
    expect(piles.resolving).toBeNull();
  });

  // Under `playedStaysOut` the cards played this turn are out until it ends, and a screen draws them so: one sent back is not.
  it.each([["hand", false], ["top", false], ["discard", true], [null, true]] as const)("where a card played stays out, one sent to %s is out: %s", (to, out) => {
    const g2 = spoken({ playedTo: () => to });
    const r = step({ ...g2, content: { ...g2.content, tuning: { ...g2.content.tuning, playedStaysOut: true } } }, s, { t: "play", card, target: null });
    if (!r.ok) throw new Error("refused");
    expect(fight(r.state).turnState.out ?? []).toEqual(out ? [card] : []);
  });

  it("leaves the cards that sit out in the deck and out of the fight", () => {
    const home = (run: GameState["run"]): readonly CardUid[] => deckCards(run).slice(0, 2).map((c) => c.uid);
    const s2 = firstFight(spoken({ sitsOut: (run: GameState["run"], _r: Json) => home(run) }));
    const { piles } = fight(s2);
    const inFight = [...piles.unseen, ...piles.hand.map((h) => h.uid), ...piles.discard];
    expect(home(s2.run).every((c) => !inFight.includes(c))).toBe(true);
    expect(inFight.length).toBe(deckCards(s2.run).length - 2);
  });
});
