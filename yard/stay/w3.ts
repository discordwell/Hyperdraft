// w3.ts : how is each fight won with the Hat? the winning action, whether she landed, and what it paid
import { readFileSync } from "node:fs";
import { step, observe, legalAction } from "../packages/core/src/index.ts";
import { publicModel } from "../packages/sim/src/index.ts";
import { playerNamed } from "../games/only-skating/players/proof.ts";
import { open, inFight, turnOf, lost, game as G } from "./lib.ts";
import { runWith } from "./with.ts";
const [, , act, fights, n, verbose] = process.argv;
for (const d of readFileSync("stay/doors.jsonl", "utf8").trim().split("\n").map((l) => JSON.parse(l)).filter((d) => d.act === Number(act)).slice(0, Number(n))) for (const key of fights!.split(",")) {
  const bot: any = playerNamed("free"); bot.reset();
  let s: any; try { s = open(runWith(d.run, ["hat_on_the_ground"], [], ["long_ride_home", "strongbox", "finders_keepers"]), key, 0, G); } catch (e) { console.log(key, String(e).slice(0, 80)); continue; }
  const c0 = s.run.gold; let last = "", ev: any[] = [], c1 = 0;
  for (let i = 0; i < 1500 && inFight(s); i++) { const k = bot.decide(observe(G, s), publicModel(G, s)).key; last = `T${turnOf(s)} ${k}`; c1 = s.run.gold; const r: any = step(G, s, legalAction(G, s, k)!.action, { events: true }); s = r.state; ev = r.events; }
  const flat = JSON.stringify(ev); console.log(d.name, key, lost(s) ? "LOST" : "won", last, "coin at that step", s.run.gold - c1, "of the fight", s.run.gold - c0);
  if (verbose && !flat.includes("hat_on_the_ground")) console.log("   ", [...flat.matchAll(/"told":"([^"]*)"|"(?:e)":"(defeated|fled|left|gone)"[^}]*/g)].map((m) => m[1] ?? m[0]).join(" | ").slice(0, 700));
}
