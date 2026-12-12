// Beast's client engine (engine.tsx, turn.tsx, slice.tsx): what the shell, the readers of runs and the sim's players
// lean on. Each door's plan is what its press does, on the worked example (synthesis 9), on a burst, on two caught at
// once and on the hundred days' lock; a card's preview is the pen after the play; the play disc names the head count; a
// door step undoes and reveals nothing; the door the player set survives his plays and goes back to "hold" at the press;
// the pack's own turn routes to the same state; a run's keys replay to the same state, each step's fold ending on its
// state's view; and a Rest stop opens the rest page with what it healed.

import { describe, expect, it } from "vitest";
import type { EnemyUid, GameEvent, GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, legalAction, legalActions, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Difficulty, Log, LogEntry } from "../../../../packages/shell/src/game.ts";
import { encounterState, makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { fightId, thingId } from "../../content/keys.ts";
import type { FightKey, ThingKey } from "../../content/keys.ts";
import { STARTER, kindId } from "../../mechanics/pen/cards.ts";
import type { KindKey } from "../../mechanics/pen/cards.ts";
import { DARE, PEN } from "../../mechanics/types.ts";
import type { PenState } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import { KEY } from "../shape.tsx";
import type { BeastEvent, BeastObs, BeastState, Door, DoorPlan } from "../shape.tsx";
import { slice } from "../slice.tsx";

// ---- helpers -------------------------------------------------------------------------------------------------------------

const encOf = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error(`not in a fight: ${s.screen.screen}`);
  return s.screen.enc;
};

/** A fight of the pack on a seed, its first hand made of `hand` (an example's opening position), the door held. */
function fightOf(f: FightKey, deck: readonly KindKey[], hand: readonly KindKey[], seed = 4): BeastState {
  const inner = cloneState(encounterState(game, { caseId: fightId(f), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: 70 }, seed));
  const p = encOf(inner).piles;
  const unseen = [...p.unseen, ...p.hand.map((h) => h.uid)];
  p.hand = [];
  for (const k of hand) {
    const uid = unseen.find((u) => inner.run.deck[u]!.card === kindId(k));
    if (uid === undefined) throw new Error(`no ${k} left in the deck`);
    unseen.splice(unseen.indexOf(uid), 1);
    p.hand.push({ uid, paired: false });
  }
  p.unseen = unseen;
  return { inner, door: "hold" };
}

/** A copy of the state with its fight changed (an opening position the hand cannot reach in a turn). */
function edited(s: BeastState, change: (enc: ReturnType<typeof encOf>, pen: PenState) => void): BeastState {
  const inner = cloneState(s.inner);
  const enc = encOf(inner);
  change(enc, enc.mech![PEN] as unknown as PenState);
  return { inner, door: s.door };
}

const thing = (s: BeastState, k: ThingKey, n = 0): number => encOf(s.inner).enemies.filter((e) => e.enemy === thingId(k))[n]!.uid as number;
const card = (s: BeastState, k: KindKey, n = 0): number => encOf(s.inner).piles.hand.map((h) => h.uid as number).filter((u) => s.inner.run.deck[u as never]!.card === kindId(k))[n]!;
const playKey = (s: BeastState, k: KindKey, at: number | null = null): ActionKey => (at === null ? `play:${card(s, k)}` : `play:${card(s, k)}:e${at}`) as ActionKey;

type Act = { readonly key: ActionKey; readonly state: BeastState; readonly before: BeastObs; readonly after: BeastObs; readonly log: Log<BeastEvent>; readonly shown: Log<BeastEvent> };

function act(s: BeastState, key: ActionKey): Act {
  const before = engine.observe(s);
  if (!engine.legal(before).some((l) => l.key === key)) throw new Error(`${key} is not offered: ${engine.legal(before).map((l) => l.key).join(" ")}`);
  const r = engine.step(s, key);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  const after = engine.observe(r.state);
  return { key, state: r.state, before, after, log: r.log, shown: engine.shown(r.log, before, after) };
}

