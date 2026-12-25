// The defining module over the fight (unit module; mechanics/train/index.ts and port.ts), through the engine on the
// fixture game: a coupled card thins the draw for the fight and is back after it (promise 4), a car's draw lands in the
// hand about to be played (promise 5), nothing a fight builds is carried out of it (promise 17), and a Berth's card
// starts on top of the draw pile and couples free after the first draw (promise 21). Each example is a function of the
// game it plays, so a break runs the same example on a planted copy of the train and sees it fail.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, EventBlock, Game, GameEvent, GameState, Json, Mechanic, RunState } from "../../../packages/core/src/index.ts";
import { cardOf, createLog, defOf, legalAction, legalActions, mechStanding, observe, toDiscard, toExhausted } from "../../../packages/core/src/index.ts";
import type { CardKey } from "../content/keys.ts";
import { CINDER, card } from "../content/keys.ts";
import { ashIn } from "../mechanics/ash/pan.ts";
import { train, trainOf } from "../mechanics/train/index.ts";
import { carsAimed, ctxOf, portOf } from "../mechanics/train/port.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import { nothingNext } from "../mechanics/train/turn.ts";
import type { TrainRun, TrainState } from "../mechanics/types.ts";
import { TRAIN, countOf } from "../mechanics/types.ts";
import { SECTION_9, act, edit, endTurn, fightOf, fixture, flat, nextFight, play, read, trainIn, trainRunOf, uidsOf, withTrain } from "./helpers-old/train-fixture.ts";

/** The cards of the fight's draw cycle: the draw pile, the hand and the discard pile. */
const cycling = (es: EncSim): CardUid[] => [...es.enc.piles.window, ...es.enc.piles.unseen, ...es.enc.piles.hand.map((h) => h.uid), ...es.enc.piles.discard];

/** A won fight: every foe at 1 health, then a Headbutt played at a foe whenever the hand holds one, the turn ended when not. */
function win(s: GameState, game: Game = fixture): GameState {
  let state = edit(
    s,
    (es) => {
      for (const e of es.enc.enemies) e.hp = 1;
    },
    game,
  );
  for (let i = 0; i < 20 && state.screen.screen === "encounter"; i++) {
    const es = read(state, game);
    const foe = es.enc.enemies[0];
    const headbutt = es.enc.piles.hand.find((h) => cardOf(es.run, h.uid).card === card("headbutt"));
    state = foe !== undefined && headbutt !== undefined && es.enc.player.energy >= 1 ? play(state, headbutt.uid, foe.uid, game).state : endTurn(state, "", game).state;
  }
  if (state.screen.screen === "encounter") throw new Error("the fight was not won");
  return state;
}

/** The first `n` cards of the hand that cost what the energy can pay, laid on flatcars 1 to n: the payload's text. */
function layFirst(es: EncSim, n: number): { readonly payload: string; readonly laid: CardUid[] } {
  const laid = es.enc.piles.hand.map((h) => h.uid).slice(0, n);
  return { payload: laid.map((uid, i) => `${uid}@${i + 1}`).join(","), laid };
}

// ---- promise 4 -----------------------------------------------------------------------------------------------------

/**
 * Section 9's deck of thirteen: three cards of the first hand couple at the whistle; for the next turns of the fight
 * every card drawn, held and discarded is one of the other ten; the coupled cards stand in the exhausted pile; and the
 * next fight's draw starts from all thirteen.
 */
function thinsTheDeck(game: Game): { readonly coupled: readonly number[]; readonly cycle: readonly number[]; readonly seenCoupled: boolean; readonly standing: readonly number[]; readonly deckAfter: number; readonly nextFight: number } {
  let s = fightOf("first", SECTION_9, { game });
  const { payload } = layFirst(read(s, game), 3);
  s = endTurn(s, payload, game).state;
  const coupled = Object.values(trainIn(s, game).cars).sort((a, b) => a - b);
  const standing = [...(mechStanding(read(s, game)) ?? [])].sort((a, b) => a - b);
  const cycle: number[] = [];
  let seenCoupled = false;
  for (let turn = 0; turn < 5 && s.screen.screen === "encounter"; turn++) {
    const es = read(s, game);
    const now = cycling(es);
    cycle.push(now.length);
    if (now.some((uid) => coupled.includes(uid))) seenCoupled = true;
    s = endTurn(s, "", game).state;
  }
  if (s.screen.screen === "encounter") s = win(s, game);
  const next = read(nextFight(s, "third", game), game);
  return { coupled, cycle, seenCoupled, standing, deckAfter: Object.keys(s.run.deck).length, nextFight: cycling(next).length + next.enc.piles.exhausted.length };
}

