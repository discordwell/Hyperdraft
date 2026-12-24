// Last Train's client engine (engine.tsx; the early slice's contract.md section 3): what the shell and the readers of
// runs lean on. Whole seeded runs on both difficulties, played by a policy that lays cards, takes one back, plays and
// highballs, reach an ending, and at every step the shown log folds from the presented view before it to the one after
// it (the shell's replay ends on `present`, and a difference is a mismatch); every lay, lift, END TURN and HIGHBALL key
// the page offers is one core's `legalAction` takes, and every lay and lift core takes is offered; a run's keys replay to its
// state; the pack's own turn routes to the same state; `enter` round-trips; and the plan's worked encounter
// (synthesis section 9, the Rail Gang) is played by lay, play, END TURN and HIGHBALL keys to the pack's own states.

import { describe, expect, it } from "vitest";
import type { CardUid, Game, GameState, RngKey } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, SCHEMA, actionKey, buildExampleState, cloneState, contentHash, createLog, encounterKey, gameForRun, initialRun, legalAction, observe, rngKeys, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Difficulty, Log, LogEntry } from "../../../../packages/shell/src/game.ts";
import { makeBot, seedsOf } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { examples, game } from "../../content/index.ts";
import { EXAMPLE, card, fight } from "../../content/keys.ts";
import { flungAt } from "../../mechanics/train/fling.ts";
import { layPayload, liftPayload } from "../../mechanics/train/lays.ts";
import { parsePayload, payloadOf } from "../../mechanics/train/payload.ts";
import type { TrainRun } from "../../mechanics/types.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { winFight } from "../../test/helpers/chart-walk.ts";
import { between, inFight } from "../../test/helpers/road-stops.ts";
import { engine } from "../engine.tsx";
import type { Lay, LtEvent, LtObs, LtState, LtView, Model } from "../shape.tsx";
import { layKey, liftKey, moveOf, readKey } from "../shape.tsx";
import { flatcarCards } from "../table.tsx";

const played = (s: GameState): Game => gameForRun(game, s.run);

/** A log's events in the order the shell's replay folds them: depth first, blocks skipped. */
const events = (log: Log<LtEvent>): LtEvent[] => log.flatMap((x: LogEntry<LtEvent>): LtEvent[] => ("children" in x ? events(x.children) : [x]));

type Act = { readonly key: ActionKey; readonly state: LtState; readonly before: LtObs; readonly after: LtObs; readonly log: Log<LtEvent>; readonly shown: Log<LtEvent>; readonly folded: LtView };

/** One step by key, and the presented view folded through its shown log from the view before it, as the shell's replay does. */
function act(s: LtState, key: ActionKey): Act {
  const before = engine.observe(s);
  const r = engine.step(s, key);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  const after = engine.observe(r.state);
  const shown = engine.shown(r.log, before, after);
  const folded = events(shown).reduce((v, e) => engine.fold(v, e), engine.present(s));
  return { key, state: r.state, before, after, log: r.log, shown, folded };
}

const END = "endTurn:";
const onTurn = (s: GameState): boolean => s.screen.screen === "encounter" && s.screen.enc.phase === "player" && s.screen.enc.pending === null && s.screen.enc.outcome === null;
const coreTakes = (s: GameState, payload: string): boolean => legalAction(played(s), s, END + payload) !== null;
/** Whether core takes the train's own act now: a lay, a lift. */
const actTaken = (s: GameState, payload: string): boolean => legalAction(played(s), s, actionKey({ t: "mech", id: TRAIN, payload })) !== null;

/**
 * The legal actions on a fight's turn against core: exactly one END TURN, and HIGHBALL and Wide open at most once each;
 * the sight's moves; every lay and every lift core takes offered, and no other; and the energy shown is the pack's.
 */
