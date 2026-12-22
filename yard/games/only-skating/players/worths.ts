// What each card a run offers is worth in fights, beside what the test player's drafter thinks it is: random decks (the
// starter and two to eight offered cards, most of them of one kind, as a person's deck is through Act 1) fought on Hard by
// the ladder's reference player, and each card's share of the health kept read out of them all at once (a ridge): how
// much health a fight one copy of it saves, beside not having it. Where
// the two columns part, the card's price in value.ts or effects.ts is wrong, or the player plays the card badly.
//
//   node games/only-skating/players/worths.ts --play 200 --from 1 > rows-1.jsonl     200 seconds of fights, a row each
//   node games/only-skating/players/worths.ts --read rows-*.jsonl                    the table
//
// One process plays on one core: run several, each from its own --from.

import { readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import type { GameState } from "../../../packages/core/src/index.ts";
import { SCHEMA, cardId, caseId, contentHash, createLog, initialRun, legalAction, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { botOptions, dot, makeBot, parseFlags, publicModel, rewardFeatures } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS, STARTER, fight } from "../content/keys.ts";
import { kindOf } from "../mechanics/line/data.ts";
import { KINDS } from "../mechanics/types.ts";
import { playerFlags } from "./forks.ts";

type Row = { readonly cards: readonly string[]; readonly fight: string; readonly lost: number };

export const OFFERED = Object.values(game.content.cards).filter((c) => c.rarity === "common" || c.rarity === "uncommon" || c.rarity === "rare");
const REFERENCE = parseFlags(["--game", "only-skating", ...playerFlags("reference")]).spec;
/** The places a deck is asked to stand: Act 1, its boss, and Act 2, a third of the fights each. */
const PLACES = [(k: string) => FIGHTS[k]!.act === 1 && FIGHTS[k]!.tier !== "boss", (k: string) => FIGHTS[k]!.act === 1 && FIGHTS[k]!.tier === "boss", (k: string) => FIGHTS[k]!.act === 2 && FIGHTS[k]!.tier !== "boss"].map((f) => Object.keys(FIGHTS).filter(f));

function* random(from: number): Generator<number, never> {
  let x = (from * 2654435761) >>> 0 || 1;
  for (;;) {
    x ^= x << 13;
    x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5;
    x >>>= 0;
    yield x / 2 ** 32;
  }
}

/** The health a deck loses in a fight; a fight lost is all of hers and as much again for the health the foes have left. */
function loses(bot: ReturnType<typeof makeBot>, cards: readonly string[], key: string, n: number): number {
  const hp = game.content.economy.maxHp;
  const run = initialRun(game, { seed: seed(n), difficulty: "hard", forced: {}, hp, gold: 99, relics: [], flags: [], deck: [...STARTER, ...cards].map((c) => ({ card: cardId(c), upgraded: false, tier: 0 })) });
  let state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  startEncounter({ game, state, log: createLog(false) }, { caseId: caseId(fight(key) as string), soured: false, street: null });
  bot.reset();
  let foes = 1;
  for (let i = 0; i < 2000 && state.screen.screen === "encounter"; i++) {
    const es = state.screen.enc.enemies;
    foes = es.reduce((a, e) => a + Math.max(0, e.hp), 0) / Math.max(1, es.reduce((a, e) => a + e.maxHp, 0));
    const legal = legalAction(game, state, bot.decide(observe(game, state), publicModel(game, state)).key);
    if (legal === null) throw new Error("the player chose what is not legal");
    const r = step(game, state, legal.action, { events: false });
    if (!r.ok) throw new Error("a legal action was rejected");
    state = r.state;
  }
  return state.screen.screen === "over" ? hp * (1 + foes) : hp - Math.max(0, state.run.hp);
}

function play(seconds: number, from: number): void {
  const bot = makeBot(game, REFERENCE);
  const r = random(from);
  const next = (): number => r.next().value;
  const one = <T>(xs: readonly T[]): T => xs[Math.floor(next() * xs.length)]!;
  const t0 = performance.now();
  for (let n = from * 100_000; performance.now() - t0 < seconds * 1000; n++) {
    const kind = one(KINDS);
    const own = OFFERED.filter((c) => kindOf(c) === kind);
    const cards = Array.from({ length: 2 + Math.floor(next() * 7) }, () => one(next() < 0.6 ? own : OFFERED).id as string);
    const key = one(one(PLACES));
    console.log(JSON.stringify({ cards, fight: key, lost: loses(bot, cards, key, n) } satisfies Row));
  }
}

/** Each card's effect on the health lost, all cards at once, with every fight's own mean taken out first; `pull` shrinks a card seen little. */
export function shares(rows: readonly Row[], pull = 20): Map<string, { readonly worth: number; readonly se: number; readonly n: number }> {
  const ids = OFFERED.map((c) => c.id as string);
  const at = new Map(ids.map((k, i) => [k, i]));
  const means = new Map<string, { sum: number; n: number }>();
  for (const r of rows) {
    const m = means.get(r.fight) ?? { sum: 0, n: 0 };
    means.set(r.fight, { sum: m.sum + r.lost, n: m.n + 1 });
  }
  const k = ids.length;
  const mean = rows.reduce((n, r) => n + r.cards.length, 0) / rows.length / k;
  const A = Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => (i === j ? pull : 0)));
  const b = new Array<number>(k).fill(0);
  const seen = new Array<number>(k).fill(0);
  let ss = 0;
  for (const r of rows) {
    const x = new Array<number>(k).fill(-mean);
    for (const c of r.cards) {
      const i = at.get(c)!;
      x[i]!++;
      seen[i]!++;
    }
    const m = means.get(r.fight)!;
    const y = m.sum / m.n - r.lost;
    ss += y * y;
    for (let i = 0; i < k; i++) {
      b[i]! += x[i]! * y;
      for (let j = 0; j < k; j++) A[i]![j]! += x[i]! * x[j]!;
    }
  }
  // Gauss-Jordan on [A | b, I]: k is the pool's size.
  const M = A.map((row, i) => [...row, b[i]!, ...Array.from({ length: k }, (_, j) => (i === j ? 1 : 0))]);
  for (let i = 0; i < k; i++) {
    const p = M[i]![i]!;
    for (let c = i; c < M[i]!.length; c++) M[i]![c]! /= p;
    for (let j = 0; j < k; j++) {
      if (j === i) continue;
      const f = M[j]![i]!;
      if (f !== 0) for (let c = i; c < M[j]!.length; c++) M[j]![c]! -= f * M[i]![c]!;
    }
  }
  const sd = Math.sqrt(ss / Math.max(1, rows.length));
  return new Map(ids.map((id, i) => [id, { worth: M[i]![k]!, se: sd * Math.sqrt(M[i]![k + 1 + i]!), n: seen[i]! }]));
}

