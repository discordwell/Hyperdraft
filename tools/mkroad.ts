// node mkroad.ts LOGDIR OUTDIR: a saved state at each kind of stop on the road (each dark choice, cove, wreck, shop, the end), from a set of runs.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
const Y = process.env.YARD + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts"); const [, , dir, out] = process.argv; mkdirSync(out!, { recursive: true }); const got = new Map<string, number>();
for (const f of readdirSync(dir!)) { const L = readFileSync(dir + "/" + f, "utf8").trim().split("\n").map((x) => JSON.parse(x)); let st = core.newRun(game, { seed: core.seed(L[0].setup.seed), difficulty: L[0].setup.difficulty });
  const save = (t: string) => { const n = got.get(t) ?? 0; got.set(t, n + 1); if (n === 0) writeFileSync(`${out}/${t}.json`, JSON.stringify(st)); };
  for (const l of L) { if (l.t !== "act") continue; const o = core.observe(game, st); if (o.screen.view !== "encounter") { const k = o.legal.map((x: any) => x.key).find((x: string) => /^(hub|act|do|mech|stop|dark)/.test(x)); save(`r-${o.screen.view}-${(k ?? "").replace(/[^a-z0-9_]+/gi, "_")}`); }
    const a = core.legalAction(game, st, l.key); if (!a) break; const r = core.step(game, st, a.action); if (!r.ok) break; st = r.state; }
  const e = core.observe(game, st).screen; save(`r-end-${e.view}-${(e as any).outcome ?? (e as any).won ?? ""}`); }
console.log([...got].map(([k, n]) => `${k} ${n}`).sort().join("\n"));
