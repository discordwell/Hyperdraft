// The debt in a fight (unit debt-fight; docs/yard/only-skating/mechanic/synthesis.md 2.5, 5, 11.2; promises 12, 14 to
// 18). Every example is a function of the game it plays, so each deliberate break runs the same example on a planted
// copy of the debt and expects it to fail. The fights are the fixture game's (test/helpers/fixture.ts), with the debt's
// Dues stated in its status table as the pack states it.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, EnemyUid, Game, GameEvent, GameState, LogEntry, Mechanic, MechEvent, TurnEnd } from "../../../packages/core/src/index.ts";
import { applyHub, computeHit, createLog, hitFactors, hubOffers, mechCardOp, mechComing, mechEnemyOp, observeMech, runCleared, statusTableOf } from "../../../packages/core/src/index.ts";
import type { CardKey } from "../content/keys.ts";
import { STARTER } from "../content/keys.ts";
import { DUES, DUES_STATUS, SIGN_HERE, SIGN_HERE_DEF, bringBailiff, debtCheck } from "../mechanics/debt/fight.ts";
import { debt } from "../mechanics/debt/index.ts";
import { OWNER_LINE, debtTell } from "../mechanics/debt/observe.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import { debtOf, giftWorks, lineOf } from "../mechanics/state.ts";
import type { DebtRun, DebtState, Gift, LineState } from "../mechanics/types.ts";
import { DEBT, LINE } from "../mechanics/types.ts";
import { act, debtIn, debtRunIn, edit, endTurn, fightOf, flat, lineIn, play, read } from "./helpers/fight.ts";
import { FIXTURE_STATUSES, FOE, FX, fixture, foesOn, handUid, plantHand, withContent } from "./helpers/fixture.ts";

// ---- the game, the deck and the debts ------------------------------------------------------------------------------------

/** The fixture, with the debt's Dues in its status table once (the pack states it beside Rattled, Slowed and closing in). */
const game: Game = FIXTURE_STATUSES.some((d) => d.id === DUES) ? fixture : { ...fixture, statuses: [...FIXTURE_STATUSES, DUES_STATUS] };

/** The starter and the cards these examples deal themselves. */
const DECK: readonly CardKey[] = [...STARTER, "five_forty", "kick_turn", "frontside_180", "ask_them", "ollie"];

/** The debt's run state owing these debts, oldest first (a gift's, or bare for null). */
const owing =
  (...gifts: readonly (Gift | null)[]) =>
  (r: DebtRun): DebtRun => ({ ...r, owed: gifts.map((gift, i) => ({ id: i + 1, gift, from: gift === null ? "card" : "rest" })), nextId: gifts.length + 1 });

/** A game whose risk module is the debt with some members changed (a planted copy). */
const withDebt = (change: Partial<Mechanic<DebtState, DebtRun>>, g: Game = game): Game => ({ ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, risk: { ...debt, ...change } as unknown as Mechanic } } });
const withHooks = (hooks: Partial<(typeof debt)["hooks"]>, g: Game = game): Game => withDebt({ hooks: { ...debt.hooks, ...hooks } }, g);

const events = (r: { readonly events: readonly unknown[] }): GameEvent[] => flat(r.events as unknown as LogEntry[]);
const debtEvents = (r: { readonly events: readonly unknown[] }, ev: string) => events(r).filter((e): e is Extract<GameEvent, { e: "mech" }> => e.e === "mech" && e.by === DEBT && e.ev === ev);
const bailiffsOn = (g: Game, s: GameState) => read(g, s).enc.enemies.filter((e) => e.enemy === FOE.bailiff);
const handSize = (g: Game, s: GameState): number => read(g, s).enc.piles.hand.length;

/** Plays these cards from a planted hand and lands the line on the foe at `at` (left to right). */
function playAndLand(g: Game, s0: GameState, keys: readonly CardKey[], at = 0): { readonly state: GameState; readonly events: readonly unknown[] } {
  let s = plantHand(g, s0, keys);
  for (const k of keys) s = play(g, s, handUid(g, s, k)).state;
  return endTurn(g, s, `land:${foesOn(g, s)[at]}`);
}

