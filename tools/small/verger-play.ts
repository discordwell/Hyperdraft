// verger-play.ts STATE.json OUT.json [typed command]...: plays on from a saved fight in the text game's own words, and prints the page.
import { readFileSync, writeFileSync } from "node:fs";
const Y = process.env.YARD + "/"; const core = await import(Y + "packages/core/src/index.ts"); const pr = await import(Y + "packages/protocol/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const [inp, out, ...cmds] = process.argv.slice(2); let st = JSON.parse(readFileSync(inp!, "utf8"));
const show = () => { const t = pr.renderObservation(core.observe(game, st)); console.log(process.env.FULL ? t : t.split("\n").filter((l: string) => l.trim() !== "").slice(0, 60).join("\n")); };
if (cmds.length === 0) show();
for (let c of cmds) { const o = core.observe(game, st); if (c === "end") c = Object.values((o as any).endTurnNames ?? {})[0] as string ?? "end turn"; let r = pr.parseCommand(c, pr.actionNames(o), o, game); if (!r.ok) { const r2 = pr.parseCommand(c + " -> The Verger 1", pr.actionNames(o), o, game); if (r2.ok) r = r2; } if (!r.ok) { console.log("??", c, "->", r.error); break; }
  const before = o, s = core.step(game, st, r.legal.action); if (!s.ok) { console.log("rejected", s.rejected); break; } st = s.state; console.log(`> ${c}`); console.log("   " + pr.narrate(s.events, before, core.observe(game, st), { turns: "rule" }).join("\n   ")); if (st.screen.screen !== "encounter") break; }
if (cmds.length > 0) { console.log("-----"); if (st.screen.screen === "encounter") show(); else console.log("FIGHT OVER hp", st.run.hp); }
writeFileSync(out!, JSON.stringify(st));
