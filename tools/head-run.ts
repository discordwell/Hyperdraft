// The run mouse-run.ts would play, without a page: node head-run.ts --seed N [--regular] --out DIR. Writes DIR/<seed>-act2.json, -act3.json (states to give mouse-run --save) and says how it ends.
import { mkdirSync, writeFileSync } from "node:fs";
const Y = (process.env.YARD || "~/Hyperdraft/yard") + "/"; const imp = (p: string) => import(Y + p);
const { loadShellClient } = await imp("packages/shell/node/load.ts"); const { gameRefOf, loadGame, makeBot, parseFlags } = await imp("packages/sim/src/index.ts");
const { enginePlayer } = await imp("loops/player.ts"); const { loopGame } = await imp("loops/steps.ts");
const arg = (n: string, d: string) => { const i = process.argv.indexOf(n); return i < 0 ? d : process.argv[i + 1]!; };
const m = loopGame(["--game", "mothlight"]); const seed = Number(arg("--seed", "1")), out = arg("--out", "/tmp/head"); mkdirSync(out, { recursive: true });
const client = await loadShellClient(m) as any; const e = client.engine; const pack = await loadGame(gameRefOf(m)); const player = enginePlayer(e, pack, makeBot(pack, parseFlags(["--skill", arg("--skill", "expert"), "--game", m.id]).spec));
let s = e.newRun({ seed, difficulty: process.argv.includes("--regular") ? "regular" : "hard", variant: null }, e.profiles.fresh), n = 0, act = 1, result = "no end"; const at: string[] = [];
run: while (n < 1500) for (const key of player.next(s)) { const r = e.step(s, key); if (!r.ok) throw new Error("refused " + key); s = r.state; n++; const o = e.observe(s); const ended = e.ended(r.log); if (ended !== null) { result = ended; break run; }
  if (o.run.act !== act) { act = o.run.act; at.push(`act ${act} at ${n}`); writeFileSync(`${out}/${seed}-act${act}.json`, JSON.stringify(s)); } }
console.log(`seed ${seed}: ${result} after ${n} actions (${at.join(", ")}), hp ${e.observe(s).run.hp}`);