/** A planted state: every foe's health set to `hp`, or one foe's by its place. */
const foeHp = (g: Game, s: GameState, hp: number, at?: number): GameState =>
  edit(g, s, (es) => es.enc.enemies.forEach((e, i) => (at === undefined || at === i ? (e.hp = hp) : undefined)));

/** What a foe on the board hits for now, as the engine works its hit out (his face's 6 and his Dues). */
function hitOf(g: Game, s: GameState, uid: number): number {
  const es = read(g, s);
  const e = es.enc.enemies.find((x) => x.uid === uid)!;
  return computeHit(6, e.statuses, es.enc.player.statuses, true, hitFactors(g.content.tuning), statusTableOf(g));
}

// ---- promise 12: the 720 ---------------------------------------------------------------------------------------------------

/** Owing two, a 720 (a 540 and a Kick Turn) landed on the trooper: the older debt goes and the gods say the owner's line once. */
function letsTheOlderGo(g: Game): void {
  const s = fightOf(g, FX.rail, DECK, { debt: owing("speed", "nerve") });
  const r = playAndLand(g, s, ["five_forty", "kick_turn"]);
  expect(debtEvents(r, "letOff").map((e) => e.n)).toEqual([1]);
  const said = debtEvents(r, "letOff").map((e) => e.told ?? "").join("\n");
  expect(said.split(OWNER_LINE).length - 1).toBe(1);
  const d = debtIn(g, r.state);
  expect(d.owed.map((x) => x.gift)).toEqual(["nerve"]);
  expect(d.free).toEqual(["speed"]);
  expect(d.letOff).toBe(1);
}

describe("the 720 (promise 12)", () => {
  it("promise 12: owing two, a 720 lets the older go and says the owner's line once", () => {
    letsTheOlderGo(game);
    expect(OWNER_LINE).toBe("yeah, consequences are for other people.");
  });

  it("promise 12: with its Bailiff standing he walks off, and the gift works the next turn", () => {
    const s = fightOf(game, FX.boss, DECK, { debt: owing("nerve") });
    const him = bailiffsOn(game, s)[0]!;
    expect(giftWorks(read(game, s), "nerve")).toBe(false);
    const r = playAndLand(game, s, ["five_forty", "kick_turn"]);
    expect(events(r).some((e) => e.e === "defeated" && e.enemy === him.uid && e.how === "fled")).toBe(true);
    expect(bailiffsOn(game, r.state)).toHaveLength(0);
    const d = debtIn(game, r.state);
    expect(d.owed).toEqual([]);
    expect(d.free).toEqual(["nerve"]);
    // The next turn: Nerve's Block is hers, the Bailiff's gone.
    expect(read(game, r.state).enc.player.block).toBe(DEBT_TUNING.sizes.small.nerve.block);
    expect(giftWorks(read(game, r.state), "nerve")).toBe(true);
  });

  it("promise 12: a 720 that fells its Bailiff keeps the gift; it is not paid", () => {
    const s0 = fightOf(game, FX.carry, DECK, { debt: owing("nerve") });
    const s = edit(game, s0, (es) => {
      const uid = bringBailiff(es, debtOf(es)!, 1);
      es.enc.enemies.find((e) => e.uid === uid)!.hp = 1;
      // The Bailiff first, so the landing fells him and carries on.
      es.enc.enemies.sort((a, b) => (a.uid === uid ? -1 : b.uid === uid ? 1 : 0));
    });
    const r = playAndLand(game, s, ["five_forty", "kick_turn"]);
    expect(bailiffsOn(game, r.state)).toHaveLength(0);
    const d = debtIn(game, r.state);
    expect(d.free).toEqual(["nerve"]);
    expect(d.paid).toEqual([]);
    expect(debtEvents(r, "paid")).toHaveLength(0);
  });

  it("promise 12: a 540 lets nothing go", () => {
    const s = fightOf(game, FX.rail, DECK, { debt: owing("speed", "nerve") });
    const r = playAndLand(game, s, ["five_forty"]);
    expect(debtEvents(r, "letOff")).toHaveLength(0);
    expect(debtIn(game, r.state).owed.map((x) => x.id)).toEqual([1, 2]);
  });

  it("promise 12: the debt hears a 720 as two events, landed and then spun", () => {
    const heard: MechEvent[] = [];
    const g = withHooks({ turnEnd: (es, s, end: TurnEnd) => (heard.push(...end.heard), debt.hooks.turnEnd!(es, s, end)) });
    const s = fightOf(g, FX.rail, DECK, { debt: owing("speed") });
    playAndLand(g, s, ["five_forty", "kick_turn"]);
    const line = heard.filter((e) => e.by === LINE && (e.ev === "landed" || e.ev === "spun"));
    expect(line.map((e) => e.ev)).toEqual(["landed", "spun"]);
    expect(line[1]!.n).toBe(4);
  });

  it("break: a 720 that lets two debts go, caught by promise 12", () => {
    const twice = withHooks({ turnEnd: (es, s, end) => (debt.hooks.turnEnd!(es, s, end), debt.hooks.turnEnd!(es, s, end)) });
    expect(() => letsTheOlderGo(twice)).toThrow();
  });
});

