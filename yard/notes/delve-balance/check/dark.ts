// The check's own paired run of the Noon Hall's dark (check.md). Whole runs by the strong player the page names
// (sim T2 at beam 60, ore priced 3 times, the forge raising Drive Home first, no card taken; Hard), on the CONFIRM pool.
// At the start of every Noon Hall fight before Stowe (fights 15 to 19) the run is forked and the fight is played to its
// end once per seat, from the same state; the run then goes on from the as-is seat's end. Each seat differs only in the
// player's view or in which rows it may search; the fight is always stepped under the game as built.
//
//   asis    the strong player as it is (it reads a cycling foe's next move from the moves it made)
//   shown   the same player shown every Hall intent: its own game's course says nothing is hidden in the Hall
//   forget  a player that does not count: a hidden cycling foe's move is drawn at random from its cycle in every sample
//   light   asis, held to rows that lay a light whenever a light is in hand and none stands (the light laid at once)
//
//   node notes/delve-balance/check/dark.ts --from 0 --runs 200 --workers 2 --out <file.jsonl>
//
// From yard/. Written for the check, from the core and sim APIs; it imports no reader's script.

import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { ActionId, EncSim, Game, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, effectiveAction, encSim, enemyDef, intentHidden, legalAction, newRun, observe, payloadsOf, seed, step } from "../../../packages/core/src/index.ts";
import type { PublicModel } from "../../../packages/sim/src/index.ts";
import { flat, hpAfterFight, makeBot, mix, publicModel, seedsOf, unit } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../../../games/delve/content/index.ts";
import { courseValue } from "../../../games/delve/mechanics/course/value.ts";
import type { CourseState } from "../../../games/delve/mechanics/types.ts";
import { COURSE } from "../../../games/delve/mechanics/types.ts";

type Seat = "asis" | "shown" | "forget" | "light";
const SEATS: readonly Seat[] = ["asis", "shown", "forget", "light"];
const FORGE = ["drive", "chisel", "mattock", "pick", "wall", "sledge", "fold", "dazzle", "brace"];
const quiet = createLog(false);
const kind = (card: string): string => card.replace(/^delve_/, "");
const courseOf = (es: EncSim): CourseState => es.enc.mech?.[COURSE] as unknown as CourseState;
const fightN = (s: GameState): number => (s.screen.screen === "encounter" ? Number(String(s.screen.enc.caseId).replace("delve_fight_", "")) : 0);

function withDefining(game: Game, patch: (d: Game["rules"]["mechanics"]["defining"]) => Game["rules"]["mechanics"]["defining"]): Game {
  return { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: patch(game.rules.mechanics.defining) } } };
}
/** The player's own game prices ore at 3 times the course's leaf price (the strong player's leaf). */
const ore3 = (g: Game): Game => withDefining(g, (d) => ({ ...d, value: (es: EncSim, st: unknown) => courseValue(es, st as CourseState, 3) }));
/** The player's own game in which the Noon Hall hides nothing (the Fell's dark, a rule with its own effects, is kept). */
const hallShown = (g: Game): Game =>
  withDefining(g, (d) => {
    const hides = d.intentHidden!;
    return { ...d, intentHidden: (es: EncSim, s: unknown, enemy: never) => ((s as CourseState).place === "hall" ? false : hides(es, s as never, enemy)) };
  });
const isLight = (g: Game, card: string): boolean => {
  const def = g.content.cards[card as never] as { mech?: { course?: { ops?: { op: string }[] } } } | undefined;
  return def?.mech?.course?.ops?.some((o) => o.op === "light") === true;
};
/** The player's own game whose rows must lay a light while one is in hand, none stands and the fight is not lit by the kit. */
const lightFirst = (g: Game): Game => {
  const p = payloadsOf(g);
  const needs = (es: EncSim): boolean => {
    const c = courseOf(es);
    if (c.place !== "hall" || c.litAlways || c.built.some((b) => isLight(g, b.card))) return false;
    return es.enc.piles.hand.some((h) => isLight(g, es.run.deck[h.uid as never]?.card ?? ""));
  };
  const keep = (es: EncSim, list: readonly string[]): readonly string[] => {
    if (!needs(es)) return list;
    const lit = list.filter((x) => p.cards(x).some((uid) => isLight(g, es.run.deck[uid as never]?.card ?? "")));
    return lit.length > 0 ? lit : list;
  };
  const endTurn = { ...p, menu: (es: EncSim) => keep(es, p.menu(es)), search: { ...p.search, seeds: (es: EncSim, all: never) => keep(es, p.search.seeds(es, all)) } };
  return withDefining(g, (d) => ({ ...d, endTurn }));
};
/** Samples in which every hidden cycling foe's move is redrawn at random from its cycle: the player does not count. */
function forgetModel(game: Game, truth: GameState): PublicModel {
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
        const pick = then.order[Math.floor(unit(mix(base.key, k, e.uid, 0xc4ec)) * then.order.length)]!;
        e.intent = { action: effectiveAction(es, { actor: "enemy", uid: e.uid }, pick as ActionId), hesitate: false };
      }
      return s;
    },
  };
}