const thins = (r: ReturnType<typeof thinsTheDeck>): boolean =>
  r.coupled.length === 3 && !r.seenCoupled && r.cycle.length > 0 && r.cycle.every((n) => n === 10) && r.deckAfter === 13 && r.nextFight === 13;

// ---- promise 5 -----------------------------------------------------------------------------------------------------

/** A Mail Car coupled at the first whistle, which draws a card then for the next turn: at that turn's start, after the draw, it draws another into the hand about to be played. */
function carDrawsIntoTheHand(game: Game): { readonly hand: number; readonly drawn: number; readonly drawnPast: number; readonly draw: number } {
  let s = fightOf("first", Array.from({ length: 10 }, (): CardKey => "mail_car"), { game });
  const { payload } = layFirst(read(s, game), 1);
  s = endTurn(s, payload, game).state;
  const t = trainIn(s, game);
  return { hand: read(s, game).enc.piles.hand.length, drawn: countOf(t.turn, "drawn"), drawnPast: countOf(t.turn, "drawnPast"), draw: game.content.tuning.draw };
}

// ---- promise 17 ----------------------------------------------------------------------------------------------------

/**
 * A fight that builds everything the train keeps: a Coal Shovel laid and highballed on the first turn (Heat, a Cinder
 * owed), the gang's Drag on the second; then won. What the next fight of the run starts with, and the deck after.
 */
function lingers(game: Game): { readonly built: { readonly heat: number; readonly drag: number; readonly cars: number; readonly cinders: number }; readonly next: TrainState; readonly cindersAfter: number; readonly runTrain: TrainRun } {
  const deck: CardKey[] = ["coal_shovel", "coal_shovel", "coal_shovel", "coal_shovel", "coal_shovel", "headbutt", "headbutt", "headbutt", "headbutt", "headbutt"];
  let s = fightOf("first", deck, { game });
  const shovel = read(s, game).enc.piles.hand.find((h) => cardOf(read(s, game).run, h.uid).card === card("coal_shovel"))!.uid;
  s = endTurn(s, `${shovel}@1:hb`, game).state;
  s = endTurn(s, "", game).state;
  const t = trainIn(s, game);
  const cinders = Object.values(s.run.deck).filter((c) => c.card === CINDER).length;
  const built = { heat: t.heat, drag: t.drag, cars: Object.keys(t.cars).length, cinders };
  s = win(s, game);
  const next = nextFight(s, "third", game);
  return { built, next: trainIn(next, game), cindersAfter: Object.values(s.run.deck).filter((c) => c.card === CINDER).length, runTrain: trainRunOf(s) };
}

const leavesNothing = (r: ReturnType<typeof lingers>): boolean =>
  r.next.heat === 0 && r.next.drag === 0 && Object.keys(r.next.cars).length === 0 && r.next.hook.length === 0 && r.cindersAfter === 0 && Object.keys(r.runTrain).filter((k) => k !== "road" && k !== "heat").sort().join(",") === "backCar,berths,byFive,flatcars";

// ---- promise 21 ----------------------------------------------------------------------------------------------------

/** A run that holds the Berth on flatcar 2 with a Coal Shovel chosen for it. */
const berthed = (r: TrainRun, run: RunState): TrainRun => ({ ...r, berths: { berth_2: uidsOf(run, "coal_shovel")[0]! } });

/** The first turn of a fight with that Berth: where the card was drawn from, where it stands, and what its car did. */
function berthOnTurnOne(game: Game): { readonly firstDrawn: number | null; readonly shovel: number; readonly onFlatcar2: number | undefined; readonly exhausted: boolean; readonly inHand: boolean; readonly heat: number; readonly energy: number; readonly hand: number } {
  const log = createLog(true);
  const s = fightOf("first", SECTION_9, { game, fittings: ["first_class_berth"], run: berthed, log });
  const es = read(s, game);
  const shovel = uidsOf(s.run, "coal_shovel")[0]!;
  const events: GameEvent[] = flat(log.take());
  const drawn = events.find((e): e is Extract<GameEvent, { e: "cardMoved" }> => e.e === "cardMoved" && e.to === "hand");
  const t = trainIn(s, game);
  return {
    firstDrawn: drawn?.card ?? null,
    shovel,
    onFlatcar2: t.cars["2"],
    exhausted: es.enc.piles.exhausted.includes(shovel),
    inHand: es.enc.piles.hand.some((h) => h.uid === shovel),
    heat: t.heat,
    energy: es.enc.player.energy,
    hand: es.enc.piles.hand.length,
  };
}

