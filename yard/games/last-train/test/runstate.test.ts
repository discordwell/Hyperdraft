// The train in the run (unit module; mechanics/train/runstate.ts): the run's flatcars, the back car, the Berths chosen
// between fights, and the train's acts in the chart's row scenes (LN286): Buck's cards and The Back Car, each as the
// module's hub lists and takes it. test/chart.test.ts plays each on the pack's chart through `step`; the stops are test/road.test.ts's.

import { describe, expect, it } from "vitest";
import type { CardUid, Game, GameState, RunState } from "../../../packages/core/src/index.ts";
import { applyHub, carriedOf, createLog, hubOffers, legalActions, relicId } from "../../../packages/core/src/index.ts";
import { card, fitting } from "../content/keys.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import { fightFlatcars } from "../mechanics/train/carriages.ts";
import { TRAIN_ACTS, berthCards, takeBackCar, trainCarried, trainHub, trainRunClose, trainRunInit } from "../mechanics/train/runstate.ts";
import { train } from "../mechanics/train/index.ts";
import type { TrainRun, TrainState } from "../mechanics/types.ts";
import { berthOffer, boardOffer } from "../mechanics/train/offers.ts";
import { bolted, fittingHolds } from "./helpers/fake-port.ts";
import { SECTION_9, edit, fightOf, fixture, flat, nextFight, play, read, trainIn, trainRunOf, uidsOf, withTuning } from "./helpers/train-fixture.ts";