function checkTurn(s: LtState, o: LtObs): void {
  const inner = s.inner;
  if (!onTurn(inner) || inner.screen.screen !== "encounter") {
    expect(o.legal.every((l) => l.action.t === "inner")).toBe(true);
    // Over an offer a Berth's card is not asked for: the page waits with it until the way on.
    const keys = observe(played(inner), inner).legal.map((l) => l.key as string);
    expect(o.legal.map((l) => l.key as string)).toEqual(o.inner.screen.view === "reward" ? keys.filter((k) => !k.startsWith("mech:train:berth:")) : keys);
    return;
  }
  const ends = o.legal.filter((l) => l.action.t === "inner" && l.action.action.t === "endTurn").map((l) => l.key as string);
  expect(ends[0]).toBe(END);
  expect(ends.slice(1)).toEqual([`${END}:hb`, `${END}:wo`].filter((k) => ends.includes(k)));
  for (const k of ends) expect(legalAction(played(inner), inner, k), k).not.toBeNull();
  const lifts = o.legal.filter((l) => l.action.t === "lift").map((l) => l.key as string);
  expect(lifts).toEqual(o.lays.filter((l) => actTaken(inner, liftPayload(l.card))).map((l) => liftKey(l.card) as string));
  const offered = new Set(o.legal.filter((l) => l.action.t === "lay").map((l) => l.key as string));
  const flatcars = o.fight!.train.flatcars.length;
  for (const h of inner.screen.enc.piles.hand) {
    for (let f = 1; f <= flatcars + 1; f++) {
      const lay = { card: h.uid as number, flatcar: f };
      const takes = actTaken(inner, layPayload(lay));
      expect(offered.has(layKey(lay)), `${layKey(lay)} offered: ${offered.has(layKey(lay))}, core takes: ${takes}`).toBe(takes);
    }
  }
  // The order the page draws them in: plays, a Cinder thrown out of the pan one of them, the lever's notches, the sight's moves, lays, lifts, a coupled carriage's moves.
  const order = o.legal.map((l) => (moveOf(l.action) !== null ? 5 : l.action.t === "inner" ? (l.action.action.t === "endTurn" ? 1 : l.action.action.t === "mech" && flungAt(l.action.action.payload) === null ? 2 : 0) : l.action.t === "lay" ? 3 : 4));
  expect(order).toEqual([...order].sort((a, b) => a - b));
  expect(o.fight!.energy).toBe(inner.screen.enc.player.energy);
}

/**
 * The run's policy: on a fight's turn, lay two cards (the first lay offered, then one of another card), take the first
 * back once a turn and lay another, play what is offered, then highball where offered, else END TURN; anywhere else the
 * first action offered, a card taken on a reward.
 */
function policy(): (s: LtState, o: LtObs) => ActionKey {
  const turns = new Map<string, { lifted: boolean; laid: number }>();
  return (s, o) => {
    const inner = s.inner;
    if (onTurn(inner) && inner.screen.screen === "encounter") {
      const id = `${inner.screen.enc.key}/${inner.screen.enc.turn}`;
      const t = turns.get(id) ?? { lifted: false, laid: 0 };
      turns.set(id, t);
      const lay = o.legal.find((l) => l.action.t === "lay");
      if (lay !== undefined && o.lays.length < 2 && t.laid < 3) {
        t.laid++;
        return lay.key;
      }
      const lift = o.legal.find((l) => l.action.t === "lift");
      if (o.lays.length === 2 && !t.lifted && lift !== undefined) {
        t.lifted = true;
        return lift.key;
      }
      const ends = o.legal.filter((l) => l.action.t === "inner" && l.action.action.t === "endTurn");
      // Every other turn the highball goes before the hand, so its energy is left for it.
      if (ends[1] !== undefined && inner.screen.enc.turn % 2 === 0) return ends[1].key;
      const play = o.legal.find((l) => l.action.t === "inner" && l.action.action.t === "play");
      if (play !== undefined) return play.key;
      return (ends[1] ?? ends[0])!.key;
    }
    const take = o.legal.find((l) => l.action.t === "inner" && l.action.action.t === "takeCard");
    return (take ?? o.legal[0]!).key;
  };
}

const start = (seedN: number, difficulty: Difficulty): LtState => engine.newRun({ seed: seedN, difficulty, variant: null }, engine.profiles.fresh);

type Run = { readonly steps: readonly Act[]; readonly state: LtState };

