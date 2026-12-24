// The third way off the board, a foe kept at 0, a card's word to a module with its target, a played card kept out of a
// shuffle, and the plan's events with what they are about (harness unit HR-A; the third game's asks T3-caged,
// T3-zero-say, T3-card-mech, T3-card-aim, T3-played-out, T3-plan-about), proved on the herd fixture (herd.ts) with the
// engine as it runs, the text game and the observation.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, EventBlock, Game, GameEvent, GameState, LogEntry } from "@yard/core";
import { cardText, caseId, cloneState, createLog, defeatEnemies, defeatHow, encSim, endTurnPlan, legalAction, legalActions, observe, riskWrote, step } from "@yard/core";
import { narrate, renderObservation } from "@yard/protocol";
import type { EncounterSetup } from "../../src/index.ts";
import { encounterState } from "../../src/index.ts";
import { game as scaffoldGame } from "../../../../harness/scaffold/content/index.ts";
import type { BetState, HerdState } from "./herd.ts";
import { BELL, CALLOUT, HOLLER, LASSO, RUMMAGE, WAGER, bet, cheat, herd, herdGame } from "./herd.ts";

const CASE = (key: string) => caseId(`scaffold_${key}`);
const STRIKE = "scaffold_strike";
const STRIKES = Array.from({ length: 10 }, () => STRIKE);

function fight(key: string, deck: readonly string[] = STRIKES, relics: readonly string[] = [], game: Game = herdGame): GameState {
  const setup: EncounterSetup = { caseId: CASE(key), difficulty: "regular", soured: false, deck: deck.map((card) => ({ card: card as never, upgraded: false })), relics: relics as never, flags: [], hp: 60 };
  return encounterState(game, setup, 7);
}

const read = (s: GameState, game: Game = herdGame): EncSim => encSim({ game, state: s, log: createLog(false) });

function edit(s: GameState, change: (es: EncSim) => void, game: Game = herdGame): GameState {
  const c = cloneState(s);
  change(read(c, game));
  return c;
}