const acts = (s: BeastState, keys: readonly ActionKey[]): BeastState => keys.reduce((q, k) => act(q, k).state, s);

const events = (log: Log<BeastEvent>): BeastEvent[] => log.flatMap((x: LogEntry<BeastEvent>): BeastEvent[] => ("children" in x ? events(x.children) : [x]));
const pen = (log: Log<BeastEvent>) => events(log).flatMap((e) => (e.e === "mech" && (e as GameEvent & { by: string }).by === PEN ? [e as GameEvent & { ev: string; n: number; about?: { foe?: number } }] : []));
const foes = (log: Log<BeastEvent>, ev: string): number[] => pen(log).flatMap((e) => (e.ev === ev && e.about?.foe !== undefined ? [e.about.foe] : []));

/** What a press did, in a plan's terms, read from its log and the state after it. */
function didOf(a: Act): Omit<DoorPlan, "door" | "key" | "name" | "hits"> & { readonly lost: number } {
  const evs = events(a.log);
  const caged = evs.flatMap((e) => (e.e === "defeated" && (e as GameEvent & { caged?: boolean }).caged === true ? [(e as GameEvent & { enemy: number }).enemy] : []));
  const ended = evs.some((e) => e.e === "encounterEnded" && (e as GameEvent & { result: string }).result === "victory");
  const lost = evs.reduce((n, e) => (e.e === "hp" && (e as GameEvent & { unit: { unit: string }; cause: string }).unit.unit === "player" && (e as GameEvent & { cause: string }).cause === "damage" ? n - (e as GameEvent & { delta: number }).delta : n), 0);
  const dare = (ev: string): number[] => events(a.log).flatMap((e) => (e.e === "mech" && (e as GameEvent & { by: string }).by === DARE && (e as GameEvent & { ev: string }).ev === ev ? [(e as GameEvent & { n: number }).n] : []));
  return { runs: foes(a.log, "ran"), lured: foes(a.log, "lured"), caught: caged, held: foes(a.log, "held"), bursts: pen(a.log).some((e) => e.ev === "burst"), locks: pen(a.log).some((e) => e.ev === "locked"), clears: ended, dare: { won: dare("won"), lost: dare("lost"), owed: dare("owed") }, lost };
}

/** Each door the pen offers, pressed through the pack's own route: what its plan said beside what the press did. */
function pressEach(s: BeastState): { readonly door: Door; readonly plan: DoorPlan; readonly did: ReturnType<typeof didOf> }[] {
  const t = engine.observe(s).turn!;
  return t.menu.map((door) => {
    const keys = engine.pack!.route(s, [KEY.press(door)]);
    const q = acts(s, keys.slice(0, -1));
    return { door, plan: t.plans[door]!, did: didOf(act(q, keys.at(-1)!)) };
  });
}

function expectPlansKept(s: BeastState): void {
  for (const { plan, did } of pressEach(s)) {
    expect({ runs: did.runs, lured: did.lured, caught: [...did.caught].sort(), held: did.held, bursts: did.bursts, locks: did.locks, clears: did.clears }).toEqual({
      runs: plan.runs,
      lured: plan.lured,
      caught: [...plan.caught].sort(),
      held: plan.held,
      bursts: plan.bursts,
      locks: plan.locks,
      clears: plan.clears,
    });
    if (!plan.hits.unknown) expect(did.lost).toBe(plan.hits.afterBlock);
    // What the press does to the dares is what the plan says (the first-timer, T7 r3: the forfeits were not forecast).
    expect(did.dare).toEqual(plan.dare);
  }
}

const EXAMPLE_DECK: readonly KindKey[] = [...STARTER, "last_to_leave"];