/** A whole run from a new one, the keys `next` gives taken one at a time, every step checked, to its ending or `cap` steps. */
function playRun(seedN: number, difficulty: Difficulty, next: (s: LtState, o: LtObs) => readonly ActionKey[], cap = 4000): Run {
  const steps: Act[] = [];
  let s = start(seedN, difficulty);
  while (steps.length < cap) {
    for (const key of next(s, engine.observe(s))) {
      const o = engine.observe(s);
      checkTurn(s, o);
      expect(o.legal.map((l) => l.key as string), `${difficulty} step ${steps.length + 1}`).toContain(key);
      const a = act(s, key);
      expect(engine.differ(a.folded, engine.present(a.state)), `${difficulty} step ${steps.length + 1} ${a.key}`).toBeNull();
      steps.push(a);
      s = a.state;
      if (engine.ended(a.log) !== null) return { steps, state: s };
    }
  }
  return { steps, state: s };
}

/**
 * The sim's player through the engine's bridge (loops/player.ts), with cards laid by hand on the way: on each fight's
 * turn the first lay offered is made, and on every other turn taken back at once; on the rest the player plays the turn
 * with it laid.
 */
function botPolicy(difficulty: Difficulty): (s: LtState, o: LtObs) => readonly ActionKey[] {
  const player = enginePlayer(engine, game, makeBot(game, { bot: "greedy" }));
  const marked = new Set<string>();
  return (s, o) => {
    const inner = s.inner;
    if (!onTurn(inner) || inner.screen.screen !== "encounter") {
      const keys = player.next(s);
      // The player asks core, which lets a Berth's card be named over an offer; the page asks for it past the offer, so the offer goes first.
      return o.legal.some((l) => l.key === keys[0]) ? keys : [o.legal[0]!.key];
    }
    const id = `${difficulty}/${inner.screen.enc.key}/${inner.screen.enc.turn}`;
    const lay = o.legal.find((l) => l.action.t === "lay");
    if (marked.has(id) || lay === undefined) return player.next(s);
    marked.add(id);
    // A card laid over a loaded carriage (Swing Coupling) is coupled at once, so there is nothing to take back.
    const over = lay.action.t === "lay" && lay.action.over === true;
    return inner.screen.enc.turn % 2 === 0 && !over ? [lay.key, liftKey((lay.action as { card: number }).card)] : [lay.key];
  };
}

/** The keys of a run replayed from a new run reach its state. */
function replays(run: Run, seedN: number, difficulty: Difficulty): void {
  const again = run.steps.reduce((q, a) => {
    const r = engine.step(q, a.key);
    if (!r.ok) throw new Error(`${a.key} was refused on the replay: ${r.reason}`);
    return r.state;
  }, start(seedN, difficulty));
  expect(JSON.stringify(again)).toBe(JSON.stringify(run.state));
}

/** How many of a run's turns ended with cards laid. */
const whistles = (run: Run): number => run.steps.filter((a) => a.key.startsWith(END) && a.before.lays.length > 0).length;

describe("a whole run by keys", () => {
  for (const difficulty of ["regular", "hard"] as const) {
    it(`on ${difficulty}, by a policy that lays, takes back, plays and highballs: an ending, each step's fold ending on its state's view, the keys offered agreeing with core's, the keys replaying to its state`, () => {
      const seedN = seedsOf("dev", 1)[0]!;
      const choose = policy();
      const run = playRun(seedN, difficulty, (s, o) => [choose(s, o)]);
      expect(engine.ended(run.steps.at(-1)!.log), `${difficulty}: ended after ${run.steps.length} steps`).not.toBeNull();
      expect([...new Set(run.steps.map((a) => readKey(a.key)?.t ?? "inner"))].sort()).toEqual(["inner", "lay", "lift"]);
      expect(whistles(run)).toBeGreaterThan(0);
      expect(run.steps.some((a) => a.key.endsWith(":hb"))).toBe(true);
      replays(run, seedN, difficulty);
    });

    it(`on ${difficulty}, by the sim's player through the bridge with cards laid and taken back by hand: every page a run reaches folds and offers as core does, to an ending`, () => {
      const seedN = seedsOf("dev", 1)[0]!;
      const run = playRun(seedN, difficulty, botPolicy(difficulty));
      expect(engine.ended(run.steps.at(-1)!.log), `${difficulty}: ended after ${run.steps.length} steps`).not.toBeNull();
      const views = new Set(run.steps.map((a) => a.after.inner.screen.view));
      for (const v of ["encounter", "reward", "board", "over"]) expect(views, `${difficulty}: ${v}`).toContain(v);
      expect(run.steps.filter((a) => readKey(a.key)?.t === "lift").length).toBeGreaterThan(0);
      expect(whistles(run)).toBeGreaterThan(0);
      // An act seam's pictures stand on the state of the step that crossed it, and only there.
      for (const a of run.steps) expect(a.state.seam).toEqual(events(a.log).filter((e) => e.e === "actEnded" || e.e === "actStarted").flatMap((e) => (e as { panels: readonly unknown[] }).panels));
      if (run.state.inner.run.act > 1) expect(run.steps.some((a) => a.state.seam.length > 0)).toBe(true);
      replays(run, seedN, difficulty);
    });
  }
});