/** What the drafter scores each card at when it joins the starter, over a skip. */
function prices(): Map<string, number> {
  const run = botOptions(REFERENCE).run;
  const x = rewardFeatures(game, STARTER.map((c) => [c, false] as const), 1, OFFERED.map((c) => [c.id, false] as const), run);
  return new Map(OFFERED.map((c, i) => [c.id as string, dot(run.weights, x[i]!)]));
}

if (process.argv[1]?.endsWith("players/worths.ts") === true) {
  const arg = (name: string): string | undefined => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
  if (arg("--play") !== undefined) play(Number(arg("--play")), Number(arg("--from") ?? 1));
  else {
    const rows = process.argv.slice(process.argv.indexOf("--read") + 1).flatMap((f) => readFileSync(f, "utf8").trim().split("\n").map((l) => JSON.parse(l) as Row));
    const s = shares(rows);
    const price = prices();
    const table = [...s].map(([id, w]) => ({ id, ...w, price: price.get(id)! })).sort((a, b) => b.worth - a.worth);
    console.log(`${rows.length} fights, ${(rows.reduce((n, r) => n + r.lost, 0) / rows.length).toFixed(1)} health lost a fight`);
    for (const r of table) console.log(`${r.id.padEnd(20)} ${r.worth.toFixed(1).padStart(6)} ±${r.se.toFixed(1)} (${String(r.n).padStart(4)})   price ${r.price.toFixed(1).padStart(6)}`);
  }
}