// ---- promises 14, 16 and 17: when a debt lands, and his size -------------------------------------------------------------

/** A bail while she owes: one Bailiff at the next turn's start, and none before it. */
function bailBringsOne(g: Game): void {
  const s0 = plantHand(g, fightOf(g, FX.rail, DECK, { debt: owing(null, null) }), ["ollie"]);
  const s = play(g, s0, handUid(g, s0, "ollie")).state;
  const r = endTurn(g, s, "ride");
  expect(lineIn(g, r.state).bails).toBe(1);
  expect(debtEvents(r, "told")).toHaveLength(1);
  expect(bailiffsOn(g, r.state)).toHaveLength(1);
  expect(debtIn(g, r.state).standing.map((b) => b.debt)).toEqual([1]);
}

describe("a debt lands as a Bailiff (promises 14, 16, 17)", () => {
  it("promise 14: a bail while she owes brings one Bailiff at her next turn's start", () => {
    bailBringsOne(game);
  });

  it("promise 14: a boss brings one Bailiff a turn, from the first turn", () => {
    const s = fightOf(game, FX.boss, DECK, { debt: owing(null, null, null) });
    expect(bailiffsOn(game, s)).toHaveLength(1);
    expect(mechComing(read(game, s))).toBe(2);
    const t2 = endTurn(game, s, "").state;
    expect(bailiffsOn(game, t2)).toHaveLength(2);
    const t3 = endTurn(game, t2, "").state;
    expect(bailiffsOn(game, t3)).toHaveLength(3);
    expect(mechComing(read(game, t3))).toBe(0);
  });

  it("promise 14: felling the boss with two Bailiffs queued brings both in, and the fight goes on", () => {
    const s0 = fightOf(game, FX.boss, DECK, { debt: owing(null, null, null) });
    const r = playAndLand(game, foeHp(game, s0, 1), ["ollie"]);
    const es = read(game, r.state);
    expect(es.enc.outcome).toBeNull();
    expect(bailiffsOn(game, r.state)).toHaveLength(2);
    const d = debtIn(game, r.state);
    expect(d.owed.map((x) => x.id)).toEqual([2, 3]);
    expect(d.paid).toEqual([1]);
  });

  it("promise 16: owing three, the first Bailiff is twice the size of owing one", () => {
    const one = fightOf(game, FX.boss, DECK, { debt: owing(null) });
    const three = fightOf(game, FX.boss, DECK, { debt: owing(null, null, null) });
    const [a] = bailiffsOn(game, one);
    const [b] = bailiffsOn(game, three);
    expect(a!.maxHp).toBe(DEBT_TUNING.bailiff.hp[0]);
    expect(b!.maxHp).toBe(2 * a!.maxHp);
    expect(hitOf(game, one, a!.uid)).toBe(DEBT_TUNING.bailiff.hit[0]);
    expect(hitOf(game, three, b!.uid)).toBe(2 * hitOf(game, one, a!.uid));
    expect(b!.statuses[DUES as "grit"]).toBe(2 * DEBT_TUNING.bailiff.hit[0] - 6);
  });

  it("promise 16: a Bailiff is sized by the act he comes in", () => {
    const s = fightOf(game, FX.boss, DECK, { debt: owing(null), act: 3 });
    const [b] = bailiffsOn(game, s);
    expect(b!.maxHp).toBe(DEBT_TUNING.bailiff.hp[2]);
    expect(hitOf(game, s, b!.uid)).toBe(DEBT_TUNING.bailiff.hit[2]);
  });

  it("promise 17: Ask Them at the last boss, after the room has been held three times, brings its Bailiff in before the play ends", () => {
    const s0 = edit(game, fightOf(game, FX.boss, DECK, { act: 3 }), (es) => (es.enc.held = { [DEBT]: 3 }));
    const s = plantHand(game, s0, ["ask_them"]);
    expect(bailiffsOn(game, s)).toHaveLength(0);
    const after = play(game, s, handUid(game, s, "ask_them")).state;
    expect(bailiffsOn(game, after)).toHaveLength(1);
    expect(debtIn(game, after).standing.map((b) => b.debt)).toEqual([1]);
  });

  it("promise 17: the last boss is not beaten while a Bailiff is owed", () => {
    let s = fightOf(game, FX.boss, DECK, { debt: owing(null, null), act: 3 });
    let landings = 0;
    while (s.screen.screen === "encounter") {
      const owedBefore = debtIn(game, s).owed.length;
      const r = playAndLand(game, foeHp(game, s, 1), ["ollie"]);
      landings += 1;
      s = r.state;
      if (s.screen.screen === "encounter") expect(owedBefore).toBeGreaterThan(0);
      if (landings > 6) throw new Error("the fight did not end");
    }
    // Every foe fell to each landing, and the fight still took two: the second Bailiff came in as the room cleared.
    expect(landings).toBe(2);
    expect(debtRunIn(s.run).owed).toEqual([]);
  });
});