const t = TRAIN_TUNING;
const fresh: TrainRun = { flatcars: t.startFlatcars, backCar: "home", berths: {}, byFive: true };
/** The carriages Long Siding adds to a fight's train. */
const SIDING = fittingHolds("long_siding", "boxcars");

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
    expect(trainRunOf(s)).toEqual(fresh);
    expect(trainCarried(fixture, trainRunOf(s), s.run)).toBe(`train: ${t.startFlatcars} of ${t.cap} carriages`);
  });

  it("starts a fight with the run's carriages, what a fitting adds past them, and one fewer with Flying Switch", () => {
    expect(fightFlatcars(t, { ...fresh, flatcars: 5 }, [])).toBe(5);
    expect(fightFlatcars(t, { ...fresh, flatcars: 5 }, bolted("long_siding"))).toBe(5 + SIDING);
    // Fork flying-switch, closed on `flatcar` by T5 r1: the switch takes a flatcar of its own.
    expect(fightFlatcars(t, { ...fresh, flatcars: 5 }, bolted("flying_switch"))).toBe(4);
    expect(trainIn(fightOf("first", SECTION_9, { fittings: ["long_siding"] })).flatcars).toBe(t.startFlatcars + SIDING);
  });

  // T5 r1 finding 13: the fight's header said "train: 3 flatcars" beside Long Siding's five.
  it("says the same carriages on a fight's screen and between fights, Long Siding's boxcars apart", () => {
    const long = fightOf("first", SECTION_9, { fittings: ["long_siding"] });
    const said = [`train: ${t.startFlatcars} of ${t.cap} carriages, ${fixture.content.relics[fitting("long_siding")]!.name}'s two boxcars don't count`];
    expect(carriedOf(fixture, long.run, read(long))).toEqual(said);
    expect(carriedOf(fixture, long.run)).toEqual(said);
  });

  it("promise 23: from the scene The Back Carriage until the Hangman Express is beaten, the train is a carriage short", () => {
    const taken = takeBackCar(t, { ...fresh, flatcars: 5 });
    expect(taken.backCar).toBe("taken");
    expect(fightFlatcars(t, taken, [])).toBe(4);
    expect(trainCarried(fixture, taken, fightOf("first").run)).toBe(`train: 4 of ${t.cap} carriages, the Hangman has one of yours until you beat him`);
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

  it("carries the carriages out of a fight as they were, that Heat is something to it, and nothing the fight built", () => {
    const s = fightOf("first", SECTION_9, { run: (r) => ({ ...r, flatcars: 6 }) });
    expect(trainRunOf(win(s))).toEqual({ ...fresh, flatcars: 6, heat: true });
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

  it("says what each of Buck's cards is worth to her deck, and that leaving them is worth next to nothing", () => {
    const s = onBoard(win(fightOf("first", SECTION_9)));
    applyHub({ game: fixture, state: s, log: createLog(false) }, "train", TRAIN_ACTS.buck);
    const offers = trainHub.menu(fixture, s.run, trainRunOf(s));
    const pass = offers.find((o) => o.payload === "buck:pass")!;
    expect(pass.leave!.worth).toBeGreaterThan(0);
    expect(offers.some((o) => o.worth! > pass.worth!)).toBe(true);
    for (const o of offers) expect(o.leave, o.payload).toEqual({ worth: o.worth });
  });

  it("holds Buck's cards out on the board alone, before a Berth asks for its card, and takes no card he does not hold out", () => {
    const s = onBoard(win(fightOf("first", SECTION_9, { fittings: ["first_class_berth"] })));
    const sim = { game: fixture, state: s, log: createLog(false) };
    applyHub(sim, "train", TRAIN_ACTS.buck);
    const three = trainRunOf(s).gift!;
    expect(three).toHaveLength(3);
    expect(trainRunOf(s).flatcars).toBe(t.startFlatcars + 1);
    const offers = trainHub.menu(fixture, s.run, trainRunOf(s));
    expect(offers.map((o) => [o.payload, o.forced])).toEqual([...three, "pass"].map((k) => [`buck:${k}`, true]));
    expect(trainHub.menu(fixture, s.run, trainRunOf(s), { screen: "reward", opening: false }).every((o) => o.payload.startsWith("berth:"))).toBe(true);
    expect(() => trainHub.apply(sim, trainRunOf(s), "buck:headbutt")).toThrow(/holds out no headbutt/);
    applyHub(sim, "train", `buck:${three[0]}`);
    expect(trainRunOf(s).gift).toBeUndefined();
    // Answered: his cards are taken once, and the Berth asks.
    expect(() => trainHub.apply(sim, trainRunOf(s), `buck:${three[1]}`)).toThrow(/no act/);
    expect(trainHub.menu(fixture, s.run, trainRunOf(s)).every((o) => o.payload.startsWith("berth:"))).toBe(true);
  });
});

describe("the First-Class Berth, its card and carriage chosen between fights", () => {
  // Regression (a player's look, 2026-12-23): the page asked for the Berth's card under the fittings the Town paid, and with
  // two choices on it their carriage was drawn over the fight's name and what it paid.
  it("asks for its card beside a card reward and on the chart, never while fittings are to be chosen", () => {
    const s = win(fightOf("first", SECTION_9, { fittings: ["first_class_berth"] }));
    const asks = (state: GameState): boolean => legalActions(fixture, state).some((l) => l.action.t === "mech" && l.action.payload.startsWith("berth:"));
    if (s.screen.screen !== "reward") throw new Error(`the fight pays on ${s.screen.screen}`);
    const { screen } = s;
    expect(asks(s)).toBe(true);
    const options = [fitting("ash_pan"), fitting("spark_arrestor")];
    for (const choice of ["bossRelic", "eliteRelic", "prizeRelic"] as const) expect([choice, asks({ ...s, screen: { ...screen, queue: [{ choice, options }] } })]).toEqual([choice, false]);
    expect(asks(onBoard(s))).toBe(true);
  });

  /** A run on the board holding the Berth, open. */
  const boardWith = (run?: (r: TrainRun) => TrainRun): GameState => onBoard(win(fightOf("first", SECTION_9, { fittings: ["first_class_berth"], ...(run === undefined ? {} : { run }) })));
  const names = (s: GameState): string[] => hubOffers(fixture, s.run).map((o) => o.offer.name);
  const take = (s: GameState, payload: string): GameState => {
    const next = structuredClone(s);
    applyHub({ game: fixture, state: next, log: createLog(false) }, "train", payload);
    return next;
  };

  it("asks for a card, best first, once a kind; then for a carriage of the first three; then nothing", () => {
    const s = boardWith();
    expect(trainRunOf(s).berths).toEqual({});
    expect(names(s)).toEqual(["Salvage Crew", "Coal Shovel", "Steam Hammer", "Brace", "Headbutt"].map((c) => boardOffer(c).name));
    const crew = uidsOf(s.run, "salvage_crew")[0]!;
    const picked = take(s, `berth:${crew}`);
    expect(names(picked)).toEqual([...[1, 2, 3].map((n) => berthOffer(n, "Salvage Crew").name), "Pick another card"]);
    const set = take(picked, `berth_2:${crew}`);
    expect(trainRunOf(set)).toMatchObject({ berths: { berth_2: crew } });
    expect(trainRunOf(set).berthing).toBeUndefined();
    expect(names(set)).toEqual([]);
    expect(trainCarried(fixture, trainRunOf(set), set.run)).toBe(`train: ${t.startFlatcars} of ${t.cap} carriages; First-Class Berth: Salvage Crew on carriage 2`);
  });

  it("goes back to the cards when another is wanted, and prices the card and each carriage for the sim's players", () => {
    const s = boardWith();
    const rod = uidsOf(s.run, "steam_hammer")[0]!;
    const picked = take(s, `berth:${rod}`);
    expect(names(take(picked, "berth:another"))).toEqual(names(s));
    const worth = (x: GameState): (number | undefined)[] => hubOffers(fixture, x.run).map((o) => o.offer.worth);
    for (const n of worth(s)) expect(n).toBeGreaterThan(0);
    expect(worth(picked).at(-1)).toBe(0);
    expect(worth(picked)[0]).toBeGreaterThan(0);
  });

  it("offers only the carriages the train has, and asks again when its card has left the deck", () => {
    const s = boardWith((r) => ({ ...r, flatcars: 2 }));
    const crew = uidsOf(s.run, "salvage_crew")[0]!;
    const picked = take(s, `berth:${crew}`);
    expect(names(picked)).toHaveLength(3);
    const set = take(picked, `berth_1:${crew}`);
    const sold = structuredClone(set);
    delete sold.run.deck[crew];
    expect(berthCards(sold.run, trainRunOf(sold))).toEqual([]);
    expect(names(sold)).toEqual(names(s).filter((n) => !n.startsWith("Salvage Crew")));
  });

  it("refuses a payload it did not list", () => {
    const s = boardWith();
    const crew = uidsOf(s.run, "salvage_crew")[0]!;
    const picked = take(s, `berth:${crew}`);
    for (const p of [`berth_1:${crew}`, "berth:999", "berth:another"]) expect(() => take(s, p), p).toThrow(/no act/);
    for (const p of [`berth_4:${crew}`, "berth_1:1", `berth:${crew}`]) expect(() => take(picked, p), p).toThrow(/no act/);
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

  it("is the module's close: the run's train is what `run.close` returns, but for the Heat it had something to do with", () => {
    const s = fightOf("first", SECTION_9);
    const es = read(s);
    const st = es.enc.mech!["train"] as unknown as TrainState;
    es.enc.outcome = "victory";
    const close = (f: NonNullable<NonNullable<typeof train.run>["close"]>): unknown => f({ ...structuredClone({ enc: es.enc, run: es.run }), game: es.game, log: es.log, closed: true } as never, structuredClone(st) as never, trainRunOf(s) as never);
    expect(close(train.run!.close!)).toEqual({ ...(close(trainRunClose as never) as TrainRun), heat: true });
  });
});