/** The worked example's first turn (synthesis 9): its hand, and its six cards played in its order. */
function exampleTurnOne(): BeastState {
  const s0 = fightOf("eyes", EXAMPLE_DECK, ["last_to_leave", "surprise", "surprise", "surprise", "put_up_bars", "lean"]);
  const eyes = thing(s0, "eyes");
  const moth = thing(s0, "moth");
  let s = act(s0, playKey(s0, "surprise", moth)).state;
  s = act(s, playKey(s, "surprise", eyes)).state;
  s = act(s, playKey(s, "surprise", eyes)).state;
  s = act(s, playKey(s, "last_to_leave")).state;
  s = act(s, playKey(s, "lean")).state;
  return act(s, playKey(s, "put_up_bars")).state;
}

/** Two office chairs at their nerve and twelve bars up, with a night guard loose: the door can shut on two. */
function twoChairs(hand: readonly KindKey[] = ["surprise", "surprise", "put_up_bars", "put_up_bars", "lean"]): BeastState {
  const s0 = fightOf("chairs", STARTER, hand);
  let s = act(s0, playKey(s0, "surprise", thing(s0, "chair", 0))).state;
  s = act(s, playKey(s, "surprise", thing(s, "chair", 1))).state;
  s = act(s, playKey(s, "put_up_bars")).state;
  return act(s, playKey(s, "put_up_bars")).state;
}

// ---- the plans -------------------------------------------------------------------------------------------------------------

describe("each door's plan is what its press does", () => {
  it("on the worked example's first turn: held, the moth runs in and is held; shut, it is caught alone", () => {
    const s = exampleTurnOne();
    const t = engine.observe(s).turn!;
    const moth = thing(s, "moth");
    expect(t.menu).toEqual(["hold", "shut"]);
    expect(t.plans.hold).toMatchObject({ runs: [moth], held: [moth], caught: [], bursts: false, name: "End turn: hold the door" });
    expect(t.plans.shut).toMatchObject({ runs: [moth], held: [], caught: [moth], bursts: false, name: "End turn: shut the door on one" });
    expectPlansKept(s);
  });

  it("on a burst: the pen offers the hold alone, and the play disc says the pen bursts", () => {
    const s0 = fightOf("moths", [...STARTER, "hello"], ["surprise", "surprise", "hello", "hello", "put_up_bars"]);
    let s = act(s0, playKey(s0, "surprise", thing(s0, "moth", 0))).state;
    s = act(s, playKey(s, "surprise", thing(s, "moth", 1))).state;
    s = act(s, playKey(s, "hello")).state;
    s = act(s, playKey(s, "hello")).state;
    const t = engine.observe(s).turn!;
    expect(t.menu).toEqual(["hold"]);
    expect(t.plans.hold).toMatchObject({ bursts: true, caught: [], name: "End turn: the pen bursts" });
    expect(t.plans.hold!.runs.length).toBe(3);
    expectPlansKept(s);
  });

  it("on two caught at once: the play disc names the head count (ask T4-door-heads)", () => {
    const s = twoChairs();
    const o = engine.observe(s);
    const chairs = [thing(s, "chair", 0), thing(s, "chair", 1)];
    expect(o.turn!.plans.shut).toMatchObject({ caught: chairs, name: "End turn: shut the door on two" });
    expect(o.turn!.plans.hold).toMatchObject({ held: chairs, name: "End turn: hold the door" });
    expect(engine.name(o, KEY.press("hold"))).toBe("End turn: hold the door");
    const shut = act(s, KEY.door("shut"));
    expect(engine.name(shut.after, KEY.press("shut"))).toBe("End turn: shut the door on two");
    expect(engine.name(shut.after, KEY.door("hold"))).toBe("Hold the door");
    expectPlansKept(s);
  });

  it("at the hundred days: every door the pen offers locks on what the pen holds, and says so", () => {
    const base = fightOf("chairs", STARTER, ["duck", "lean", "lean", "surprise", "surprise"]);
    const chair = thing(base, "chair", 0);
    const s = edited(base, (enc, p) => {
      enc.enemies.find((e) => e.uid === (chair as EnemyUid))!.hp = 0;
      p.inside = [chair];
      p.days = 100;
      p.bars = 20;
    });
    const t = engine.observe(s).turn!;
    expect(t.menu).toContain("shut");
    for (const d of t.menu) expect(t.plans[d]).toMatchObject({ locks: true, caught: [chair], name: "End turn: the door locks on one" });
    expectPlansKept(s);
  });

  it("a press that catches the last of them clears the room", () => {
    const s = edited(fightOf("moths", STARTER, ["duck", "lean", "lean", "surprise", "surprise"]), (enc, p) => {
      for (const e of enc.enemies) e.hp = 0;
      p.bars = 99;
    });
    const t = engine.observe(s).turn!;
    expect(t.plans.shut).toMatchObject({ clears: true, name: "End turn: shut the door on three" });
    expect(t.plans.hold!.clears).toBe(false);
    expectPlansKept(s);
  });
});

