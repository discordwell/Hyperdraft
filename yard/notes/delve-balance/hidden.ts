// The price of the dark (notes/delve-balance/hidden.md): the reference player (the engine's searching player, sim T2 at
// the expert's weights, whose leaf adds the course's value: delve's players/forks.ts REFERENCE) plays each fight of the
// Fell and the Noon Hall alone, on Hard, from the same seeds, as several seats that differ only in what the player is
// shown or in one card. The fight is always stepped under the game as it is: only the player's view changes.
//
//   node notes/delve-balance/hidden.ts --from 0 --to 20 --workers 2 --arms asis,shown,forget,hedge,lampdead,brace --out <file.json>
//
// From yard/. The seats:
//   asis      the reference player as the game's players are: it plans on one public sample (core publicSample: every
//             hidden pick redrawn from the foe's pattern; a foe that cycles is read from the moves it made).
//   shown     the same player shown every intent: it searches the game with the course's `intentHidden` taken out.
//   forget    a player who does not count a cycling foe's moves: a hidden cycling foe's move is drawn at random too.
//   hedge     a player who weighs the odds: the best row of each of 4 public samples, each valued on all 4, the best mean.
//   lampdead  asis, with every Lampstone never laid (tuning.mech.course.dead): what the deck's light is worth.
//   brace     asis, with a Brace in each Lampstone's place: what the light costs against the card it displaces.
//   lampfirst asis, held to laying a light whenever one is in hand and none stands (mustLight).
//   forgetlamp forget, held the same way: does the light rescue a player who does not count?
//   hallfree  the rules changed: a Lampstone leaves its block after its Work in the Noon Hall too (emulated, hallFree).
//   forgethallfree  the forgetful player under hallfree.
//   nostrike  the rules changed: the Fell's dark only hides (fellDark "unread"), its hits meet Guard. What the strike costs.
// On the asis seat, each commit with a hidden intent is probed: the row the shown player would lay on that very state,
// and both rows valued on the true state (Wren's health after the foes' turn, and the leaf), so a different row is
// priced by what it changes, not by its name.
//
// The decks are delve's players/decks.ts (the Fell: the starter and the four Fell decks; the Hall: the four Hall decks),
// at the place's full health (70, 90). The Noon Hall's last fight is played with the kit whole (dew, song, colour,
// warmth), as a run that cleared the act's fights carries it, so it is lit. Seeds are paired as forks.ts pairs them.

import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { ActionId, CardId, CaseId, Difficulty, EncSim, EndTurnPayloads, EnemyUid, Game, GameState, Observation } from "../../packages/core/src/index.ts";
import {
  SCHEMA, caseDef, cloneState, contentHash, createCard, createLog, effectiveAction, encSim, endTurnThroughEnemyTurn, enemyDef, finishEndedEncounters, initRunMech, initialRun, intentHidden, legalAction, observe,
  payloadsOf, seed, startEncounter, step,
} from "../../packages/core/src/index.ts";
import type { Bot, Decision, PublicModel, T2Params } from "../../packages/sim/src/index.ts";
import { botOptions, evaluate, flat, hpAfterFight, leafValue, makeBot, mix, mixString, publicModel, rootContext, seedsOf, simOf, unit } from "../../packages/sim/src/index.ts";
import { game as pack } from "../../games/delve/content/index.ts";
import { KIT } from "../../games/delve/content/kit.ts";
import { kindId } from "../../games/delve/mechanics/course/kinds.ts";
import type { CourseState, Place } from "../../games/delve/mechanics/types.ts";
import { ARCHETYPES, PLACE_HP, deckFor, swapped } from "../../games/delve/players/decks.ts";
import { applySets, fightsOf, forged } from "../../games/delve/players/forks.ts";
import type { Commit } from "./hidden-lib.ts";
import { commitRecord, courseData, courseOf, holdsLight } from "./hidden-lib.ts";
import { withSlots } from "../../packages/lock/src/index.ts";

