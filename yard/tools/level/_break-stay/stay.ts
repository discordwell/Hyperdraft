// What waiting is worth. A bot plays the case until the first turn on which it can be closed; from the start of that turn
// everything is tried: closing now, and closing 1, 2, 3 turns later, the piles known (so what is found is the most there is).
//   node stay.ts <boards:k> <case> [hp=N] [regular] [deal=N] [nodes=N] [beam=N] [more=N] [bot=quick] [after=N]
// after=N: the case is held open N turns past the first closable one before the question is asked.
import { parseFlags } from "../../../packages/sim/src/cli.ts";
import { publicModel } from "../../../packages/sim/src/model.ts";
import { makeBot } from "../../../packages/sim/src/task.ts";
import { actionKey, begin, go, legalAction, legalActions, noir, observe } from "./lib.ts";
import type { GameState } from "./lib.ts";

const [ref, id, ...o] = process.argv.slice(2) as [string, string, ...string[]];
const num = (k: string, d: number): number => { const x = o.find((y) => y.startsWith(k + "=")); return x === undefined ? d : Number(x.slice(k.length + 1)); };
const NODES = num("nodes", 150), BEAM = num("beam", 8), MORE = num("more", 3);
const difficulty = o.includes("regular") ? "regular" : "hard";
const ROWS: Record<string, string[]> = {
  quick: "--bot t2 --beam 5 --max-nodes 40 --samples 1 --habit-samples 1 --probes 1 --distinct 1 --max-steps 4000".split(" "),
  careful: "--bot p4 --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1 --max-steps 50000".split(" "),
};
const bot = makeBot(noir, parseFlags(ROWS[(o.find((x) => x.startsWith("bot=")) ?? "bot=quick").slice(4)]!).spec);

let start = begin(ref, id, { ...(num("hp", 0) > 0 ? { hp: num("hp", 0) } : {}), deal: num("deal", 0), day: num("day", 6), difficulty, ...(o.some((y) => y.startsWith("relic=")) ? { relic: o.find((y) => y.startsWith("relic="))!.slice(6) } : {}), ...(o.some((y) => y.startsWith("job=")) ? { job: o.find((y) => y.startsWith("job="))!.slice(4) } : {}) });
const hp0 = start.run.hp, gold0 = start.run.gold;

type Line = { s: GameState; keys: string[] };
type End = { hp: number; gold: number; max: number; kept: number; lost: boolean; way: string; turn: number; pays: string; offers: string; keys: string[] };
const here = (s: GameState): boolean => s.screen.screen === "encounter" && s.screen.enc.caseId === id;
const enc = (s: GameState): any => (s.screen as any).enc;
const kept = (s: GameState): number => Object.values(s.run.deck).filter((c) => c.lifetime !== "encounter").reduce((a, c) => a + (noir.content.cards[c.card]?.type === "junk" ? -1 : 1 + c.tier), 0);
const endOf = (l: Line, turn: number): End => {
  const { run, screen } = l.s;
  const pays = screen.screen === "reward" ? [...(screen as any).queue, ...(screen as any).later].map((c: any) => c.kind ?? c.t ?? Object.keys(c)[0]).join("+") : screen.screen;
  return { hp: Math.max(0, run.hp), gold: run.gold, max: run.maxHp, kept: kept(l.s), lost: screen.screen === "over" && run.hp <= 0, way: run.lastEncounter?.way ?? "?", turn, pays, offers: screen.screen === "reward" ? JSON.stringify([(screen as any).queue, (screen as any).later]) : "", keys: l.keys };
};
const idOf = (s: GameState): string => { const e = enc(s); return JSON.stringify([s.run.hp, s.run.gold, e.piles.hand.map((h: any) => JSON.stringify(h)).sort(), e.piles.discard.length, e.piles.unseen.length, e.piles.window, e.piles.habits, e.enemies.map((x: any) => [x.uid, x.hp, x.block, x.statuses, x.intent?.action]), e.player, e.progress.beats.map((b: any) => b.steps.map((q: any) => [q.placed, q.filled])), e.pending ?? null, e.scene]); };

