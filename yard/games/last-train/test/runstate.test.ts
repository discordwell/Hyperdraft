// The train in the run (unit module; mechanics/train/runstate.ts): the run's flatcars, the back car, the Berths chosen
// between fights, and the train's acts in the chart's row scenes (LN286): Buck's cards and The Back Car, each as the
// module's hub lists and takes it. test/chart.test.ts plays each on the pack's chart through `step`; the stops are test/road.test.ts's.

import { describe, expect, it } from "vitest";
import type { CardUid, Game, GameState, RunState } from "../../../packages/core/src/index.ts";
import { applyHub, carriedOf, createLog, hubOffers, relicId } from "../../../packages/core/src/index.ts";
import { card } from "../content/keys.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import { TRAIN_ACTS, fightFlatcars, takeBackCar, trainCarried, trainHub, trainRunClose, trainRunInit } from "../mechanics/train/runstate.ts";
import { train } from "../mechanics/train/index.ts";
import type { TrainRun, TrainState } from "../mechanics/types.ts";
import { berthOffer } from "../mechanics/train/offers.ts";
import { bolted, fittingHolds } from "./helpers/fake-port.ts";
import { SECTION_9, edit, fightOf, fixture, flat, nextFight, play, read, trainIn, trainRunOf, uidsOf, withTuning } from "./helpers/train-fixture.ts";

const t = TRAIN_TUNING;
const fresh: TrainRun = { flatcars: t.startFlatcars, backCar: "home", berths: {} };
/** The carriages Long Siding adds to a fight's train. */
const SIDING = fittingHolds("long_siding", "moreCars");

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

  it("starts a fight with the run's carriages, Long Siding's past them, and one fewer with Flying Switch", () => {
    expect(fightFlatcars(t, { ...fresh, flatcars: 5 }, [])).toBe(5);
    expect(fightFlatcars(t, { ...fresh, flatcars: 5 }, bolted("long_siding"))).toBe(5 + SIDING);
    // Fork flying-switch, closed on `flatcar` by T5 r1: the switch takes a flatcar of its own.
    expect(fightFlatcars(t, { ...fresh, flatcars: 5 }, bolted("flying_switch"))).toBe(4);
    expect(trainIn(fightOf("first", SECTION_9, { fittings: ["long_siding"] })).flatcars).toBe(t.startFlatcars + SIDING);
  });

  // T5 r1 finding 13: the fight's header said "train: 3 flatcars" beside Long Siding's five.
  it("says the carriages the fight's train has on a fight's screen: Long Siding's counted", () => {
    const long = fightOf("first", SECTION_9, { fittings: ["long_siding"] });
    expect(carriedOf(fixture, long.run, read(long))).toEqual([`train: ${t.startFlatcars + SIDING} carriages`]);
    expect(carriedOf(fixture, long.run)).toEqual([`train: ${t.startFlatcars} carriages`]);
  });

  it("draws one card fewer a turn with Long Siding bolted on", () => {
    const plain = read(fightOf("first"));
    const long = read(fightOf("first", SECTION_9, { fittings: ["long_siding"] }));
    expect(long.enc.piles.hand.length).toBe(plain.enc.piles.hand.length - 1);
  });

  it("promise 23: from the scene The Back Carriage until the Hangman Express is beaten, the train is a carriage short", () => {
    const taken = takeBackCar(t, { ...fresh, flatcars: 5 });
    expect(taken.backCar).toBe("taken");
    expect(fightFlatcars(t, taken, [])).toBe(4);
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
    expect(fightFlatcars({ ...t, backCar: "none" }, { ...fresh, backCar: "taken" }, [])).toBe(fresh.flatcars);
  });

  it("carries the carriages out of a fight as they were, and nothing the fight built", () => {
    const s = fightOf("first", SECTION_9, { run: (r) => ({ ...r, flatcars: 6 }) });
    expect(trainRunOf(win(s))).toEqual({ flatcars: 6, backCar: "home", berths: {} });
  });
});

/** A won fight's run on the board between fights. */
const onBoard = (s: GameState): GameState => structuredClone({ ...s, screen: { screen: "board" } });

describe("the train's acts in the chart's scenes", () => {
  it("takes the back carriage in The Back Carriage's act, and refuses an act it does not know", () => {
    const s = onBoard(win(fightOf("first", SECTION_9)));
    applyHub({ game: fixture, state: s, log: createLog(false) }, "train", TRAIN_ACTS.backCar);
    expect(trainRunOf(s).backCar).toBe("taken");
    expect(() => trainHub.apply({ game: fixture, state: s, log: createLog(false) }, trainRunOf(s), "whistle")).toThrow(/no act/);
  });

  it("prices a Berth's card and Buck's card above nothing for the sim's players, and leaving his cards at nothing", () => {
    const worth = trainHub.leave!.worth!;
    expect([worth(fixture, "berth_1:3") > 0, worth(fixture, "buck:coal_shovel") > 0, worth(fixture, "buck:pass")]).toEqual([true, true, 0]);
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
    const s = fightOf("first", SECTION_9);
    const es = read(s);
    const st = es.enc.mech!["train"] as unknown as TrainState;
    es.enc.outcome = "victory";
    const close = (f: NonNullable<NonNullable<typeof train.run>["close"]>): unknown => f({ ...structuredClone({ enc: es.enc, run: es.run }), game: es.game, log: es.log, closed: true } as never, structuredClone(st) as never, trainRunOf(s) as never);
    expect(close(train.run!.close!)).toEqual(close(trainRunClose as never));
  });
});