// Regression (a player's run, 2026-12-22): a screen reader heard "[scene/a1-close]" and the whole scene the moment the act
// ended, before its first page. Each page says its own as it comes (pages.tsx `over`).
describe("a scene between acts", () => {
  it("is not told with the step that crosses into the next act", () => {
    const at = start(seedsOf("dev", 1)[0]!, "hard").inner;
    const options = Object.keys(game.content.relics).slice(0, 2) as never;
    const map = at.run.map!;
    const boss = map.stops.find((x) => x.kind === LAST_STOP)!;
    const won: GameState = { ...at, run: { ...at.run, hp: 40, day: boss.row, map: { ...map, at: boss.id } }, screen: { screen: "reward", queue: [{ choice: "eliteRelic", options }], later: [], followUps: [], bossClosed: true } };
    const a = act({ inner: won, seam: [] }, "leaveRelic" as ActionKey);
    expect(a.state.inner.run.act).toBe(2);
    const told = engine.narrate(a.log, a.before, a.after).join(" ");
    const lines = a.state.seam.flatMap((p) => p.lines.map((l) => l.says));
    expect(lines.length).toBeGreaterThan(1);
    for (const l of lines) expect(told).not.toContain(l);
    for (const p of a.state.seam) expect(told).not.toContain(p.panel);
    // What she healed between the acts is the new chart's to show.
    expect(a.state.inner.run.hp).toBeGreaterThan(won.run.hp);
    expect(a.state.did?.healed).toBe(a.state.inner.run.hp - won.run.hp);
  });

  it("keeps the stops she took in the act behind her, which the next act's chart no longer has", () => {
    const at = start(seedsOf("dev", 1)[0]!, "hard").inner;
    const map = at.run.map!;
    const way = [map.stops[0]!];
    for (let next = way[0]!; next.to.length > 0; ) way.push((next = map.stops.find((x) => x.id === next.to[0])!));
    const won: GameState = { ...at, run: { ...at.run, hp: 40, day: way.at(-1)!.row, map: { ...map, at: way.at(-1)!.id, taken: way.map((x) => x.id) } }, screen: { screen: "reward", queue: [{ choice: "eliteRelic", options: Object.keys(game.content.relics).slice(0, 2) as never }], later: [], followUps: [], bossClosed: true } };
    const a = act({ inner: won, seam: [] }, "leaveRelic" as ActionKey);
    expect(a.after.went?.map((stops) => stops.map((x) => x.kind))).toEqual([way.map((x) => x.kind)]);
  });
});

// Regression (a stranger's check, 2026-12-23): the Hangman took her back carriage before stop 10, and no page said she had one fewer.
describe("the back carriage", () => {
  it("is told as taken by the one step that takes it, and stands behind the Hangman until he is beaten", () => {
    let s!: LtState;
    const took: number[] = [];
    let cars = 0;
    // The first of the runs whose first act is the Hangman's: another boss takes no carriage.
    for (const seed of seedsOf("dev", 12)) {
      if (took.length > 0) break;
      s = { inner: start(seed, "hard").inner, seam: [] };
      for (let n = 0; n < 400 && s.inner.run.act === 1 && took.length === 0; n++) {
        if (s.inner.screen.screen === "encounter") s = { ...s, inner: winFight(s.inner).state };
        const road = engine.observe(s).road;
        cars = road?.train.cars.length ?? cars;
        const keys = engine.legal(engine.observe(s)).map((l) => String(l.key));
        s = act(s, (keys.find((k) => /^(skip|leave)|:(pass|on)$/.test(k)) ?? keys.find((k) => k.startsWith("travel:")) ?? keys[0]!) as ActionKey).state;
        if (s.did?.lost === true) took.push(s.inner.run.day);
      }
    }
    expect(took).toHaveLength(1);
    const road = engine.observe(s).road!;
    expect(road.train.hauled).toBe(true);
    expect(road.train.cars.length).toBe(cars - 1);
  });
});

