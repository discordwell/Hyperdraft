// scratch: node players/cal.ts <group>:<fight>,... <variants> <seeds> [from]: decks of runs with parts of them taken away
import { fork } from "node:child_process";
import { fileURLToPath } from "node:url";
import { game } from "../content/index.ts";
import type { Deck } from "./decks.ts";
import { DECK_GROUPS, STARTER_CARDS, deckNamed } from "./decks.ts";
import { playFight } from "./record.ts";
import { flagsOf, searcher } from "./search.ts";
const no = (k: string) => (d: Deck): Deck => ({ ...d, cards: d.cards.filter((c) => c.replace("+", "") !== k), keepsakes: d.keepsakes.filter((x) => x !== k), kit: (d.kit ?? []).filter((x) => x !== k) });
const V: Record<string, (d: Deck) => Deck> = {
  full: (d) => d, noKeepsakes: (d) => ({ ...d, keepsakes: [] }), noKit: (d) => ({ ...d, kit: [] }), firstOnly: (d) => ({ ...d, kit: (d.kit ?? []).filter((k) => k === "kit-first") }),
  plain: (d) => ({ ...d, cards: d.cards.map((c) => c.replace("+", "")) }), starter: (d) => ({ ...d, cards: [...STARTER_CARDS, "silt"] }), six: (d) => ({ ...d, keepsakes: d.keepsakes.slice(0, 6) }), half: (d) => ({ ...d, keepsakes: d.keepsakes.filter((_, i) => i % 2 === 0) }),
};
for (const k of ["kit-first", "kit-freed", "kit-sparks", "kit-deserter", "kit-deserter-late", "kit-unfed", "kit-pigs"]) V[`only-${k}`] = (d) => ({ ...d, kit: [k as never] });
const [, , pairs = "", variants = "", seeds = "1", from = "20000"] = process.argv;
if (process.send !== undefined) {
  const bot = searcher(game, flagsOf([]));
  process.on("message", (j: any) => { if (j === "done") process.exit(0); const r = playFight(game, bot, { fight: j.fight, deck: (V[j.v] ?? (j.v.startsWith("add-") ? (d: Deck): Deck => ({ ...d, cards: [...d.cards, j.v.slice(4)] }) : j.v.startsWith("give-") ? (d: Deck): Deck => ({ ...d, keepsakes: [...d.keepsakes.filter((k) => k !== j.v.slice(5)), j.v.slice(5)] }) : no(j.v)))(deckNamed(j.deck)!), seed: j.seed }); process.send!({ ...j, cost: r.hpStart - r.hpEnd, won: r.won, turns: r.turns }); });
} else {
  const vs = variants.split(",");
  const jobs = pairs.split(",").flatMap((p) => { const [g, fight] = p.split(":") as [string, string]; return (DECK_GROUPS[g] ?? [g]).flatMap((deck) => vs.flatMap((v) => Array.from({ length: Number(seeds) }, (_, i) => ({ g, fight, deck, v, seed: Number(from) + i })))); });
  const out: any[] = []; let next = 0;
  await Promise.all(Array.from({ length: 6 }, () => new Promise<void>((ok) => { const c = fork(fileURLToPath(import.meta.url), process.argv.slice(2)); const give = () => void c.send((jobs[next++] ?? "done") as never); c.on("message", (r) => { out.push(r); give(); }); c.on("exit", () => ok()); give(); })));
  const m = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
  for (const p of pairs.split(",")) for (const v of vs) { const of = out.filter((r) => `${r.g}:${r.fight}` === p && r.v === v); console.log(`${p.padEnd(24)} ${v.padEnd(12)} costs ${m(of.map((r) => r.cost)).toFixed(1).padStart(5)}  won ${of.filter((r) => r.won).length}/${of.length}  ${m(of.map((r) => r.turns)).toFixed(1)} turns | ${[...new Set(of.map((r) => r.deck))].sort().map((d) => m(of.filter((r) => r.deck === d).map((r) => r.cost)).toFixed(0)).join(" ")}`); }
}
