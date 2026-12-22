// The text game's forecast of an end of the turn (promise 16; T5 r1 finding 6: `play:session forecast` refused, as the
// pack exported none, and every seat learned the highball's price by blowing it). The pack exports `forecastWork`, which
// the session's `forecast` reads (packages/players/src/forecast.ts): the whistle the payload names, run on a copy of the
// fight drawn from public information (core `redrawPiles`, as core's `payloadForecast` draws its copy, so a car's draw
// reads no hidden card), with the log on, and the state after it, before the foes' turn. Null for an end the train
// refuses. It reads `state` and writes nothing.

//
// `turnAhead` is the same reading carried to the player's next choice, for the page (the owner, 2026-12-21, of another
// game: "they give precise combat calculations and let you undo, since a lot of people will be playing it as a
// beginner"): core's own end of the turn on such a copy, through the foes' turn and the next turn's start, so the pass
// the train makes before the player can act again is in it. What it reads off the events of that copy is every number
// the page shows; a number the copy cannot know (a foe's intent hidden in smoke, a pass that reads the next hand's
// Cinders) is given as far as it is known and marked not sure.

import type { CardUid, EncSim, EventBlock, Game, GameEvent, GameState, LogEntry } from "../../../../packages/core/src/index.ts";
import { SCREEN_SEED, cloneState, createLog, encSim, endTurn, intentHidden, legalAction, payloadsOf, redrawPiles, runTurnEnd, seed, step } from "../../../../packages/core/src/index.ts";
import { CINDER } from "../../content/keys.ts";
import type { Act, AshState, TrainState } from "../types.ts";
import { ASH, TRAIN } from "../types.ts";
import { cardData } from "./data.ts";

export function forecastWork(game: Game, state: GameState, payload: string): { readonly events: readonly EventBlock[]; readonly after: GameState } | null {
  if (state.screen.screen !== "encounter") return null;
  const after = cloneState(state);
  redrawPiles(after, SCREEN_SEED);
  const log = createLog(true);
  const es = encSim({ game, state: after, log });
  if (payloadsOf(game).problem(es, payload) !== null) return null;
  log.open("endTurn", "Forecast of the whistle");
  runTurnEnd(es, payload);
  log.close();
  return { events: log.take(), after };
}

// ---- the turn ahead --------------------------------------------------------------------------------------------------

/** When a car fires: as it couples, in the highball, in the foes' turn (a car they take sets others off), or in the pass the next turn starts with. */
export type When = "laid" | "highball" | "foes" | "pass";

/** One fire of one car, in order: the health it took of each foe, and what it made. */
export type CarWork = {
  readonly when: When;
  readonly flatcar: number;
  readonly card: number;
  readonly deals: readonly { readonly foe: number; readonly n: number }[];
  readonly heat: number;
  readonly block: number;
  readonly draws: number;
  readonly energy: number;
};

/** One hit a foe lands: what Block took of it, what a car took and whether that car is lost, and what reached Daisy. */
export type FoeHit = { readonly amount: number; readonly blocked: number; readonly car: { readonly flatcar: number; readonly card: number | null; readonly took: number } | null; readonly reached: number };

/** One foe's act: its hits, the Drag it lays, the car it climbs onto or takes off. */
export type FoeWork = { readonly foe: number; readonly hits: readonly FoeHit[]; readonly drag: number; readonly boards: number | null; readonly takes: number | null; readonly builds: boolean };

/** A number the turn leaves: `sure` false where it is only known as far as `n` (a foe's health: this or less). */
export type Left = { readonly n: number; readonly sure: boolean };

export type TurnAhead = {
  /** Each foe standing now: its health when the player next acts, and whether it falls, before it acts or after. */
  readonly foes: Readonly<Record<string, Left & { readonly falls: "before" | "after" | null }>>;
  /** Daisy's health when the player next acts, and what took it. `falls`: she falls. `unseen`: a foe acts whose intent is hidden. */
  readonly daisy: Left & { readonly falls: boolean; readonly unseen: boolean; readonly hits: number; readonly blocked: number; readonly byCars: number; readonly boiler: number; readonly cinders: number };
  readonly heat: Left;
  /** The Cinders thrown onto the next draw. */
  readonly cinders: number;
  /** The Drag then, and the flatcars whose cars sit out the pass for it. */
  readonly drag: number;
  readonly sitsOut: readonly number[];
  /** The fight is won by it. */
  readonly won: boolean;
  /** The working: each car's fires in order, and each foe's act. */
  readonly cars: readonly CarWork[];
  readonly acts: readonly FoeWork[];
  /** Foes that come in by then (the Company Town's next model), each with the health it is left with. */
  readonly arrives: readonly { readonly foe: number; readonly key: string; readonly hp: number }[];
};