/** A pack's turn from `s`: the first play the pack offers, then the most cards laid in hand order on the lowest free flatcars, highballed where it can be. */
function packTurn(s: GameState): string[] {
  const g = played(s);
  const keys: string[] = [];
  let q = s;
  const play = observe(g, q).legal.find((l) => l.action.t === "play");
  if (play !== undefined) {
    keys.push(play.key as string);
    const r = step(g, q, play.action);
    if (!r.ok) throw new Error("the pack refused its own play");
    q = r.state;
  }
  if (!onTurn(q) || q.screen.screen !== "encounter") return keys;
  const { flatcars, laid } = q.screen.enc.mech![TRAIN] as unknown as { flatcars: number; laid: readonly Lay[] };
  let lays: Lay[] = [];
  for (const h of q.screen.enc.piles.hand)
    for (let f = 1; f <= flatcars; f++) {
      if ([...laid, ...lays].some((l) => l.flatcar === f)) continue;
      const next = [...lays, { card: h.uid as number, flatcar: f }];
      if (coreTakes(q, payloadOf({ lays: next, lever: "end" }))) {
        lays = next;
        break;
      }
    }
  const hb = payloadOf({ lays, lever: "highball" });
  keys.push(END + (coreTakes(q, hb) ? hb : payloadOf({ lays, lever: "end" })));
  return keys;
}

describe("the pack's bridge", () => {
  it("routes a pack's turn (a play, lays, the whistle) to the state the pack's own steps reach, a card laid by hand before it or not", () => {
    let s = start(seedsOf("dev", 2)[1]!, "regular");
    const choose = policy();
    let routed = 0;
    for (let i = 0; i < 400 && routed < 6; i++) {
      const o = engine.observe(s);
      if (!onTurn(s.inner)) {
        s = act(s, choose(s, o)).state;
        continue;
      }
      // Every other turn starts with a card laid by hand, which stays where it is.
      if (routed % 2 === 1) {
        const lay = o.legal.find((l) => l.action.t === "lay");
        if (lay !== undefined) s = act(s, lay.key).state;
      }
      const keys = packTurn(s.inner);
      const want = keys.reduce((q, k) => {
        const l = legalAction(played(q), q, k);
        if (l === null) throw new Error(`the pack does not take ${k}`);
        const r = step(played(q), q, l.action);
        if (!r.ok) throw new Error(`the pack refused ${k}`);
        return r.state;
      }, s.inner);
      const route = engine.pack!.route(s, keys);
      for (const k of route) {
        const a = act(s, k);
        expect(engine.differ(a.folded, engine.present(a.state)), k).toBeNull();
        s = a.state;
      }
      expect(JSON.stringify(s.inner)).toBe(JSON.stringify(want));
      expect(route.filter((k) => readKey(k)?.t === "lay").length).toBe(parsePayload(keys.at(-1)!.slice(END.length))?.lays.length ?? 0);
      routed++;
      if (s.inner.screen.screen === "over") break;
    }
    expect(routed).toBeGreaterThanOrEqual(3);
  });

  it("enters a pack's state, and reads it back", () => {
    const s = start(seedsOf("dev", 1)[0]!, "regular");
    const entered = engine.pack!.enter!(s.inner);
    expect(entered).toEqual({ inner: s.inner, seam: [] });
    expect(engine.pack!.state(entered)).toBe(s.inner);
    expect(engine.observe(entered).legal.map((l) => l.key)).toEqual(engine.observe(s).legal.map((l) => l.key));
  });

  // The shell refuses a save of another number before the game may mend it, so a new number here ends every run a player
  // is in the middle of. What an older save lacks is filled in as it is opened (client/carried.ts, saved.test.tsx).
  it("names a save by the number the runs under way were kept by, which must not move", () => {
    expect(engine.schema).toBe(SCHEMA * 100 + 4);
  });
});

// ---- a Coupling Rod's swap --------------------------------------------------------------------------------------------