// ---- the tests ---------------------------------------------------------------------------------------------------

describe("the train over the fight", () => {
  it("promise 4: a coupled card is out of the draw for the fight and back in the deck after it (section 9's thirteen draw as ten)", () => {
    const r = thinsTheDeck(fixture);
    expect(r.coupled).toHaveLength(3);
    expect(r.standing).toEqual(r.coupled);
    expect(r.seenCoupled).toBe(false);
    expect(r.cycle.every((n) => n === 10)).toBe(true);
    expect(r.deckAfter).toBe(13);
    expect(r.nextFight).toBe(13);
    expect(thins(r)).toBe(true);
  });

  it("break: a coupled card shuffled back into the draw, caught by promise 4", () => {
    const leaky: Mechanic = {
      ...train,
      hooks: {
        ...train.hooks,
        turnEnd: (es, s, end) => {
          train.hooks.turnEnd!(es, s, end);
          for (const uid of Object.values(trainOf(s).cars)) if (es.enc.piles.exhausted.includes(uid as CardUid)) toDiscard(es, uid as CardUid);
        },
      },
    };
    expect(thins(thinsTheDeck(withTrain(leaky)))).toBe(false);
  });

  it("promise 5: at each turn's start, after the draw, a card a carriage draws lands in this turn's hand", () => {
    const r = carDrawsIntoTheHand(fixture);
    // The turn's five, the card it drew as it coupled (kept, and no card past the hand), and the pass's.
    expect(r.hand).toBe(r.draw + 1 + 1);
    expect(r.drawnPast).toBe(1);
    expect(r.drawn).toBe(r.hand);
  });

  it("promise 17: lingering earns nothing: Heat, Cinders, Drag and the carriages are gone when the fight ends", () => {
    const r = lingers(fixture);
    // The fight built each of them, so the example reads something.
    expect(r.built.heat).toBeGreaterThan(0);
    expect(r.built.drag).toBeGreaterThan(0);
    expect(r.built.cars).toBe(1);
    expect(r.built.cinders).toBeGreaterThan(0);
    expect(r.next.heat).toBe(0);
    expect(r.next.drag).toBe(0);
    expect(r.next.cars).toEqual({});
    expect(r.cindersAfter).toBe(0);
    // What the run remembers of the fight is that Heat was something to it, which cards' carriages activated, for the Devil's bill, and where they stood, for the pictures: it gives nothing.
    expect(r.runTrain).toEqual({ flatcars: TRAIN_TUNING.startFlatcars, heat: true, backCar: "home", berths: {}, byFive: true, road: { worked: expect.any(Object), stood: expect.any(Object) } });
    expect(leavesNothing(r)).toBe(true);
  });

  it("break: Heat carried into the next fight, caught by promise 17", () => {
    const close = train.run!.close;
    const init = train.init!;
    const hoarding: Mechanic = {
      ...train,
      init: (es, run) => ({ ...(init(es, run) as Record<string, Json>), heat: (run as { heat?: number } | null)?.heat ?? 0 }),
      run: { ...train.run!, close: (es, s, r) => ({ ...(close(es, s, r) as Record<string, Json>), heat: trainOf(s).heat }) },
    };
    expect(leavesNothing(lingers(withTrain(hoarding)))).toBe(false);
  });

  it("promise 21: the First-Class Berth's card starts each fight coupled on its carriage, beside a whole first hand, so its carriage runs on turn 1", () => {
    const r = berthOnTurnOne(fixture);
    expect(r.firstDrawn).toBe(r.shovel);
    expect(r.onFlatcar2).toBe(r.shovel);
    expect(r.exhausted).toBe(true);
    expect(r.inHand).toBe(false);
    // Turn 1's run fired it: the shovel's 3 Heat.
    expect(r.heat).toBe(3);
    // Free: the turn's energy is untouched, and the hand is a whole one.
    expect(r.energy).toBe(fixture.content.economy.energy);
    expect(r.hand).toBe(fixture.content.tuning.draw);
  });

  // T4 r1 verifier, finding 2: promise 14's Dining Car example drew its third card through a Mail Car from a planted
  // count of 2, and the hearing after the turn's opening draw (index.ts afterDraw) was never played: taken out, every
  // test passed. A hand of five is three cards drawn, so a coupled Dining Car pays every turn.
  it("promise 14: a coupled Dining Car gains 1 energy from the turn's opening draw, through the engine, every turn", () => {
    const deck: readonly CardKey[] = [...SECTION_9, "dining_car"];
    const s = fightOf("first", deck, { fittings: ["first_class_berth"], run: (r, run) => ({ ...r, berths: { berth_1: uidsOf(run, "dining_car")[0]! } }) });
    const energy = fixture.content.economy.energy;
    expect(trainIn(s).cars["1"]).toBe(uidsOf(s.run, "dining_car")[0]);
    expect(read(s).enc.player.energy).toBe(energy + 1);
    const two = endTurn(s).state;
    expect(read(two).enc.turn).toBe(2);
    expect(read(two).enc.player.energy).toBe(energy + 1);
  });

  it("break: an init that moves a card out of the draw pile, caught by core's initEncMech", () => {
    const init = train.init!;
    const straightOn: Mechanic = {
      ...train,
      init: (es, run) => {
        const s = init(es, run);
        const shovel = uidsOf(es.run, "coal_shovel")[0]!;
        toExhausted(es, shovel);
        trainOf(s).cars["2"] = shovel;
        return s;
      },
    };
    expect(berthOnTurnOne(fixture).onFlatcar2).toBeDefined();
    expect(() => berthOnTurnOne(withTrain(straightOn))).toThrow(/init changed the cards in the draw pile/);
  });

  it("leaves a Berth's card in the shuffle when the train lacks its carriage", () => {
    const short = (r: TrainRun, run: RunState): TrainRun => ({ ...r, backCar: "taken", berths: { berth_3: uidsOf(run, "coal_shovel")[0]! } });
    const s = fightOf("first", SECTION_9, { fittings: ["first_class_berth"], run: short });
    const t = trainIn(s);
    expect(t.flatcars).toBe(TRAIN_TUNING.startFlatcars - 1);
    expect(t.cars).toEqual({});
    expect(t.berthsDone).toBe(true);
  });
});