// ---- promise 15: a gift off while its Bailiff stands, and gone when he is beaten ----------------------------------------------

describe("a Bailiff and his gift (promise 15)", () => {
  it("promise 15: with Nerve's Bailiff standing, no Block from Nerve and four cards; beaten, Nerve is gone from the run", () => {
    const s = fightOf(game, FX.boss, DECK, { debt: owing("nerve") });
    expect(bailiffsOn(game, s)).toHaveLength(1);
    expect(read(game, s).enc.player.block).toBe(0);
    expect(handSize(game, s)).toBe(game.content.tuning.draw - DEBT_TUNING.winded);
    expect(debtIn(game, s).winded).toBe(true);
    // Beaten: every foe at 1, a landing on the boss that carries on to him.
    const r = playAndLand(game, foeHp(game, s, 1), ["ollie"]);
    expect(debtEvents(r, "paid").map((e) => e.n)).toEqual([1]);
    expect(debtRunIn(r.state.run).owed).toEqual([]);
    expect(debtRunIn(r.state.run).free).toEqual([]);
  });

  it("promise 15: a gift works while its Bailiff is only queued, and Luck adds its card", () => {
    const s = fightOf(game, FX.rail, DECK, { debt: owing("luck") });
    expect(giftWorks(read(game, s), "luck")).toBe(true);
    expect(handSize(game, s)).toBe(game.content.tuning.draw + DEBT_TUNING.sizes.small.luck.cards);
  });
});

// ---- LN344: Speed's energy after the draw -------------------------------------------------------------------------------------

