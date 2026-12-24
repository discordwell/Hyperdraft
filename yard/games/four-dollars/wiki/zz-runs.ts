// Whole runs, every fight won by a sweep: which morning brings whom, and what comes back on the day it was said.
import { actionKey, contentHash, legalActions, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { noir as pack } from "../../../packages/content-noir/src/index.ts";
const SW = "test_sweep";
const sweep = { cost: 0, keywords: [], effect: [{ op: "damage", amount: 900, times: 1, target: { sel: "allEnemies" } }] };
const noir: any = { ...pack, content: { ...pack.content, cards: { ...pack.content.cards, [SW]: { id: SW, name: "Sweep", rarity: "common", archetype: "neutral", type: "attack", symbols: ["wild"], base: sweep, upgraded: sweep } } } };
let N = 0; const rnd = (() => { let a = 7; return () => (a = (a * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; })();
const at: any = {}, who: any = {}, door: any = {}, twice: string[] = [], back: any = {}, ends: any = {}, given: any = {}; const wrong: string[] = [];
const inc = (o: any, k: string) => { o[k] = (o[k] ?? 0) + 1; };
for (let i = 1; i <= Number(process.argv[2] ?? 20); i++) for (const difficulty of ["regular", "hard"]) {
  let s: any = newRun(noir, { seed: seed(i), difficulty, forced: {}, flags: [] } as never); N++;
  for (const c of Object.values(s.run.deck) as any[]) c.card = SW;
  const seen = new Set<string>(); const doors: Record<string, string[]> = {}; let k = 0;
  for (; k < 6000 && s.screen.screen !== "ended" && s.screen.screen !== "runOver"; k++) {
    const r = s.run; let ls = legalActions(noir, s) as any[]; if (ls.length === 0) break;
    if (s.screen.screen === "board") {
      const m = `${r.act}/${r.day}`; const o: any = observe(noir, s).screen;
      if (!seen.has(m)) { seen.add(m); r.hp = Math.floor(5 + rnd() * (r.maxHp - 5)); r.gold = Math.floor(rnd() * 400); inc(at, m); inc(who, `${m} ${o.caller ? "CALLER" : o.door ? "door" : "nobody"}`); if (o.door) { const a = (doors[r.act] ??= []); if (a.includes(o.door.name)) twice.push(`${i} ${m} ${o.door.name}`); a.push(o.door.name); inc(door, `${r.act} ${o.door.name}`); } ls = legalActions(noir, s) as any[]; }
      if (o.caller) { inc(back, `${o.caller.name}${o.caller.ways.length < 3 ? " (back)" : ""} a${r.act} d${r.day}`); }
      const a = ls[Math.floor(rnd() * ls.length)]!; const res: any = step(noir, s, a.action); if (!res.ok) throw new Error(res.rejected.reason); s = res.state; continue;
    }
    if (s.screen.screen === "encounter") { s.run.hp = s.run.maxHp; const pl = ls.filter((l) => l.action.t === "play"); const e = ls.filter((l) => l.action.t === "endTurn").sort((a, b) => b.key.length - a.key.length); const a = (k % 2 ? pl[0] : undefined) ?? e[0] ?? pl[0] ?? ls[0]; const res: any = step(noir, s, a.action); if (!res.ok) throw new Error(res.rejected.reason); s = res.state; continue; }
    const res: any = step(noir, s, ls[Math.floor(rnd() * ls.length)].action); if (!res.ok) throw new Error(res.rejected.reason); s = res.state;
  }
  inc(ends, `a${s.run.act} d${s.run.day} ${s.screen.screen}`);
}
console.log(N, "runs", ends); console.log(who); console.log(back); console.log(door); console.log("twice", twice);