describe("the train's port and its moments", () => {
  it("names the carriage a foe's shown intent aims at, and none while no carriage is there", () => {
    const s = fightOf("second", SECTION_9);
    const es = read(s);
    expect(portOf(es).foes().map((f) => portOf(es).names(f.uid))).toEqual([[]]);
    const placed = edit(s, (e, t) => {
      const uid = e.enc.piles.hand[0]!.uid;
      toExhausted(e, uid);
      t.cars["1"] = uid;
      t.cars["3"] = e.enc.piles.hand[0]!.uid;
      toExhausted(e, t.cars["3"] as CardUid);
    });
    const e2 = read(placed);
    // The heeler's first move snaps at the rear car: flatcar 3.
    expect(portOf(e2).foes().map((f) => [f.key, f.at, portOf(e2).names(f.uid)])).toEqual([["fx_heeler", "alongside", [3]]]);
    expect(carsAimed(e2, trainOf(e2.enc.mech![TRAIN]!))).toEqual([3]);
  });

  it("plays every card through the train: a played Headbutt hits its foe, and the turn counts the card played", () => {
    const s = fightOf("first", SECTION_9);
    const es = read(s);
    const headbutt = es.enc.piles.hand.find((h) => cardOf(es.run, h.uid).card === card("headbutt"))!;
    const foe = es.enc.enemies[0]!;
    const after = play(s, headbutt.uid, foe.uid).state;
    expect(read(after).enc.enemies[0]!.hp).toBe(foe.hp - 6);
    expect(countOf(trainIn(after).turn, "played")).toBe(1);
    expect(read(after).enc.piles.discard).toContain(headbutt.uid);
  });

  // T4 r1 verifier, finding 13: the coupling's line said "A card couples on flatcar 1." and named no card.
  it("tells a coupling by the card's name, and Drag laid by the gang", () => {
    const s = fightOf("first", SECTION_9, { log: createLog(true) });
    const es = read(s);
    const first = es.enc.piles.hand[0]!.uid;
    const name = defOf(fixture, s.run, first).name;
    const told = (events: readonly EventBlock[]) => flat(events).flatMap((e: GameEvent) => (e.e === "mech" && e.by === TRAIN && "told" in e ? [e.told] : []));
    const one = endTurn(s, `${first}@1`);
    expect(told(one.events)).toContain(`${name} couples on carriage 1.`);
    // The gang's second move lays 1 Drag.
    const two = endTurn(one.state);
    expect(told(two.events)).toContainEqual(expect.stringMatching(/^1 more Drag/));
  });

  it("checks the game's content with the train's check", () => {
    expect(train.check(fixture)).toEqual([]);
  });

  // The foes' rules read a foe kind's train data and hit Daisy as a foe (`TrainCtx.foe`, `TrainPort.foeHit`): without them
  // the Company Town's word threw on the pack's board (`content.board-ways`, this unit's first run of the gate).
  it("gives the foes' rules each foe's train data and a foe's hit on Daisy", () => {
    const s = fightOf("first", SECTION_9);
    const es = read(s);
    const gang = es.enc.enemies[0]!;
    const ctx = ctxOf(es, trainOf(es.enc.mech![TRAIN]!));
    expect(ctx.foe("fx_gang")).toEqual({ at: "ahead" });
    expect(ctx.foe("fx_nobody")).toBeNull();
    const hp = es.run.hp;
    expect(portOf(es).foeHit(gang.uid, 5, [])).toBe(5);
    expect(es.run.hp).toBe(hp - 5);
  });

  it("answers the end of the turn's members that core calls with no fight", () => {
    const p = train.endTurn!;
    expect(p.cards("12@1,17@3")).toEqual([12, 17]);
    expect(typeof p.name("", (uid) => `#${uid}`)).toBe("string");
    expect(p.read?.(p.name("", (uid) => `#${uid}`), () => null)).toBe("");
  });
});