function act(s: GameState, key: string, game: Game = herdGame): { readonly state: GameState; readonly events: readonly EventBlock[] } {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal: ${legalActions(game, s).map((x) => x.key).join(" ")}`);
  const r = step(game, s, l.action, { events: true });
  if (!r.ok) throw new Error(`${key} was rejected`);
  return { state: r.state, events: r.events };
}

function flat(entries: readonly LogEntry[]): GameEvent[] {
  return entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
}

const handOf = (s: GameState, card: string): CardUid => read(s).enc.piles.hand.find((h) => s.run.deck[h.uid]!.card === card)!.uid;
const herdState = (s: GameState): HerdState => read(s).enc.mech!["herd"] as unknown as HerdState;
/** Every foe's health set to `hp`. */
const atHp = (s: GameState, hp: number): GameState => edit(s, (es) => es.enc.enemies.forEach((e) => (e.hp = hp)));
/** The hand set to these cards of the deck, in order (one card each), the rest of the deck in the draw pile. */
function withHand(s: GameState, cards: readonly string[]): GameState {
  return edit(s, (es) => {
    const all = Object.values(es.run.deck).map((c) => c.uid);
    const picked: CardUid[] = [];
    for (const c of cards) picked.push(all.find((u) => es.run.deck[u]!.card === c && !picked.includes(u))!);
    es.enc.piles.hand = picked.map((uid) => ({ uid, paired: false }));
    es.enc.piles.unseen = all.filter((u) => !picked.includes(u));
    es.enc.piles.discard = [];
  });
}

describe("T3-zero-say: a game whose foes stay on the board at 0 until its module removes them", () => {
  it("a foe struck to 0 stays, at 0, still shows its intent, and no card can aim at it", () => {
    const s0 = edit(fight("first"), (es) => void (es.enc.enemies[0]!.hp = 6));
    const uid = read(s0).enc.enemies[0]!.uid;
    const { state, events } = act(s0, `play:${handOf(s0, STRIKE)}:e${uid}`);
    expect(flat(events).some((e) => e.e === "defeated")).toBe(false);
    const foe = read(state).enc.enemies.find((e) => e.uid === uid);
    expect(foe?.hp).toBe(0);
    const obs = observe(herdGame, state);
    expect(obs.screen.view === "encounter" && obs.screen.enemies.find((e) => e.uid === uid)?.intent).not.toBeNull();
    // Strike needs a target, and the only foe is at 0: no play of it is legal, and the screen says why.
    expect(legalActions(herdGame, state).filter((l) => l.action.t === "play")).toEqual([]);
    expect(obs.screen.view === "encounter" ? obs.screen.hand.map((h) => h.why) : []).toContain("it needs a target, and none can be aimed at now");
    // It stays through a turn that does not close the fold, and acts.
    const after = act(state, "endTurn:wait");
    expect(read(after.state).enc.enemies.map((e) => e.uid)).toEqual([uid]);
    expect(flat(after.events).some((e) => e.e === "hit" && e.target.unit === "player")).toBe(true);
  });

  it("a game that states nothing removes a foe at 0 as killed, as before", () => {
    const g = scaffoldGame;
    const s0 = edit(fight("first", STRIKES, [], g), (es) => void (es.enc.enemies[0]!.hp = 6), g);
    const uid = read(s0, g).enc.enemies[0]!.uid;
    const { events } = act(s0, `play:${read(s0, g).enc.piles.hand[0]!.uid}:e${uid}`, g);
    expect(flat(events).find((e) => e.e === "defeated")).toEqual({ e: "defeated", enemy: uid, how: "killed" });
  });
});

describe("T3-caged: a third way off the board, in the log, the text game and the observation", () => {
  it("closing the fold cages every foe at 0 as one batch, told in the game's word", () => {
    const s0 = atHp(fight("pair", STRIKES, [BELL]), 0);
    const before = observe(herdGame, s0);
    const { state, events } = act(s0, "endTurn:close");
    const defeated = flat(events).filter((e): e is Extract<GameEvent, { e: "defeated" }> => e.e === "defeated");
    expect(defeated.map(defeatHow)).toEqual(["caged", "caged"]);
    // The chassis draws a cage as a foe down where it stood; the first game's two ways are untouched.
    expect(defeated.every((e) => e.how === "killed" && e.caged === true)).toBe(true);
    const lines = narrate(events, before, observe(herdGame, state)).join("\n");
    // The chassis's own words number a foe beside its twin.
    expect(lines).toContain("Scaffold Dummy 1 is roped in.\nScaffold Dummy 2 is roped in.");
    expect(lines).not.toContain("is defeated");
  });

  it("the last cage wins the fight at every tier, and each foe of the batch reaches a defeat trigger once", () => {
    for (const [key, n] of [["first", 1], ["pair", 2], ["last", 3]] as const) {
      const s0 = atHp(fight(key, STRIKES, [BELL]), 0);
      const { state, events } = act(s0, "endTurn:close");
      expect(state.screen.screen, key).not.toBe("encounter");
      expect(state.run.lastEncounter?.result, key).toBe("victory");
      expect(flat(events).filter((e) => e.e === "defeated").length, key).toBe(n);
    }
    // On your turn the batch's foes each fire the bell once (V25), after one settle.
    const s1 = edit(fight("last", STRIKES, [BELL]), (es) => {
      es.enc.enemies[0]!.hp = 0;
      es.enc.enemies[1]!.hp = 0;
    });
    const es = encSim({ game: herdGame, state: cloneState(s1), log: createLog(false) });
    const two = es.enc.enemies.slice(0, 2).map((e) => e.uid);
    // A uid twice, or one no longer on the board, is taken once.
    expect(defeatEnemies(es, [...two, two[0]!], "caged")).toEqual(two);
    expect(es.enc.enemies.length).toBe(1);
    // The bell's trigger waits on the stack once for each, its subject each caged foe; the first caged runs first (top).
    expect(es.stack.map((f) => f.ctx.subject).reverse()).toEqual(two.map((uid) => ({ subj: "enemy", uid })));
  });

  it("a batch cannot take a wave that comes in as it clears the room", () => {
    const s0 = atHp(fight("wave"), 0);
    const first = read(s0).enc.enemies.map((e) => e.uid);
    const { state, events } = act(s0, "endTurn:close");
    const evs = flat(events);
    const caged = evs.filter((e) => e.e === "defeated").map((e) => (e as { enemy: number }).enemy);
    expect(caged).toEqual(first);
    const arrived = evs.filter((e) => e.e === "arrived");
    expect(arrived.length).toBe(1);
    // The wave's foe came in after the batch, stands at full health, and the fight goes on.
    expect(evs.indexOf(arrived[0]!)).toBeGreaterThan(evs.findIndex((e) => e.e === "defeated"));
    expect(state.screen.screen).toBe("encounter");
    expect(read(state).enc.enemies.map((e) => e.hp)).toEqual([30]);
  });

  it("the observation keeps the caged, so a screen drawn from a save still draws their cages", () => {
    const s0 = atHp(fight("wave"), 0);
    const { state } = act(s0, "endTurn:close");
    const obs = observe(herdGame, state);
    expect(obs.screen.view === "encounter" && obs.screen.caged).toEqual([{ uid: 1, enemy: "scaffold_dummy", name: "Scaffold Dummy", cast: null }]);
    // The caged foe keeps the number it fought under beside the wave's standing twin (ask beast T5-foe-names).
    expect(renderObservation(obs)).toContain("\n  Scaffold Dummy 1 is roped in.\n");
    // A game with no cage shows none.
    const plain = observe(herdGame, fight("first"));
    expect(plain.screen.view === "encounter" && plain.screen.caged).toBeUndefined();
  });
});

describe("T3-card-mech, T3-card-aim: a card speaks to a module, with the foe it was aimed at", () => {
  it("a count core keeps sizes the module's number; the card's words are rendered from it", () => {
    const s0 = withHand(fight("first", [RUMMAGE, LASSO, LASSO, LASSO, LASSO, LASSO, LASSO, LASSO, LASSO, LASSO]), [LASSO, LASSO, LASSO]);
    let s = s0;
    for (let i = 0; i < 3; i++) s = act(s, `play:${handOf(s, LASSO)}`).state;
    expect(herdState(s).heard.map((h) => h.n)).toEqual([1, 2, 3]);
    expect(herdState(s).ropes).toBe(6);
    // In the hand it reads the count as it stands, and beside it what makes it up; on its page, the count by its words.
    const two = act(act(s0, `play:${handOf(s0, LASSO)}`).state, `play:${handOf(act(s0, `play:${handOf(s0, LASSO)}`).state, LASSO)}`).state;
    const obs = observe(herdGame, two);
    expect(obs.screen.view === "encounter" ? obs.screen.hand.map((h) => [h.text, h.rule]) : []).toEqual([["Throw 3 ropes.", "Throw 1 rope, plus 1 for each card you played this turn."]]);
    const page = cardText({ game: herdGame, combat: null }, herdGame.content.cards[LASSO as never]!, false);
    expect(page).toBe("Throw 1 rope, plus 1 for each card you played this turn.");
  });

  it("a card aimed by its mech operation needs a target, and the module hears whom; a card aimed at no one, nobody", () => {
    const s0 = withHand(fight("pair", [CALLOUT, HOLLER, STRIKE, STRIKE, STRIKE, STRIKE, STRIKE]), [CALLOUT, HOLLER]);
    const foes = read(s0).enc.enemies.map((e) => e.uid);
    const callout = handOf(s0, CALLOUT);
    expect(legalActions(herdGame, s0).filter((l) => l.action.t === "play" && l.action.card === callout).map((l) => l.key)).toEqual(foes.map((f) => `play:${callout}:e${f}`));
    const s1 = act(s0, `play:${callout}:e${foes[1]}`).state;
    const s2 = act(s1, `play:${handOf(s1, HOLLER)}`).state;
    expect(herdState(s2).heard.map((h) => [h.ev, h.target])).toEqual([["aimed", foes[1]], ["aimed", null]]);
  });

  it("one card carries both modules' operations, each firing its own part; a risk module's write to the defining module is stopped", () => {
    const s0 = withHand(fight("first", [WAGER, STRIKE, STRIKE, STRIKE, STRIKE, STRIKE]), [WAGER]);
    const s1 = act(s0, `play:${handOf(s0, WAGER)}`).state;
    expect(herdState(s1).ropes).toBe(1);
    expect((read(s1).enc.mech!["bet"] as unknown as BetState).wagers).toBe(2);
    const g: Game = { ...herdGame, rules: { ...herdGame.rules, mechanics: { defining: herd, risk: cheat } } };
    const c0 = withHand(fight("first", [WAGER, STRIKE, STRIKE, STRIKE, STRIKE, STRIKE], [], g), [WAGER]);
    expect(() => step(g, c0, { t: "play", card: read(c0, g).enc.piles.hand[0]!.uid, target: null })).toThrow(riskWrote(bet.id, herd.id, "cardOp", "", "").split(" (before")[0]!);
  });
});

describe("T3-played-out: a card played this turn stays out of a shuffle until the turn ends", () => {
  it("the draw pile run out mid-turn shuffles the discard pile without the cards played this turn", () => {
    // Hand: a lasso and a rummage; draw pile empty; discard: two lassos from an earlier turn.
    const s0 = edit(fight("first", [LASSO, RUMMAGE, LASSO, LASSO, STRIKE, STRIKE, STRIKE, STRIKE, STRIKE, STRIKE]), (es) => {
      const all = Object.values(es.run.deck).map((c) => c.uid);
      const lassos = all.filter((u) => es.run.deck[u]!.card === LASSO);
      const rummage = all.find((u) => es.run.deck[u]!.card === RUMMAGE)!;
      es.enc.piles.hand = [{ uid: lassos[0]!, paired: false }, { uid: rummage, paired: false }];
      es.enc.piles.unseen = [];
      es.enc.piles.discard = [lassos[1]!, lassos[2]!];
    });
    const played = handOf(s0, LASSO);
    const s1 = act(s0, `play:${played}`).state;
    const { state, events } = act(s1, `play:${handOf(s1, RUMMAGE)}`);
    const shuffled = flat(events).filter((e): e is Extract<GameEvent, { e: "shuffled" }> => e.e === "shuffled");
    expect(shuffled.length).toBe(1);
    expect(shuffled[0]!.order).not.toContain(played);
    expect(shuffled[0]!.order.length).toBe(2);
    expect(read(state).enc.piles.discard).toContain(played);
    const after = act(state, "endTurn:wait").state;
    // After the turn's end it is with the turn's other cards, and a later shuffle takes it.
    expect(read(after).enc.piles.hand.map((h) => h.uid).concat(read(after).enc.piles.unseen, read(after).enc.piles.discard)).toContain(played);
  });

  // Regression (the third game's first play round, 2026-12-10, ask T5-out-shared): the clone of a turn's state did not
  // copy the list of cards played this turn, so a step's result and its input shared it. From the second card of a
  // turn a step changed the state it was given: every session's log broke its chain there and no run could be replayed.
  it("a step leaves the state it was given as it was, from the second card of a turn on", () => {
    const s0 = withHand(fight("first", [LASSO, LASSO, LASSO, STRIKE, STRIKE, STRIKE, STRIKE, STRIKE, STRIKE, STRIKE]), [LASSO, LASSO, LASSO]);
    const s1 = act(s0, `play:${handOf(s0, LASSO)}`).state;
    const before = JSON.stringify(s1);
    const s2 = act(s1, `play:${handOf(s1, LASSO)}`).state;
    expect(JSON.stringify(s1)).toBe(before);
    const mid = JSON.stringify(s2);
    act(s2, `play:${handOf(s2, LASSO)}`);
    expect(JSON.stringify(s2)).toBe(mid);
  });

  it("a game that states nothing shuffles them back, as before", () => {
    const g: Game = { ...herdGame, content: { ...herdGame.content, tuning: { ...herdGame.content.tuning, playedStaysOut: false } } };
    const s0 = edit(fight("first", [LASSO, RUMMAGE, LASSO, LASSO, STRIKE, STRIKE, STRIKE, STRIKE, STRIKE, STRIKE], [], g), (es) => {
      const all = Object.values(es.run.deck).map((c) => c.uid);
      const lassos = all.filter((u) => es.run.deck[u]!.card === LASSO);
      es.enc.piles.hand = [{ uid: lassos[0]!, paired: false }, { uid: all.find((u) => es.run.deck[u]!.card === RUMMAGE)!, paired: false }];
      es.enc.piles.unseen = [];
      es.enc.piles.discard = [lassos[1]!, lassos[2]!];
    }, g);
    const played = read(s0, g).enc.piles.hand[0]!.uid;
    const s1 = act(s0, `play:${played}`, g).state;
    const { events } = act(s1, `play:${read(s1, g).enc.piles.hand[0]!.uid}`, g);
    const shuffled = flat(events).find((e): e is Extract<GameEvent, { e: "shuffled" }> => e.e === "shuffled");
    expect(shuffled?.order).toContain(played);
  });
});

describe("T3-plan-about: the end-turn plan's module events keep what they are about", () => {
  it("each foe the fold would close on is named on the plan's event", () => {
    const s0 = atHp(fight("pair"), 0);
    const foes = read(s0).enc.enemies.map((e) => e.uid);
    expect(endTurnPlan(herdGame, s0, "close")?.mech).toEqual(foes.map((foe) => ({ by: "herd", ev: "penned", n: 1, about: { foe } })));
  });
});
