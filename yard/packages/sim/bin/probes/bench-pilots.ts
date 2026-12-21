// Probe U0-1 (player-agents paper, 2026-12-21): the trial pilot. Search probe S3's deck bench
// (hd-scratch/player-agents/probes/search/bench-noise.ts) with the pilot named on the command line, so each pilot values
// the same options of the same rewards on the same samples. One line a reward; resumable: rewards already in OUT are
// skipped.
//
//   node bench-pilots.ts OUT FROM RUNS PER_RUN K PILOT -- <sim flags of the player that reaches the rewards>
//
// PILOT: comma-separated beam=N, nodes=N, chance=N, eps=X (fallible within X of the best, salt 17) over T2's defaults;
// "full" is T2's defaults.

import { appendFileSync, existsSync, readFileSync } from "node:fs";
import type { CaseId, GameState } from "@yard/core";
import { actionKey, cloneState, createLog, finishEndedEncounters, kindPools, legalAction, newRun, observe, seed, startEncounter, step } from "@yard/core";
import type { BotOptions } from "../../src/index.ts";
import { BOT_DEFAULTS, SearchBot, T2_DEFAULTS, applyOverrides, foesLeft, loadGame, makeBot, parseFlags, publicModel, seedsOf } from "../../src/index.ts";

const argv = process.argv.slice(2);
const [out, fromS, runsS, perRunS, kS, pilotS] = argv as [string, string, string, string, string, string];
const flags = parseFlags(argv.slice(argv.indexOf("--") + 1));
const game = applyOverrides(await loadGame(flags.game), flags.overrides);
const player = makeBot(game, flags.spec);

function pilotOptions(spec: string): BotOptions {
  const t2 = { ...T2_DEFAULTS };
  let fallible: BotOptions["fallible"] = null;
  for (const part of spec === "full" ? [] : spec.split(",")) {
    const [k, v] = part.split("=") as [string, string];
    const n = Number(v);
    if (!Number.isFinite(n)) throw new Error(`pilot ${part}`);
    if (k === "beam") t2.beam = n;
    else if (k === "nodes") t2.maxNodes = n;
    else if (k === "chance") t2.chanceSamples = n;
    else if (k === "eps") fallible = { epsilon: n, salt: 17 };
    else throw new Error(`pilot ${part}`);
  }
  return { ...BOT_DEFAULTS, t2, fallible };
}

const pilot = new SearchBot(game, pilotOptions(pilotS));
const K = Number(kS);
const perRun = Number(perRunS);
const quiet = createLog(false);
const rules = game.content.map!;

function trials(act: number): { id: string; caseId: CaseId }[] {
  const a = (n: number) => game.content.acts.find((x) => x.act === n)!;
  const pools = [...kindPools(game, act as 1 | 2 | 3, rules).entries()];
  const plain = pools.find(([k]) => { const d = rules.kinds[k]!.does; return d.does === "fight" && d.tier === "normal"; })?.[1] ?? [];
  const hard = pools.find(([k]) => { const d = rules.kinds[k]!.does; return d.does === "fight" && d.tier === "elite"; })?.[1] ?? [];
  const out = [{ id: "boss", caseId: a(act).boss.fallback }, { id: "boss3", caseId: a(3).boss.fallback }];
  if (plain.length > 0) out.push({ id: "plain", caseId: plain[0]! });
  if (hard.length > 0) out.push({ id: "hard", caseId: hard[0]! });
  return out;
}

/** One fight from a copy of `state` at full health: won ? the health share left : -(the share of the foes' health standing). */
function fight(state: GameState, caseId: CaseId): number {
  const s = cloneState(state);
  s.run.hp = s.run.maxHp;
  const es = { game, state: s, log: quiet };
  startEncounter(es, { caseId, soured: false, street: null });
  finishEndedEncounters(es);
  pilot.reset();
  let cur = s;
  let last = s;
  for (let i = 0; i < 20000; i++) {
    if (cur.screen.screen !== "encounter" || cur.screen.enc.turn > 60) break;
    last = cur;
    const d = pilot.decide(observe(game, cur), publicModel(game, cur));
    const legal = legalAction(game, cur, d.key);
    if (legal === null) throw new Error(`pilot chose ${d.key}`);
    const r = step(game, cur, legal.action, { events: false });
    if (!r.ok) throw new Error("pilot step refused");
    cur = r.state;
  }
  const win = cur.screen.screen !== "encounter" && cur.run.lastEncounter?.result === "victory";
  return win ? cur.run.hp / cur.run.maxHp : -foesLeft(last);
}

const keyOf = (sd: number, act: number, day: number) => `${sd}/${act}/${day}`;
const done = new Set(
  existsSync(out)
    ? readFileSync(out, "utf8").split("\n").filter((l) => l.trim() !== "").map((l) => { const r = JSON.parse(l) as { seed: number; act: number; day: number }; return keyOf(r.seed, r.act, r.day); })
    : [],
);

for (const sd of seedsOf(flags.pool, Number(runsS), Number(fromS))) {
  let state = newRun(game, { seed: seed(sd), difficulty: flags.difficulty });
  player.reset();
  let seen = 0;
  for (let i = 0; i < 40000 && state.screen.screen !== "over" && seen < perRun; i++) {
    const obs = observe(game, state);
    const sc = obs.screen;
    if (sc.view === "reward" && sc.choice.choice === "card" && state.run.act <= 2) {
      seen++;
      if (!done.has(keyOf(sd, state.run.act, state.run.day))) {
        const t0 = performance.now();
        const model = publicModel(game, state);
        const ts = trials(state.run.act);
        const rows = obs.legal.map((l) => {
          const vals: Record<string, number[]> = Object.fromEntries(ts.map((t) => [t.id, [] as number[]]));
          for (let k = 0; k < K; k++) {
            const r = step(game, model.sample(7000 + k), l.action, { events: false });
            if (!r.ok) throw new Error("option refused");
            for (const t of ts) vals[t.id]!.push(fight(r.state, t.caseId));
          }
          return { key: actionKey(l.action), vals };
        });
        const choice = player.decide(obs, model).key;
        appendFileSync(out, JSON.stringify({ seed: sd, act: state.run.act, day: state.run.day, hp: state.run.hp, deck: Object.keys(state.run.deck).length, pilot: pilotS, choice, rows, seconds: (performance.now() - t0) / 1000 }) + "\n");
      }
    }
    const d = player.decide(obs, publicModel(game, state));
    const legal = legalAction(game, state, d.key);
    if (legal === null) throw new Error(`player chose ${d.key}`);
    const r = step(game, state, legal.action, { events: false });
    if (!r.ok) throw new Error("step refused");
    state = r.state;
  }
}
