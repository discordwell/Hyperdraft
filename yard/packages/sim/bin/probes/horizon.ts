// Probe U0-3 (player-agents paper, 2026-12-21; learning design P1): one Act-1 card reward judged at two horizons. At
// every other Act-1 card reward of the bot's own runs (the 1st, 3rd, 5th), skip and the prior table's two best cards are
// each taken on the same K public samples, and the same bot plays on to the run's end. A rollout records the act-end
// label as the fit makes it (fit.ts `rollout`: the HP lost over the act's fights from here, a death counting the HP
// going in, and whether the run died in the act) and the run's result. One line a rollout; resumable.
//
//   node horizon.ts OUT FROM RUNS K -- <sim flags of the bot>

import { appendFileSync, existsSync, readFileSync } from "node:fs";
import type { Action, GameState } from "@yard/core";
import { actionKey, legalAction, newRun, observe, seed, step } from "@yard/core";
import type { Bot } from "../../src/index.ts";
import { applyOverrides, flat, hpAfterFight, loadGame, loadTable, makeBot, parseFlags, publicModel, scoreRunActions, seedsOf } from "../../src/index.ts";

const argv = process.argv.slice(2);
const [out, fromS, runsS, kS] = argv as [string, string, string, string];
const flags = parseFlags(argv.slice(argv.indexOf("--") + 1));
const game = applyOverrides(await loadGame(flags.game), flags.overrides);
const player = makeBot(game, flags.spec);
const roller = makeBot(game, flags.spec);
const prior = loadTable("prior");
const K = Number(kS);
const CAP = 40_000;

type Rollout = { readonly actLost: number; readonly actDied: boolean; readonly actEndHp: number | null; readonly result: string; readonly endAct: number };

/** Takes `first` on `start` and plays the run out with `bot`, reading the act's end as fit.ts `rollout` does. */
function playOut(start: GameState, first: Action, bot: Bot): Rollout {
  const act = start.run.act;
  let s = start;
  let action: Action | null = first;
  let lost = 0;
  let hpStart: number | null = s.screen.screen === "encounter" ? s.run.hp : null;
  let actEndHp: number | null = null;
  bot.reset();
  for (let i = 0; i < CAP && s.screen.screen !== "over"; i++) {
    if (action === null) {
      const key = bot.decide(observe(game, s), publicModel(game, s)).key;
      action = legalAction(game, s, key)?.action ?? null;
      if (action === null) throw new Error(`rollout chose ${key}, which is not legal`);
    }
    const r = step(game, s, action, { events: false });
    if (!r.ok) throw new Error(`rollout action ${action.t} was rejected`);
    const t = r.state;
    const lostRun = t.screen.screen === "over" && t.screen.result === "lost";
    if (s.run.act === act && hpStart !== null && (t.run.closed.length > s.run.closed.length || lostRun)) {
      const again = lostRun ? null : step(game, s, action, { events: true });
      const end = again === null || !again.ok ? 0 : hpAfterFight(flat(again.events), s.run.hp);
      lost += Math.max(0, hpStart - end);
      hpStart = null;
    }
    if (hpStart === null && t.screen.screen === "encounter") hpStart = t.run.hp;
    if (actEndHp === null && t.run.act !== act) actEndHp = t.run.hp;
    s = t;
    action = null;
  }
  const result = s.screen.screen === "over" ? s.screen.result : "capped";
  return { actLost: lost, actDied: actEndHp === null && result === "lost", actEndHp, result, endAct: s.run.act };
}

const keyOf = (sd: number, idx: number, option: string, k: number) => `${sd}/${idx}/${option}/${k}`;
const done = new Set(
  existsSync(out)
    ? readFileSync(out, "utf8").split("\n").filter((l) => l.trim() !== "").map((l) => { const r = JSON.parse(l) as { seed: number; idx: number; option: string; k: number }; return keyOf(r.seed, r.idx, r.option, r.k); })
    : [],
);

for (const sd of seedsOf(flags.pool, Number(runsS), Number(fromS))) {
  let state = newRun(game, { seed: seed(sd), difficulty: flags.difficulty });
  player.reset();
  let idx = 0;
  for (let i = 0; i < CAP && state.screen.screen !== "over" && state.run.act === 1; i++) {
    const obs = observe(game, state);
    const sc = obs.screen;
    if (sc.view === "reward" && sc.choice.choice === "card") {
      if (idx % 2 === 0) {
        const takes = scoreRunActions(game, obs, prior).filter((s) => s.legal.action.t === "takeCard").sort((a, b) => b.score - a.score).slice(0, 2);
        const skip = obs.legal.find((l) => l.action.t === "skipCard");
        const options = [...(skip === undefined ? [] : [skip]), ...takes.map((s) => s.legal)];
        const model = publicModel(game, state);
        for (let k = 0; k < K; k++) {
          for (const o of options) {
            if (done.has(keyOf(sd, idx, o.key, k))) continue;
            const t0 = performance.now();
            const r = playOut(model.sample(1000 + k), o.action, roller);
            appendFileSync(out, JSON.stringify({ seed: sd, idx, day: state.run.day, hp: state.run.hp, option: actionKey(o.action), k, ...r, seconds: (performance.now() - t0) / 1000 }) + "\n");
          }
        }
      }
      idx++;
    }
    const d = player.decide(obs, publicModel(game, state));
    const legal = legalAction(game, state, d.key);
    if (legal === null) throw new Error(`player chose ${d.key}`);
    const r = step(game, state, legal.action, { events: false });
    if (!r.ok) throw new Error("step refused");
    state = r.state;
  }
}
