// node decks.ts ACT SAMPLES FILE [--only name,name] [--tiers normal,elite,boss]: fights fixed decks through an act's fights with t2 and says what each costs.
// FILE: lines "name: card card+ card*2 @relic lit=3 -fold". Workers: W.
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const Y = (process.env.YARD || "~/w/cards/yard") + "/";
const core = await import(Y + "packages/core/src/index.ts"); const sim = await import(Y + "packages/sim/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const args = process.argv.slice(2); const flag = (k: string) => { const i = args.indexOf(k); return i < 0 ? null : args.splice(i, 2)[1]!; };
const only = flag("--only")?.split(","); const tiers = (flag("--tiers") ?? "normal,elite,boss").split(","); const shard = flag("--shard"); const HP = Number(flag("--hp") ?? 160);
const [act, samples, file] = [Number(args[0]), Number(args[1]), args[2]!];
type Deck = { name: string; cards: { card: string; upgraded: boolean }[]; relics: string[]; lit: number };
const decks: Deck[] = readFileSync(file, "utf8").split("\n").filter((l) => l.trim() && !l.startsWith("#")).map((l) => {
  const [name, rest] = l.split(":"); let cards = [...game.content.starterDeck.map((c: string) => ({ card: c, upgraded: false })), { card: "moth_soot", upgraded: false }]; const relics: string[] = []; let lit = 2;
  for (const w of rest!.trim().split(/\s+/)) { if (w.startsWith("@")) relics.push("moth_" + w.slice(1)); else if (w.startsWith("lit=")) lit = Number(w.slice(4)); else if (w.startsWith("-")) { const [k, n] = w.slice(1).split("*"); for (let i = 0; i < Number(n ?? 1); i++) { const at = cards.findIndex((c) => c.card === "moth_" + k); if (at >= 0) cards.splice(at, 1); } }
    else if (w.startsWith("^")) { const at = cards.findIndex((c) => c.card === "moth_" + w.slice(1) && !c.upgraded); if (at >= 0) cards[at]!.upgraded = true; } else { const [k, n] = w.split("*"); for (let i = 0; i < Number(n ?? 1); i++) cards.push({ card: "moth_" + k!.replace("+", ""), upgraded: k!.endsWith("+") }); } }
  for (const c of cards) if (!game.content.cards[c.card]) throw new Error(name + ": " + c.card); for (const r of relics) if (!game.content.relics[r]) throw new Error(name + ": " + r);
  return { name: name!.trim(), cards, relics, lit }; }).filter((d) => !only || only.includes(d.name));
const cases = Object.values(game.content.cases as Record<string, any>).filter((c) => Number(String(c.id).split("_")[1]) === act && tiers.includes(c.tier));
if (shard !== null) {
  const [k, n] = shard.split("/").map(Number); let i = 0; const bot = sim.makeBot(game, sim.parseFlags(["--bot", "t2", ...(process.env.BOT ?? "").split(" ").filter(Boolean)]).spec);
  for (const d of decks) for (const c of cases) for (let s = 1; s <= samples; s++) { if (i++ % n! !== k) continue;
    let st = core.newRun(game, { seed: core.seed(9000 + s), difficulty: "hard", relics: d.relics, deck: d.cards }); st.run.act = act; Object.assign(st.run, { hp: HP, maxHp: HP }); st.run.mech = { ...st.run.mech, wick: { lit: d.lit, last: "lit" } };
    core.startEncounter({ game, state: st, log: core.createLog(false) }, { caseId: c.id, soured: false, street: null }); let turns = 0, plays = 0, dead = false, guard = 0;
    while (st.screen.screen === "encounter" && guard++ < 700) { const o = core.observe(game, st); const a = bot.decide(o, sim.publicModel(game, st)); turns = o.screen.turn; if (a.key.startsWith("play:")) plays++; const r = core.step(game, st, core.legalAction(game, st, a.key).action); if (!r.ok) throw new Error(JSON.stringify(r)); st = r.state; }
    dead = st.run.hp <= 0; process.stdout.write(JSON.stringify({ d: d.name, c: c.id, tier: c.tier, s, turns, plays, lost: HP - Math.max(0, st.run.hp), dead, lit: st.run.mech?.wick?.lit ?? 0 }) + "\n"); }
} else {
  const W = Number(process.env.W ?? 4); const rows: any[] = []; await Promise.all(Array.from({ length: W }, (_, k) => new Promise<void>((ok, no) => { const p = spawn(process.execPath, [fileURLToPath(import.meta.url), ...process.argv.slice(2), "--shard", `${k}/${W}`], { stdio: ["ignore", "pipe", "inherit"] }); let buf = ""; p.stdout.on("data", (x) => (buf += x)); p.on("close", (code) => { if (code) return no(new Error("shard " + k)); for (const l of buf.trim().split("\n")) if (l) rows.push(JSON.parse(l)); ok(); }); })));
  const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
  for (const d of decks) { const R = rows.filter((r) => r.d === d.name); console.log(d.name.padEnd(16) + tiers.map((t) => { const T = R.filter((r) => r.tier === t); return T.length ? ` ${t} ${mean(T.map((r) => r.lost)).toFixed(1).padStart(5)} hp ${mean(T.map((r) => r.turns)).toFixed(1)} t${T.some((r) => r.dead) ? " dead " + T.filter((r) => r.dead).length + "/" + T.length : ""} T1 ${Math.round(100 * mean(T.map((r) => (r.turns === 1 && !r.dead ? 1 : 0))))}%` : ""; }).join(" |") + `  | lit ${Math.round(100 * mean(R.map((r) => (r.lit > 0 ? 1 : 0))))}%`); }
}