const isBlock = (x: LogEntry): x is EventBlock => "block" in x;
type Mech = Extract<GameEvent, { readonly e: "mech" }>;
const byTrain = (e: GameEvent): e is Mech => e.e === "mech" && e.by === TRAIN;
const flatcarOf = (e: Mech): number | null => (e.about?.block === undefined ? null : e.about.block + 1);

/** The copy the page plays forward: what is hidden drawn again from public information, a hidden intent left out. */
function publicCopy(game: Game, state: GameState, sample: number): { readonly es: EncSim; readonly hidden: ReadonlySet<number>; readonly take: () => readonly EventBlock[] } {
  const log = createLog(true);
  const real = encSim({ game, state, log: createLog(false) });
  const copy = cloneState(state);
  redrawPiles(copy, sample === 0 ? SCREEN_SEED : seed(sample));
  const es = encSim({ game, state: copy, log });
  const hidden = new Set<number>();
  for (const e of es.enc.enemies) {
    if (!intentHidden(real, e.uid)) continue;
    hidden.add(e.uid as number);
    e.intent = null;
  }
  return { es, hidden, take: () => log.take() };
}

type Moment = { readonly hp: ReadonlyMap<number, number> };

/** What a payload leaves on one copy: every number, and the foes' health as they begin to act and as the next hand is drawn. */
type Read = {
  readonly hp: ReadonlyMap<number, number>;
  readonly felled: ReadonlyMap<number, "before" | "after">;
  readonly daisy: Omit<TurnAhead["daisy"], "sure" | "unseen">;
  readonly heat: number;
  readonly cinders: number;
  readonly drag: number;
  readonly sitsOut: readonly number[];
  readonly won: boolean;
  readonly cars: readonly CarWork[];
  readonly acts: readonly FoeWork[];
  readonly arrives: readonly { readonly foe: number; readonly key: string }[];
  readonly beforeActs: Moment;
  readonly beforeDraw: Moment;
  /** A foe whose intent is hidden stood to act. */
  readonly unseen: boolean;
};

type Write<T> = { -readonly [K in keyof T]: T[K] extends readonly (infer U)[] ? U[] : T[K] };