describe("Speed (LN344: core's afterDraw, no new member)", () => {
  /** Speed held: the energy of the turn after a ride under full cover, and after a landing. */
  function energyAfter(g: Game, payload: "ride" | "land"): number {
    const s0 = plantHand(g, fightOf(g, FX.rail, DECK, { debt: owing("speed") }), ["ollie"]);
    const s = edit(g, play(g, s0, handUid(g, s0, "ollie")).state, (es) => (es.enc.player.block = 99));
    const r = endTurn(g, s, payload === "ride" ? "ride" : `land:${foesOn(g, s)[0]}`);
    return read(g, r.state).enc.player.energy;
  }

  it("gives one more energy on a turn the line came through their turn, and none after a landing", () => {
    const energy = game.content.economy.energy;
    expect(energyAfter(game, "ride")).toBe(energy + DEBT_TUNING.sizes.small.speed.energy);
    expect(energyAfter(game, "land")).toBe(energy);
  });
});

// ---- the foes' words to the debt: the Bought's push and the Oathless's Sign Here --------------------------------------------------

describe("the foes' words to the debt", () => {
  it("the Bought's push opens a debt unless she landed on that one this turn", () => {
    const s = fightOf(game, FX.rail, DECK);
    const foe = foesOn(game, s)[0]! as EnemyUid;
    const pushed = edit(game, s, (es) => mechEnemyOp(es, { id: DEBT, ev: "push" }, 1, foe));
    expect(debtIn(game, pushed).owed).toEqual([{ id: 1, gift: null, from: "foe" }]);
    const spared = edit(game, s, (es) => {
      (lineOf(es) as LineState).landedOn.push(foe);
      mechEnemyOp(es, { id: DEBT, ev: "push" }, 1, foe);
    });
    expect(debtIn(game, spared).owed).toEqual([]);
  });

  it("a Bailiff a fight places hits 2 harder for each debt she owes, and an Oathless 3 harder, as the count stands (4.1)", () => {
    const asParty = (party: string) =>
      withContent((c) => {
        const trooper = c.enemies[FOE.plain]!;
        return { ...c, enemies: { ...c.enemies, [FOE.plain]: { ...trooper, mech: { ...trooper.mech, [LINE]: { party } } } } };
      }, game);
    for (const [party, per] of [["collectors", 2], ["turncoats", 3], ["conscripts", 0]] as const) {
      const g = asParty(party);
      const s = fightOf(g, FX.rail, DECK, { debt: owing(null, null) });
      const trooper = foesOn(g, s)[0]!;
      expect(hitOf(g, s, trooper)).toBe(6 + 2 * per);
      // One more debt opened in the fight: the hit grows at once, and the intent shows it.
      const more = edit(g, s, (es) => mechCardOp(es, { id: DEBT, ev: "owe" }, 1, { card: es.enc.piles.hand[0]!.uid as CardUid, target: null }));
      expect(hitOf(g, more, trooper)).toBe(6 + 3 * per);
    }
  });

  it("the Oathless's Sign Here is hers for the fight only: played, she owes one more debt and draws 2, and it never joins the run's deck", () => {
    const g = withContent((c) => ({ ...c, cards: { ...c.cards, [SIGN_HERE]: SIGN_HERE_DEF } }), game);
    const s0 = edit(g, fightOf(g, FX.rail, DECK), (es) => mechEnemyOp(es, { id: DEBT, ev: "sign" }, 1, null));
    const es0 = read(g, s0);
    const uid = es0.enc.piles.hand.map((h) => h.uid).find((u) => es0.run.deck[u]?.card === SIGN_HERE)!;
    expect(uid).toBeDefined();
    const before = handSize(g, s0);
    const r = act(g, s0, `play:${uid}`);
    expect(debtIn(g, r.state).owed).toEqual([{ id: 1, gift: null, from: "card" }]);
    expect(handSize(g, r.state)).toBe(before - 1 + 2);
    const won = playAndLand(g, foeHp(g, r.state, 1), ["ollie"]).state;
    expect(Object.values(won.run.deck).some((c) => c.card === SIGN_HERE)).toBe(false);
  });
});

