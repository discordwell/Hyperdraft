// Whole runs, played by the careful player and kept as the keys pressed, so that a page or a test can be stood where any
// of them came to: its end, its last turn, its fourth morning.
//   node tools/level/keys.ts FROM N        prints a line a run: its seed, how it ended, its keys
// TRACE=1 says on the error output where each run is as it goes. DEAL=dot plays them the way that witness tells it. REGULAR=1 plays on Regular.
// LIGHT=1 looks ahead in the fights alone and takes the board as it comes: a tenth of the time, to lay one telling beside another.
// QUICK=1 is LIGHT with a narrower look, a minute a run: enough to count over forty (tools/acts). HABITS=1 lives between the
// fights as a person tends to, whichever of the three he fights as.

import type { Observation } from "../../packages/core/src/index.ts";
import { legalAction, newRun, observe, seed, step, withNamedTuning } from "../../packages/core/src/index.ts";
import { noir as pack } from "../../packages/content-noir/src/index.ts";
import { parseFlags } from "../../packages/sim/src/cli.ts";
import { publicModel } from "../../packages/sim/src/model.ts";
import { seedsOf } from "../../packages/sim/src/seeds.ts";
import { makeBot } from "../../packages/sim/src/task.ts";

const CAREFUL = "--bot p4 --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1 --max-steps 50000".split(" ");
const deal = process.env["DEAL"] ?? "";
const tuning = deal === "" ? {} : { tuning: `deal-${deal}` };
const game = deal === "" ? pack : withNamedTuning(pack, `deal-${deal}`);
const difficulty = process.env["REGULAR"] === "1" ? "regular" : "hard";
const [from, n] = process.argv.slice(2).map(Number) as [number, number];
/** Under Mrs. Abernathy: before a turn ends with cards the hatchet would take, play one that can be played, and else spend as many of them as the turn lets you. The bots do not know the hatchet, and a person sees it. */
function mindful(obs: Observation, key: string): string {
  if (!key.startsWith("endTurn:") || obs.screen.view !== "encounter" || obs.screen.goneAtEnd === undefined) return key;
  const spent = new Set(key.slice(8).split(",").filter(Boolean));
  const lost = obs.screen.goneAtEnd.map(String).filter((u) => !spent.has(u));
  if (lost.length === 0) return key;
  const keys = obs.legal.map((l) => l.key);
  const play = keys.find((k) => k.startsWith("play:") && lost.includes(k.split(":")[1]!));
  if (play !== undefined) return play;
  const more = keys.filter((k) => k.startsWith("endTurn:") && [...spent].every((u) => k.slice(8).split(",").includes(u)));
  return more.reduce((a, b) => (b.split(",").length > a.split(",").length ? b : a), key);
}

const LIGHT = ["--bot", "t2", "--max-steps", "50000"];
const QUICK = "--bot t2 --beam 5 --max-nodes 40 --samples 1 --habit-samples 1 --probes 1 --distinct 1 --max-steps 50000".split(" ");
const on = (flag: string): boolean => process.env[flag] === "1";
const row = `${on("QUICK") ? "quick" : on("LIGHT") ? "light" : "careful"}${on("HABITS") ? "-habits" : ""}`;
const bot = makeBot(game, parseFlags([...(on("QUICK") ? QUICK : on("LIGHT") ? LIGHT : CAREFUL), ...(on("HABITS") ? ["--habits", "full"] : [])]).spec);

for (const s of seedsOf("dev", n, from)) {
  let state = newRun(pack, { seed: seed(s), difficulty, ...tuning });
  bot.reset();
  const keys: string[] = [];
  const t0 = Date.now();
  while (state.screen.screen !== "over" && keys.length < 20000) {
    const obs = observe(game, state);
    const key = mindful(obs, bot.decide(obs, publicModel(game, state)).key);
    const r = step(game, state, legalAction(game, state, key)!.action, { events: false });
    if (!r.ok) throw new Error(`${s}: ${key} was refused`);
    keys.push(key);
    if (process.env["TRACE"] === "1" && (keys.length % 25 === 0 || state.run.day !== r.state.run.day)) console.error(s, keys.length, r.state.run.act, r.state.run.day, r.state.screen.screen, Math.round((Date.now() - t0) / 1000), key);
    state = r.state;
  }
  const { act, day, hp, maxHp, gold, relics, closed, byFists, deck } = state.run;
  const won = state.screen.screen === "over" && state.screen.result === "won";
  console.log(JSON.stringify({ row, deal, s, seed: seed(s), won, act, day, hp, maxHp, gold, relics: relics.length, cases: closed.length, byFists: byFists ?? 0, cards: Object.keys(deck).length, minutes: Math.round((Date.now() - t0) / 6000) / 10, last: state.run.lastEncounter?.case ?? null, coldOpen: state.run.coldOpen, keys }));
}