/** Plays the payload on a copy drawn from `sample` and reads its events. */
function readOn(game: Game, state: GameState, payload: string, sample: number): Read {
  const { es, hidden, take } = publicCopy(game, state, sample);
  const now = es.enc.enemies.filter((e) => e.hp > 0).map((e) => ({ uid: e.uid as number, hp: e.hp, justIn: e.justIn }));
  const known = new Set(now.map((e) => e.uid));
  const train = (): TrainState => es.enc.mech?.[TRAIN] as unknown as TrainState;
  const billed = (): number => {
    const a = es.enc.mech?.[ASH] as unknown as AshState | undefined;
    return a === undefined ? 0 : a.thrown + a.owed;
  };
  const was = billed();
  const laid = new Set([...train().turn.laid, ...payloadsOf(game).cards(payload).map((c) => c as number)]);
  endTurn(es, payload);

  const hp = new Map(now.map((e) => [e.uid, e.hp]));
  const felled = new Map<number, "before" | "after">();
  const daisy = { n: state.run.hp, falls: es.enc.outcome === "loss", hits: 0, blocked: 0, byCars: 0, boiler: 0, cinders: 0 };
  const cars: Write<CarWork>[] = [];
  const acts: Write<FoeWork>[] = [];
  const arrives: { readonly foe: number; readonly key: string }[] = [];
  const firing: Write<CarWork>[] = [];
  let when: When = "laid";
  let act: Write<FoeWork> | null = null;
  /** The car the hit being told knocks loose: the train tells the loss first, then core the hit. */
  let loose: { readonly flatcar: number; readonly card: number | null } | null = null;
  /** Why Daisy's next loss of health comes, told just before it. */
  let why: "boiler" | "cinders" | null = null;
  let unseen = false;
  const moment = (): Moment => ({ hp: new Map(hp) });
  let beforeActs: Moment | null = null;
  let beforeDraw: Moment | null = null;

  const onTrain = (e: Mech): void => {
    const flatcar = flatcarOf(e);
    const card = (e.about?.card as number | undefined) ?? null;
    const top = firing.at(-1);
    switch (e.ev) {
      case "firing": {
        if (flatcar === null || card === null) return;
        // The laid cards fire once each as they couple; the first other fire, or a second of one, is the highball's.
        if (when === "laid" && top === undefined && !laid.delete(card)) when = "highball";
        const w: Write<CarWork> = { when, flatcar, card, deals: [], heat: 0, block: 0, draws: 0, energy: 0 };
        cars.push(w);
        firing.push(w);
        return;
      }
      case "fire":
        firing.pop();
        return;
      case "heat": {
        const maker = firing.findLast((w) => w.card === card);
        if (maker !== undefined) maker.heat += e.n;
        return;
      }
      case "boiler":
        why = "boiler";
        return;
      case "loose":
        loose = flatcar === null ? null : { flatcar, card };
        return;
      case "drag":
        if (act !== null) act.drag += e.n;
        return;
      case "board":
        if (act !== null) act.boards = flatcar;
        return;
      case "hook":
      case "pull":
        if (act !== null) act.takes = flatcar;
        return;
      case "build":
        if (act !== null) act.builds = true;
        return;
    }
  };

  const on = (e: GameEvent): void => {
    const top = firing.at(-1);
    switch (e.e) {
      case "mech":
        if (e.by === ASH && e.ev === "burned") why = "cinders";
        if (byTrain(e)) onTrain(e);
        return;
      case "hit": {
        if (e.target.unit !== "player") return;
        const took = e.taken ?? 0;
        daisy.hits += e.amount;
        daisy.blocked += e.absorbed;
        daisy.byCars += took;
        act?.hits.push({ amount: e.amount, blocked: e.absorbed, car: took > 0 && loose !== null ? { ...loose, took } : null, reached: e.amount - e.absorbed - took });
        loose = null;
        return;
      }
      case "hp":
        if (e.unit.unit === "player") {
          daisy.n = Math.max(0, e.after);
          if (why !== null) daisy[why] -= e.delta;
          why = null;
          return;
        }
        hp.set(e.unit.uid as number, Math.max(0, e.after));
        if (e.delta < 0) top?.deals.push({ foe: e.unit.uid as number, n: -e.delta });
        return;
      case "block":
        if (e.unit.unit === "player" && e.delta > 0 && top !== undefined) top.block += e.delta;
        return;
      case "energy":
        if (e.delta > 0 && top !== undefined) top.energy += e.delta;
        return;
      case "cardMoved":
        if (e.to === "hand" && top !== undefined) top.draws += 1;
        return;
      case "arrived":
        hp.set(e.enemy as number, e.hp);
        arrives.push({ foe: e.enemy as number, key: String(e.def) });
        return;
      case "defeated":
        hp.set(e.enemy as number, 0);
        if (known.has(e.enemy as number)) felled.set(e.enemy as number, beforeActs === null ? "before" : "after");
        return;
      case "turnStarted":
        // The hand is drawn after this, and the pass that follows is the one part of a turn's end a hidden card can change.
        when = "pass";
        beforeDraw = moment();
        return;
      default:
        return;
    }
  };

  /** The foes act in board order, a block each (core enemy-turn.ts); one just in, and one felled before its turn, have none. */
  const onActs = (xs: readonly LogEntry[]): void => {
    beforeActs = moment();
    when = "foes";
    const row = now.filter((e) => !e.justIn && (hp.get(e.uid) ?? 0) > 0).map((e) => e.uid);
    unseen = row.some((uid) => hidden.has(uid));
    for (const x of xs) {
      if (!isBlock(x)) {
        on(x);
        continue;
      }
      let uid = row.shift();
      while (uid !== undefined && (hp.get(uid) ?? 0) <= 0) uid = row.shift();
      if (x.block === "enemyAct" && uid !== undefined) {
        act = { foe: uid, hits: [], drag: 0, boards: null, takes: null, builds: false };
        acts.push(act);
      }
      walk(x.children);
      act = null;
    }
  };
  const walk = (xs: readonly LogEntry[]): void => {
    for (const x of xs) {
      if (!isBlock(x)) on(x);
      else if (x.block === "enemyTurn") onActs(x.children);
      else walk(x.children);
    }
  };
  walk(take());

  const s = train();
  const coupled = Object.keys(s.cars).map(Number).filter((f) => s.cars[String(f)] !== undefined).sort((a, b) => a - b);
  return {
    hp,
    felled,
    daisy,
    heat: s.heat,
    cinders: billed() - was,
    drag: s.drag,
    sitsOut: s.drag <= 0 ? [] : coupled.slice(-s.drag),
    won: es.enc.outcome === "victory",
    cars,
    acts,
    arrives,
    beforeActs: beforeActs ?? moment(),
    beforeDraw: beforeDraw ?? moment(),
    unseen,
  };
}

