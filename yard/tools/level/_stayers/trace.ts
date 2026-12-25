import { readFileSync } from "node:fs";
import * as core from "../../../packages/core/src/index.ts";
import { noir } from "../../../packages/content-noir/src/index.ts";
import { parseFlags } from "../../../packages/sim/src/cli.ts";
import { publicModel } from "../../../packages/sim/src/model.ts";
import { makeBot } from "../../../packages/sim/src/task.ts";
type Any = any;
const { continueRetired, legalAction, observe, step }: Any = core;
const bot: Any = makeBot(noir, parseFlags("--bot t2 --beam 5 --max-nodes 40 --samples 1 --habit-samples 1 --probes 1 --distinct 1 --max-steps 4000".split(" ") as Any).spec);
const saved = JSON.parse(readFileSync(process.argv[2]!, "utf8"));
let s: Any = continueRetired(noir, saved) ?? saved;
if (process.argv[3] === "noopt") s.screen.enc.progress.optional = null;
const here = (x: Any): Any => (x.screen.screen === "encounter" && x.screen.enc.outcome === null ? x.screen.enc : null);
console.log("deck", Object.values(s.run.deck).map((c: Any) => c.card).join(" "));
for (let n = 0; n < 300 && here(s) !== null; n++) {
  const a = legalAction(noir, s, bot.decide(observe(noir, s), publicModel(noir, s)).key).action;
  const e = here(s);
  const name = (u: Any): string => s.run.deck[u]?.card ?? "?";
  if (a.t === "endTurn") console.log("T" + e.turn, "hp", s.run.hp, JSON.stringify(e.mech), "placed", e.progress.beats[0].steps[0].placed, "opt", e.progress.optional?.placed, e.enemies.map((x: Any) => x.enemy + x.hp).join(","), "end", (a.payload.match(/\d+/g) ?? []).map(name).join("+"), "| hand", e.piles.hand.map((h: Any) => name(h.uid)).join(" "));
  s = step(noir, s, a, { events: false }).state;
}
console.log("end", s.run.hp, s.run.gold);