// Regression (A1 r1 integrator, from examples-train's finding 2): a swap was told by no event, so the page's fold kept
// each car on the flatcar it was laid on while the state had moved it, and the shell's replay ended on a mismatch. The
// fight is the rod-fires-no-rod example's: two Braces coupled, then two Coupling Rods laid behind them.
describe("a Coupling Rod's swap on the page", () => {
  it("folds each step's shown log to the carriages where the swaps left them, at the whistle and on the next pass", () => {
    const ex = examples.find((e) => e.id === "rod-fires-no-rod");
    if (ex === undefined || !("setup" in ex)) throw new Error("the example rod-activates-no-rod is gone");
    let page: LtState = engine.pack!.enter!(buildExampleState(game, ex.setup));
    const take = (key: string): Act => {
      const a = act(page, key as ActionKey);
      expect(engine.differ(a.folded, engine.present(a.state)), key).toBeNull();
      page = a.state;
      return a;
    };
    // Deck uids are 1..n in the setup's order: BraceA 1, BraceB 2, RodA 6, RodB 7.
    take(layKey({ card: 1, flatcar: 1 }));
    take(layKey({ card: 2, flatcar: 2 }));
    take(END);
    take(layKey({ card: 6, flatcar: 3 }));
    take(layKey({ card: 7, flatcar: 4 }));
    const whistle = take(END);
    expect(whistle.shown.length).toBeGreaterThan(0);
    // The next pass leaves RodA on 1 and RodB on 2, the Braces behind them.
    expect(whistle.folded.cars).toEqual({ "1": 6, "2": 7, "3": 1, "4": 2 });
  });
});

// Regression (a run read by its record, 2026-12-23): with the Long Siding its empty boxcars were missing while every fight
// opened, and stood on the train at once when it had: the train's own log says nothing of them.
describe("the boxcars a fight opens with", () => {
  it("stand on the page's train from the fight's first event on", () => {
    let s = engine.pack!.enter!(between({ fittings: ["long_siding"] }));
    let a: Act | null = null;
    for (let n = 0; n < 12 && a?.after.inner.screen.view !== "encounter"; n++) {
      const legal = engine.observe(s).legal;
      a = act(s, (legal.find((l) => (l.key as string).startsWith("travel:")) ?? legal.at(-1)!).key);
      s = a.state;
    }
    const opens = events(a!.shown), at = opens.findIndex((e) => e.e === "encounterStarted");
    expect(at).toBeGreaterThanOrEqual(0);
    expect(engine.differ(a!.folded, engine.present(a!.state))).toBeNull();
    const first = opens.slice(0, at + 2).reduce((v, e) => engine.fold(v, e), engine.present({ ...s, inner: between({ fittings: ["long_siding"] }) }));
    expect(Object.keys(first.cars)).toHaveLength(2);
    expect(first.cars).toEqual(a!.folded.cars);
  });

  // Regression (a film, 2026-12-24): a boxcar is in no deck once the fight is over, and its small card stood empty while
  // the last foe fell.
  it("keep their small cards' faces while the blow that ends the fight plays", () => {
    const start = engine.pack!.enter!(inFight(between({ fittings: ["long_siding"] }), "a1_heelers"));
    const s = structuredClone(start) as unknown as { inner: { screen: { enc: { enemies: { hp: number }[] } } } };
    s.inner.screen.enc.enemies.forEach((e) => (e.hp = 1));
    let page = s as unknown as LtState;
    let a: Act | null = null;
    for (let n = 0; n < 12 && a?.after.inner.screen.view !== "reward"; n++) {
      const acts = engine.observe(page).legal.map((l) => act(page, l.key));
      const standing = (x: Act): number => (x.after.inner.screen.view === "encounter" ? x.after.inner.screen.enemies.length : 0);
      a = acts.sort((x, y) => standing(x) - standing(y))[0]!;
      if (a.after.inner.screen.view === "encounter") page = a.state;
    }
    expect(a!.after.inner.screen.view).toBe("reward");
    const told = events(a!.shown), falls = told.findIndex((e) => e.e === "defeated");
    expect(falls).toBeGreaterThanOrEqual(0);
    const view = told.slice(0, falls + 1).reduce((v, e) => engine.fold(v, e), engine.present(page));
    const small = (obs: LtObs) => flatcarCards({ obs, shown: a!.before, view, legal: [] } as unknown as Model).flatMap((f) => (f.coupled === null ? [] : [[f.coupled.kind, f.coupled.name]]));
    expect(small(a!.before).filter(([kind]) => kind === "boxcar")).toHaveLength(2);
    expect(small(a!.after)).toEqual(small(a!.before));
  });
});