export type Arm = "asis" | "shown" | "forget" | "hedge" | "lampdead" | "brace" | "lampfirst" | "forgetlamp" | "nostrike" | "hallfree" | "forgethallfree";
const ARMS: readonly Arm[] = ["asis", "shown", "forget", "hedge", "lampdead", "brace", "lampfirst", "forgetlamp", "nostrike", "hallfree", "forgethallfree"];

type Unit = { readonly place: Place; readonly caseId: string; readonly deck: string; readonly seed: number };

/** The shown player's row on the asis seat's state, both rows valued on the true state. */
type Probe = { readonly differs: boolean; readonly hpAsis: number; readonly hpShown: number; readonly valAsis: number; readonly valShown: number };

export type FightOut = {
  readonly arm: Arm;
  readonly place: Place;
  readonly caseId: string;
  readonly deck: string;
  readonly seed: number;
  readonly won: boolean;
  readonly capped: boolean;
  readonly hpStart: number;
  readonly hpEnd: number;
  readonly turns: number;
  readonly commits: readonly (Commit & { readonly probe: Probe | null })[];
  readonly seconds: number;
  /** In an act played in order: the fight's place in it (0 first). */
  readonly act?: number;
};

const quiet = createLog(false);
const TURN_CAP = 30;
const DECISION_CAP = 400;
const HEDGE_SAMPLES = 4;

/** The game with the course's `intentHidden` taken out: every intent shows. The rules are otherwise the same. */
export function shownGame(game: Game): Game {
  const { intentHidden: _drop, ...defining } = game.rules.mechanics.defining;
  return { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining } } };
}

/**
 * A public model whose samples also redraw a hidden cycling foe's move, uniformly over its cycle: the player does not
 * count the moves a foe made. Keyed, as every sample is, by public information only.
 */
function forgetfulModel(game: Game, truth: GameState): PublicModel {
  const base = publicModel(game, truth);
  return {
    game,
    key: base.key,
    sample: (k) => {
      const s = base.sample(k);
      if (s.screen.screen !== "encounter") return s;
      const es = encSim({ game, state: s, log: quiet });
      for (const e of es.enc.enemies) {
        if (e.intent === null || e.intent.hesitate || !intentHidden(es, e.uid)) continue;
        const then = enemyDef(game.content, e.enemy).pattern.then;
        if (then.kind !== "cycle") continue;
        const pick = then.order[Math.floor(unit(mix(base.key, k, e.uid, 0xf0e7)) * then.order.length)]!;
        e.intent = { action: effectiveAction(es, { actor: "enemy", uid: e.uid }, pick as ActionId), hesitate: false };
      }
      return s;
    },
  };
}

/**
 * The player who sets a light down first: while a light is in hand, none stands and one can be laid, it searches only
 * rows that lay one (the defining module's menu and search seeds filtered; a grown row keeps every card of the row it
 * grew from). The player changes, not the rules, as forks.ts's `withoutWallAndLight` changes it.
 */
export function mustLight(game: Game): Game {
  const p = payloadsOf(game);
  const isLight = (es: EncSim, uid: number): boolean => holdsLight(courseData(game, es.run.deck[uid as never]?.card ?? ""));
  const needs = (es: EncSim): boolean => {
    const c = courseOf(es);
    if (c.litAlways || c.built.some((b) => holdsLight(courseData(game, b.card)))) return false;
    return es.enc.piles.hand.some((h) => isLight(es, h.uid));
  };
  const keep = (es: EncSim, list: readonly string[]): readonly string[] => {
    if (!needs(es)) return list;
    const lit = list.filter((x) => p.cards(x).some((uid) => isLight(es, uid)));
    return lit.length > 0 ? lit : list;
  };
  const grow = p.search.grow;
  const endTurn: EndTurnPayloads = {
    ...p,
    menu: (es) => keep(es, p.menu(es)),
    search: { seeds: (es, all) => keep(es, p.search.seeds(es, all)), ...(grow === undefined ? {} : { grow: (es: EncSim, payload: string) => grow(es, payload) }) },
  };
  const defining = { ...game.rules.mechanics.defining, endTurn };
  return { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining } } };
}

/**
 * A rules change, emulated here without touching the game: the Fell's lamp-free in the Noon Hall too. After each Work a
 * Lampstone built on the course moves off it and keeps shining beside it (work.ts does this on the Fell only), so a light
 * costs a block for the Work it is laid in, not for the fight.
 */