describe("a card's preview", () => {
  it("is the pen and his Block after the play, for every play of the worked example's first turn", () => {
    const s = fightOf("eyes", EXAMPLE_DECK, ["last_to_leave", "surprise", "surprise", "surprise", "put_up_bars", "lean"]);
    const o = engine.observe(s);
    const plays = engine.legal(o).filter((l) => l.action.t === "play");
    expect(plays.length).toBeGreaterThan(5);
    expect(Object.keys(o.turn!.previews).sort()).toEqual(plays.map((l) => l.key as string).sort());
    for (const l of plays) {
      const after = act(s, l.key).after;
      const p = after.turn!.pen;
      const enc = after.screen.view === "encounter" ? after.screen : null;
      expect(o.turn!.previews[l.key]).toEqual({
        bars: p.bars,
        pushAtPress: p.pushAtPress,
        bursts: p.bursts,
        locks: p.locks,
        block: enc!.block,
        hits: after.turn!.plans[after.turn!.door]!.hits,
        caught: after.turn!.plans[after.turn!.door]!.caught,
        things: Object.fromEntries(p.things.map((x) => [String(x.uid), { fright: x.fright, push: x.push, runs: x.runs }])),
      });
    }
  });
});

describe("Duck's preview (LN153)", () => {
  // Regression (the owner, T7 r4, 2026-12-12): nothing a player held brought a thing back from past its nerve. Duck now
  // calms it, and its preview shows the thing's Fright back at its nerve and its push at its strain before it is played.
  it("held over a moth 3 past its nerve, Duck's preview puts its Fright back at its nerve and its push at its strain", () => {
    const s = edited(fightOf("moths", STARTER, ["duck", "surprise", "surprise", "put_up_bars", "lean"]), (enc, p) => {
      const m = enc.enemies[0]!;
      m.hp = 0;
      p.past[String(m.uid)] = 3;
    });
    const o = engine.observe(s);
    const moth = encOf(s.inner).enemies[0]!.uid as number;
    const now = o.turn!.pen.things.find((x) => x.uid === moth)!;
    expect([now.fright, now.push]).toEqual([11, 9]);
    const pv = o.turn!.previews[playKey(s, "duck")]!.things[String(moth)]!;
    expect([pv.fright, pv.push]).toEqual([8, 6]);
    const a = act(s, playKey(s, "duck"));
    expect(engine.narrate(a.log, a.before, a.after).some((l) => /calms back down to its nerve, and pushes 3 less\./.test(l))).toBe(true);
    // Regression (the looker-rules, T7 r6, 2026-12-12): the plates and the pen drew Duck's calm, and the hits strip still
    // read the hits as they stand. The preview holds the hits after the play, as the press after it plans them.
    const after = engine.observe(a.state).turn!;
    expect(o.turn!.previews[playKey(s, "duck")]!.hits).toEqual(after.plans[after.door]!.hits);
    expect(o.turn!.previews[playKey(s, "duck")]!.caught).toEqual(after.plans[after.door]!.caught);
  });
});

