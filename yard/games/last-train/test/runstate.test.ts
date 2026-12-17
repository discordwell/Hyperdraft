// The train in the run (unit module; mechanics/train/runstate.ts): the run's flatcars, the back car, the Berths chosen
// between fights, and the rules the run's stops call (LN286): a Pick-up, The Back Car, The Offer. A1 wires the stops;
// these are the rules, each with its example.

import { describe, expect, it } from "vitest";
import type { CardUid, Game, GameState, RunState } from "../../../packages/core/src/index.ts";
import { applyHub, cardDef, carriedOf, createLog, hubOffers, relicId } from "../../../packages/core/src/index.ts";
import { card } from "../content/keys.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import { berthHub, fightFlatcars, offerPrice, pickUp, takeBackCar, takeOffer, trainCarried, trainRunClose, trainRunInit } from "../mechanics/train/runstate.ts";
import { train } from "../mechanics/train/index.ts";
import type { TrainRun, TrainState } from "../mechanics/types.ts";
import { SECTION_9, edit, fightOf, fixture, flat, nextFight, play, read, trainIn, trainRunOf, uidsOf, withTuning } from "./helpers/train-fixture.ts";

/** The log of a won fight's last step: where its close tells the Pick-up. */
function endTurnLog(game: Game, s: GameState): ReturnType<typeof play>["events"] {
  const state = edit(s, (es) => {
    for (const e of es.enc.enemies) e.hp = 1;
  }, game);
  const es = read(state, game);
  const headbutt = es.enc.piles.hand.find((h) => es.run.deck[h.uid]?.card === card("headbutt"))!;
  return play(state, headbutt.uid, es.enc.enemies[0]!.uid, game).events;
}

const t = TRAIN_TUNING;
const fresh: TrainRun = { flatcars: t.startFlatcars, backCar: "home", berths: {} };

/** A won fight: every foe at 1 health, then attacks played from the hand until the room is clear. */
function win(s: GameState, game: Game = fixture): GameState {
  let state = edit(s, (es) => {
    for (const e of es.enc.enemies) e.hp = 1;
  }, game);
  for (let i = 0; i < 20 && state.screen.screen === "encounter"; i++) {
    const es = read(state, game);
    const foe = es.enc.enemies[0];
    const headbutt = es.enc.piles.hand.find((h) => es.run.deck[h.uid]?.card === card("headbutt"));
    if (foe === undefined || headbutt === undefined) throw new Error("no Headbutt in hand to win with");
    state = play(state, headbutt.uid, foe.uid, game).state;
  }
  return state;
}

