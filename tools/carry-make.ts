// carry-make.ts OUT: states along runs played by a dawdling hand, with the build in YARD. carry-try.ts IN opens them with another.
import { writeFileSync } from "node:fs";
const Y = process.env.YARD + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const out: any[] = [];
for (let n = 1; n <= 40; n++) { let st: any = core.newRun(game, { seed: core.seed(n), difficulty: n % 2 ? "hard" : "regular" }); let x = n * 7919;
  for (let i = 0; i < 700; i++) { st = structuredClone(st); st.run.hp = st.run.maxHp; const L = core.legalActions(game, st); if (L.length === 0) break; const P = L.filter((l: any) => l.key.startsWith("play:")); const from = P.length ? P : L; x = (x * 1103515245 + 12345) % 2147483648; const r = core.step(game, st, from[Math.floor((x / 2147483648) * from.length)].action, { events: false }); if (!r.ok) break; st = r.state; if (i % 60 === 7) out.push({ n, i, act: st.run.act, s: st.screen.screen, at: st.screen.enc?.case?.id ?? st.screen.enc?.caseId ?? "", state: structuredClone(st) }); } }
writeFileSync(process.argv[2]!, JSON.stringify(out)); console.log(out.length, "states", [1, 2, 3].map((a) => out.filter((o) => o.act === a).length).join("/"));