// ---- the door ----------------------------------------------------------------------------------------------------------------

describe("the door", () => {
  it("a door step reveals nothing and undoes: set and set back is the state it left", () => {
    const s = twoChairs();
    const shut = act(s, KEY.door("shut"));
    expect(engine.undoable({ t: "door", door: "shut" }, shut.log)).toBe(true);
    expect(engine.own({ t: "door", door: "shut" })).toBe(true);
    expect(engine.differ(events(shut.shown).reduce((v, e) => engine.fold(v, e), engine.present(s)), engine.present(shut.state))).toBeNull();
    expect(engine.narrate(shut.log, shut.before, shut.after)).toEqual(["You'll shut the door when you end the turn."]);
    expect(act(shut.state, KEY.door("hold")).state).toEqual(s);
  });

  it("offers the press with the door in force alone, and a setting for each other door the pen offers", () => {
    const s = twoChairs();
    const keys = (q: BeastState) => engine.legal(engine.observe(q)).filter((l) => !l.key.startsWith("play:")).map((l) => l.key);
    expect(keys(s)).toEqual([KEY.door("shut"), KEY.press("hold")]);
    expect(engine.step(s, KEY.press("shut")).ok).toBe(false);
    expect(keys(act(s, KEY.door("shut")).state)).toEqual([KEY.door("hold"), KEY.press("shut")]);
  });

  // Regression (this unit, 2026-12-11): the contract's first text set the door back to "hold" after every step that is
  // not a door step, so a player who set Shut and then played a card held the door at the press.
  it("keeps the player's setting through a play while the pen offers it, and goes back to hold at the press", () => {
    const s = act(twoChairs(), KEY.door("shut")).state;
    const played = act(s, playKey(s, "lean"));
    expect(played.state.door).toBe("shut");
    expect(played.after.turn!.door).toBe("shut");
    expect(engine.legal(played.after).map((l) => l.key)).toContain(KEY.press("shut"));
    expect(act(played.state, KEY.press("shut")).state.door).toBe("hold");
  });

  it("goes back to hold when a play leaves the pen nothing but the hold", () => {
    const s = act(twoChairs(["surprise", "surprise", "put_up_bars", "put_up_bars", "surprise"]), KEY.door("shut")).state;
    const scared = act(s, playKey(s, "surprise", thing(s, "chair", 0)));
    expect(scared.after.turn!.menu).toEqual(["hold"]);
    expect(scared.state.door).toBe("hold");
    expect(engine.legal(scared.after).filter((l) => !l.key.startsWith("play:")).map((l) => l.key)).toEqual([KEY.press("hold")]);
  });

  // Regression (this unit, 2026-12-11): core passes a row's scenes at the player's next action inside its own step, which
  // a door step never calls, so a door set after the scene's pictures were gone through showed the scene again (the
  // slice counts the pictures from 0 after every step).
  it("passes the row's scenes, as any action of the player's does", () => {
    // The run's first row plays no scene since the call is the intro's alone (LN119): a row's scene is set on it as the
    // core sets one when he comes to a row (Cell One's).
    const fresh = engine.newRun({ seed: 1, difficulty: "regular", variant: null }, engine.profiles.fresh);
    const s0 = JSON.parse(JSON.stringify(fresh)) as typeof fresh;
    (s0.inner.run.map as unknown as { scenes?: string[] }).scenes = ["a1-home"];
    expect(engine.observe(s0).run.map?.scenes?.length).toBeGreaterThan(0);
    const s = edited(s0, (enc, p) => {
      enc.enemies[0]!.hp = 0;
      p.bars = 30;
    });
    const shut = act(s, KEY.door("shut"));
    expect(shut.after.run.map?.scenes).toBeUndefined();
    expect(shut.state.inner.screen).toEqual(s.inner.screen);
  });
});

