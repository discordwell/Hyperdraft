// why.ts <save> <turns>: at that turn, what the bot thinks of each end of the turn that is open to it.
import { readFileSync } from "node:fs";
import * as core from "../../../packages/core/src/index.ts";
import { noir } from "../../../packages/content-noir/src/index.ts";
import { parseFlags } from "../../../packages/sim/src/cli.ts";
import { publicModel } from "../../../packages/sim/src/model.ts";
import { makeBot } from "../../../packages/sim/src/task.ts";
type Any = any;
const { continueRetired, legalAction, legalActions, observe, step }: Any = core;
const bot: Any = makeBot(noir, parseFlags("--bot t2 --beam 5 --max-nodes 40 --samples 1 --habit-samples 1 --probes 1 --distinct 1 --max-steps 4000".split(" ") as Any).spec);
const saved = JSON.parse(readFileSync(process.argv[2]!, "utf8"));
let s: Any = continueRetired(noir, saved) ?? saved;
const until = Number(process.argv[3]);
while (s.screen.screen === "encounter" && s.screen.enc.turn < until) s = step(noir, s, legalAction(noir, s, bot.decide(observe(noir, s), publicModel(noir, s)).key).action, { events: false }).state;
const e = s.screen.enc;
console.log("turn", e.turn, "hand", e.piles.hand.map((h: Any) => `${h.uid}:${s.run.deck[h.uid].card}[${core.cardDef(noir.content, s.run.deck[h.uid].card).symbols}]`).join(" "), "placed", e.progress.beats[0].steps[0].placed);
for (const l of legalActions(noir, s)) { const r = step(noir, s, l.action, { events: false }); if (r.ok && r.state.screen.screen !== "encounter") console.log("closes:", l.key, r.state.run.lastEncounter?.result); }
const d: Any = bot.decide(observe(noir, s), publicModel(noir, s));
console.log(JSON.stringify(d, null, 1).slice(0, 2500));
