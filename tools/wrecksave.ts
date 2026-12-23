// darksave.ts CHOICE OUT: a run standing at a dark-water choice, its lantern lit three fights in a row.
import { writeFileSync } from "node:fs";
const Y = (process.env.YARD || "~/Hyperdraft/yard") + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts"); const road = await import(Y + "games/mothlight/mechanics/road.ts"); const { choices } = await import(Y + "games/mothlight/content/road.ts");
const [, , id, out] = process.argv; const choice: any = id === "wreck" ? { act: Number(process.env.ACT ?? 1) } : choices.find((c: any) => c.id === id);
const wayTo = (stops: any[], stop: any): string[] => { const b = stops.find((s) => s.to.includes(stop.id)); return b === undefined ? [stop.id] : [...wayTo(stops, b), stop.id]; };
for (let n = 1; n < 300; n++) {
  let st: any = core.newRun(game, { seed: core.seed(n), difficulty: "hard" }); const a = core.legalActions(game, st)[0]; st = core.step(game, st, a.action).state; if (st.screen.screen !== "board") { const b = core.legalAction(game, st, "leaveRelic"); if (b) st = core.step(game, st, b.action).state; }
  st.run.act = choice.act; st.run.map = core.makeMap(game, st.run, choice.act); st.run.hp = 40; st.run.gold = 200; { const u = Object.keys(st.run.deck)[0]; if (process.env.RARE) st.run.deck[u] = { ...st.run.deck[u], card: process.env.RARE }; } st.run.mech = { ...st.run.mech, wick: { ...st.run.mech.wick, lit: 3, last: "lit" } };
  const stop = st.run.map.stops.find((s: any) => (id === "wreck" ? s.kind === "wreck" : road.choiceAt(st.run, s)?.id === id)); if (stop === undefined) continue;
  st.run.map = { ...st.run.map, at: stop.id, taken: wayTo(st.run.map.stops, stop) }; writeFileSync(out!, JSON.stringify(st)); const o = core.observe(game, st); console.log(n, o.screen.view, o.legal.map((l: any) => l.key).join(" ")); break; }