// ---- the pack's players ------------------------------------------------------------------------------------------------------

describe("the pack's own turn", () => {
  const packStep = (s: GameState, key: string): GameState => {
    const l = legalAction(game, s, key);
    if (l === null) throw new Error(`the pack does not take ${key}`);
    const r = step(game, s, l.action);
    if (!r.ok) throw new Error(`the pack refused ${key}`);
    return r.state;
  };

  it("routes a shut the pen offers only after the turn's plays to the same state", () => {
    const s0 = fightOf("chairs", STARTER, ["surprise", "surprise", "put_up_bars", "put_up_bars", "lean"]);
    const plays = [`play:${card(s0, "surprise", 0)}:e${thing(s0, "chair", 0)}`, `play:${card(s0, "surprise", 1)}:e${thing(s0, "chair", 1)}`, `play:${card(s0, "put_up_bars", 0)}`, `play:${card(s0, "put_up_bars", 1)}`] as ActionKey[];
    const turn = [...plays, "endTurn:shut"];
    const keys = engine.pack!.route(s0, turn);
    expect(keys).toEqual([...plays, KEY.door("shut"), KEY.press("shut")]);
    expect(acts(s0, keys).inner).toEqual(turn.reduce(packStep, s0.inner));
  });

  it("routes a hold under a door the Hall Monitor has shut to the shut, the door the pen offers alone", () => {
    const base = fightOf("monitor", STARTER, ["duck", "lean", "lean", "surprise", "surprise"]);
    const guard = thing(base, "guard");
    const s = edited(base, (enc, p) => {
      enc.enemies.find((e) => e.uid === (guard as EnemyUid))!.hp = 0;
      p.inside = [guard];
      p.bars = 30;
      p.forcedShut = true;
    });
    expect(engine.observe(s).turn!.menu).toEqual(["shut"]);
    const keys = engine.pack!.route(s, ["endTurn:hold"]);
    expect(keys).toEqual([KEY.press("shut")]);
    const pressed = act(s, keys[0]!);
    expect(didOf(pressed).caught).toEqual([guard]);
    expect(pressed.state.inner).toEqual(packStep(s.inner, "endTurn:shut"));
  });
});

// ---- a run -----------------------------------------------------------------------------------------------------------------------

/** A run played by the sim's player through the engine's bridge from a new run, until `enough` holds of its keys or it ends. */
type Run = { readonly start: BeastState; readonly keys: readonly ActionKey[]; readonly steps: readonly (Act & { readonly from: BeastState })[]; readonly done: boolean };

/** A run played by the sim's player through the engine's bridge from a new run, until `enough` holds of its keys or it ends. */
function playRun(seed: number, difficulty: Difficulty, enough: (keys: readonly ActionKey[], s: BeastState) => boolean, cap = 600): Run {
  const player = enginePlayer(engine, game, makeBot(game, { bot: "t2" }));
  const start = engine.newRun({ seed, difficulty, variant: null }, engine.profiles.fresh);
  let s = start;
  const keys: ActionKey[] = [];
  const steps: (Act & { readonly from: BeastState })[] = [];
  while (steps.length < cap) {
    for (const key of player.next(s)) {
      const a = { ...act(s, key), from: s };
      keys.push(key);
      steps.push(a);
      s = a.state;
      if (enough(keys, s)) return { start, keys, steps, done: true };
      if (engine.ended(a.log) !== null) return { start, keys, steps, done: false };
    }
  }
  return { start, keys, steps, done: false };
}

describe("a new run", () => {
  it("opens on each difficulty on a cold open fight whose turn offers plays and the press", () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const o = engine.observe(engine.newRun({ seed: 7, difficulty, variant: null }, engine.profiles.fresh));
      expect(o.turn?.menu).toEqual(["hold"]);
      const keys = engine.legal(o).map((l) => l.key);
      expect(keys.at(-1)).toBe(KEY.press("hold"));
      expect(keys.filter((k) => k.startsWith("play:")).length).toBeGreaterThan(0);
      // Nothing is in the pen or running in at the cold open: the press is plain End turn (the looker-rules, T7 r3).
      expect(engine.name(o, KEY.press("hold"))).toBe("End turn");
    }
  });
});

