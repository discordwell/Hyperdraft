// saves.ts write <dir> : a run saved in the middle of each of the five cases, two turns in, on both settings.
// saves.ts open <dir>  : this build opens each, plays it on with nothing but END TURN and then a bot's hand, and says what stands there.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import * as core from "../../../packages/core/src/index.ts";
import { noir } from "../../../packages/content-noir/src/index.ts";
import { parseFlags } from "../../../packages/sim/src/cli.ts";
import { publicModel } from "../../../packages/sim/src/model.ts";
import { makeBot } from "../../../packages/sim/src/task.ts";
type Any = any;
const { SCHEMA, contentHash, continueRetired, createLog, finishEndedEncounters, legalAction, legalActions, observe, seed, startEncounter, step, caseDef }: Any = core;
const CASES = ["the_pot", "the_back_room_at_dunphys", "the_funhouse", "five_chairs", "around_the_block"];
const [mode, dir] = process.argv.slice(2) as string[];
const here = (s: Any): Any => (s.screen.screen === "encounter" && s.screen.enc.outcome === null ? s.screen.enc : null);
const boards = (f: string): Any[] => readFileSync(new URL(f, import.meta.url), "utf8").trim().split("\n").map((l) => JSON.parse(l));

if (mode === "write") {
  mkdirSync(dir!, { recursive: true });
  const act1 = boards("a1.boards"), act3 = boards("a23.boards").filter((b) => b.act === 3);
  for (const id of CASES) for (const difficulty of ["regular", "hard"]) {
    const def = caseDef(noir.content, id);
    const b = def.act === 1 ? act1[8] : act3[8];
    const run = structuredClone(b.run);
    run.seed = seed(77); run.lastEncounter = null; run.difficulty = difficulty; if (run.day > 9) run.day = 9;
    let s: Any = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
    const sim: Any = { game: noir, state: s, log: createLog(false) };
    startEncounter(sim, { caseId: id, soured: false, street: null }); finishEndedEncounters(sim); s = sim.state;
    for (let t = 0; t < 2 && here(s) !== null; t++) { const end = legalActions(noir, s).find((l: Any) => l.action.t === "endTurn"); s = step(noir, s, end.action, { events: false }).state; }
    if (here(s) === null) { console.log(id, difficulty, "is over already"); continue; }
    writeFileSync(`${dir}/${id}.${difficulty}.json`, JSON.stringify(s));
    console.log(id, difficulty, "turn", here(s).turn, "hp", s.run.hp, JSON.stringify(here(s).mech));
  }
} else {
  const bot: Any = makeBot(noir, parseFlags("--bot t2 --beam 5 --max-nodes 40 --samples 1 --habit-samples 1 --probes 1 --distinct 1 --max-steps 4000".split(" ") as Any).spec);
  for (const f of readdirSync(dir!).sort()) {
    const saved = JSON.parse(readFileSync(`${dir}/${f}`, "utf8"));
    const s0 = continueRetired(noir, saved) ?? (saved.contentHash === contentHash(noir.content) ? saved : null);
    if (s0 === null) { console.log(f, "REFUSED"); continue; }
    const o = observe(noir, s0).screen;
    const steps = o.beats.flatMap((x: Any) => x.steps).map((x: Any) => x.name).join(" / ");
    const now = JSON.stringify(here(s0).mech);
    bot.reset(); let s = s0, n = 0;
    for (; n < 1500 && here(s) !== null; n++) s = step(noir, s, legalAction(noir, s, bot.decide(observe(noir, s), publicModel(noir, s)).key).action, { events: false }).state;
    console.log(f, `opens on turn ${here(s0).turn} at ${s0.run.hp}`, now, `| ${steps} | optional ${o.optional?.name ?? "none"} |`, here(s) !== null ? "STANDS STILL" : `${s.run.lastEncounter?.result ?? s.screen.screen} at ${s.run.hp}, gold ${s0.run.gold} -> ${s.run.gold}`);
  }
}