describe("the train in the run", () => {
  it("starts a run with three flatcars, the back car home and no Berth", () => {
    const s = fightOf("first");
    expect(trainRunOf(s)).toEqual({ flatcars: t.startFlatcars, backCar: "home", berths: {} });
    expect(trainCarried(fixture, trainRunOf(s))).toBe(`train: ${t.startFlatcars} flatcars`);
  });

  it("starts a fight with the run's flatcars, Long Siding's past them, and one fewer for Flying Switch's flatcar arm", () => {
    expect(fightFlatcars(t, { ...fresh, flatcars: 5 }, new Set())).toBe(5);
    expect(fightFlatcars(t, { ...fresh, flatcars: 5 }, new Set(["long_siding"]))).toBe(5 + t.longSiding);
    // Fork flying-switch, closed on `flatcar` by T5 r1: the switch takes a flatcar of its own.
    expect(fightFlatcars(t, { ...fresh, flatcars: 5 }, new Set(["flying_switch"]))).toBe(4);
    expect(fightFlatcars({ ...t, flyingSwitch: "free" }, { ...fresh, flatcars: 5 }, new Set(["flying_switch"]))).toBe(5);
    expect(trainIn(fightOf("first", SECTION_9, { fittings: ["long_siding"] })).flatcars).toBe(t.startFlatcars + t.longSiding);
  });

  // T5 r1 finding 13: the fight's header said "train: 3 flatcars" beside Long Siding's five.
  it("says the flatcars the fight's train has on a fight's screen: Long Siding's counted", () => {
    const long = fightOf("first", SECTION_9, { fittings: ["long_siding"] });
    expect(carriedOf(fixture, long.run, read(long))).toEqual([`train: ${t.startFlatcars + t.longSiding} flatcars`]);
    expect(carriedOf(fixture, long.run)).toEqual([`train: ${t.startFlatcars} flatcars`]);
  });

  it("draws one card fewer a turn with Long Siding bolted on", () => {
    const plain = read(fightOf("first"));
    const long = read(fightOf("first", SECTION_9, { fittings: ["long_siding"] }));
    expect(long.enc.piles.hand.length).toBe(plain.enc.piles.hand.length - 1);
  });

  it("promise 22: a Pick-up brings one flatcar, to the cap of eight; at the cap its riders pay scrip instead", () => {
    let r = fresh;
    const seen: number[] = [];
    while (r.flatcars < t.cap) {
      const got = pickUp(t, r);
      expect(got.scrip).toBe(0);
      expect(got.r.flatcars).toBe(r.flatcars + 1);
      r = got.r;
      seen.push(r.flatcars);
    }
    expect(seen.at(-1)).toBe(t.cap);
    const atCap = pickUp(t, r);
    expect(atCap.r).toEqual(r);
    expect(atCap.scrip).toBe(t.pickUpAtCap);
    expect(atCap.scrip).toBeGreaterThan(0);
  });

  // T5 r1 finding 2: `pickUp` had no caller in play, so every played train kept three flatcars.
  it("promise 22 in play: a fight won closes with a Pick-up where the tuning's pickUps name it, and with none elsewhere", () => {
    const picks = withTuning({ pickUps: [{ act: 1, after: 1 }] });
    const first = win(fightOf("first", SECTION_9, { game: picks }), picks);
    expect(trainRunOf(first).flatcars).toBe(t.startFlatcars + 1);
    const told = flat(endTurnLog(picks, fightOf("first", SECTION_9, { game: picks })));
    expect(told.some((e) => e.e === "mech" && e.ev === "pickUp" && e.n === t.startFlatcars + 1)).toBe(true);
    // A fight that is not the one named brings none: the second won in the act, under a tuning that names only the first.
    const second = win(fightOf("second", SECTION_9, { game: picks, run: (r, run) => (run.closed.push(first.run.closed[0]!), r) }), picks);
    expect(trainRunOf(second).flatcars).toBe(t.startFlatcars);
    // At the cap its riders pay the scrip.
    const capped = win(fightOf("first", SECTION_9, { game: picks, run: (r) => ({ ...r, flatcars: t.cap }) }), picks);
    expect(trainRunOf(capped).flatcars).toBe(t.cap);
    expect(capped.run.gold).toBe(first.run.gold + t.pickUpAtCap);
    // The pack's own tuning holds four, the growth the forks' job measured.
    expect(TRAIN_TUNING.pickUps).toEqual([{ act: 1, after: 1 }, { act: 1, after: 2 }, { act: 2, after: 1 }, { act: 3, after: 1 }]);
  });

  it("promise 23: from the scene The Back Car until the Hangman Express is beaten, the train is a flatcar short", () => {
    const taken = takeBackCar(t, { ...fresh, flatcars: 5 });
    expect(taken.backCar).toBe("taken");
    expect(fightFlatcars(t, taken, new Set())).toBe(4);
    expect(trainCarried(fixture, taken)).toBe("train: 4 flatcars, the back car taken");
    // A plain fight won leaves it taken; the boss whose close brings it home (the fixture's `last`) brings it home.
    const run = (r: TrainRun): TrainRun => ({ ...r, flatcars: 5, backCar: "taken" });
    const plain = win(fightOf("second", SECTION_9, { run }));
    expect(trainRunOf(plain).backCar).toBe("taken");
    const boss = fightOf("last", SECTION_9, { run });
    expect(trainIn(boss).flatcars).toBe(4);
    expect(trainRunOf(win(boss))).toMatchObject({ flatcars: 5, backCar: "home" });
    // Under `backCar: "none"` the scene takes nothing.
    expect(takeBackCar({ ...t, backCar: "none" }, fresh)).toEqual(fresh);
    expect(fightFlatcars({ ...t, backCar: "none" }, { ...fresh, backCar: "taken" }, new Set())).toBe(fresh.flatcars);
  });

  it("promise 24: The Offer pays the shop's price for the card left on the siding, and the card is gone for the run", () => {
    const prices = fixture.content.economy.cardPrice;
    for (const key of ["coal_shovel", "salvage_crew", "dead_mans_switch"] as const) {
      const rarity = cardDef(fixture.content, card(key)).rarity as "common" | "uncommon" | "rare";
      expect(offerPrice(fixture, card(key))).toBe(prices[rarity]);
    }
    expect(new Set(["coal_shovel", "salvage_crew", "dead_mans_switch"].map((k) => offerPrice(fixture, card(k as "coal_shovel")))).size).toBe(3);
    // A starter is priced as the shop's cheapest card.
    expect(offerPrice(fixture, card("headbutt"))).toBe(prices.common);

    // T4 r1 verifier, finding 5: no code took the card, and this example checked the price only.
    const s = win(fightOf("first", SECTION_9));
    const board: GameState = { ...s, screen: { screen: "board" } };
    const shovel = uidsOf(board.run, "coal_shovel")[0]!;
    const gold = board.run.gold;
    const log = createLog(true);
    log.open("day", "The Offer");
    expect(takeOffer({ game: fixture, state: board, log }, shovel)).toBe(prices.common);
    log.close();
    expect(board.run.deck[shovel]).toBeUndefined();
    expect(board.run.gold).toBe(gold + prices.common);
    expect(flat(log.take()).flatMap((e) => (e.e === "cardRemoved" ? [e.card] : []))).toEqual([shovel]);
    // The next fight deals from a deck without it.
    const next = nextFight(board, "first");
    expect(Object.keys(next.run.deck).map(Number)).not.toContain(shovel);
    expect(() => takeOffer({ game: fixture, state: board, log: createLog(false) }, shovel)).toThrow(/takes no card/);
  });

  it("carries the flatcars out of a fight as they were, and nothing the fight built", () => {
    const s = fightOf("first", SECTION_9, { run: (r) => ({ ...r, flatcars: 6 }) });
    expect(trainRunOf(win(s))).toEqual({ flatcars: 6, backCar: "home", berths: {} });
  });
});