// ---- the rules of `first`, through the engine ----------------------------------------------------------------------

/** These cards of the first hand, coupled on flatcars 1, 2, ... in order, as if at an earlier whistle. */
const coupled = (s: GameState, kinds: readonly CardKey[]): GameState =>
  edit(s, (es, t) => {
    kinds.forEach((k, i) => {
      const h = es.enc.piles.hand.find((x) => cardOf(es.run, x.uid).card === card(k))!;
      toExhausted(es, h.uid);
      t.cars[String(i + 1)] = h.uid;
    });
  });

describe("the sight, an act inside the turn", () => {
  const aimKey = (uid: number): string => `mech:${TRAIN}:aim:${uid}`;
  it("is free, moves as often as she likes, is listed until it has moved, and the next pass lands there", () => {
    const s = coupled(fightOf("pair", ["headbutt", "brace", "brace", "brace", "brace"]), ["headbutt"]);
    const [gang, heeler] = read(s).enc.enemies.map((e) => e.uid as number) as [number, number];
    const listed = (x: GameState): string[] => legalActions(fixture, x).map((l) => l.key).filter((k) => k.includes(":aim:"));
    // The Heeler has less health, so the sight rests on it and the list offers the Gang.
    expect(listed(s)).toEqual([aimKey(gang)]);
    const moved = act(s, aimKey(gang)).state;
    expect([trainIn(moved).aim, read(moved).enc.player.energy, listed(moved)]).toEqual([gang, read(s).enc.player.energy, []]);
    // Block enough that no carriage is knocked loose.
    const back = edit(act(act(moved, aimKey(heeler)).state, aimKey(gang)).state, (es) => {
      es.enc.player.block = 50;
    });
    const hp = read(back).enc.enemies.map((e) => e.hp);
    const next = read(endTurn(back).state).enc.enemies.map((e) => e.hp);
    expect(next).toEqual([hp[0]! - 2, hp[1]!]);
  });

  it("is named for the foe, and refused for one that is not there", () => {
    const s = fightOf("pair");
    const gang = read(s).enc.enemies[0]!.uid as number;
    expect(train.acts!.name(read(s), trainIn(s) as unknown as Json, `aim:${gang}`)).toMatch(/^Set the sight on Fixture Gang/);
    expect(legalAction(fixture, s, aimKey(999))).toBeNull();
    const at = { view: train.observe!(read(s), trainIn(s) as unknown as Json) as Json, card: () => null, foe: (named: string) => (named === "Fixture Gang" ? (gang as never) : null) };
    expect(train.acts!.read!("aim at Fixture Gang", at)).toBe(`aim:${gang}`);
    expect(train.acts!.read!("Set the sight on the moon", at)).toEqual({ refused: "the moon is not a foe in this fight" });
    expect(train.acts!.read!("end turn", at)).toBeNull();
  });
});