// ---- promise 18: the debt writes none of the line's state --------------------------------------------------------------------

/** A write of the line's Hold, as a debt member would make it if it wrote the line (the break of promise 18). */
const writeHold = (es: EncSim): void => void ((lineOf(es) as LineState).hold += 1);

/** Each member of the debt with that write planted in it, and the engine's own path that runs it. */
const PLANTS: readonly { readonly member: string; readonly game: Game; readonly run: (g: Game) => unknown }[] = [
  { member: "init", game: withDebt({ init: (es) => (writeHold(es), debt.init!(es, null)) }), run: (g) => fightOf(g, FX.rail, DECK) },
  { member: "hooks.turnStart", game: withHooks({ turnStart: (es, s) => (writeHold(es), debt.hooks.turnStart!(es, s)) }), run: (g) => fightOf(g, FX.rail, DECK) },
  { member: "hooks.afterDraw", game: withHooks({ afterDraw: (es, s) => (writeHold(es), debt.hooks.afterDraw!(es, s)) }), run: (g) => fightOf(g, FX.rail, DECK) },
  { member: "hooks.turnEnd", game: withHooks({ turnEnd: (es, s, end) => (writeHold(es), debt.hooks.turnEnd!(es, s, end)) }), run: (g) => endTurn(g, fightOf(g, FX.rail, DECK), "") },
  { member: "draw", game: withDebt({ draw: (es, s, n) => (writeHold(es), debt.draw!(es, s, n)) }), run: (g) => fightOf(g, FX.rail, DECK) },
  {
    member: "cleared.say",
    game: withDebt({ cleared: { most: 3, say: (es, s, heard) => (writeHold(es), debt.cleared!.say(es, s, heard)) } }),
    run: (g) => edit(g, fightOf(g, FX.rail, DECK), (es) => ((es.enc.enemies as unknown[]).length = 0, runCleared(es))),
  },
  { member: "enemyOp", game: withDebt({ enemyOp: { ...debt.enemyOp!, apply: (es, s, ev, n, by) => (writeHold(es), debt.enemyOp!.apply(es, s, ev, n, by)) } }), run: (g) => edit(g, fightOf(g, FX.rail, DECK), (es) => mechEnemyOp(es, { id: DEBT, ev: "push" }, 1, null)) },
  {
    member: "cardOp",
    game: withDebt({ cardOp: { ...debt.cardOp!, apply: (es, s, ev, n, at) => (writeHold(es), debt.cardOp!.apply(es, s, ev, n, at)) } }),
    run: (g) => edit(g, fightOf(g, FX.rail, DECK), (es) => mechCardOp(es, { id: DEBT, ev: "owe" }, 1, { card: es.enc.piles.hand[0]!.uid as CardUid, target: null })),
  },
  { member: "coming", game: withDebt({ coming: (es, s) => (writeHold(es), debt.coming!(es, s)) }), run: (g) => edit(g, fightOf(g, FX.rail, DECK), (es) => mechComing(es)) },
  { member: "observe", game: withDebt({ observe: (es, s) => (writeHold(es), debt.observe!(es, s)) }), run: (g) => edit(g, fightOf(g, FX.rail, DECK), (es) => observeMech(es)) },
  {
    member: "hub.menu",
    game: withDebt({ hub: { ...debt.hub!, menu: (g, run, r) => ((run.mech = { ...run.mech, [LINE]: 1 }), debt.hub!.menu(g, run, r)) } }),
    run: (g) => hubOffers(g, fightOf(g, FX.rail, DECK).run),
  },
  {
    member: "hub.apply",
    game: withDebt({ hub: { ...debt.hub!, apply: (sim, r) => ((sim.state.run.mech = { ...sim.state.run.mech, [LINE]: 1 }), r!) } }),
    run: (g) => applyHub({ game: g, state: fightOf(g, FX.rail, DECK), log: createLog(false) }, DEBT, "walk"),
  },
];