describe("a run's keys", () => {
  it("replay to the same state: plays, a door, presses, a stop of the Site's plan and a reward, each step's fold ending on its view", () => {
    const has = (keys: readonly ActionKey[], s: BeastState) =>
      keys.some((k) => k.startsWith("door:")) && keys.some((k) => k.startsWith("endTurn:")) && keys.some((k) => k.startsWith("travel")) && keys.some((k) => /^(takeCard|skipCard|takeRelic|leaveRelic)/.test(k)) && s.inner.screen.screen !== "over";
    let run: Run | null = null;
    for (const seed of [2, 3, 5, 7, 11, 13]) {
      const r = playRun(seed, "regular", has);
      if (r.done) {
        run = r;
        break;
      }
    }
    if (run === null) throw new Error("no seed's run had a door, a press, a stop and a reward");
    const fresh = engine.newRun({ seed: run.start.inner.run.seed, difficulty: "regular", variant: null }, engine.profiles.fresh);
    expect(fresh).toEqual(run.start);
    const again = run.keys.reduce((s, k) => {
      const r = engine.step(s, k);
      if (!r.ok) throw new Error(`${k} was refused on replay: ${r.reason}`);
      return r.state;
    }, fresh);
    expect(again).toEqual(run.steps.at(-1)!.state);
    for (const a of run.steps) {
      const folded = events(a.shown).reduce((v, e) => engine.fold(v, e), engine.present(a.from));
      expect([a.key, engine.differ(folded, engine.present(a.state))]).toEqual([a.key, null]);
    }
  });
});

// ---- the slice ---------------------------------------------------------------------------------------------------------------------

describe("the slice", () => {
  it("opens the rest page with what a Rest stop of the Site's plan healed", () => {
    const s0 = engine.newRun({ seed: 3, difficulty: "regular", variant: null }, engine.profiles.fresh);
    const inner = cloneState(s0.inner);
    const map = inner.run.map!;
    const rest = map.stops.find((x) => x.kind === "rest" && x.row > 0)!;
    map.at = map.stops.find((x) => x.row === rest.row - 1 && x.to.includes(rest.id))!.id;
    inner.screen = { screen: "board" };
    inner.run.hp = 40;
    const s: BeastState = { inner, door: "hold" };
    const key = legalActions(game, inner).find((l) => l.action.t === "travel" && l.action.stop === rest.id)!.key as string as ActionKey;
    const a = act(s, key);
    const local = slice.onStep!({ key, action: { t: "travel", stop: rest.id }, before: a.before, after: a.after, shown: a.shown, lines: [], ended: null }, slice.init());
    expect(a.after.run.hp).toBeGreaterThan(40);
    expect(local.rest).toEqual({ heal: a.after.run.hp - 40 });
    const fought = slice.onStep!({ key: "endTurn:hold" as ActionKey, action: { t: "endTurn", payload: "hold" }, before: a.after, after: a.after, shown: [], lines: [], ended: null }, { ...local, scene: 2, aim: 3 });
    expect(fought).toEqual({ aim: null, rest: null, scene: 0 });
    // Regression (the looker-screen, T7 r1 p1, 2026-12-11): a card taken at a reward went on through a one-way Rest, which
    // healed 21 with no page saying so. A step the player did not take to the Rest heals there all the same.
    const passed = slice.onStep!({ key: "takeCard:x" as ActionKey, action: { t: "takeCard", card: "x" } as never, before: a.before, after: a.after, shown: [], lines: [], ended: null }, slice.init());
    expect(passed.rest).toEqual({ heal: a.after.run.hp - 40 });
  });
});