describe("nothing the train gives as the turn ends is lost", () => {
  it("a laid Second Wind's energy is there next turn, over the turn's own", () => {
    const s = fightOf("first", Array.from({ length: 10 }, (): CardKey => "blowdown"));
    const { payload } = layFirst(read(s), 1);
    const two = endTurn(s, payload).state;
    // 1 from its coupling, kept; 1 from the pass that starts the turn.
    expect(read(two).enc.player.energy).toBe(fixture.content.economy.energy + 1 + 1);
    expect(trainIn(two).next).toEqual(nothingNext());
  });

  // Regression: Cinders were billed as the turn ended, so what a carriage set off in the foes' turn threw was forgotten, and
  // Second Wind gave its energy for nothing.
  it("nor is what it costs: a Cinder thrown in the foes' turn drops into the ash pan like any other", () => {
    // The Heeler takes Dead Man's Switch off the back, and it sets off the Second Wind.
    const s = coupled(fightOf("second", ["blowdown", "dead_mans_switch", "brace", "brace", "brace"]), ["blowdown", "dead_mans_switch"]);
    const two = endTurn(s).state;
    expect(Object.keys(trainIn(two).cars)).toEqual(["1"]);
    expect(read(two).enc.player.energy).toBe(fixture.content.economy.energy + 1 + 1);
    // The one of the foes' turn went in with the shuffle of the next draw, and is in the hand; the pass that starts the turn drops another.
    expect(ashIn(read(two))).toMatchObject({ pan: 1, thrown: 2 });
    expect(cycling(read(two)).filter((uid) => read(two).run.deck[uid]!.card === CINDER)).toHaveLength(1);
  });
});

describe("a hit her Block stops, through the engine", () => {
  const blocking = (block: number): GameState =>
    edit(coupled(fightOf("first", ["cowcatcher", "brace", "brace", "brace", "brace"]), ["cowcatcher"]), (es) => {
      es.enc.player.block = block;
    });

  it("puts a cow on a Cowcatcher when Block takes all of it, and not when any gets past", () => {
    // The Gang hits for 9.
    for (const [block, cows] of [
      [9, 1],
      [8, 0],
    ] as const) {
      const t = trainIn(endTurn(blocking(block)).state);
      expect(t.cows[String(t.cars["1"])] ?? 0, `Block ${block}`).toBe(cows);
    }
  });

  it("changes nothing where the screen only asks: the observation and the legal actions leave the fight as it was", () => {
    const s = blocking(9);
    const before = JSON.stringify(s);
    observe(fixture, s);
    legalActions(fixture, s);
    expect(JSON.stringify(s)).toBe(before);
  });
});

describe("Flagged, through the engine", () => {
  it("a Semaphore gives the game's status that makes a foe take more, and a hit lands half again as hard; a game with none gives nothing", () => {
    const flagged = { id: "flagged", behaviour: "takesMore", ticks: "sideEnd", name: "Flagged" } as const;
    for (const [statuses, took] of [
      [[flagged], 9],
      [[], 6],
    ] as const) {
      const game: Game = { ...fixture, statuses };
      let s = fightOf("first", ["semaphore", "headbutt", "brace", "brace", "brace"], { game });
      const [semaphore, headbutt] = [uidsOf(s.run, "semaphore")[0]!, uidsOf(s.run, "headbutt")[0]!];
      const foe = read(s, game).enc.enemies[0]!;
      s = play(play(s, semaphore, foe.uid, game).state, headbutt, foe.uid, game).state;
      expect(foe.hp - read(s, game).enc.enemies[0]!.hp).toBe(took);
    }
  });
});

describe("Wide open, through the engine", () => {
  it("is refused with no carriage to set alight, taken with one, and burns the train up as the next turn ends", () => {
    const s = fightOf("first", ["headbutt", "brace", "brace", "brace", "brace"]);
    expect(legalAction(fixture, s, "endTurn::wo")).toBeNull();
    const one = coupled(s, ["headbutt"]);
    const hp = read(one).enc.enemies[0]!.hp;
    const two = endTurn(one, ":wo").state;
    // Twice in the lever's pass, and twice in the pass that starts the next turn.
    expect([hp - read(two).enc.enemies[0]!.hp, Object.values(trainIn(two).alight)]).toEqual([2 * 4, [1]]);
    const three = endTurn(two).state;
    expect([Object.keys(trainIn(three).cars), hp - read(three).enc.enemies[0]!.hp]).toEqual([[], 8 + 3]);
  });
});