type WorkRow = { turn: number; foes: number; hidden: number; lightHand: boolean; lightStands: boolean; lightLaid: boolean; lost: number };
type FightOut = { seat: Seat; fight: number; hp0: number; hp1: number; won: boolean; works: number; rows: WorkRow[] };
type RunOut = { seed: number; result: string; hall: FightOut[][] };

function seatsOf(): Record<Seat, { game: Game; bot: ReturnType<typeof makeBot>; model: (g: Game, s: GameState) => PublicModel }> {
  const mk = (g: Game) => makeBot(g, { bot: "t2", t2: { beam: 60 } } as never);
  const asis = ore3(pack);
  const shown = ore3(hallShown(pack));
  const light = ore3(lightFirst(pack));
  return {
    asis: { game: asis, bot: mk(asis), model: publicModel },
    shown: { game: shown, bot: mk(shown), model: publicModel },
    forget: { game: asis, bot: mk(asis), model: forgetModel },
    light: { game: light, bot: mk(light), model: publicModel },
  };
}

function forgeKey(s: GameState, keys: readonly string[]): string | null {
  const f = keys.filter((k) => k.startsWith("mech:course:raise:"));
  if (f.length === 0) return null;
  const rank = (k: string) => {
    const uid = Number(k.split(":").pop());
    const inst = s.run.deck[uid as never] as { card: string; tier: number };
    const i = FORGE.indexOf(kind(inst.card));
    return [i === -1 ? 1000 + keys.indexOf(k) : i, inst.tier, uid];
  };
  return [...f].sort((a, b) => {
    const x = rank(a), y = rank(b);
    return x[0]! - y[0]! || x[1]! - y[1]! || x[2]! - y[2]!;
  })[0]!;
}

/** Plays the fight now on screen to its end with one seat; returns the result and the state after it. */
function playFight(seat: ReturnType<typeof seatsOf>[Seat], name: Seat, start: GameState): { out: FightOut; state: GameState } {
  let state = cloneState(start);
  const fight = fightN(state);
  const hp0 = state.run.hp;
  const rows: WorkRow[] = [];
  let works = 0;
  for (let i = 0; i < 4000; i++) {
    if (state.screen.screen !== "encounter") break;
    if (works >= 60) return { out: { seat: name, fight, hp0, hp1: state.run.hp, won: false, works, rows }, state };
    const d = seat.bot.decide(observe(seat.game, state), seat.model(seat.game, state));
    const legal = legalAction(pack, state, d.key);
    if (legal === null) throw new Error(`${name}: ${d.key} not legal`);
    let rec: WorkRow | null = null;
    if (legal.action.t === "endTurn") {
      const es = encSim({ game: pack, state: cloneState(state), log: quiet });
      const c = courseOf(es);
      const p = payloadsOf(pack);
      const laid = p.cards((legal.action as { payload?: string }).payload ?? "").map((u) => es.run.deck[u as never]?.card ?? "");
      rec = {
        turn: (state.screen.screen === "encounter" ? (state.screen.enc as { turn: number }).turn : 0),
        foes: es.enc.enemies.length,
        hidden: es.enc.enemies.filter((e) => intentHidden(es, e.uid)).length,
        lightHand: es.enc.piles.hand.some((h) => isLight(pack, es.run.deck[h.uid as never]?.card ?? "")),
        lightStands: c.litAlways || c.built.some((b) => isLight(pack, b.card)),
        lightLaid: laid.some((x) => isLight(pack, x)),
        lost: 0,
      };
    }
    const hpB = state.run.hp;
    const r = step(pack, state, legal.action, { events: true });
    if (!r.ok) throw new Error(`${name}: ${d.key} refused`);
    const ev = flat(r.events);
    const ended = ev.find((e) => e.e === "encounterEnded") as { result?: string } | undefined;
    if (rec !== null) {
      works++;
      // Health lost in the Work and the foes' turn, read before any heal the fight's end gives (sim hpAfterFight).
      rec.lost = Math.max(0, hpB - hpAfterFight(ev, hpB));
      rows.push(rec);
    }
    state = r.state;
    if (ended !== undefined) {
      const won = ended.result === "victory";
      const hp1 = won ? hpB - rows.at(-1)!.lost : 0;
      return { out: { seat: name, fight, hp0, hp1, won, works, rows }, state };
    }
  }
  return { out: { seat: name, fight, hp0, hp1: state.run.hp, won: false, works, rows }, state };
}

