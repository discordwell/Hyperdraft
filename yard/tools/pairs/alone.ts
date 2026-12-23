// alone.ts: what each relic is worth by itself, over decks out of whole runs (runs.ts). Run in yard/:
//
//   node tools/pairs/alone.ts play N K/OF BOARDS...  > rows      N decks of each of the four times of a run, part K of OF
//   node tools/pairs/alone.ts habits N K/OF BOARDS... > rows     the same of each habit, played before the first turn;
//                                                               one does something where it goes off, or changes a rule
//   node tools/pairs/alone.ts bosses N K/OF BOARDS... > rows     the relics a boss lays side by side, each alone on the same N fights
//                                                               of Act 2: the act's ordinary ones, its hard ones and its bosses by turns
//   node tools/pairs/alone.ts sum ROWS...                        one line a relic or habit, the least useful first
//
// A deck plays an ordinary case of its act at full health, twice, dealt alike: once with the relic beside its own, once
// with an idle one in its place. The two fights are the same to the last card where the relic does nothing.
//   ONLY=id,id  counts these alone.
//   HURT=1      starts at seven tenths of his health, for what heals: at full health a heal is nothing.

import { readFileSync } from "node:fs";
import type { CardDef, GameState } from "../../packages/core/src/index.ts";
import type { Board, Fought } from "./fight.ts";
import { IDLE, begun, boardsIn, fight, kindOf, noir, player } from "./fight.ts";

