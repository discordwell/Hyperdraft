// The train in the run (unit module; mechanics/train/runstate.ts): the run's flatcars, the back car, the Berths chosen
// between fights, and the train's acts at the chart's stops and in its row scenes (LN286): a Pick-up, Buck's cards, The
// Back Car, The Offer, each as the module's hub lists and takes it. test/chart.test.ts plays each on the pack's chart through `step`.

import { describe, expect, it } from "vitest";
import type { CardUid, Game, GameState, RunState } from "../../../packages/core/src/index.ts";
import { applyHub, cardDef, carriedOf, createCard, createLog, deckCards, hubOffers, relicId, stopId } from "../../../packages/core/src/index.ts";
import { card, fitting } from "../content/keys.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import { TRAIN_ACTS, fightFlatcars, offerPrice, pickUp, takeBackCar, takeOffer, trainCarried, trainHub, trainRunClose, trainRunInit } from "../mechanics/train/runstate.ts";
import { train } from "../mechanics/train/index.ts";
import type { TrainRun, TrainState } from "../mechanics/types.ts";
import { berthOffer, offerOffer, pickUpOffer, pickUpSays } from "../mechanics/train/words.ts";
import { SECTION_9, edit, fightOf, fixture, flat, nextFight, play, read, trainIn, trainRunOf, uidsOf, withTuning } from "./helpers/train-fixture.ts";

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
  it("starts a run with three carriages, the back carriage home and no Berth", () => {
    const s = fightOf("first");
    expect(trainRunOf(s)).toEqual({ flatcars: t.startFlatcars, backCar: "home", berths: {} });
    expect(trainCarried(fixture, trainRunOf(s))).toBe(`train: ${t.startFlatcars} carriages`);
  });

  it("starts a fight with the run's carriages, Long Siding's past them, and one fewer for Flying Switch's carriage arm", () => {
    expect(fightFlatcars(t, { ...fresh, flatcars: 5 }, new Set())).toBe(5);
    expect(fightFlatcars(t, { ...fresh, flatcars: 5 }, new Set(["long_siding"]))).toBe(5 + t.longSiding);
    // Fork flying-switch, closed on `flatcar` by T5 r1: the switch takes a flatcar of its own.
    expect(fightFlatcars(t, { ...fresh, flatcars: 5 }, new Set(["flying_switch"]))).toBe(4);
    expect(fightFlatcars({ ...t, flyingSwitch: "free" }, { ...fresh, flatcars: 5 }, new Set(["flying_switch"]))).toBe(5);
    expect(trainIn(fightOf("first", SECTION_9, { fittings: ["long_siding"] })).flatcars).toBe(t.startFlatcars + t.longSiding);
  });

  // T5 r1 finding 13: the fight's header said "train: 3 flatcars" beside Long Siding's five.
  it("says the carriages the fight's train has on a fight's screen: Long Siding's counted", () => {
    const long = fightOf("first", SECTION_9, { fittings: ["long_siding"] });
    expect(carriedOf(fixture, long.run, read(long))).toEqual([`train: ${t.startFlatcars + t.longSiding} carriages`]);
    expect(carriedOf(fixture, long.run)).toEqual([`train: ${t.startFlatcars} carriages`]);
  });

  // Regression (a player's look, 2026-12-22): a run's first Find was Brass Boiler, for a deck with no Runaway Boiler, or one other.
  it("offers Brass Boiler to a deck that holds a Runaway Boiler, and to no other", () => {
    const { run } = fightOf("first");
    const offers = (r: RunState): boolean => train.offersRelic!(fixture, r, fitting("brass_boiler"));
    expect(offers(run)).toBe(false);
    const [uid, first] = Object.entries(run.deck)[0]!;
    expect(offers({ ...run, deck: { ...run.deck, [uid]: { ...first, card: card("runaway_boiler") } } } as RunState)).toBe(true);
    expect(train.offersRelic!(fixture, run, fitting("big_stack"))).toBe(true);
  });

  it("draws one card fewer a turn with Long Siding bolted on", () => {
    const plain = read(fightOf("first"));
    const long = read(fightOf("first", SECTION_9, { fittings: ["long_siding"] }));
    expect(long.enc.piles.hand.length).toBe(plain.enc.piles.hand.length - 1);
  });

  it("promise 22: a Pick-up brings one carriage, to the cap of eight; at the cap its riders pay money instead", () => {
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

  // T5 r1 finding 2: `pickUp` had no caller in play, so every played train kept three flatcars. The chart's Pick-up stops
  // and Buck's scene now call it through the module's hub (A1); a fight won brings none.
  it("promise 22 in play: the train's act `pick-up` brings a carriage and tells it, at the cap pays the riders' scrip, and a fight won brings none", () => {
    const board = onBoard(win(fightOf("first", SECTION_9)));
    expect(trainRunOf(board).flatcars).toBe(t.startFlatcars);
    const log = createLog(true);
    log.open("day", "Pick-up");
    applyHub({ game: fixture, state: board, log }, "train", TRAIN_ACTS.pickUp);
    log.close();
    expect(trainRunOf(board).flatcars).toBe(t.startFlatcars + 1);
    expect(flat(log.take()).some((e) => e.e === "mech" && e.ev === "pickUp" && e.n === t.startFlatcars + 1)).toBe(true);
    // At the cap its riders pay the scrip, and the train keeps its eight.
    const capped = onBoard(win(fightOf("first", SECTION_9, { run: (r) => ({ ...r, flatcars: t.cap }) })));
    const gold = capped.run.gold;
    applyHub({ game: fixture, state: capped, log: createLog(false) }, "train", TRAIN_ACTS.pickUp);
    expect([trainRunOf(capped).flatcars, capped.run.gold]).toEqual([t.cap, gold + t.pickUpAtCap]);
  });
  it("promise 23: from the scene The Back Carriage until the Hangman Express is beaten, the train is a carriage short", () => {
    const taken = takeBackCar(t, { ...fresh, flatcars: 5 });
    expect(taken.backCar).toBe("taken");
    expect(fightFlatcars(t, taken, new Set())).toBe(4);
    expect(trainCarried(fixture, taken)).toBe("train: 4 carriages, the back carriage taken");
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

  it("carries the carriages out of a fight as they were, and nothing the fight built", () => {
    const s = fightOf("first", SECTION_9, { run: (r) => ({ ...r, flatcars: 6 }) });
    expect(trainRunOf(win(s))).toEqual({ flatcars: 6, backCar: "home", berths: {} });
  });
});

/** A won fight's run on the board between fights. */
const onBoard = (s: GameState): GameState => structuredClone({ ...s, screen: { screen: "board" } });

/** Where the hub is listed at a stop of the train's act. */
const atStop = (act: string) => ({ screen: "stop", act, stop: stopId(1, 0), opening: false }) as const;

describe("the train's acts at the chart's stops and in its scenes", () => {
  it("lists a Pick-up's one act at its stop, forced: a carriage, or at the cap the riders' scrip; and says what the stop holds", () => {
    const s = onBoard(win(fightOf("first", SECTION_9)));
    const r = trainRunOf(s);
    const one = trainHub.menu(fixture, s.run, r, atStop(TRAIN_ACTS.pickUp));
    expect(one).toEqual([{ payload: TRAIN_ACTS.pickUp, ...pickUpOffer(false, t.pickUpAtCap, "gold"), forced: true }]);
    expect(trainHub.says?.(fixture, s.run, r, TRAIN_ACTS.pickUp)).toBe(pickUpSays(false, t.pickUpAtCap, "gold"));
    const full: TrainRun = { ...r, flatcars: t.cap };
    expect(trainHub.menu(fixture, s.run, full, atStop(TRAIN_ACTS.pickUp))).toEqual([{ payload: TRAIN_ACTS.pickUp, ...pickUpOffer(true, t.pickUpAtCap, "gold"), forced: true }]);
    expect(trainHub.says?.(fixture, s.run, full, TRAIN_ACTS.pickUp)).toBe(pickUpSays(true, t.pickUpAtCap, "gold"));
  });

  it("lists at The Offer each card the siding takes, one of each, with the shop's price, none forced; and nothing of the Berths there", () => {
    const s = onBoard(win(fightOf("first", SECTION_9, { fittings: ["berth_1"] })));
    const offers = trainHub.menu(fixture, s.run, trainRunOf(s), atStop(TRAIN_ACTS.offer));
    const prices = fixture.content.economy.cardPrice;
    const offered = (name: string, price: number) => offerOffer(name, price, "gold");
    expect(offers.map(({ payload: _p, ...words }) => words)).toEqual([
      offered("Salvage Crew", prices.uncommon),
      offered("Coal Shovel", prices.common),
      offered("Steam Hammer", prices.common),
      offered("Brace", prices.common),
      offered("Headbutt", prices.common),
    ]);
    expect(offers.every((o) => o.forced === undefined && /^offer:\d+$/.test(o.payload))).toBe(true);
    // The board keeps its own: the Berth's card, never The Offer's.
    expect(trainHub.menu(fixture, s.run, trainRunOf(s)).every((o) => o.payload.startsWith("berth_1:"))).toBe(true);
  });

  // A1 fixer (verifier findings 4 and 7): The Offer takes a card from the deck by the shop's removal's own rule (core
  // `removableAt`, rule 135). It bought the deck's last attack, which the removal refuses, and no test held that it
  // refuses Hard's junk, which never leaves the deck.
  it("leaves Hard's junk and the deck's last attack off The Offer, as the shop's removal does", () => {
    const s = onBoard(win(fightOf("first", SECTION_9)));
    const junk = createCard(s.run, fixture.content.hardJunk!, 0, "run", "start");
    const offered = (): string[] => trainHub.menu(fixture, s.run, trainRunOf(s), atStop(TRAIN_ACTS.offer)).map((o) => o.payload);
    expect(offered()).not.toContain(`offer:${junk}`);
    expect(offered().length).toBeGreaterThan(0);
    // One Headbutt left of the deck's attacks: it is not offered, and the deck's other cards still are.
    const attacks = deckCards(s.run).filter((c) => cardDef(fixture.content, c.card).type === "attack");
    const kept = attacks.find((c) => c.card === card("headbutt"))!;
    for (const c of attacks) if (c.uid !== kept.uid) delete s.run.deck[c.uid];
    expect(offered()).not.toContain(`offer:${kept.uid}`);
    const brace = uidsOf(s.run, "brace")[0]!;
    expect(offered()).toContain(`offer:${brace}`);
    expect(() => takeOffer({ game: fixture, state: s, log: createLog(false) }, kept.uid)).toThrow(/takes no card/);
    expect(s.run.deck[kept.uid]).toBeDefined();
  });

  it("takes The Offer's card through the hub: gone for the run, its price paid, and a Berth that held it empty again", () => {
    const s = onBoard(win(fightOf("first", SECTION_9, { fittings: ["berth_1"] })));
    const shovel = uidsOf(s.run, "coal_shovel")[0]!;
    applyHub({ game: fixture, state: s, log: createLog(false) }, "train", `berth_1:${shovel}`);
    expect(trainRunOf(s).berths).toEqual({ berth_1: shovel });
    const gold = s.run.gold;
    applyHub({ game: fixture, state: s, log: createLog(false) }, "train", `offer:${shovel}`);
    expect([s.run.deck[shovel], s.run.gold, trainRunOf(s).berths]).toEqual([undefined, gold + offerPrice(fixture, card("coal_shovel")), { berth_1: null }]);
  });

  it("takes the back carriage in The Back Carriage's act, and refuses an act it does not know", () => {
    const s = onBoard(win(fightOf("first", SECTION_9)));
    applyHub({ game: fixture, state: s, log: createLog(false) }, "train", TRAIN_ACTS.backCar);
    expect(trainRunOf(s).backCar).toBe("taken");
    expect(() => trainHub.apply({ game: fixture, state: s, log: createLog(false) }, trainRunOf(s), "whistle")).toThrow(/no act/);
  });

  it("prices a Berth's card, a Pick-up and Buck's card above nothing for the sim's players, and leaves The Offer to their rollouts", () => {
    const worth = trainHub.leave!.worth!;
    expect([worth(fixture, "berth_1:3") > 0, worth(fixture, TRAIN_ACTS.pickUp) > 0, worth(fixture, "buck:coal_shovel") > 0]).toEqual([true, true, true]);
    expect([worth(fixture, "offer:3"), worth(fixture, "buck:pass")]).toEqual([0, 0]);
  });

  it("holds Buck's cards out on the board alone, before a Berth asks for its card, and takes no card he does not hold out", () => {
    const s = onBoard(win(fightOf("first", SECTION_9, { fittings: ["berth_1"] })));
    const sim = { game: fixture, state: s, log: createLog(false) };
    applyHub(sim, "train", TRAIN_ACTS.buck);
    const three = trainRunOf(s).gift!;
    expect(three).toHaveLength(3);
    expect(trainRunOf(s).flatcars).toBe(t.startFlatcars + 1);
    const offers = trainHub.menu(fixture, s.run, trainRunOf(s));
    expect(offers.map((o) => [o.payload, o.forced])).toEqual([...three, "pass"].map((k) => [`buck:${k}`, true]));
    expect(trainHub.menu(fixture, s.run, trainRunOf(s), { screen: "reward", opening: false }).every((o) => o.payload.startsWith("berth_1:"))).toBe(true);
    expect(() => trainHub.apply(sim, trainRunOf(s), "buck:headbutt")).toThrow(/holds out no headbutt/);
    applyHub(sim, "train", `buck:${three[0]}`);
    expect(trainRunOf(s).gift).toBeUndefined();
    // Answered: his cards are taken once, and the Berth asks.
    expect(() => trainHub.apply(sim, trainRunOf(s), `buck:${three[1]}`)).toThrow(/no act/);
    expect(trainHub.menu(fixture, s.run, trainRunOf(s)).every((o) => o.payload.startsWith("berth_1:"))).toBe(true);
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
    expect(offers.map((o) => o.offer.name)).toEqual(["Salvage Crew", "Coal Shovel", "Steam Hammer", "Brace", "Headbutt"].map((c) => berthOffer(2, c).name));
    const crew = uidsOf(s.run, "salvage_crew")[0]!;
    s = structuredClone(s);
    applyHub({ game: fixture, state: s, log: createLog(false) }, "train", offers[0]!.action.payload);
    expect(trainRunOf(s).berths).toEqual({ berth_2: crew });
    expect(hubOffers(fixture, s.run)).toEqual([]);
  });

  it("fills the first Berth first, and asks again when its card has left the deck", () => {
    const s = boardWith(["berth_3", "berth_1"]);
    const onFlatcar = (n: number) => (o: { readonly payload: string }) => o.payload.startsWith(`berth_${n}:`);
    expect(trainHub.menu(fixture, s.run, trainRunOf(s)).every(onFlatcar(1))).toBe(true);
    const shovel = uidsOf(s.run, "coal_shovel")[0]!;
    const r: TrainRun = { ...trainRunOf(s), berths: { berth_1: shovel, berth_3: null } };
    expect(trainHub.menu(fixture, s.run, r).every(onFlatcar(3))).toBe(true);
    expect(trainHub.menu(fixture, s.run, r).some((o) => o.payload === `berth_3:${shovel}`)).toBe(false);
    const sold: RunState = structuredClone(s.run);
    delete sold.deck[shovel];
    expect(trainHub.menu(fixture, sold, r).every(onFlatcar(1))).toBe(true);
  });

  it("refuses a Berth payload it did not list", () => {
    const s = boardWith(["berth_1"]);
    const sim = { game: fixture, state: structuredClone(s), log: createLog(false) };
    expect(() => trainHub.apply(sim, trainRunOf(s), "berth_2:1")).toThrow(/no act/);
    expect(() => trainHub.apply(sim, trainRunOf(s), "berth_1:999")).toThrow(/no act/);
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
    // As the fight's close runs it (core finishEncounter): the fight closed, so a card lost for the run leaves at once.
    const r = trainRunClose({ ...es, closed: true }, st, trainRunOf(s));
    return { r, run: es.run, hooked };
  }

  it("keeps the hooked cards under the built arm, and loses them for the run under the others, a carriage with each under `carriage`", () => {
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
    expect(train.hub).toBe(trainHub);
  });
});
