// count.ts ROW CASE BOARDS N FROM : plays CASE on N boards of its act's bosses (or, BOARDS=decks, the 16 kept decks of its act), one short line each. Run in yard/; TRY switches the tried rule on. Label think:bosses.
import { readFileSync, appendFileSync } from "node:fs";
const Y = process.cwd(); const R: any = await import(Y + "/tools/level/_d/rooms.ts");
const C: any = await import(Y + "/packages/core/src/index.ts"); const { noir }: any = await import(Y + "/packages/content-noir/src/index.ts");
const { parseFlags }: any = await import(Y + "/packages/sim/src/cli.ts"); const { makeBot }: any = await import(Y + "/packages/sim/src/task.ts");
const ROWS: any = { quick: "--bot t2 --beam 5 --max-nodes 40 --samples 1 --habit-samples 1 --probes 1 --distinct 1 --max-steps 4000".split(" "), careful: "--bot p4 --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1 --max-steps 50000".split(" ") };
const [row, cs, file, n = "12", part = "0/1", secs = "270"] = process.argv.slice(2) as string[]; const T0 = Date.now(); const bot = makeBot(noir, parseFlags(ROWS[row!]).spec); const [k, of] = part.split("/").map(Number) as [number, number];
const flags = (process.env.FLAGS ?? "").split(",").filter(Boolean);
for (const c of cs!.split(",")) {
  const id = c === "the_ashworth_house" ? c + "_bell_candle" : c; const def = C.caseDef(noir.content, id); const kind = R.kindOf(id);
  const all = readFileSync(file === "decks" ? Y + "/tools/level/_d/decks.jsonl" : file!, "utf8").trim().split("\n").map((l) => JSON.parse(l)).map((b: any, i: number) => ({ ...b, name: b.name ?? `${b.s}/${i}` })).filter((b: any) => b.act === def.act && (file === "decks" ? (process.env.NAMES ? process.env.NAMES.split(",").includes(b.name) : !b.name.startsWith("dot")) : (kind === "boss" ? b.kind === "boss" || b.kind === "late" : b.kind === kind)));
  const N = Math.min(all.length, Number(n)); const own = Array.from({ length: N }, (_, j) => all[Math.floor(((j + 0.5) * all.length) / N)]); const sum: any[] = [];
  for (const [j, b] of own.entries()) {
    if (j % of !== k) continue; if ((Date.now() - T0) / 1000 > Number(secs)) { console.log("time is up at", c, j); break; }
    bot.reset(); if (process.env.PAPERS && !b.papered) { b.papered = true; for (let i = 0; i < Number(process.env.PAPERS); i++) { const u = 900 + i; b.run.deck[u] = { ...Object.values(b.run.deck as any)[0] as any, card: "signed_statement", tier: 0, uid: u }; } } const s = R.begun(b, c, Number(process.env.DEAL ?? 0)); for (const f of flags) s.run.flags[f] = true; 
    let o: any; try { o = R.play(s, bot).row; } catch (e) { console.log(c, b.name, "broke", String((e as Error).stack).slice(0, 300)); continue; }
    const ev: Record<string, number[]> = {}; for (const t of o.T) for (const e of t.ev) if (e[0] === "mech" || e[0] === "came" || (e[0] === "foe" && !/^(Diver|Torpedo|Patrolman)/.test(e[1]))) { const key = e[0] === "mech" ? `!${e[1]}${e[1] === "drowned" || e[1] === "stepsOut" ? e[2] : ""}` : e[0] === "came" ? `+${e[1]}` : ""; if (key) (ev[key] ??= []).push(t.t); }
    const papers = o.T.flatMap((t: any) => t.plays).filter((p: string) => p === "sign_it").length; const max = Math.max(...o.T.map((t: any) => t.ev.filter((e: any) => e[0] === "hurt").reduce((a: number, e: any) => a + e[2], 0)));
    sum.push(o); console.log(`${process.env.TRY ?? "-"} ${row} ${c} ${b.name} ${o.hp0}/${o.max} -> ${o.hp1}${o.lost ? " LOST" : ""} T${o.turns} worst ${max} hits ${o.T.map((t: any) => t.hits).join("/")} fills ${o.T.map((t: any) => t.filled.length).join("/")}${papers ? ` signed ${papers}` : ""} ${Object.entries(ev).map(([a, v]) => `${a}@${v.join(",")}`).join(" ")}`);
  }
  if (sum.length) console.log(`== ${process.env.TRY ?? "-"} ${row} ${c}: ${sum.length} fights, lost health ${(sum.reduce((a, o) => a + o.hp0 - o.hp1, 0) / sum.length).toFixed(1)}, turns ${(sum.reduce((a, o) => a + o.turns, 0) / sum.length).toFixed(1)}, fell ${sum.filter((o) => o.lost).length}, by turn ${[1, 2, 3, 4, 5, 6, 7, 8].map((t) => sum.filter((o) => o.turns === t).length).join(" ")}`);
}