/** Whether an act reads the Cinders in the hand. */
const readsCinders = (a: Act): boolean => a.do === "burn" || ((a.do === "hitPer" || a.do === "blockPer") && a.per === "cinders") || (a.do === "spend" && [...a.then, ...(a.else ?? [])].some(readsCinders)) || (a.do === "on" && a.then.some(readsCinders));

/**
 * Whether the next pass may turn on which cards come up: a car coupled then burns or counts the hand's Cinders, and a
 * Cinder lies somewhere under the cards that come up. Every other car does the same whatever is drawn.
 */
function turnsOnTheDraw(game: Game, state: GameState, payload: string): boolean {
  if (state.screen.screen !== "encounter") return false;
  const { enc } = state.screen;
  const { deck } = state.run;
  const train = enc.mech?.[TRAIN] as unknown as TrainState | undefined;
  const cars = [...Object.values(train?.cars ?? {}), ...payloadsOf(game).cards(payload)];
  const reads = cars.some((uid) => {
    const c = deck[uid as CardUid];
    const def = c === undefined ? undefined : game.content.cards[c.card];
    const data = def === undefined ? null : cardData(def);
    return data !== null && data.coupled[c!.tier > 0 ? 1 : 0].some(readsCinders);
  });
  return reads && [...enc.piles.window, ...enc.piles.unseen, ...enc.piles.discard].some((uid) => deck[uid]?.card === CINDER);
}

/**
 * What ending the turn would leave were a card first laid over a loaded carriage (whistle.ts `swing`): read on a public
 * copy, so a card the swing draws is not seen. Null where the train refuses either.
 */
export function swingAhead(game: Game, state: GameState, swing: string, payload: string): TurnAhead | null {
  const copy = cloneState(state);
  redrawPiles(copy, SCREEN_SEED);
  const r = legalAction(game, copy, `mech:${TRAIN}:${swing}`);
  const next = r === null ? null : step(game, copy, r.action, { events: false });
  return next === null || !next.ok ? null : turnAhead(game, next.state, payload);
}

/** The train's own numbers on a fight, with nothing done to them: what a play that wins the fight leaves. */
function asItStands(state: GameState): Pick<TurnAhead, "heat" | "drag"> {
  const s = state.screen.screen === "encounter" ? (state.screen.enc.mech?.[TRAIN] as unknown as TrainState | undefined) : undefined;
  return { heat: { n: s?.heat ?? 0, sure: true }, drag: s?.drag ?? 0 };
}

/**
 * What ending the turn on `payload` would leave were `play` made first: a card held over the foe or the ground it would
 * be played at. A foe the play itself fells is one that falls before it can act. Read on public copies: where the play
 * draws, a number that is not the same on every one is not sure. Null for a play or an end the game refuses, and for a
 * play that leaves a choice open. Regression (a player's run, 2026-12-22): a card held over a carriage showed what it
 * would leave everyone with, and the same card held over a foe showed nothing.
 */