function playRun(runSeed: number): RunOut {
  const seats = seatsOf();
  for (const s of SEATS) seats[s].bot.reset();
  let state = newRun(pack, { seed: seed(runSeed), difficulty: "hard" } as never);
  const hall: FightOut[][] = [];
  for (let i = 0; i < 20000; i++) {
    if (state.screen.screen === "over") break;
    const n = fightN(state);
    if (state.screen.screen === "encounter" && n >= 15 && n <= 19) {
      const outs: FightOut[] = [];
      let next: GameState | null = null;
      for (const s of SEATS) {
        const r = playFight(seats[s], s, state);
        outs.push(r.out);
        if (s === "asis") next = r.state;
      }
      hall.push(outs);
      if (outs[0]!.works >= 60) return { seed: runSeed, result: "stalled", hall };
      state = next!;
      continue;
    }
    let key: string;
    if (state.screen.screen === "encounter") {
      if (n === 0) throw new Error("encounter without a fight number");
      const a = seats.asis;
      key = a.bot.decide(observe(a.game, state), a.model(a.game, state)).key;
    } else {
      const obs = observe(pack, state);
      const keys = obs.legal.map((l) => l.key);
      const f = forgeKey(state, keys);
      if (f !== null) key = f;
      else if (obs.screen.view === "reward") key = "skipCard";
      else key = seats.asis.bot.decide(observe(seats.asis.game, state), publicModel(seats.asis.game, state)).key;
    }
    const legal = legalAction(pack, state, key);
    if (legal === null) throw new Error(`seed ${runSeed}: ${key} not legal`);
    const r = step(pack, state, legal.action, { events: false });
    if (!r.ok) throw new Error(`seed ${runSeed}: ${key} refused`);
    state = r.state;
  }
  const result = state.screen.screen === "over" ? (state.screen as { result: string }).result : "capped";
  return { seed: runSeed, result, hall };
}

if (!isMainThread && (workerData as { darkSeeds?: number[] } | null)?.darkSeeds !== undefined) {
  for (const s of (workerData as { darkSeeds: number[] }).darkSeeds) parentPort!.postMessage(playRun(s));
  parentPort!.postMessage(null);
} else if (isMainThread && import.meta.main) {
  const { values } = parseArgs({ options: { from: { type: "string", default: "0" }, runs: { type: "string", default: "10" }, workers: { type: "string", default: "2" }, out: { type: "string" }, pool: { type: "string", default: "confirm" } } });
  const seeds = seedsOf(values.pool as never, Number(values.runs), Number(values.from));
  const workers = Math.min(2, Math.max(1, Number(values.workers)));
  const t0 = performance.now();
  const rows: RunOut[] = [];
  const parts = Array.from({ length: workers }, (_, w) => seeds.filter((_, i) => i % workers === w));
  await Promise.all(parts.map((part) => new Promise<void>((res, rej) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { darkSeeds: part } });
    w.on("message", (m: RunOut | null) => (m === null ? (void w.terminate(), res()) : rows.push(m)));
    w.on("error", rej);
  })));
  rows.sort((a, b) => seeds.indexOf(a.seed) - seeds.indexOf(b.seed));
  writeFileSync(values.out!, rows.map((r) => JSON.stringify(r)).join("\n") + "\n");
  console.log(`${rows.length} runs, ${rows.filter((r) => r.result === "won").length} won, ${rows.reduce((a, r) => a + r.hall.length, 0)} Hall fights forked; ${((performance.now() - t0) / 1000).toFixed(1)} s on ${workers} threads`);
}
