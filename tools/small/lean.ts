// node lean.ts DIR [lean=0]: at each act's end and the run's, how many cards of the deck's best kind it holds, by runs.
import { readdirSync, readFileSync } from "node:fs";
const Y = (process.env.YARD || process.env.HOME + "/w/cards/yard") + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game: plain } = await import(Y + "games/mothlight/content/index.ts"); const { DECK_KINDS } = await import(Y + "games/mothlight/content/cards/index.ts").catch(() => ({}));
const kinds = DECK_KINDS ?? (await import(Y + "games/mothlight/content/deck-kinds.ts")).DECK_KINDS;
const [knob, at] = (process.argv[3] ?? "").split("="); const T: any = plain.content.tuning; const game: any = knob ? { ...plain, content: { ...plain.content, tuning: { ...T, mech: { ...T.mech, wick: { ...T.mech.wick, [knob]: Number(at) } } } } } : plain;
const best: number[][] = [[], [], []], size: number[][] = [[], [], []], names: Record<string, number> = {};
for (const f of readdirSync(process.argv[2]!)) { const L = readFileSync(process.argv[2] + "/" + f, "utf8").trim().split("\n").map((x) => JSON.parse(x)); let st = core.newRun(game, { seed: core.seed(L[0].setup.seed), difficulty: "hard" }); let act = 1; let deck: any = st.run.deck;
  const note = () => { const ids = Object.values(deck).map((c: any) => c.card ?? c.id ?? c); const n = kinds.map((k: any) => ids.filter((i: any) => k.cards.includes(i)).length); const m = Math.max(...n); best[act - 1]!.push(m); size[act - 1]!.push(ids.length); if (act === 3) names[kinds[n.indexOf(m)].name ?? kinds[n.indexOf(m)].id] = (names[kinds[n.indexOf(m)].name ?? kinds[n.indexOf(m)].id] ?? 0) + 1; };
  for (const l of L) { if (l.t !== "act") continue; const a = core.legalAction(game, st, l.key); if (!a) { console.log("BAD", f); break; } const r = core.step(game, st, a.action); if (!r.ok) break; st = r.state; if (st.run.act !== act) { note(); act = st.run.act; } deck = st.run.deck; }
  note(); }
const avg = (a: number[]) => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);
for (const i of [0, 1, 2]) console.log(`act ${i + 1}: n ${best[i]!.length}, best kind ${avg(best[i]!)} of ${avg(size[i]!)} cards`); console.log(JSON.stringify(names));
