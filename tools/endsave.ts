// endsave.ts NAME ACT KIND [HP] [N]: states around a fight's end, in ~/moth-tools/states: NAME-go (on the chart before a stop of KIND: boss,
// hard, fight), NAME-kill (one action before it is won; the key is printed), NAME-pay (the page after). HP 1 makes NAME-die: one action before Pip falls.
import { writeFileSync } from "node:fs";
const Y = (process.env.YARD || "~/Hyperdraft/yard") + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const [, , name, act = "1", kind = "boss", hp = "50", from = "5"] = process.argv; const dir = `${process.env.HOME}/moth-tools/states/`;
for (let n = Number(from); n < 200; n++) {
  let st: any = core.newRun(game, { seed: core.seed(n), difficulty: "hard" }); const b = core.legalAction(game, st, "leaveRelic"); if (b) st = core.step(game, st, b.action).state;
  st.run.act = Number(act); st.run.map = core.makeMap(game, st.run, st.run.act); const stops = st.run.map.stops;
  if (n === Number(from)) console.log([...new Set(stops.map((s: any) => s.kind))].join(" "));
  const to = [...stops].reverse().find((s: any) => s.kind === kind); if (!to) continue;
  const way = (s: any): string[] => { const p = stops.find((x: any) => x.to.includes(s.id)); return p ? [...way(p), s.id] : [s.id]; };
  const at = stops.find((x: any) => x.to.includes(to.id)); st.run.map = { ...st.run.map, at: at.id, taken: way(at) }; st.run.day = at.row + 1; st.run.hp = Number(hp); st.run.gold = 120;
  const save = (what: string, s: any) => writeFileSync(`${dir}${name}-${what}.json`, JSON.stringify(s));
  save("go", st); const t = core.legalActions(game, st).find((l: any) => l.key.startsWith("travel") && l.key.includes(to.id)); if (!t) { console.log("no way", to.id); continue; }
  st = core.step(game, st, t.action).state; console.log(n, "travel", t.key, st.screen.screen, st.screen.enc?.caseId ?? "");
  if (st.screen.screen !== "encounter") continue; save("in", st);
  const die = Number(hp) === 1; let lost = false;
  for (let i = 0; i < 300 && st.screen.screen === "encounter"; i++) {
    const was = structuredClone(st); if (!die) { st.run.maxHp = 999; st.run.hp = 999; for (const e of st.screen.enc.enemies) { e.hp = Math.min(e.hp, 1); e.block = 0; } }
    const before = structuredClone(st); if (!die) { before.run.maxHp = 64; before.run.hp = 31; } const L = core.legalActions(game, st); const go = (die ? undefined : L.find((l: any) => /^play:\d+:e/.test(l.key)) ?? L.find((l: any) => l.key.startsWith("play:"))) ?? L.find((l: any) => l.key.startsWith("endTurn"));
    st = core.step(game, st, go.action).state; if (st.screen.result === "lost" && !die) { lost = true; break; } if (st.screen.screen !== "encounter") { save(die ? "die" : "kill", before); save("pay", st); console.log(die ? "die" : "kill", go.key, "->", st.screen.screen, core.observe(game, st).legal.map((l: any) => l.key).join(" ").slice(0, 200)); }
  }
  if (!lost) break;
}