// Regression (the whole run above, 2026-12-22): a foe the Turnstile threw off its carriage was told of by an event the page's
// fold did not know, so the page kept it aboard and the replay ended on a mismatch. A train turned end for end was the same.
describe("what a foe's turn does to the places of a train, on the page", () => {
  it("a boxcar destroyed takes its place with it", () => {
    let page = engine.pack!.enter!(inFight(between({ fittings: ["long_siding"] }), "a1_heelers"));
    const places = (): number => engine.observe(page).fight!.train.flatcars.length;
    const from = places();
    for (let turn = 1; turn <= 3; turn++) {
      const a = act(page, "endTurn:" as ActionKey);
      expect(engine.differ(a.folded, engine.present(a.state)), `turn ${turn}`).toBeNull();
      page = a.state;
    }
    expect(places()).toBe(from - 2);
  });

  const rustlers = (): LtState => engine.pack!.enter!(inFight(between({ fittings: ["turnstile"] }), "a1_rustlers"));

  it("a foe the Turnstile throws off is off the page's train too", () => {
    let page = rustlers();
    const off: LtEvent[] = [];
    const take = (key: ActionKey): void => {
      const a = act(page, key);
      expect(engine.differ(a.folded, engine.present(a.state)), key).toBeNull();
      off.push(...events(a.log).filter((e) => e.e === "mech" && e.ev === "off"));
      page = a.state;
    };
    take(engine.observe(page).legal.find((l) => l.action.t === "lay")!.key);
    for (let turn = 1; turn <= 3 && off.length === 0; turn++) take(END as ActionKey);
    expect(off).toHaveLength(1);
  });

  it("a train turned end for end keeps its empty places, each carriage with its boarder", () => {
    const view: LtView = { ...engine.present(rustlers()), cars: { "1": 5, "2": 7 }, boarders: { "2": 1 } };
    const after = engine.fold(view, { e: "mech", by: TRAIN, ev: "turned", n: 2, about: { block: 2 } } as unknown as LtEvent);
    expect([after.cars, after.boarders]).toEqual([{ "3": 5, "2": 7 }, { "2": 1 }]);
  });
});

// ---- the plan's worked encounter (synthesis section 9; the fixture is games/last-train/test/example.test.ts's) ----------

const DEV = seedsOf("dev", 1)[0]!;
const CASE = fight(EXAMPLE.fight);
const HB = [1, 2, 3, 4, 5] as const;
const BR = [6, 7, 8, 9, 10] as const;
const [SHOVEL, HAMMER, CREW] = [11, 12, 13] as const;
const FIRST: readonly number[] = [SHOVEL, HAMMER, HB[0], BR[0], BR[1], CREW, HB[1], HB[2], HB[3], BR[2], HB[4], BR[3], BR[4]];
const SECOND: readonly number[] = [HB[0], HB[1], BR[0], BR[1], HB[2], HB[3], BR[2]];
const shuffle = (n: number): RngKey => rngKeys.shuffle(encounterKey(CASE, null), n);

/** Section 9's fight as it starts: the run with four flatcars, the first draw pile stated (example.test.ts `exampleStart`). */
function exampleStart(g: Game): GameState {
  const deck = EXAMPLE.deck.map((k) => ({ card: card(k), upgraded: false, tier: 0 }));
  const run = initialRun(g, { seed: seed(DEV), difficulty: "regular", deck, hp: EXAMPLE.hp, forced: { [shuffle(1)]: { forced: "order", uids: FIRST as CardUid[] } } });
  const r = run.mech?.[TRAIN] as unknown as TrainRun;
  run.mech = { ...run.mech, [TRAIN]: { ...r, flatcars: EXAMPLE.flatcars } };
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(g.content), run, screen: { screen: "board" } };
  startEncounter({ game: g, state, log: createLog(false) }, { caseId: CASE, soured: false, street: null });
  return state;
}

/** Turn 2's discard pile shuffled as section 9 states it. */
function forceSecond(s: GameState): GameState {
  const c = cloneState(s);
  (c.run.forced as Record<string, unknown>)[shuffle(2)] = { forced: "order", uids: SECOND };
  return c;
}

