// Lab script (one-tuning, 2026-12-08): whole runs of a candidate dial (games.ts) by one of the harness's players, with
// the elites' reward in one of five forms, reading what the tuning question needs inline (no run log replay).
//
//   node notes/one-tuning-lab/lab-runs.ts --dial xl --form two --skill expert [--hard] --runs N [--from K]
//        [--workers 3] --out FILE.json
//
// Forms of the elites' card rewards (BRIEF 5.19, "consistent double card rewards for elites ... a strong reward or maybe
// a larger pool of cards"):
//   two      as extra loose: the elite's own card reward (elite odds) and its take (a power first, then rares)
//   one      the take removed: the elite's own reward alone (content, games.ts)
//   rarer    the take alone: the elite's own reward is skipped by the loop, the take is chosen as the player chooses
//   wider    five shown, one taken: the own reward's three and the take's first two (its power and a rare), the player's
//            run policy ranking all five (the loop peeks the take on a copy of the state); the other screen is skipped
//   upgrade  the own reward and one upgrade, chosen as the player chooses at Study (applied by the loop as the
//            rewards end; no day is spent)
//
// Lab only. Threads come from the machine's worker lock (packages/lock), as every sim pool's do.

import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { appendFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { lease } from "../../packages/lock/src/index.ts";
import { legalAction, newRun, observe, seed as seedOf, step } from "../../packages/core/src/index.ts";
import type { Action, Difficulty, Game, GameEvent, GameState } from "../../packages/core/src/index.ts";
import { RUN_POLICY, SKILLS, flat, makeBot, parseFlags, publicModel, runChoice, seedsOf, splitFlags } from "../../packages/sim/src/index.ts";
import type { Bot, SkillName } from "../../packages/sim/src/index.ts";
import { dialGame } from "./games.ts";

export type Form = "two" | "one" | "rarer" | "wider" | "upgrade";
type Job = { readonly dial: string; readonly form: Form; readonly skill: string; readonly extra: string; readonly route?: "every" | "policy"; readonly difficulty: Difficulty; readonly seeds: readonly number[] };

export type FightRow = { case: string; tier: string; act: number; day: number; turns: number; lost: number; won: boolean; top: number; dealt: number; grit: number; gritT3: number; gritT6: number; hits: number; enemyHp: number; dutch: number; hitsBy: number[]; dealtTurns: number[]; gritBy: number[] };
export type RunRow = {
  seed: number;
  result: "won" | "lost" | "capped";
  act: number;
  day: number;
  hp: number;
  fights: FightRow[];
  /** Per act reached: HP the boss fight left (null when not won), elites fought, the deck and relics as the act ended. */
  acts: { act: number; bossLeft: number | null; elites: number; deck: string[]; relics: string[] }[];
  /** Cards taken at an elite's rewards, in order: [act, card id or null for a skip, the screen ("own", "take", "wider", "upgrade")]. */
  eliteCards: [number, string | null, string][];
  /** Each card screen after an elite: the act, whether it is the take, each option with the run policy's score, a skip's score. */
  eliteOffers: { act: number; take: boolean; options: [string, number][]; skip: number }[];
  /** The deck, relics and HP as each elite and boss fight starts. */
  snaps: { act: number; day: number; case: string; tier: string; hp: number; deck: string[]; relics: string[] }[];
  seconds: number;
};

const POWERS = ["bad_temper", "the_long_con", "dead_to_rights", "on_the_payroll", "airtight_case"];

function deckOf(s: GameState): string[] {
  return Object.values(s.run.deck)
    .filter((c) => c.lifetime === "run")
    .map((c) => `${c.card}${c.upgraded ? "+" : ""}`)
    .sort();
}

function clone(s: GameState): GameState {
  return structuredClone(s);
}

/** The best-scored card among the own reward's three and the take's first two, or null when skipping scores higher. */
function widerPick(game: Game, own: GameState, take: GameState, prefer: ReadonlySet<string>): { at: "own" | "take"; card: string } | null {
  const v = { archetype: null, omit: new Set<string>(), prefer: new Set(prefer) };
  const a = runChoice(game, observe(game, own), RUN_POLICY, v);
  const b = runChoice(game, observe(game, take), RUN_POLICY, v);
  const takeScreen = take.screen.screen === "reward" ? take.screen.queue[0] : undefined;
  const firstTwo = new Set(takeScreen !== undefined && takeScreen.choice === "card" ? takeScreen.options.slice(0, 2).map((o) => o.card as string) : []);
  let best: { at: "own" | "take"; card: string; score: number } | null = null;
  let skip = -Infinity;
  for (const s of a) {
    if (s.legal.action.t === "skipCard") skip = Math.max(skip, s.score);
    if (s.legal.action.t === "takeCard" && (best === null || s.score > best.score)) best = { at: "own", card: s.legal.action.card, score: s.score };
  }
  for (const s of b) {
    if (s.legal.action.t === "takeCard" && firstTwo.has(s.legal.action.card) && (best === null || s.score > best.score)) best = { at: "take", card: s.legal.action.card, score: s.score };
  }
  return best === null || best.score < skip ? null : { at: best.at, card: best.card };
}

const ELITE_LEADS = new Set(["a1_9_big_sal", "a1_10_twelve_dollars_and_a_watch", "a1_11_the_school_on_cable_street", "a2_5_the_deacons_furnace", "a2_6_pour_night", "a2_7_bennys_envelope", "a3_4_ashworths_mirrors", "a3_5_the_athenaeum_choir", "a3_6_every_death_in_harrow"]);

function playRun(game: Game, bot: Bot, runSeed: number, difficulty: Difficulty, form: Form, route: "every" | "policy" = "policy", prefer: ReadonlySet<string> = new Set()): RunRow {
  const t0 = performance.now();
  let state = newRun(game, { seed: seedOf(runSeed), difficulty });
  bot.reset();
  const fights: FightRow[] = [];
  const acts: RunRow["acts"] = [];
  const eliteCards: RunRow["eliteCards"] = [];
  const snaps: RunRow["snaps"] = [];
  const eliteOffers: RunRow["eliteOffers"] = [];
  const variant = { archetype: null, omit: new Set<string>(), prefer: new Set(prefer) };
  let f: (FightRow & { gritNow: number; turnNow: number; dealtBy: number[] }) | null = null;
  let elites = 0;
  let bossLeft: number | null = null;
  let lastTier = "normal";
  let widerPlan: { at: "own" | "take"; card: string } | null | undefined = undefined;
  let pendingUpgrade = false;
  const open = (s: GameState): void => {
    if (s.screen.screen !== "encounter") return;
    const enc = s.screen.enc;
    const tier = (game.content.cases[enc.caseId] as { tier: string }).tier;
    f = { case: enc.caseId, tier, act: s.run.act, day: s.run.day, turns: enc.turn, lost: s.run.hp, won: false, top: 0, dealt: 0, grit: 0, gritT3: 0, gritT6: 0, hits: 0, enemyHp: enc.enemies.reduce((t, e) => t + e.hp, 0), dutch: 0, hitsBy: [], dealtTurns: [], gritBy: [], gritNow: 0, turnNow: enc.turn, dealtBy: [] };
    if (tier === "elite") elites++;
    if (tier !== "normal") snaps.push({ act: s.run.act, day: s.run.day, case: enc.caseId, tier, hp: s.run.hp, deck: deckOf(s), relics: [...s.run.relics] });
    lastTier = tier;
  };
  open(state);
  let result: RunRow["result"] = "capped";
  for (let i = 0; i < 40_000; i++) {
    if (state.screen.screen === "over") {
      result = state.screen.result;
      break;
    }
    // The elites' reward forms, read on the reward screen after an elite.
    let key: string | null = null;
    const scr = state.screen;
    if (scr.screen === "reward" && lastTier === "elite" && scr.queue[0]?.choice === "card") {
      const q = scr.queue[0];
      const isTake = q.take === true;
      if (form === "rarer" && !isTake) key = "skipCard";
      if (form === "wider") {
        if (!isTake) {
          const peek = step(game, state, { t: "skipCard" } as Action, {});
          widerPlan = peek.ok && peek.state.screen.screen === "reward" && peek.state.screen.queue[0]?.choice === "card" ? widerPick(game, state, peek.state, prefer) : null;
          key = widerPlan !== null && widerPlan.at === "own" ? `takeCard:${widerPlan.card}` : "skipCard";
        } else {
          key = widerPlan !== undefined && widerPlan !== null && widerPlan.at === "take" ? `takeCard:${widerPlan.card}` : "skipCard";
          widerPlan = undefined;
        }
      }
    }
    const obs = observe(game, state);
    // "every": the owner's route, every elite, the first once Act 1's day 6 has come (his first was day 6), at half HP or
    // more; otherwise the player's own choice.
    if (key === null && route === "every" && scr.screen === "board" && (state.run.act > 1 || state.run.day >= 6) && state.run.hp * 2 >= state.run.maxHp) {
      const el = obs.legal.find((l) => l.action.t === "follow" && ELITE_LEADS.has(l.action.lead));
      if (el !== undefined) key = el.key;
    }
    let legal = key === null ? null : obs.legal.find((l) => l.key === key) ?? null;
    if (legal === null) {
      const d = bot.decide(obs, publicModel(game, state));
      legal = obs.legal.find((l) => l.key === d.key) ?? null;
      if (legal === null) {
        const la = legalAction(game, state, d.key);
        if (la === null) throw new Error(`${bot.name} chose ${d.key}, not legal`);
        legal = { key: d.key, action: la.action } as (typeof obs.legal)[number];
      }
    }
    const action = legal.action;
    if (scr.screen === "reward" && lastTier === "elite" && scr.queue[0]?.choice === "card") {
      const isTake = scr.queue[0].take === true;
      const ranked = runChoice(game, obs, RUN_POLICY, variant);
      eliteOffers.push({ act: state.run.act, take: isTake, options: ranked.filter((x) => x.legal.action.t === "takeCard").map((x) => [(x.legal.action as { card: string }).card, Math.round(x.score * 10) / 10] as [string, number]), skip: ranked.find((x) => x.legal.action.t === "skipCard")?.score ?? 0 });
      eliteCards.push([state.run.act, action.t === "takeCard" ? action.card : null, form === "wider" ? "wider" : isTake ? "take" : "own"]);
      if (form === "upgrade" && !isTake) pendingUpgrade = true;
    }
    const before = state;
    const r = step(game, state, action, { events: true });
    if (!r.ok) throw new Error(`step refused ${legal.key}`);
    state = r.state;
    const evs: GameEvent[] = flat(r.events);
    for (const e of evs) {
      if (f !== null) {
        const fr = f as FightRow & { gritNow: number; turnNow: number; dealtBy: number[] };
        if (e.e === "turnStarted") {
          fr.turnNow = e.turn;
          fr.gritBy[e.turn - 1] = fr.gritNow;
        }
        else if (e.e === "hp" && e.unit.unit === "enemy" && e.delta < 0) {
          fr.dealt -= e.delta;
          fr.dealtBy[fr.turnNow] = (fr.dealtBy[fr.turnNow] ?? 0) - e.delta;
        } else if (e.e === "hit" && e.target.unit === "enemy" && e.attack) {
          fr.hits++;
          fr.hitsBy[Math.max(1, fr.turnNow) - 1] = (fr.hitsBy[Math.max(1, fr.turnNow) - 1] ?? 0) + 1;
        }
        else if (e.e === "arrived") fr.enemyHp += e.hp;
        else if (e.e === "status" && e.unit.unit === "player" && e.status === "grit") {
          fr.gritNow = e.after;
          fr.grit = Math.max(fr.grit, e.after);
          fr.gritBy[Math.max(1, fr.turnNow) - 1] = Math.max(fr.gritBy[Math.max(1, fr.turnNow) - 1] ?? 0, e.after);
          if (fr.turnNow <= 3) fr.gritT3 = Math.max(fr.gritT3, e.after);
          if (fr.turnNow <= 6) fr.gritT6 = Math.max(fr.gritT6, e.after);
        } else if (e.e === "cardMoved" && e.from === "hand" && e.to === "resolving" && before.run.deck[e.card]?.card === "dutch_courage") fr.dutch++;
        else if (e.e === "encounterEnded") {
          fr.won = e.result === "victory";
          fr.turns = Math.max(fr.turnNow, e.turn);
          let hp = before.run.hp;
          for (const x of evs) if (x.e === "hp" && x.unit.unit === "player" && x.cause !== "heal") hp = x.after;
          fr.lost = fr.lost - (fr.won ? hp : 0);
          fr.top = Math.max(0, ...Array.from(fr.dealtBy, (x) => x ?? 0));
          fr.dealtTurns = Array.from(fr.dealtBy, (x) => x ?? 0).slice(1);
          fr.hitsBy = Array.from(fr.hitsBy, (x) => x ?? 0);
          fr.gritBy = Array.from(fr.gritBy, (x) => x ?? 0);
          if (fr.tier === "boss") bossLeft = fr.won ? hp : null;
          const { gritNow: _g, turnNow: _t, dealtBy: _d, ...row } = fr;
          fights.push(row);
          f = null;
        }
      }
      if (e.e === "encounterStarted") open(state);
      if (e.e === "actStarted") {
        // The step that starts the next act takes the last reward too: the deck is read after it.
        acts.push({ act: before.run.act, bossLeft, elites, deck: deckOf(state), relics: [...state.run.relics] });
        elites = 0;
        bossLeft = null;
      }
    }
    // "upgrade": one upgrade as the rewards end, chosen as the player chooses at Study.
    if (pendingUpgrade && state.screen.screen !== "reward" && state.screen.screen !== "encounter") {
      pendingUpgrade = false;
      const study = clone(state);
      study.screen = { screen: "study", left: 1 };
      const o = observe(game, study);
      if (o.legal.some((l) => l.action.t === "upgrade")) {
        const d = bot.decide(o, publicModel(game, study));
        const la = legalAction(game, study, d.key);
        if (la !== null && la.action.t === "upgrade") {
          const uid = la.action.card;
          const next = clone(state);
          const c = next.run.deck[uid]!;
          next.run.deck[uid] = { ...c, upgraded: true };
          state = next;
          eliteCards.push([state.run.act, `${c.card}+`, "upgrade"]);
        }
      }
    }
  }
  // A lost fight ends the run with no encounterEnded: it is kept here, as lost.
  if (f !== null) {
    const fr = f as FightRow & { gritNow: number; turnNow: number; dealtBy: number[] };
    fr.won = false;
    fr.turns = fr.turnNow;
    fr.top = Math.max(0, ...Array.from(fr.dealtBy, (x) => x ?? 0));
    fr.dealtTurns = Array.from(fr.dealtBy, (x) => x ?? 0).slice(1);
    fr.hitsBy = Array.from(fr.hitsBy, (x) => x ?? 0);
    fr.gritBy = Array.from(fr.gritBy, (x) => x ?? 0);
    const { gritNow: _g, turnNow: _t, dealtBy: _d, ...row } = fr;
    fights.push(row);
  }
  acts.push({ act: state.run.act, bossLeft, elites, deck: deckOf(state), relics: [...state.run.relics] });
  return { seed: runSeed, result, act: state.run.act, day: state.run.day, hp: state.run.hp, fights, acts, eliteCards, eliteOffers, snaps, seconds: (performance.now() - t0) / 1000 };
}

const bots = new Map<string, Bot>();
function runJob(job: Job): RunRow[] {
  const game = dialGame(job.dial, job.form === "one" || job.form === "upgrade" ? "one" : "two");
  const k = `${job.dial}|${job.form}|${job.skill}|${job.extra ?? ""}`;
  let bot = bots.get(k);
  const spec = parseFlags(splitFlags(`${SKILLS[job.skill as SkillName].flags} ${job.extra ?? ""}`.trim())).spec;
  if (bot === undefined) bots.set(k, (bot = makeBot(game, spec)));
  return job.seeds.map((s) => playRun(game, bot!, s, job.difficulty, job.form, job.route ?? "policy", new Set(spec.prefer ?? [])));
}

if (!isMainThread) {
  parentPort!.on("message", (job: Job & { index: number }) => {
    try {
      parentPort!.postMessage({ index: job.index, ok: true, rows: runJob(job) });
    } catch (e) {
      parentPort!.postMessage({ index: job.index, ok: false, error: e instanceof Error ? `${e.message}\n${e.stack}` : String(e) });
    }
  });
} else if (process.argv[1] !== undefined && fileURLToPath(import.meta.url) === process.argv[1]) {
  const argv = process.argv.slice(2);
  const flag = (n: string, d?: string): string => {
    const i = argv.indexOf(n);
    if (i < 0) {
      if (d === undefined) throw new Error(`${n} is needed`);
      return d;
    }
    return argv[i + 1]!;
  };
  const dial = flag("--dial", "xl");
  const form = flag("--form", "two") as Form;
  const skill = flag("--skill", "expert");
  // More sim flags on top of the skill's, e.g. "--prefer dead_to_rights --prefer method" (a forced line).
  const extra = flag("--extra", "");
  const route = flag("--route", "policy") as "every" | "policy";
  const difficulty: Difficulty = argv.includes("--hard") ? "hard" : "regular";
  const runs = Number(flag("--runs", "50"));
  const from = Number(flag("--from", "0"));
  const workers = Math.min(3, Number(flag("--workers", "3")));
  const out = flag("--out");
  const size = Number(flag("--task-size", "2"));
  const seeds = seedsOf("dev", runs, from);
  const jobs: Job[] = [];
  for (let i = 0; i < seeds.length; i += size) jobs.push({ dial, form, skill, extra, route, difficulty, seeds: seeds.slice(i, i + size) });
  const results: RunRow[][] = new Array(jobs.length);
  let next = 0;
  let done = 0;
  const t0 = performance.now();
  writeFileSync(`${out}.partial.jsonl`, `${JSON.stringify({ dial, form, route, skill: extra === "" ? skill : `${skill} ${extra}`, difficulty, from, runs })}\n`);
  await new Promise<void>((resolveAll, rejectAll) => {
    const threads: Worker[] = [];
    const l = lease(workers, {
      what: `lab one-tuning ${dial}/${form}/${skill}${extra === "" ? "" : " +"}`,
      onGrant: (added) => {
        for (let i = 0; i < added; i++) {
          const w = new Worker(fileURLToPath(import.meta.url));
          threads.push(w);
          const feed = (): void => {
            if ((l.excess > 0 && threads.length > 1) || next >= jobs.length) {
              threads.splice(threads.indexOf(w), 1);
              void w.terminate();
              l.give(1);
              return;
            }
            const index = next++;
            w.postMessage({ ...jobs[index]!, index });
          };
          w.on("message", (m: { index: number; ok: boolean; rows?: RunRow[]; error?: string }) => {
            if (!m.ok) {
              rejectAll(new Error(m.error));
              return;
            }
            results[m.index] = m.rows!;
            appendFileSync(`${out}.partial.jsonl`, m.rows!.map((r) => `${JSON.stringify(r)}\n`).join(""));
            done++;
            process.stderr.write(`\r${done}/${jobs.length} jobs`);
            if (done === jobs.length) {
              l.release();
              for (const t of threads) void t.terminate();
              resolveAll();
              return;
            }
            feed();
          });
          w.on("error", (e) => rejectAll(e));
          feed();
        }
      },
    });
  });
  const rows = results.flat();
  writeFileSync(out, JSON.stringify({ dial, form, skill: extra === "" ? skill : `${skill} ${extra}`, difficulty, from, runs, wall: (performance.now() - t0) / 1000, rows }));
  process.stderr.write(`\n${rows.length} runs, ${rows.filter((r) => r.result === "won").length} won, ${((performance.now() - t0) / 1000).toFixed(0)} s -> ${out}\n`);
  process.exit(0);
}

export { POWERS };