describe("the debt writes none of the line's state (promise 18, L62)", () => {
  for (const p of PLANTS) {
    it(`promise 18: the engine runs ${p.member} without a write of the line`, () => {
      // With no offer standing, the real hub refuses the payload in its own words; the guard is never what throws.
      if (p.member === "hub.apply") expect(() => p.run(game)).not.toThrow(/^L62/);
      else expect(() => p.run(game)).not.toThrow();
    });
    it(`break: the debt writing the line's Hold in ${p.member}, caught by the engine's L62 guard (promise 18)`, () => {
      expect(() => p.run(p.game)).toThrow(/^L62: the risk module debt wrote the defining module line's state/);
    });
  }

  it("promise 18: the line's state is the same before and after Air's Bailiff comes in on a later turn of a boss fight", () => {
    const seen: { readonly before: string; readonly after: string; readonly bailiffs: number }[] = [];
    const g = withHooks({
      turnStart: (es, s) => {
        const before = JSON.stringify(lineOf(es));
        const had = s.standing.length;
        debt.hooks.turnStart!(es, s);
        seen.push({ before, after: JSON.stringify(lineOf(es)), bailiffs: s.standing.length - had });
      },
    });
    // Owing Speed, then Air: Speed's Bailiff comes on the first turn, Air's on the second, while a spinning line rides.
    const s0 = plantHand(g, fightOf(g, FX.boss, DECK, { debt: owing("speed", "air") }), ["frontside_180"]);
    const s1 = edit(g, play(g, s0, handUid(g, s0, "frontside_180")).state, (es) => (es.enc.player.block = 99));
    expect(lineIn(g, s1).half).toBe(1);
    expect(giftWorks(read(g, s1), "air")).toBe(true);
    const s2 = endTurn(g, s1, "ride").state;
    const arrival = seen[seen.length - 1]!;
    expect(arrival.bailiffs).toBe(1);
    expect(arrival.after).toBe(arrival.before);
    expect(giftWorks(read(g, s2), "air")).toBe(false);
    // The gift is off, so the riding line unwinds as any line does: read as a gift switched off, not progress taken (5).
    expect(lineIn(g, s2).half).toBe(0);
  });
});

// ---- the module's check and words -----------------------------------------------------------------------------------------------

describe("the debt's check and words", () => {
  it("holds the fixture's content, and finds a pack with no Dues, no Bailiff, or Sign Here handed and not dealt", () => {
    expect(debtCheck(game)).toEqual([]);
    expect(debtCheck({ ...game, statuses: FIXTURE_STATUSES.filter((d) => d.id !== DUES) }).map((f) => f.code)).toEqual(["dues"]);
    const noBailiff = withContent((c) => ({ ...c, enemies: Object.fromEntries(Object.entries(c.enemies).filter(([k]) => k !== FOE.bailiff)) as typeof c.enemies }), game);
    expect(debtCheck(noBailiff).map((f) => f.code)).toEqual(["bailiff"]);
    const signs = withContent((c) => {
      const boss = c.enemies[FOE.boss]!;
      const sign = { ...boss.pattern.actions[0], effect: [{ op: "mech" as const, id: DEBT, ev: "sign", n: 1 }] };
      return { ...c, enemies: { ...c.enemies, [FOE.boss]: { ...boss, pattern: { ...boss.pattern, actions: [sign] } } } };
    }, game);
    expect(debtCheck(signs).map((f) => f.code)).toEqual(["sign-here"]);
  });

  it("says the owner's line in a let-off and in no other event", () => {
    for (const ev of ["owed", "told", "bailiff", "letOff", "paid", "winded"]) {
      const told = debtTell({ by: DEBT, ev, n: 1 }, undefined as never) ?? "";
      expect(told.includes(OWNER_LINE)).toBe(ev === "letOff");
    }
  });
});