/** Every way through this turn: the ends it can come to, and the turns that begin after it. */
function turn(from: Line, nodes: number): { ends: End[]; next: Line[] } {
  const seen = new Set<string>([idOf(from.s)]);
  const queue: Line[] = [from]; const ends: End[] = []; const next: Line[] = [];
  const now = enc(from.s).turn as number;
  for (let i = 0; i < queue.length && i < nodes; i++) {
    // Half breadth first, half from what was opened last, so that long turns are seen to their end too.
    const at = i % 2 === 0 ? i : i + Math.floor((queue.length - i) * 0.7);
    [queue[i], queue[at]] = [queue[at]!, queue[i]!];
    const l = queue[i]!;
    for (const a of legalActions(noir, l.s)) {
      let s: GameState;
      try { s = go(l.s, a.action); } catch { continue; }
      const line = { s, keys: [...l.keys, a.key] };
      if (!here(s)) { const e = endOf(line, now); if (e.way !== "unpaid") ends.push(e); continue; }
      if (enc(s).turn !== now) { next.push(line); continue; }
      const k = idOf(s);
      if (!seen.has(k)) { seen.add(k); queue.push(line); }
    }
  }
  return { ends, next };
}
const progress = (s: GameState): number => enc(s).progress.beats.reduce((a: number, b: any) => a + b.steps.reduce((x: number, q: any) => x + (q.filled ? 12 : q.placed), 0), 0);
const worth = (s: GameState): number => s.run.hp + 0.4 * s.run.gold + 0.6 * progress(s) + 0.05 * enc(s).enemies.reduce((a: number, e: any) => a - e.hp, 0) + 2 * enc(s).piles.habits.length;
function keep(all: Line[], n: number): Line[] {
  const seen = new Set<string>(); const one = all.filter((l) => { const k = idOf(l.s); if (seen.has(k) || l.s.run.hp <= 0) return false; seen.add(k); return true; }).sort((a, b) => worth(b.s) - worth(a.s));
  // The best by what he has, and some of the rest spread over the list.
  const top = one.slice(0, Math.ceil(n * 0.6)); const rest = one.slice(top.length);
  return [...top, ...Array.from({ length: Math.min(rest.length, n - top.length) }, (_, i) => rest[Math.floor((i * rest.length) / (n - top.length))]!)];
}
const best = (ends: End[], by: (e: End) => number): End | null => ends.filter((e) => !e.lost).sort((a, b) => by(b) - by(a) || a.keys.length - b.keys.length)[0] ?? null;

// To the first turn on which it can be closed.
bot.reset();
const way: string[] = [];
let s = start, first: { ends: End[]; next: Line[] } | null = null, wait = num("after", 0);
for (let i = 0; i < 2000 && here(s); i++) {
  const t = enc(s).turn as number;
  if (enc(s).pending == null) { first = turn({ s, keys: [] }, NODES); if (first.ends.some((e) => !e.lost) && wait-- <= 0) break; }
  first = null;
  while (here(s) && enc(s).turn === t) { const a = legalAction(noir, s, bot.decide(observe(noir, s), publicModel(noir, s)).key)!; way.push(a.key); s = go(s, a.action); }
}
const say = (label: string, e: End | null): void => console.log(e === null ? `  ${label}: none` : `  ${label}: hp ${e.hp}/${e.max} $${e.gold} cards ${e.kept} ${e.way} T${e.turn} pays ${e.pays} | ${e.keys.join(" ")}`);
console.log(`## ${id} ${ref} ${difficulty} deal ${num("deal", 0)} came with hp ${hp0} $${gold0}`);
if (first === null || !here(s)) { console.log(`  never closable before it ended: ${s.screen.screen} hp ${s.run.hp}`); process.exit(0); }
console.log(`  closable on turn ${enc(s).turn} at hp ${s.run.hp} | to there: ${way.join(" ")}`);
const nowHp = best(first.ends, (e) => e.hp + 0.01 * e.gold), nowGold = best(first.ends, (e) => e.gold + 0.01 * e.hp), nowCards = best(first.ends, (e) => e.kept + 0.01 * e.hp);
say("now, most health", nowHp);
if (nowGold!.gold > nowHp!.gold) say("now, most money", nowGold);
const nowMax = best(first.ends, (e) => e.max + 0.01 * e.hp);
if (nowMax!.max > nowHp!.max) say("now, most MAX", nowMax);
let beam = keep(first.next, BEAM);
for (let k = 1; k <= MORE; k++) {
  const all = beam.map((l) => turn(l, NODES));
  const ends = all.flatMap((x) => x.ends);
  const h = best(ends, (e) => e.hp + 0.01 * e.gold), g = best(ends, (e) => e.gold + 0.01 * e.hp), c = best(ends, (e) => e.kept + 0.01 * e.hp);
  const more = [h && h.hp > nowHp!.hp ? `HP +${h.hp - nowHp!.hp}` : "", g && g.gold > nowGold!.gold ? `MONEY +${g.gold - nowGold!.gold}` : "", c && c.kept > nowCards!.kept ? `CARDS +${c.kept - nowCards!.kept}` : "", ends.some((e) => e.max > nowHp!.max) ? "MAX" : ""].filter((x) => x !== "").join(" ");
  say(`${k} later, most health${more ? ` << ${more}` : ""}`, h);
  if (g && h && g.gold > h.gold) say(`${k} later, most money`, g);
  const m = best(ends, (e) => e.max + 0.01 * e.hp);
  if (m && m.max > nowMax!.max) say(`${k} later, most MAX +${m.max - nowMax!.max}`, m);
  if (c && h && c.kept > h.kept) say(`${k} later, most cards`, c);
  const sorts = new Set(ends.filter((e) => !e.lost).map((e) => e.offers)); const known = new Set(first!.ends.map((e) => e.offers)); if ([...sorts].some((x) => !known.has(x))) console.log(`  ${k} later: other cards are offered`);
  beam = keep(all.flatMap((x) => x.next), BEAM);
}
