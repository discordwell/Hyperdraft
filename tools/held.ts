// held.ts DIR...: by what a run held at its end: how many held it, and how many of those won. Lanterns first, then relics, then cards; and how often each was offered and taken.
import { readdirSync, readFileSync } from "node:fs"; const Y = process.env.YARD + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const H = new Map<string, [number, number]>(), T = new Map<string, [number, number]>(); let n = 0, won = 0, bad = 0;
for (const dir of process.argv.slice(2)) for (const f of readdirSync(dir)) { const L = readFileSync(dir + "/" + f, "utf8").trim().split("\n").map((x) => JSON.parse(x)); let st: any = core.newRun(game, { seed: core.seed(L[0].setup.seed), difficulty: L[0].setup.difficulty }); let ok = true;
  for (const l of L) { if (l.t !== "act") continue; const legal = core.observe(game, st).legal; const a = legal.find((x: any) => x.key === l.key); if (!a) { ok = false; break; }
    if (st.screen.screen === "reward") for (const x of legal) if (x.key.startsWith("takeCard:")) { const c = x.key.split(":")[1]; const t = T.get(c) ?? [0, 0]; t[0]++; if (x.key === l.key) t[1]++; T.set(c, t); }
    st = core.step(game, st, a.action).state; }
  if (!ok || st.screen.screen !== "over") { bad++; continue; } n++; const w = st.run.hp > 0 ? 1 : 0; won += w;
  for (const id of new Set([...st.run.relics, ...Object.values(st.run.deck).map((c: any) => c.card)] as string[])) { const h = H.get(id) ?? [0, 0]; h[0]++; h[1] += w; H.set(id, h); } }
console.log(`${won} of ${n} won, ${bad} unread`); const row = ([id, [a, b]]: any) => { const t = T.get(id); return `${(game.content.relics[id] ?? game.content.cards[id]).name.padEnd(22)} ${b}/${a} ${Math.round((100 * b) / a)}%${t ? `  taken ${t[1]} of ${t[0]}` : ""}`; };
const show = (title: string, keep: (id: string) => boolean, least = 1) => console.log(title + "\n" + [...H].filter(([id, h]) => keep(id) && h[0] >= least).sort((a, b) => b[1][1] / b[1][0] - a[1][1] / a[1][0]).map(row).join("\n"));
const lan = new Set(["flint", "storm", "coal", "dark", "jar", "paper"].map((x) => "moth_" + x)); show("LANTERNS", (id) => lan.has(id)); show("RELICS", (id) => id in game.content.relics && !lan.has(id), 5); show("CARDS", (id) => id in game.content.cards, 6);
console.log("NEVER OR SELDOM TAKEN\n" + [...T].filter(([, t]) => t[0] >= 15 && t[1] / t[0] < 0.08).map(([id, t]) => `${game.content.cards[id].name} ${t[1]} of ${t[0]}`).join(", "));