export const STAGES = ["early in Act 1", "end of Act 1", "middle of Act 2", "middle of Act 3"] as const;
const stageOf = (b: Board): number => (b.act === 1 ? (b.day >= 2 && b.day <= 4 ? 0 : b.day >= 9 ? 1 : -1) : b.day >= 4 && b.day <= 9 ? b.act : -1);
const hash = (s: string): number => [...s].reduce((h, ch) => (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0, 7);

/** N decks of each stage, one a run while there are runs enough. */
export function decksOf(all: readonly Board[], n: number): Board[][] {
  return STAGES.map((_, k) => {
    const here = all.filter((b) => stageOf(b) === k).sort((a, b) => hash(`${a.row}${a.s}${a.day}`) - hash(`${b.row}${b.s}${b.day}`));
    const first: Board[] = [], more: Board[] = []; const seen = new Set<string>();
    for (const b of here) { const id = `${b.row}${b.s}`; (seen.has(id) ? more : first).push(b); seen.add(id); }
    return [...first, ...more].slice(0, n);
  });
}
/** The ordinary case a deck meets here: its own that day, or where that one was hard, another of the act's. */
export function ordinaryFor(b: Board): string {
  if (b.kind === "ordinary" || b.kind === "midpoint" || b.kind === "late") return b.c;
  const cases = Object.values(noir.content.cases).filter((c) => c.act === b.act && c.tier === "normal" && kindOf(c.id) === "ordinary").map((c) => c.id as string).sort();
  return cases[hash(`${b.s}${b.day}`) % cases.length]!;
}

/** The relics a run can be given to keep. */
export const RELICS = Object.values(noir.content.relics).filter((r) => (r.place === undefined || r.place.at === "case" || r.place.at === "prize") && r.fights === undefined).map((r) => r.id as string);

const HABITS = Object.values(noir.content.cards).filter((c) => c.type === "habit" && ["common", "uncommon", "rare"].includes(c.rarity)).map((c) => c.id as string);
/** Rules a habit changes for as long as it is in play. */
const standing = (id: string): number => { const c = noir.content.cards[id as never] as CardDef; return c.type === "habit" ? c.base.passives.statics.length : 0; };

const HEALTH = 200;
/**
 * Desk Drawer keeps the hand, and the search then puts off every card to a turn that never comes: with 4 energy and ten cards
 * it ends its turn. So it plays that one as if the hand were thrown away, and what is left over is still there to use.
 */
const DRAWER = "desk_drawer";
const noDrawer = (s: GameState): GameState => ({ ...s, run: { ...s.run, relics: s.run.relics.filter((r) => r !== DRAWER) } });
type Row = { readonly stage: number; readonly i: number; readonly r: string; readonly dCost: number; readonly dTurns: number; readonly same: boolean; readonly fires: number; readonly cost: number; readonly turns: number; readonly lost: boolean; readonly lostWithout: boolean };

const [mode, ...rest] = process.argv.slice(2);
if (import.meta.main && (mode === "play" || mode === "habits")) {
  const [n, part, ...files] = rest as [string, string, ...string[]];
  const [k, of] = part.split("/").map(Number) as [number, number];
  const only = process.env["ONLY"]?.split(",");
  const bot = player(); const [idle] = IDLE;
  decksOf(files.flatMap(boardsIn), Number(n)).forEach((decks, stage) => decks.forEach((b, i) => {
    if ((stage * 1000 + i) % of !== k) return;
    const c = ordinaryFor(b); const hp = Math.round(b.run.maxHp * (process.env["HURT"] === undefined ? 1 : 0.7));
    if (mode === "habits") {
      const without = fight(begun(b, { relics: [], hp }, 0, c), bot);
      for (const r of only ?? HABITS) {
        const w = fight(begun(b, { relics: [], habits: [r], hp }, 0, c), bot);
        console.log(JSON.stringify({ stage, i, r, dCost: without.cost - w.cost, dTurns: without.turns - w.turns, same: w.habits === 0 && standing(r) === 0, fires: w.habits, cost: w.cost, turns: w.turns, lost: w.lost, lostWithout: without.lost } satisfies Row));
      }
      return;
    }
    const plain: Fought = fight(begun(b, { relics: [idle], hp }, 0, c), bot);
    for (const r of only ?? RELICS) {
      const held = (b.run.relics as readonly string[]).includes(r);
      const without = held ? fight(begun(b, { relics: [idle], less: [r], hp }, 0, c), bot) : plain;
      const w = fight(begun(b, { relics: [r], hp }, 0, c), bot);
      console.log(JSON.stringify({ stage, i, r, dCost: without.cost - w.cost, dTurns: without.turns - w.turns, same: w.trace === without.trace, fires: w.fires[r] ?? 0, cost: w.cost, turns: w.turns, lost: w.lost, lostWithout: without.lost } satisfies Row));
    }
  }));
} else if (import.meta.main && mode === "bosses") {
  const [n, part, ...files] = rest as [string, string, ...string[]];
  const [k, of] = part.split("/").map(Number) as [number, number];
  const bot = player(); const [idle] = IDLE;
  const BOSS = Object.values(noir.content.relics).filter((r) => r.rarity === "boss").map((r) => r.id as string);
  const met = files.flatMap(boardsIn).filter((b) => b.act === 2).sort((a, b) => hash(`${a.row}${a.s}${a.day}`) - hash(`${b.row}${b.s}${b.day}`));
  const sorts = [met.filter((b) => b.kind !== "hard" && b.kind !== "boss"), met.filter((b) => b.kind === "hard"), met.filter((b) => b.kind === "boss")];
  for (let i = 0; i < Number(n); i++) {
    if (Math.floor(i / sorts.length) % of !== k) continue;
    const stage = i % sorts.length; const b = sorts[stage]![Math.floor(i / sorts.length)];
    if (b === undefined) continue;
    // Health enough that a lost fight is still counted to its end.
    const as = { less: BOSS, hp: HEALTH, maxHp: HEALTH };
    const without = fight(begun(b, { ...as, relics: [idle] }), bot);
    for (const r of BOSS) {
      const w = fight(begun(b, { ...as, relics: [r] }), bot, r === DRAWER ? noDrawer : undefined);
      console.log(JSON.stringify({ stage, i, r, dCost: without.cost - w.cost, dTurns: without.turns - w.turns, same: w.trace === without.trace, fires: w.fires[r] ?? 0, cost: w.cost, turns: w.turns, lost: w.lost, lostWithout: without.lost } satisfies Row));
    }
  }
} else if (import.meta.main && mode === "sum") {
  const rows = rest.flatMap((f) => readFileSync(f, "utf8").split("\n").filter((l) => l.startsWith("{")).map((l) => JSON.parse(l) as Row));
  const mean = (v: readonly number[]): number => v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
  const by = new Map<string, Row[]>();
  for (const r of rows) by.set(r.r, [...(by.get(r.r) ?? []), r]);
  const out = [...by].map(([r, v]) => {
    const per = STAGES.map((_, k) => v.filter((x) => x.stage === k));
    const sd = Math.sqrt(mean(v.map((x) => (x.dCost - mean(v.map((y) => y.dCost))) ** 2)));
    return { r, n: v.length, did: mean(v.map((x) => (x.same ? 0 : 1))), dids: per.map((p) => Math.round(100 * mean(p.map((x) => (x.same ? 0 : 1))))), hp: mean(v.map((x) => x.dCost)), hps: per.map((p) => mean(p.map((x) => x.dCost))), turns: mean(v.map((x) => x.dTurns)), fires: mean(v.map((x) => x.fires)), se: sd / Math.sqrt(v.length) };
  }).sort((a, b) => a.did - b.did || a.hp - b.hp);
  const defOf = (r: string) => (noir.content.relics[r as never] ?? noir.content.cards[r as never])!; const name = (r: string): string => defOf(r).name; const rarity = (r: string): string => defOf(r).rarity;
  for (const o of out) console.log(`${name(o.r).padEnd(24)} ${rarity(o.r).padEnd(9)} n ${o.n}  does something ${String(Math.round(100 * o.did)).padStart(3)}% (${o.dids.join("/")})  health ${o.hp.toFixed(1).padStart(5)} +-${o.se.toFixed(1)} (${o.hps.map((x) => x.toFixed(0)).join("/")})  turns ${o.turns.toFixed(2).padStart(5)}  went off ${o.fires.toFixed(1)}`);
}
