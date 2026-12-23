// whalesave.ts: states of the Whale's fight, in ~/moth-tools/states: wh-go (on the chart before it), wh-in (its first turn), wh-kill (one action before it falls and Pip goes inside), wh-heart (one action before the Heart falls).
import { writeFileSync } from "node:fs";
const Y = (process.env.YARD || "~/w/foes/yard") + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const dir = `${process.env.HOME}/moth-tools/states/`, save = (what: string, s: any) => writeFileSync(`${dir}wh-${what}.json`, JSON.stringify(s));
for (let n = 1; n < 300; n++) {
  let st: any = core.newRun(game, { seed: core.seed(n), difficulty: "hard" }); const b = core.legalAction(game, st, "leaveRelic"); if (b) st = core.step(game, st, b.action).state;
  st.run.act = 3; st.run.map = core.makeMap(game, st.run, 3); const stops = st.run.map.stops, to = [...stops].reverse().find((s: any) => s.kind === "last"); if (!to) continue;
  const way = (s: any): string[] => { const p = stops.find((x: any) => x.to.includes(s.id)); return p ? [...way(p), s.id] : [s.id]; };
  const at = stops.find((x: any) => x.to.includes(to.id)); st.run.map = { ...st.run.map, at: at.id, taken: way(at) }; st.run.day = at.row + 1; st.run.gold = 120;
  const go = st, t = core.legalActions(game, st).find((l: any) => l.key.startsWith("travel") && l.key.includes(to.id)); if (!t) continue;
  st = core.step(game, st, t.action).state; if (st.screen.screen !== "encounter" || !/whale/.test(st.screen.enc.caseId)) continue;
  save("go", go); save("in", st); console.log(n, st.screen.enc.caseId, st.screen.enc.enemies.map((e: any) => e.enemy + e.hp).join(" "));
  let inside = false, turns = 0;
  for (let i = 0; i < 400 && st.screen.screen === "encounter"; i++) {
    st.run.maxHp = 999; st.run.hp = 999; const es = st.screen.enc.enemies; const now = es.some((e: any) => /heart/.test(e.enemy)); if (now && !inside) { inside = true; save("inside", { ...structuredClone(st), run: { ...structuredClone(st.run), maxHp: 64, hp: 41 } }); console.log("inside at", i); }
    if (turns >= 2 || now) for (const e of es) { e.hp = Math.min(e.hp, 1); e.block = 0; }
    const L = core.legalActions(game, st), keys = L.map((l: any) => l.key);
    let key = turns < 2 && !now ? keys.find((k: string) => k.startsWith("endTurn")) : (now ? L.find((l: any) => { const m = /^play:\d+:(e\w+)/.exec(l.key); return m && /heart/.test(es.find((e: any) => e.id === m[1])?.enemy ?? ""); })?.key : undefined) ?? keys.find((k: string) => /^play:\d+:e/.test(k)) ?? keys.find((k: string) => k.startsWith("play:")) ?? keys.find((k: string) => k.startsWith("endTurn"));
    if (key!.startsWith("endTurn")) turns++;
    const before = structuredClone(st); before.run.maxHp = 64; before.run.hp = 41; st = core.step(game, st, core.legalAction(game, st, key).action).state;
    const after = st.screen.screen === "encounter" && st.screen.enc.enemies.some((e: any) => /heart/.test(e.enemy));
    if (after && !inside) { save("kill", before); console.log("kill", key); }
    if (st.screen.screen !== "encounter") { save("heart", before); console.log("heart", key, "->", st.screen.screen); }
  }
  break;
}
