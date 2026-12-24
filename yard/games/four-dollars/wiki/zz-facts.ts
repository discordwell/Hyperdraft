import { bossesOf, casesOfBoss, midpointsOf, casesOfLead } from "../../../packages/core/src/run/deal.ts";
import { dealFor, seed, buildExampleState, observe } from "../../../packages/core/src/index.ts";
import { noir } from "../../../packages/content-noir/src/index.ts";
const C: any = noir.content;
for (const a of C.acts) {
  console.log("ACT", a.act, "days", C.callers.days, "opensOn", a.opensOn);
  console.log(" bosses", bossesOf(a).map((b) => casesOfBoss(b)).join(" | "));
  console.log(" midpoints", midpointsOf(a).map((l) => `${l}=>${casesOfLead(noir, l)}`).join(" | "));
  console.log(" elites", a.elites.length, "pool", a.pool.length);
}
console.log("boss-tier cases by act", Object.values(C.cases).filter((c: any) => c.tier === "boss").map((c: any) => `${c.act}:${c.id}`).join(" "));
const n = 2000, mid: any = {}, boss: any = {}, first: any = {};
for (let i = 1; i <= n; i++) { const d = dealFor(noir, { seed: seed(i), difficulty: "hard" } as never)!; for (const a of [1, 2, 3] as const) { const p: any = d.places[a]; const c = (o: any, k: string) => { o[k] = (o[k] ?? 0) + 1; }; c(mid, `${a}:${p.midpoint}`); c(boss, `${a}:${p.boss}`); for (const x of p.callers.slice(0, 2)) c(first, `${a}:${x}`); } }
console.log(mid, boss, first);
const flag = (id: string, f: string[]) => { const s = buildExampleState(noir, { case: id, difficulty: "hard", act: 3, hp: 70, gold: 0, deck: [], relics: [], flags: f, shuffles: [], picks: [], enemies: {} } as never); const o: any = observe(noir, s).screen; return { steps: o.beats.flatMap((b: any) => b.steps.map((x: any) => `${x.name}:${x.placed}`)).join(","), who: o.enemies.map((e: any) => e.name).join(",") }; };
for (const f of ["felds_names", "tonic_bottle", "drowned_men", "sal_taken"]) for (const c of Object.values(C.cases) as any[]) { if (c.act !== 3) continue; try { const a = flag(c.id, []), b = flag(c.id, [f]); if (JSON.stringify(a) !== JSON.stringify(b)) console.log(f, c.id, c.tier, "\n   ", JSON.stringify(a), "\n   ", JSON.stringify(b)); } catch (e: any) { console.log(f, c.id, "ERR", e.message.slice(0, 100)); } }
