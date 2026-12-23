// node first.ts DIR [lean=0]: which cards are played on the first turns that end a fight of Acts 2 and 3, against the first turns that do not; and the relics held.
import { readdirSync, readFileSync } from "node:fs";
const Y = (process.env.YARD || process.env.HOME + "/w/cards/yard") + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game: plain } = await import(Y + "games/mothlight/content/index.ts");
const [knob, at] = (process.argv[3] ?? "").split("="); const T: any = plain.content.tuning; const game: any = knob ? { ...plain, content: { ...plain.content, tuning: { ...T, mech: { ...T.mech, wick: { ...T.mech.wick, [knob]: Number(at) } } } } } : plain;
for (const f of readdirSync(process.argv[2]!)) { const L = readFileSync(process.argv[2] + "/" + f, "utf8").trim().split("\n").map((x) => JSON.parse(x)); let st = core.newRun(game, { seed: core.seed(L[0].setup.seed), difficulty: "hard" }); let cur: any = null;
  for (const l of L) { if (l.t !== "act") continue; const sc: any = st.screen; const a = core.legalAction(game, st, l.key); if (!a) { console.log("BAD", f); break; }
    if (sc.screen === "encounter" && cur === null) { const c: any = game.content.cases[sc.enc.caseId]; cur = { run: f.slice(2, 6), k: sc.enc.caseId.slice(5), act: c.act, tier: c.tier, hp: sc.enc.enemies.reduce((n: number, e: any) => n + e.hp, 0), flame: sc.enc.player.statuses.grit ?? 0, relics: st.run.relics.map((r: any) => String(r.relic ?? r.id ?? r).replace("moth_", "")), size: Object.keys(st.run.deck).length, plays: [], first: true, t1: false, deck: [...new Set(Object.values(st.run.deck).map((d: any) => d.card.replace("moth_", "")))] }; }
    if (cur?.first && a.action.t === "play") cur.plays.push(String(st.run.deck[a.action.card ?? a.action.uid]?.card ?? "firefly").replace("moth_", ""));
    if (cur && l.key.startsWith("endTurn")) cur.first = false;
    const r = core.step(game, st, a.action); if (!r.ok) break; st = r.state;
    if (cur && st.screen.screen !== "encounter") { cur.t1 = cur.first && st.run.hp > 0; if (cur.act > 1) console.log(JSON.stringify(cur)); cur = null; } } }