export function hallFree(game: Game): Game {
  const d = game.rules.mechanics.defining;
  const end = d.hooks?.turnEnd;
  if (end === undefined) throw new Error("the course has no turnEnd hook");
  const hooks = {
    ...d.hooks,
    turnEnd: (es: EncSim, st: never, e: never) => {
      end(es, st, e);
      const c = st as unknown as CourseState;
      if (c.place !== "hall") return;
      for (const b of c.built) {
        const data = courseData(game, b.card);
        if (b.at >= 0 && data?.kind === "stands" && data.wall === undefined && holdsLight(data)) {
          b.at = -1;
          b.width = 0;
        }
      }
      c.built.sort((x, y) => x.at - y.at);
    },
  };
  const defining = { ...d, hooks } as typeof d;
  return { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining } } };
}

/** A hidden intent stands on the board now (one the screen does not show). */
function anyHidden(game: Game, state: GameState): boolean {
  if (state.screen.screen !== "encounter") return false;
  const es = encSim({ game, state, log: quiet });
  return es.enc.enemies.some((e) => e.intent !== null && intentHidden(es, e.uid as EnemyUid));
}

/**
 * The hedging player: on a turn with a hidden intent, the best row of each of K public samples, each row valued on all K
 * samples by the reference leaf (Wren's health after the foes' turn and the course's value), the best mean taken.
 * Anywhere else it is the reference player.
 */
class HedgeBot implements Bot {
  readonly name = "hedge";
  private readonly inner: Bot;
  private readonly game: Game;
  private readonly params: T2Params;
  constructor(game: Game, params: T2Params) {
    this.game = game;
    this.params = params;
    this.inner = makeBot(game, { bot: "t2" });
  }
  reset(): void {
    this.inner.reset();
  }
  decide(obs: Observation, model: PublicModel): Decision {
    const s0 = model.sample(0);
    if (obs.screen.view !== "encounter" || s0.screen.screen !== "encounter" || s0.screen.enc.pending !== null || !anyHidden(this.game, s0)) return this.inner.decide(obs, model);
    const w = this.params.weights;
    const counter = { steps: 0 };
    const samples = Array.from({ length: HEDGE_SAMPLES }, (_, k) => model.sample(k));
    const ctxs = samples.map((s) => rootContext(this.game, s, this.params, counter));
    const rows = [...new Set(samples.map((s, k) => leafValue(this.game, s, w, counter, false, ctxs[k], this.params.beam).payload))];
    let best = rows[0]!;
    let top = -Infinity;
    for (const p of rows) {
      let v = 0;
      samples.forEach((s, k) => {
        const leaf = simOf(this.game, s);
        endTurnThroughEnemyTurn(leaf, p);
        v += evaluate(leaf, w, ctxs[k]);
      });
      if (v > top + 1e-9) {
        top = v;
        best = p;
      }
    }
    const key = `endTurn:${best}`;
    if (!obs.legal.some((l) => l.key === key)) return this.inner.decide(obs, model);
    return { key: key as Decision["key"], steps: counter.steps, search: null };
  }
}

/** A fight's first state (players/record.ts `fightStart`, with run flags): the deck at its tiers, Hard's junk after it. */
function fightStart(game: Game, caseId: CaseId, deck: readonly { card: CardId; tier: number }[], hp: number, maxHp: number, fightSeed: number, difficulty: Difficulty, flags: readonly string[], carried: GameState["run"]["mech"] | null = null): GameState {
  const run = initialRun(game, { seed: seed(fightSeed), difficulty, forced: {}, deck: [], hp, gold: 0, relics: [], flags: flags as never[] });
  for (const c of deck) createCard(run, c.card, c.tier, "run", "start");
  if (difficulty === "hard") createCard(run, game.content.hardJunk, 0, "run", "start");
  const def = caseDef(game.content, caseId);
  run.act = def.act;
  run.maxHp = maxHp;
  run.hp = hp;
  const mech = carried ?? initRunMech(game, run);
  if (mech !== undefined) run.mech = mech;
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  const sim = { game, state, log: quiet };
  startEncounter(sim, { caseId, soured: false, street: def.street ? { act: run.act, day: 2 } : null });
  finishEndedEncounters(sim);
  return state;
}

