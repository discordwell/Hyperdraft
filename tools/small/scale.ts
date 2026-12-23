// node scale.ts DIR "1,1.3,1.6" [i/n]: each ordinary fight of Acts 2 and 3 in the logs, played again by t2 with its foes' health times each number. One line a fight.
import { readdirSync, readFileSync } from "node:fs";
const Y = (process.env.YARD || process.env.HOME + "/w/cards/yard") + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts"); const sim = await import(Y + "packages/sim/src/index.ts");
const dir = process.argv[2]!, by = process.argv[3]!.split(",").map(Number), [i, n] = (process.argv[4] ?? "0/1").split("/").map(Number), tiers = (process.env.TIERS ?? "normal").split(",");
const starts: { k: string; st: any }[] = [];
for (const f of readdirSync(dir).sort()) { const L = readFileSync(dir + "/" + f, "utf8").trim().split("\n").map((x) => JSON.parse(x)); let st = core.newRun(game, { seed: core.seed(L[0].setup.seed), difficulty: process.env.DIFF ?? "hard" }); let inn = false;
  for (const l of L) { if (l.t !== "act") continue; const a = core.legalAction(game, st, l.key); if (!a) { console.log("BAD", f); break; } const r = core.step(game, st, a.action); if (!r.ok) break; st = r.state; const sc: any = st.screen;
    if (sc.screen !== "encounter") inn = false; else if (!inn) { inn = true; const c: any = game.content.cases[sc.enc.caseId]; if (tiers.includes(c.tier) && c.act >= Number(process.env.FROM ?? 2)) starts.push({ k: sc.enc.caseId, st }); } } }
const bot = sim.makeBot(game, sim.parseFlags(["--bot", "t2"]).spec);
starts.forEach(({ k, st }, at) => { if (at % n! !== i) return;
  for (const m of by) { let s = structuredClone(st); for (const e of s.screen.enc.enemies) { e.hp = Math.round(e.hp * m); e.maxHp = Math.round(e.maxHp * m); } const hp0 = s.run.hp; let turns = 1, acts = 0;
    while (s.screen.screen === "encounter" && turns < 25 && acts++ < 600) { const o = core.observe(game, s); const d = bot.decide(o, sim.publicModel(game, s)); if (d.key.startsWith("endTurn")) turns++; const r = core.step(game, s, core.legalAction(game, s, d.key).action); if (!r.ok) break; s = r.state; }
    console.log(JSON.stringify({ k, at, m, turns, lost: hp0 - Math.max(0, s.run.hp), died: s.run.hp <= 0 })); } });
