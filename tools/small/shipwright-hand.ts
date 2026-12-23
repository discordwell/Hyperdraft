// node shipwright-hand.ts STATE.json [-o OUT.json] KEY...: plays keys on a saved fight and prints the page after each. "?" prints the legal keys.
import { readFileSync, writeFileSync } from "node:fs";
const Y = process.env.YARD + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { renderObservation } = await import(Y + "packages/protocol/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
let [, , file, ...keys] = process.argv; let out = file!; if (keys[0] === "-o") { out = keys[1]!; keys = keys.slice(2); }
let s = JSON.parse(readFileSync(file!, "utf8"));
const brief = () => { const o = core.observe(game, s); if (o.screen.view !== "encounter") return console.log("== " + o.screen.view + " hp " + o.run.hp); const e = o.screen;
  const marks = (u: any) => ((e.mech as any)?.foes?.foes?.[u] ?? []).map((m: any) => `${m.title}${m.n === null ? "" : " " + m.n}`).join(", ");
  console.log(`T${e.turn} hp ${o.run.hp} block ${e.block} energy ${e.energy} flame ${e.statuses.grit ?? 0} | in ${e.incoming.total} past ${e.incoming.afterBlock} | ${e.enemies.map((x: any) => `${x.name} ${x.hp}/${x.maxHp} B${x.block} [${x.intent?.text}] {${marks(x.uid)}} ${JSON.stringify(Object.fromEntries(Object.entries(x.statuses).filter(([, n]) => n)))}`).join(" ; ")}`);
  console.log("   " + e.hand.map((c: any) => `${c.uid}:${c.name}(${c.cost}) ${c.text}`).join("\n   ")); };
brief();
for (const k of keys) { if (k === "?") { console.log(core.observe(game, s).legal.map((l: any) => l.key).join(" ")); continue; } if (k === "page") { console.log(renderObservation(core.observe(game, s))); continue; }
  const l = core.legalAction(game, s, k); if (!l) { console.log("no " + k + ": " + core.observe(game, s).legal.map((l: any) => l.key).join(" ")); break; } const r = core.step(game, s, l.action); if (!r.ok) throw new Error(JSON.stringify(r.rejected)); s = r.state; console.log("-> " + k); brief(); }
writeFileSync(out, JSON.stringify(s));