type Seat = { readonly arm: Arm; readonly game: Game; readonly botGame: Game; readonly bot: Bot; readonly model: (g: Game, s: GameState) => PublicModel };

function seats(base: Game, arms: readonly Arm[]): Seat[] {
  const params = botOptions({ bot: "t2" }).t2;
  const shown = shownGame(base);
  const dead = applySets(base, { "tuning.mech.course.dead": [kindId("lamp")] }, "lamp never laid");
  const lighter = mustLight(base);
  const freed = hallFree(base);
  const unread = applySets(base, { "tuning.mech.course.fellDark": "unread" }, "the Fell's dark only hides");
  return arms.map((arm): Seat => {
    switch (arm) {
      case "asis":
      case "brace":
        return { arm, game: base, botGame: base, bot: makeBot(base, { bot: "t2" }), model: publicModel };
      case "shown":
        return { arm, game: base, botGame: shown, bot: makeBot(shown, { bot: "t2" }), model: publicModel };
      case "forget":
        return { arm, game: base, botGame: base, bot: makeBot(base, { bot: "t2" }), model: forgetfulModel };
      case "hedge":
        return { arm, game: base, botGame: base, bot: new HedgeBot(base, params), model: publicModel };
      case "lampdead":
        return { arm, game: dead, botGame: dead, bot: makeBot(dead, { bot: "t2" }), model: publicModel };
      case "lampfirst":
        return { arm, game: base, botGame: lighter, bot: makeBot(lighter, { bot: "t2" }), model: publicModel };
      case "forgetlamp":
        return { arm, game: base, botGame: lighter, bot: makeBot(lighter, { bot: "t2" }), model: forgetfulModel };
      case "hallfree":
        return { arm, game: freed, botGame: freed, bot: makeBot(freed, { bot: "t2" }), model: publicModel };
      case "forgethallfree":
        return { arm, game: freed, botGame: freed, bot: makeBot(freed, { bot: "t2" }), model: forgetfulModel };
      case "nostrike":
        return { arm, game: unread, botGame: unread, bot: makeBot(unread, { bot: "t2" }), model: publicModel };
    }
  });
}

/** The leaf's value (in Wren's health) and her health after the Work and the foes' turn, on the true state. */
function truth(game: Game, state: GameState, payload: string, params: T2Params): { hp: number; val: number } {
  const counter = { steps: 0 };
  const ctx = rootContext(game, state, params, counter);
  const leaf = simOf(game, state);
  endTurnThroughEnemyTurn(leaf, payload);
  return { hp: leaf.run.hp, val: evaluate(leaf, params.weights, ctx) / params.weights.hp };
}

function playFight(seat: Seat, start: GameState, unitOf: Unit, prober: Seat | null): FightOut {
  return playFightEnd(seat, start, unitOf, prober).out;
}

