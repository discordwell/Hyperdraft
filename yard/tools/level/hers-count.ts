// TRIAL (think:hers, 24 Dec 2026), never to land: the quick player from the kept decks of the text game, over some deals.
//   node tools/level/hers-count.ts BOARDS DECKS FIGHTS DEALS [dot|june|judge-birdsall]   one JSON line a fight; HERS=... trial rules
import { readFileSync } from "node:fs";
import * as C from "../../packages/core/src/index.ts";
import { gameForRun } from "../../packages/core/src/tunings.ts";
import { noir as base } from "../../packages/content-noir/src/index.ts";
import { parseFlags } from "../../packages/sim/src/cli.ts";
import { publicModel } from "../../packages/sim/src/model.ts";
import { makeBot } from "../../packages/sim/src/task.ts";
import { stayedTimes } from "../../packages/mechanics/src/case/hers-try.ts";

const [file, decks, fights, deals = "3", as = ""] = process.argv.slice(2) as string[];
const hash = (id: string): number => [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 1);
const boards = readFileSync(file!, "utf8").trim().split("\n").map((l) => JSON.parse(l));
const flags = "--bot t2 --beam 5 --max-nodes 40 --samples 1 --habit-samples 1 --probes 1 --distinct 1 --max-steps 4000".split(" ");
const until = Date.now() + 280000;
for (const id0 of fights!.split(",")) for (const d of decks!.split(",")) for (let n = 0; n < Number(deals); n++) {
  if (Date.now() > until) { console.log(JSON.stringify({ stopped: `${id0} ${d} ${n}` })); process.exit(0); }
  const b = boards.find((x) => x.name === d);
  const run = structuredClone(b.run); if (as !== "") run.tuning = `deal-${as}`;
  // along:UID, "one for the road" as it is being built: that card is in the first hand and costs nothing until it is used.
  const along = /(?:^|,)along:(\d+)/.exec(process.env["HERS"] ?? "")?.[1]; if (along !== undefined) run.along = Number(along);
  const noir = gameForRun(base, run); const id = id0 === "own" ? b.c : id0;
  if ((run.day as number) > 11) run.day = 11 as never; // the last day of the last act ends the run
  run.seed = C.seed((b.s * 7919 + b.day * 131 + hash(id) + n * 104729) >>> 0); run.lastEncounter = null; run.difficulty = process.env["REGULAR"] === "1" ? "regular" : "hard";
  let state: C.GameState = { schema: C.SCHEMA, contentHash: C.contentHash(noir.content), run, screen: { screen: "board" } } as never;
  const sim = { game: noir, state, log: C.createLog(false) } as never; const def = C.caseDef(noir.content, id);
  C.startEncounter(sim, { caseId: def.id, soured: false, street: def.street ? { act: run.act, day: run.day } : null } as never); C.finishEndedEncounters(sim);
  const bot = makeBot(noir, parseFlags(flags as never).spec);
  const hp0 = run.hp; let hp = hp0, turns = 1, moves = 0, lostSyms = 0, laid: number[] = [], plays = 0, staged = 0, times = 0;
  for (let i = 0; i < 4000 && state.screen.screen === "encounter"; i++) {
    const { enc } = state.screen as never as { enc: C.EncounterState }; turns = enc.turn;
    const a = C.legalAction(noir, state, bot.decide(C.observe(noir, state), publicModel(noir, state)).key)!.action;
    if (a.t === "play") plays++;
    if (a.t === "endTurn") laid.push(((a as { payload: string }).payload.match(/[0-9]+/g) ?? []).length);
    times = Math.max(times, stayedTimes({ enc } as never));
    const r = C.step(noir, state, a, { events: true }); if (!r.ok) throw new Error("rejected");
    const walk = (xs: readonly unknown[], acting: boolean): void => { for (const x of xs as { block?: string; children?: unknown[]; e?: string; n?: number; delta?: number; unit?: { unit: string } }[]) {
      if (x.children !== undefined) { if (x.block === "enemyAct" && x.children.length > 0) moves++; walk(x.children, x.block === "enemyAct"); continue; }
      if (x.e === "symbolsLost") lostSyms += x.n ?? 1;
      if (acting && (x.e === "rewritten" || x.e === "unplaced" || x.e === "cardGained" || x.e === "statusApplied")) staged++;
      if (x.e === "hp" && x.unit!.unit === "player") hp += x.delta!;
      if (x.e === "hp" && x.unit!.unit === "player" && hp > (run.maxHp as number)) hp = run.maxHp;
    } };
    walk(r.events, false); state = r.state;
  }
  const lost = state.screen.screen === "over";
  console.log(JSON.stringify({ c: id, d, n, turns, hp0, hp1: lost ? 0 : hp, lost, moves, staged, lostSyms, laid, plays, times }));
}