/** One action of the pack's by its key, which must be legal. */
function packAct(s: GameState, key: string): GameState {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(game, s, l.action);
  if (!r.ok) throw new Error(`${key} was rejected`);
  return r.state;
}

describe("the plan's worked encounter by the page's keys", () => {
  it("lays, plays, END TURN and HIGHBALL reach section 9's states turn by turn, and the page reads the whistle as the module does", () => {
    const gang = (s: GameState): number => (s.screen.screen === "encounter" ? (s.screen.enc.enemies[0]!.uid as number) : 0);
    let pack = exampleStart(game);
    let page: LtState = engine.pack!.enter!(exampleStart(game));
    const g = gang(pack);
    const take = (key: string): Act => {
      const o = engine.observe(page);
      expect(o.legal.map((l) => l.key as string), key).toContain(key);
      const a = act(page, key as ActionKey);
      expect(engine.differ(a.folded, engine.present(a.state)), key).toBeNull();
      page = a.state;
      return a;
    };
    const same = () => expect(JSON.stringify(page.inner)).toBe(JSON.stringify(pack));

    // Turn 1: the Shovel laid on 1 and the Hammer on 2, a Brace played, the whistle.
    take(layKey({ card: SHOVEL, flatcar: 1 }));
    take(layKey({ card: HAMMER, flatcar: 2 }));
    const laid = engine.observe(page);
    expect(laid.lays).toEqual([{ card: SHOVEL, flatcar: 1 }, { card: HAMMER, flatcar: 2 }]);
    expect(laid.fight!.energy).toBe(1);
    expect(laid.fight!.end!.cars.slice(0, 2).map((w) => [w.flatcar, w.card, w.when])).toEqual([[1, SHOVEL, "laid"], [2, HAMMER, "laid"]]);
    expect(laid.legal.map((l) => l.key as string)).toContain(liftKey(SHOVEL));
    expect(engine.name(laid, END as ActionKey)).toBe("End turn");
    expect(engine.name(laid, layKey({ card: SHOVEL, flatcar: 1 }))).toBe("Couple Coal Shovel on carriage 1");
    expect(engine.name(laid, liftKey(SHOVEL))).toBe("Take Coal Shovel back");
    take(`play:${BR[0]}`);
    // With the Brace paid, a third lay would cost past the energy left: none is offered, and the page shows none left.
    const paid = engine.observe(page);
    expect(paid.legal.some((l) => l.action.t === "lay")).toBe(false);
    expect(paid.fight!.energy).toBe(0);
    const whistle = take(END);
    pack = packAct(packAct(pack, `play:${BR[0]}`), `${END}${SHOVEL}@1,${HAMMER}@2`);
    same();
    expect(whistle.folded.cars).toEqual({ "1": SHOVEL, "2": HAMMER });
    expect(whistle.folded.lays).toEqual([]);

    // Turn 2: two Headbutts, the crew laid at the back, the whistle.
    take(`play:${HB[1]}:e${g}`);
    take(`play:${HB[2]}:e${g}`);
    pack = forceSecond(packAct(packAct(pack, `play:${HB[1]}:e${g}`), `play:${HB[2]}:e${g}`));
    page = { ...page, inner: forceSecond(page.inner) };
    take(layKey({ card: CREW, flatcar: 4 }));
    take(END);
    pack = packAct(pack, `${END}${CREW}@4`);
    same();

    // Turn 3: two Headbutts, then HIGHBALL with the last 1 energy.
    take(`play:${HB[4]}:e${g}`);
    take(`play:${HB[0]}:e${g}`);
    expect(engine.observe(page).fight!.highballCost).toBe(1);
    take(`${END}:hb`);
    pack = packAct(packAct(packAct(pack, `play:${HB[4]}:e${g}`), `play:${HB[0]}:e${g}`), `${END}:hb`);
    same();

    // Turn 4: two Headbutts, then HIGHBALL: the Hammer fells the Gang.
    take(`play:${HB[2]}:e${g}`);
    take(`play:${HB[3]}:e${g}`);
    const last = take(`${END}:hb`);
    pack = packAct(packAct(packAct(pack, `play:${HB[2]}:e${g}`), `play:${HB[3]}:e${g}`), `${END}:hb`);
    same();
    expect(page.inner.run.lastEncounter?.result).toBe("victory");
    expect(last.folded.cars).toEqual({});
  });
});
