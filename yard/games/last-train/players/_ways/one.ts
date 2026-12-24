import { readFileSync } from "node:fs";
import { observe, step, legalAction } from "../../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../../packages/sim/src/index.ts";
import { fight } from "../../content/keys.ts";
import { loadPack } from "../forks.ts";
import { fightOfRun } from "../record.ts";
const game = await loadPack();
const kept = JSON.parse(readFileSync("games/last-train/players/_ways/trains/" + process.argv[2] + ".json", "utf8"));
const bot = makeBot(game, process.argv[3] === "strong" ? { bot: "t2", t2: { beam: 10, maxNodes: 120, chanceSamples: 3, chanceBeam: 3, chanceNodes: 12, distinct: true, maxSteps: Number(process.env["WAYS_S"] ?? 8000) } } : process.argv[3] === "lean" ? { bot: "t2", t2: { beam: 4, maxNodes: 30, chanceSamples: 1, chanceBeam: 2, chanceNodes: 4, distinct: true, maxSteps: Number(process.env["WAYS_S"] ?? 1500) } } : process.argv[3] === "quick" ? { bot: "t2", t2: { beam: 5, maxNodes: 30, chanceSamples: 1 } } : { bot: process.argv[3] as "t2" }); bot.reset();
let s = fightOfRun(game, kept, { fight: fight("a3_devil_moon"), hp: kept.run.hp, seed: 7098 });
let tob = 0, tb = 0, ts = 0, n = 0; const t0 = performance.now();
while (s.screen.screen === "encounter" && performance.now() - t0 < 150000) {
  let a = performance.now(); const o = observe(game, s); const m = publicModel(game, s); tob += performance.now() - a;
  a = performance.now(); const d = bot.decide(o, m); tb += performance.now() - a;
  a = performance.now(); const r = step(game, s, legalAction(game, s, d.key)!.action, { events: true }); ts += performance.now() - a; n++;
  if (!r.ok || s.run.hp <= 0) break; s = r.state;
}
console.log(process.argv[3], "decisions", n, "observe", Math.round(tob), "bot", Math.round(tb), "step", Math.round(ts), "hp", s.run.hp);