function playFightEnd(seat: Seat, start: GameState, unitOf: Unit, prober: Seat | null): { readonly out: FightOut; readonly end: GameState } {
  const t0 = performance.now();
  const params = botOptions({ bot: "t2" }).t2;
  const commits: (Commit & { probe: Probe | null })[] = [];
  seat.bot.reset();
  prober?.bot.reset();
  let state = start;
  const out = (won: boolean, capped: boolean, hpEnd: number, end: GameState = state) => ({
    out: { arm: seat.arm, ...unitOf, won, capped, hpStart: start.run.hp, hpEnd, turns: commits.length, commits, seconds: (performance.now() - t0) / 1000 } satisfies FightOut,
    end,
  });
  for (let i = 0; i < DECISION_CAP; i++) {
    if (state.screen.screen !== "encounter") return out(state.run.hp > 0, false, state.run.hp);
    const enc = state.screen.enc;
    if (enc.outcome !== null) return out(enc.outcome === "victory", false, enc.outcome === "victory" ? state.run.hp : 0);
    if (enc.turn > TURN_CAP) return out(false, true, 0);
    const d = seat.bot.decide(observe(seat.botGame, state), seat.model(seat.botGame, state));
    const legal = legalAction(seat.game, state, d.key);
    if (legal === null) throw new Error(`${seat.arm} chose ${d.key}, which is not legal`);
    if (legal.action.t === "endTurn" && enc.pending === null) {
      const rec = commitRecord(seat.game, state, legal.action.payload);
      let probe: Probe | null = null;
      if (prober !== null && rec.hiddenOnBoard > 0) {
        const pd = prober.bot.decide(observe(prober.botGame, state), prober.model(prober.botGame, state));
        const pl = legalAction(seat.game, state, pd.key);
        if (pl !== null && pl.action.t === "endTurn") {
          const a = truth(seat.game, state, legal.action.payload, params);
          const b = pl.action.payload === legal.action.payload ? a : truth(seat.game, state, pl.action.payload, params);
          probe = { differs: pl.action.payload !== legal.action.payload, hpAsis: a.hp, hpShown: b.hp, valAsis: a.val, valShown: b.val };
        }
      }
      commits.push({ ...rec, probe });
    }
    const r = step(seat.game, state, legal.action, { events: true });
    if (!r.ok) throw new Error(`${seat.arm}: a legal action was rejected (${d.key})`);
    // Health as the fight ended, before the case's own heal (players/record.ts reads it the same way).
    const ended = flat(r.events).find((x) => x.e === "encounterEnded") as { result?: string } | undefined;
    if (ended !== undefined) return out(ended.result === "victory", false, ended.result === "victory" ? hpAfterFight(flat(r.events), state.run.hp) : 0, r.state);
    state = r.state;
  }
  return out(false, true, 0);
}

const FELL_DECKS = ["starter", ...ARCHETYPES];
const KIT_WHOLE = [KIT.dew, KIT.song, KIT.colour, KIT.warmth];

function unitsFor(game: Game, seeds: readonly number[]): Unit[] {
  return seeds.flatMap((s) =>
    (["fell", "hall"] as const).flatMap((place) => fightsOf(game, place).flatMap((c) => (place === "fell" ? FELL_DECKS : ARCHETYPES).map((deck): Unit => ({ place, caseId: c.id, deck, seed: s })))),
  );
}

function playUnits(units: readonly Unit[], arms: readonly Arm[], difficulty: Difficulty): FightOut[] {
  const all = seats(pack, arms);
  const prober = seats(pack, ["shown"])[0]!;
  const out: FightOut[] = [];
  for (const u of units) {
    const fightSeed = mix(u.seed, mixString(u.caseId), mixString(u.deck));
    const last = caseDef(pack.content, u.caseId as CaseId).tier === "boss" && u.place === "hall";
    for (const seat of all) {
      let deck = deckFor(u.deck, u.place, 1);
      if (seat.arm === "brace") deck = swapped(deck, "lamp", "brace");
      const cards = deck.map((c) => ({ card: kindId(c.key), tier: c.tier }));
      const start = fightStart(seat.game, u.caseId as CaseId, cards, PLACE_HP[u.place], PLACE_HP[u.place], fightSeed, difficulty, last ? KIT_WHOLE : []);
      out.push(playFight(seat, start, u, seat.arm === "asis" ? prober : null));
    }
  }
  return out;
}

/**
 * The place's act in order (players/forks.ts `playUnit`'s act): health carried with a quarter of full health healed
 * between fights, the modules' run state carried, the forge's offers taken after each fight won, and the run's flags
 * carried, so the kit's pieces the Hall's fights give are held at its last fight (the forks' acts drop them). Each fight
 * is recorded with `act` set to the fight's place in the act; an act ends at its first fight lost.
 */