export function playAhead(game: Game, state: GameState, play: string, payload: string): TurnAhead | null {
  if (state.screen.screen !== "encounter") return null;
  const stood = state.screen.enc.enemies.filter((e) => e.hp > 0).map((e) => e.uid as number);
  const hand = new Set(state.screen.enc.piles.hand.map((h) => h.uid));
  const read = (sample: number): { readonly turn: TurnAhead; readonly drew: boolean } | null => {
    const copy = cloneState(state);
    redrawPiles(copy, sample === 0 ? SCREEN_SEED : seed(sample));
    const a = legalAction(game, copy, play);
    const next = a === null ? null : step(game, copy, a.action, { events: false });
    if (next === null || !next.ok) return null;
    const after = next.state;
    const enc = after.screen.screen === "encounter" && after.screen.enc.outcome === null ? after.screen.enc : null;
    const fell = (uids: readonly number[]): TurnAhead["foes"] => Object.fromEntries(uids.map((uid) => [String(uid), { n: 0, sure: true, falls: "before" as const }]));
    if (enc === null) {
      const falls = after.run.hp <= 0;
      const daisy = { n: Math.max(0, after.run.hp), sure: true, falls, unseen: false, hits: 0, blocked: 0, byCars: 0, boiler: 0, cinders: 0 };
      return { turn: { foes: falls ? {} : fell(stood), daisy: falls ? daisy : { ...daisy, n: state.run.hp }, ...asItStands(state), cinders: 0, sitsOut: [], won: !falls, cars: [], acts: [], arrives: [] }, drew: false };
    }
    const turn = turnAhead(game, after, payload);
    if (turn === null) return null;
    const up = new Set(enc.enemies.filter((e) => e.hp > 0).map((e) => e.uid as number));
    return { turn: { ...turn, foes: { ...fell(stood.filter((uid) => !up.has(uid))), ...turn.foes } }, drew: enc.piles.hand.some((h) => !hand.has(h.uid)) };
  };
  const first = read(0);
  if (first === null || !first.drew) return first?.turn ?? null;
  const all = [first, ...SAMPLES.map(read)].flatMap((r) => (r === null ? [] : [r.turn]));
  const t = first.turn;
  const same = (f: (x: TurnAhead) => unknown): boolean => all.every((x) => f(x) === f(t));
  return {
    ...t,
    foes: Object.fromEntries(Object.entries(t.foes).map(([uid, f]) => [uid, same((x) => x.foes[uid]?.n) && same((x) => x.foes[uid]?.falls) ? f : { n: Math.max(...all.map((x) => x.foes[uid]?.n ?? 0)), sure: false, falls: null }])),
    daisy: { ...t.daisy, sure: t.daisy.sure && same((x) => x.daisy.n) },
    heat: { ...t.heat, sure: t.heat.sure && same((x) => x.heat.n) },
  };
}

/** The other draws a pass that turns on the draw is played on: a number that is the same on every one is said, any other is not sure. */
const SAMPLES: readonly number[] = [1, 2, 3];

/**
 * What ending the turn on `payload` leaves when the player next acts; null off a turn, and for an end the train refuses.
 * It reads `state` and writes nothing.
 */
export function turnAhead(game: Game, state: GameState, payload: string): TurnAhead | null {
  if (state.screen.screen !== "encounter") return null;
  if (payloadsOf(game).problem(encSim({ game, state, log: createLog(false) }), payload) !== null) return null;
  const r = readOn(game, state, payload, 0);
  const others = !r.won && !r.daisy.falls && turnsOnTheDraw(game, state, payload) ? SAMPLES.map((n) => readOn(game, state, payload, n)) : [];
  const same = (f: (x: Read) => unknown): boolean => others.every((x) => f(x) === f(r));
  const foes = Object.fromEntries(
    state.screen.enc.enemies.filter((e) => e.hp > 0).map((e) => {
      const uid = e.uid as number;
      const falls = r.felled.get(uid) ?? null;
      const n = r.hp.get(uid)!;
      // A hidden act can change what the pass then does: known as far as the foes' turn. A draw can change it too: known
      // as far as the draw, where the turn's own end does not draw into it.
      const known = r.unseen && falls !== "before" ? r.beforeActs : same((x) => x.hp.get(uid)) && same((x) => x.felled.get(uid)) ? null : same((x) => x.beforeDraw.hp.get(uid)) ? r.beforeDraw : { hp: new Map([[uid, e.hp]]) };
      return [String(uid), known === null ? { n, sure: true, falls } : { n: known.hp.get(uid) ?? n, sure: false, falls: null }];
    }),
  );
  return {
    foes,
    daisy: { ...r.daisy, sure: !r.unseen && same((x) => x.daisy.n), unseen: r.unseen },
    heat: { n: r.heat, sure: !r.unseen && same((x) => x.heat) },
    cinders: r.cinders,
    drag: r.drag,
    sitsOut: r.sitsOut,
    won: r.won,
    cars: r.cars,
    acts: r.acts,
    arrives: r.arrives.map((x) => ({ ...x, hp: r.hp.get(x.foe)! })),
  };
}