describe("the Berths, chosen between fights", () => {
  /** A run on the board holding a Berth fitting. */
  function boardWith(fittings: readonly ("berth_1" | "berth_2" | "berth_3")[]): GameState {
    const s = win(fightOf("first", SECTION_9, { fittings }));
    return { ...s, screen: { screen: "board" } };
  }

  it("lists each card of the deck for an empty Berth, best first, once a kind; takes one; then lists nothing", () => {
    let s = boardWith(["berth_2"]);
    expect(trainRunOf(s).berths).toEqual({ berth_2: null });
    const offers = hubOffers(fixture, s.run);
    expect(offers.map((o) => o.offer.name)).toEqual([
      "Berth on flatcar 2: Salvage Crew",
      "Berth on flatcar 2: Coal Shovel",
      "Berth on flatcar 2: Steam Hammer",
      "Berth on flatcar 2: Brace",
      "Berth on flatcar 2: Headbutt",
    ]);
    const crew = uidsOf(s.run, "salvage_crew")[0]!;
    s = structuredClone(s);
    applyHub({ game: fixture, state: s, log: createLog(false) }, "train", offers[0]!.action.payload);
    expect(trainRunOf(s).berths).toEqual({ berth_2: crew });
    expect(hubOffers(fixture, s.run)).toEqual([]);
  });

  it("fills the first Berth first, and asks again when its card has left the deck", () => {
    const s = boardWith(["berth_3", "berth_1"]);
    expect(berthHub.menu(fixture, s.run, trainRunOf(s))[0]!.name).toMatch(/^Berth on flatcar 1: /);
    const shovel = uidsOf(s.run, "coal_shovel")[0]!;
    const r: TrainRun = { ...trainRunOf(s), berths: { berth_1: shovel, berth_3: null } };
    expect(berthHub.menu(fixture, s.run, r)[0]!.name).toMatch(/^Berth on flatcar 3: /);
    expect(berthHub.menu(fixture, s.run, r).some((o) => o.name.endsWith(": Coal Shovel"))).toBe(false);
    const sold: RunState = structuredClone(s.run);
    delete sold.deck[shovel];
    expect(berthHub.menu(fixture, sold, r)[0]!.name).toMatch(/^Berth on flatcar 1: /);
  });

  it("refuses a Berth payload it did not list", () => {
    const s = boardWith(["berth_1"]);
    const sim = { game: fixture, state: structuredClone(s), log: createLog(false) };
    expect(() => berthHub.apply(sim, trainRunOf(s), "berth_2:1")).toThrow(/no Berth/);
    expect(() => berthHub.apply(sim, trainRunOf(s), "berth_1:999")).toThrow(/no Berth/);
  });

  it("lists a Berth the run starts with", () => {
    const s = fightOf("first", SECTION_9, { fittings: ["berth_3"] });
    expect(trainRunInit(fixture, s.run).berths).toEqual({ berth_3: null });
    expect(s.run.relics).toContain(relicId("berth_3"));
  });
});

describe("fork F6: the hook's cards after the fight", () => {
  /** A fight of the fixture won with a card still on the hook, closed under the hook's arm. */
  function closeWithHooked(arm: "fight" | "run" | "flatcar"): { readonly r: TrainRun; readonly run: RunState; readonly hooked: CardUid } {
    const game = withTuning({ hook: arm });
    const s = fightOf("first", SECTION_9, { game });
    const es = read(s, game);
    const hooked = uidsOf(s.run, "brace")[0]!;
    const st = es.enc.mech!["train"] as unknown as TrainState;
    st.hook = [hooked];
    es.enc.outcome = "victory";
    const r = trainRunClose(es, st, trainRunOf(s));
    return { r, run: es.run, hooked };
  }

  it("keeps the hooked cards under the built arm, and loses them for the run under the others, a flatcar with each under `flatcar`", () => {
    const kept = closeWithHooked("fight");
    expect(kept.run.deck[kept.hooked]).toBeDefined();
    expect(kept.r.flatcars).toBe(t.startFlatcars);
    const lost = closeWithHooked("run");
    expect(lost.run.deck[lost.hooked]).toBeUndefined();
    expect(lost.r.flatcars).toBe(t.startFlatcars);
    const withFlatcar = closeWithHooked("flatcar");
    expect(withFlatcar.run.deck[withFlatcar.hooked]).toBeUndefined();
    expect(withFlatcar.r.flatcars).toBe(t.startFlatcars - 1);
  });

  it("is the module's close: the run's train is what `run.close` returns", () => {
    expect(train.run?.close).toBe(trainRunClose);
  });
});