function playActs(units: readonly Unit[], arms: readonly Arm[], difficulty: Difficulty): FightOut[] {
  const all = seats(pack, arms);
  const prober = seats(pack, ["shown"])[0]!;
  const out: FightOut[] = [];
  for (const u of units) {
    for (const seat of all) {
      let deck = deckFor(u.deck, u.place, 1);
      if (seat.arm === "brace") deck = swapped(deck, "lamp", "brace");
      let cards: readonly { card: CardId; tier: number }[] = deck.map((c) => ({ card: kindId(c.key), tier: c.tier }));
      const maxHp = PLACE_HP[u.place];
      let hp = maxHp;
      let mech: GameState["run"]["mech"] | null = null;
      let flags: readonly string[] = [];
      let i = 0;
      for (const c of fightsOf(pack, u.place)) {
        const fightSeed = mix(u.seed, mixString(c.id), mixString(u.deck));
        const start = fightStart(seat.game, c.id, cards, hp, maxHp, fightSeed, difficulty, flags, mech);
        const r = playFightEnd(seat, start, { ...u, caseId: c.id }, seat.arm === "asis" ? prober : null);
        out.push({ ...r.out, act: i++ });
        if (!r.out.won) break;
        const after = forged(seat.game, r.end);
        cards = after.deck;
        mech = after.mech ?? null;
        flags = r.end.run.flags;
        hp = Math.min(maxHp, r.out.hpEnd + Math.round(maxHp / 4));
      }
    }
  }
  return out;
}

type Job = { readonly units: readonly Unit[]; readonly arms: readonly Arm[]; readonly difficulty: Difficulty; readonly acts: boolean };

if (!isMainThread && (workerData as { hidden?: Job } | null)?.hidden !== undefined) {
  const job = (workerData as { hidden: Job }).hidden;
  parentPort!.postMessage(job.acts ? playActs(job.units, job.arms, job.difficulty) : playUnits(job.units, job.arms, job.difficulty));
} else if (isMainThread && import.meta.main) {
  const { values } = parseArgs({ options: { from: { type: "string" }, to: { type: "string" }, workers: { type: "string" }, arms: { type: "string" }, out: { type: "string" }, regular: { type: "boolean" }, only: { type: "string" }, acts: { type: "boolean" } } });
  const from = Number(values.from ?? 0);
  const to = Number(values.to ?? 1);
  const workers = Math.max(1, Math.min(2, Number(values.workers ?? 1)));
  const arms = (values.arms ?? ARMS.join(",")).split(",") as Arm[];
  for (const a of arms) if (!ARMS.includes(a)) throw new Error(`no arm ${a}: ${ARMS.join(", ")}`);
  const difficulty: Difficulty = values.regular === true ? "regular" : "hard";
  const acts = values.acts === true;
  const seeds = seedsOf("dev", to - from, from);
  let units: Unit[] = acts
    ? seeds.flatMap((s) => (["fell", "hall"] as const).flatMap((place) => (place === "fell" ? FELL_DECKS : ARCHETYPES).map((deck): Unit => ({ place, caseId: "act", deck, seed: s }))))
    : unitsFor(pack, seeds);
  if (values.only !== undefined) {
    const only = new Set(values.only.split(","));
    units = units.filter((u) => only.has(u.caseId.replace("delve_fight_", "")) || only.has(u.place));
  }
  const t0 = performance.now();
  // Interleaved, so each thread meets every place and fight alike.
  const parts = Array.from({ length: workers }, (_, i) => units.filter((_u, j) => j % workers === i)).filter((p) => p.length > 0);
  const results = await withSlots(parts.length, () => Promise.all(
    parts.map(
      (part) =>
        new Promise<FightOut[]>((ok, no) => {
          const w = new Worker(new URL(import.meta.url), { workerData: { hidden: { units: part, arms, difficulty, acts } satisfies Job } });
          w.once("message", (m: FightOut[]) => ok(m));
          w.once("error", no);
          w.once("exit", (code) => (code === 0 ? undefined : no(new Error(`a thread exited ${code}`))));
        }),
    ),
  ), { what: "delve-balance hidden.ts" });
  const fights = results.flat();
  const seconds = (performance.now() - t0) / 1000;
  const meta = { seeds: { pool: "dev", from, to }, arms, difficulty, acts, units: units.length, fights: fights.length, workers: parts.length, seconds };
  console.log(JSON.stringify(meta));
  if (values.out !== undefined) writeFileSync(values.out, JSON.stringify({ ...meta, fights }));
}
