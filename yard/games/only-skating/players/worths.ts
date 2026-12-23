// What each card a run offers is worth in fights, beside what the drafter thinks it is: random decks, as a run has them at
// each act (the starter, offered cards most of them of one kind, some made better, some parts), fought on Hard by the
// ladder's reference player, and each card's share of the health kept read out of them all at once (a ridge).
//
//   node games/only-skating/players/worths.ts --refit 540 [--decks runs.jsonl] [--workers 4] [--out DIR/rows]   plays for 540 seconds, fits, writes
//   node games/only-skating/players/worths.ts --play 200 --from 1 [--decks runs.jsonl] > rows-1.jsonl     200 seconds of fights, a row each
//   node games/only-skating/players/worths.ts --fit rows-*.jsonl                     fits and writes from rows played before
//   node games/only-skating/players/worths.ts --read rows-*.jsonl                    each card's own share, and its price
//
// `--decks` names a file of runs (players/rows.ts): then two fights in three are of a deck one of them had, its parts with
// it, a few cards of it changed for others, so the fit says most of the decks a run really brings.
//
// A deck is priced whole (`mechanics/line/deck.ts`) by what the fit writes to `mechanics/line/deck-fit.ts`: how a turn on
// paper reads as a turn played, then what each card does beside that. Run it again when cards or foes change much. The
// table names the cards whose share the price misses: a word of theirs read wrongly, or a card the player plays badly.

import { spawn } from "node:child_process";
import { openSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";
import type { DeckCard, GameState } from "../../../packages/core/src/index.ts";
import { SCHEMA, cardId, caseId, compareRiskWrites, contentHash, createLog, initialRun, legalAction, observe, relicId, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { makeBot, parseFlags, publicModel } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS, STARTER, fight } from "../content/keys.ts";
import { DECK_KINDS } from "../content/deck-kinds.ts";
import type { Reads, Stands } from "../mechanics/line/deck.ts";
import { costsHer, deckOfNames, lineDeckWorth, standsOf, turnOf } from "../mechanics/line/deck.ts";
import { OWN, READS } from "../mechanics/line/deck-fit.ts";
import { playerFlags } from "./forks.ts";
import type { Run } from "./rows.ts";
import { QUICK, readRuns } from "./rows.ts";

/** One fight of a random deck: the cards beside the starter ("+" for one made better), the starter's a shop has taken out, the parts held, the fight, the health it cost. */
export type Row = { readonly cards: readonly string[]; readonly gone?: readonly string[]; readonly parts?: readonly string[]; readonly fight: string; readonly lost: number };

/** The deck a row was played with, the Hard junk card with it. */
const deckOfRow = (r: Pick<Row, "cards" | "gone">): string[] => {
  const left = [...STARTER] as string[];
  for (const c of r.gone ?? []) left.splice(left.indexOf(c), 1);
  return [...left, game.content.hardJunk as string, ...r.cards];
};

export const OFFERED = Object.values(game.content.cards).filter((c) => c.rarity === "common" || c.rarity === "uncommon" || c.rarity === "rare");
const KNOWN = new Set<string>([...OFFERED.map((c) => c.id as string), ...STARTER]);
const REFERENCE = parseFlags(["--game", "only-skating", ...playerFlags("reference"), ...QUICK]).spec;
/**
 * The places a deck is asked to stand, as often as each weighs here, with what a run brings there: how many cards beside
 * the starter, how many of the starter gone at most, how many cards made better, how many parts. Act 1's plain fights say little of a deck, so few are played.
 */
const PLACES = [
  { act: 1, boss: false, often: 1, cards: [1, 7], gone: 1, better: 0.1, parts: 1 },
  { act: 1, boss: true, often: 1, cards: [2, 9], gone: 2, better: 0.2, parts: 2 },
  { act: 2, boss: false, often: 2, cards: [3, 14], gone: 3, better: 0.25, parts: 4 },
  { act: 2, boss: true, often: 1, cards: [4, 16], gone: 4, better: 0.3, parts: 6 },
  { act: 3, boss: false, often: 2, cards: [5, 20], gone: 6, better: 0.35, parts: 8 },
  { act: 3, boss: true, often: 1, cards: [6, 22], gone: 7, better: 0.4, parts: 9 },
  { act: 4, boss: true, often: 2, cards: [6, 24], gone: 8, better: 0.5, parts: 13 },
].map((p) => ({ ...p, fights: Object.keys(FIGHTS).filter((k) => FIGHTS[k]!.act === p.act && (FIGHTS[k]!.tier === "boss") === p.boss && FIGHTS[k]!.under !== true && FIGHTS[k]!.newcomer !== true) }));
const PARTS = Object.values(game.content.relics).filter((r) => r.rarity === "common" || r.rarity === "uncommon" || r.rarity === "rare").map((r) => r.id as string);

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

/** The health a deck loses in a fight, and the turns it `saw`; a fight lost is all of hers and as much again for the health the foes have left. */
export function loses(bot: ReturnType<typeof makeBot>, deck: readonly string[], parts: readonly string[], key: string, n: number, saw: { turns?: number } = {}): number {
  const hp = game.content.economy.maxHp;
  const made = deck.map((c) => ({ card: cardId(c.replace("+", "")), upgraded: c.endsWith("+"), tier: c.endsWith("+") ? 1 : 0 }));
  const run = initialRun(game, { seed: seed(n), difficulty: "hard", forced: {}, hp, gold: 99, relics: parts.map((p) => relicId(p)), flags: [], deck: made });
  let state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  startEncounter({ game, state, log: createLog(false) }, { caseId: caseId(fight(key) as string), soured: false, street: null });
  bot.reset();
  let foes = 1;
  for (let i = 0; i < 2000 && state.screen.screen === "encounter"; i++) {
    const es = state.screen.enc.enemies;
    foes = es.reduce((a, e) => a + Math.max(0, e.hp), 0) / Math.max(1, es.reduce((a, e) => a + e.maxHp, 0));
    const legal = legalAction(game, state, bot.decide(observe(game, state), publicModel(game, state)).key);
    if (legal === null) throw new Error("the player chose what is not legal");
    if (legal.action.t === "endTurn") saw.turns = (saw.turns ?? 0) + 1;
    const r = step(game, state, legal.action, { events: false });
    if (!r.ok) throw new Error("a legal action was rejected");
    state = r.state;
  }
  return state.screen.screen === "over" ? hp * (1 + foes) : hp - Math.max(0, state.run.hp);
}

/** A deck a run had, as an act of it began or as the run ended there. */
type Had = { readonly act: number; readonly deck: readonly string[]; readonly parts: readonly string[] };
const hadOf = (runs: readonly Run[]): Had[] =>
  runs.flatMap((r) => [
    ...r.began.map(([act, deck, parts]) => ({ act, deck, parts })),
    // What an act began with is what the one before it ended with.
    ...r.began.map(([act, deck, parts]) => ({ act: act - 1, deck, parts })),
    { act: r.act, deck: r.deck, parts: r.parts },
  ]);

function play(seconds: number, from: number, had: readonly Had[]): void {
  const bot = makeBot(game, REFERENCE);
  const r = random(from);
  const next = (): number => r.next().value;
  const one = <T>(xs: readonly T[]): T => xs[Math.floor(next() * xs.length)]!;
  const places = PLACES.flatMap((p) => Array.from({ length: p.often }, () => p));
  const t0 = performance.now();
  compareRiskWrites(false);
  for (let n = from * 100_000; performance.now() - t0 < seconds * 1000; n++) {
    const at = one(places);
    const own = new Set<string>(one(DECK_KINDS).cards);
    const hers = OFFERED.filter((c) => own.has(c.id));
    const key = one(at.fights);
    const fought = (cards: readonly string[], gone: readonly string[], parts: readonly string[]): void => {
      console.log(JSON.stringify({ cards, gone, parts, fight: key, lost: loses(bot, deckOfRow({ cards, gone }), parts, key, n) } satisfies Row));
    };
    const theirs = had.filter((h) => h.act === at.act);
    if (theirs.length > 0 && next() < 2 / 3) {
      const { deck, parts } = one(theirs);
      const gone = [...STARTER] as string[];
      const cards: string[] = [];
      for (const c of deck) {
        const i = gone.indexOf(c);
        if (i >= 0) gone.splice(i, 1);
        else if (KNOWN.has(c.replace("+", ""))) cards.push(c);
      }
      for (let k = Math.floor(next() * 4); k > 0 && cards.length > 0; k--) cards.splice(Math.floor(next() * cards.length), 1);
      for (let k = Math.floor(next() * 4); k > 0; k--) cards.push(`${one(next() < 0.5 ? hers : OFFERED).id as string}${next() < at.better ? "+" : ""}`);
      fought(cards, gone, parts);
      continue;
    }
    const [least, most] = at.cards as [number, number];
    const cards = Array.from({ length: least + Math.floor(next() * (most - least + 1)) }, () => `${one(next() < 0.6 ? hers : OFFERED).id as string}${next() < at.better ? "+" : ""}`);
    const parts = [...new Set(Array.from({ length: at.parts }, () => one(PARTS)))];
    const gone = [...STARTER].sort(() => next() - 0.5).slice(0, Math.floor(next() * (at.gone + 1)));
    fought(cards, gone, parts);
  }
}

/** Each card's effect on the health lost, all cards at once, with every fight's own mean taken out first; `pull` shrinks a card seen little. */
export function shares(rows: readonly Row[], pull = 20): Map<string, { readonly worth: number; readonly se: number; readonly n: number }> {
  const ids = [...OFFERED.map((c) => c.id as string), ...new Set<string>(STARTER)];
  const at = new Map(ids.map((k, i) => [k, i]));
  const k = ids.length;
  const counts = rows.map((r) => {
    const x = new Array<number>(k).fill(0);
    for (const c of r.cards) x[at.get(c.replace("+", ""))!]!++;
    for (const c of r.gone ?? []) x[at.get(c)!]!--;
    return x;
  });
  const means = new Map<string, { lost: number; n: number; x: number[] }>();
  rows.forEach((r, i) => {
    const m = means.get(r.fight) ?? { lost: 0, n: 0, x: new Array<number>(k).fill(0) };
    means.set(r.fight, { lost: m.lost + r.lost, n: m.n + 1, x: m.x.map((v, j) => v + counts[i]![j]!) });
  });
  const A = Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => (i === j ? pull : 0)));
  const b = new Array<number>(k).fill(0);
  const seen = new Array<number>(k).fill(0);
  let ss = 0;
  for (const [row, r] of rows.entries()) {
    const m = means.get(r.fight)!;
    const x = counts[row]!.map((v, j) => v - m.x[j]! / m.n);
    counts[row]!.forEach((v, j) => (seen[j]! += Math.abs(v)));
    const y = m.lost / m.n - r.lost;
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

// ---- the reading of a deck, fitted ---------------------------------------------------------------------------------------

type Case = { readonly deck: readonly DeckCard[]; readonly at: Stands; readonly lost: number };

const casesOf = (rows: readonly Row[]): Case[] => {
  const by = new Map(standsOf(game).map((s) => [s.id, s]));
  return rows.flatMap((r) => {
    const at = by.get(fight(r.fight) as string);
    return at === undefined ? [] : [{ deck: deckOfNames(deckOfRow(r)), at, lost: r.lost }];
  });
};

const ownOfRow = (r: Row, own: (card: string) => number): number => r.cards.reduce((n, c) => n + own(c.replace("+", "")), 0) - (r.gone ?? []).reduce((n, c) => n + own(c), 0);

const costOfRow = (r: Row, reads: Reads): number => {
  const [c] = casesOf([r]);
  return c === undefined ? 0 : costsHer(game, turnOf(game, c.deck, reads), c.at, reads);
};

/** How much of what a deck's fights cost beside the same fight's mean these numbers foretell: 1 all of it, 0 none; each fight's own level is left free. */
function share(fights: readonly { readonly id: string; readonly told: number; readonly lost: number }[]): number {
  const by = new Map<string, { told: number[]; lost: number[] }>();
  for (const f of fights) {
    const m = by.get(f.id) ?? { told: [], lost: [] };
    m.told.push(f.told);
    m.lost.push(f.lost);
    by.set(f.id, m);
  }
  let left = 0;
  let all = 0;
  for (const { told, lost } of by.values()) {
    const mt = told.reduce((a, b) => a + b, 0) / told.length;
    const ml = lost.reduce((a, b) => a + b, 0) / lost.length;
    lost.forEach((v, i) => {
      all += (v - ml) ** 2;
      left += (v - ml - (told[i]! - mt)) ** 2;
    });
  }
  return 1 - left / Math.max(1e-9, all);
}

/** What `told` has to be multiplied by to come nearest these costs, each fight's own level left free. */
function sizeOf(fights: readonly { readonly id: string; readonly told: number; readonly lost: number }[]): number {
  const by = new Map<string, { readonly told: number; readonly lost: number }[]>();
  for (const f of fights) by.set(f.id, [...(by.get(f.id) ?? []), f]);
  let xy = 0;
  let xx = 0;
  for (const fs of by.values()) {
    const mt = fs.reduce((n, f) => n + f.told, 0) / fs.length;
    for (const f of fs) [xy, xx] = [xy + (f.told - mt) * f.lost, xx + (f.told - mt) ** 2];
  }
  return Math.max(0, xy / Math.max(1e-9, xx));
}
export const foretells = (cases: readonly Case[], r: Reads): number => share(cases.map((c) => ({ id: c.at.id, told: costsHer(game, turnOf(game, c.deck, r), c.at, r), lost: c.lost })));
const foretellsRows = (rows: readonly Row[], told: (r: Row) => number): number => share(rows.map((r) => ({ id: r.fight, told: told(r), lost: r.lost })));

/** The most a size may come to where 5 is not it: a turn is ridden or not, and a run's parts make her points count for many times what the cards say. */
const MOST: Partial<Record<keyof Reads, number>> = { rides: 0.9, tricks: 40 };

/** How hard a size, and a card's own share, are held back to where they stood: the more fights speak of one, the less it counts. */
const OWN_PULL = 400;
const PULL = 8;

/** Each size moved up and down by a step while the reading foretells more, the step halved when none does. */
export function fitReads(cases: readonly Case[], from: Reads, say: (r: Reads, score: number) => void, pull = PULL): Reads {
  let r = { ...from };
  // A size few of the fights speak of stays near where it stood: each one's distance costs a little, by its logarithm.
  const scoreOf = (x: Reads): number => foretells(cases, x) - (pull / cases.length) * (Object.keys(x) as (keyof Reads)[]).reduce((n, k) => n + Math.log(x[k] / from[k]) ** 2, 0);
  let best = scoreOf(r);
  for (let step = 0.4; step > 0.04; step /= 2)
    for (let moved = true; moved; ) {
      moved = false;
      for (const k of Object.keys(r) as (keyof Reads)[])
        for (const by of [1 + step, 1 / (1 + step)]) {
          const next = { ...r, [k]: Math.min(MOST[k] ?? 5, r[k] * by) };
          const score = scoreOf(next);
          if (score <= best + 1e-5) continue;
          [r, best, moved] = [next, score, true];
        }
      say(r, best);
    }
  return r;
}

const readRows = (files: readonly string[]): Row[] => files.flatMap((f) => readFileSync(f, "utf8").trim().split("\n").filter((l) => l !== "").map((l) => JSON.parse(l) as Row));

/** What a card is priced at when it joins the starter beside these cards, in health a fight. */
export const priceIn = (cards: readonly string[], card: string): number => {
  const deck = deckOfNames([...STARTER, game.content.hardJunk as string, ...cards]);
  return lineDeckWorth(game, [...deck, ...deckOfNames([card])]) - lineDeckWorth(game, deck);
};

/** The rows of `threads` players at once, each its own process, `seconds` long. */
async function playMany(seconds: number, threads: number, out: string, decks: string | undefined): Promise<string[]> {
  const from = Math.floor(Date.now() / 1000) % 40_000;
  return Promise.all(
    Array.from({ length: threads }, (_, i) => new Promise<string>((done, fail) => {
      const file = `${out}-${i + 1}.jsonl`;
      const to = openSync(file, "w");
      const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--play", String(seconds), "--from", String(from + i), ...(decks === undefined ? [] : ["--decks", decks])], { stdio: ["ignore", to, "inherit"] });
      p.on("exit", (code) => (code === 0 ? done(file) : fail(new Error(`a player stopped with ${code}`))));
    })),
  );
}

const FIT = fileURLToPath(new URL("../mechanics/line/deck-fit.ts", import.meta.url));
const short = (o: Readonly<Record<string, number>>, digits: number): string => `{ ${Object.entries(o).map(([k, v]) => `${k}: ${Number(v.toFixed(digits))}`).join(", ")} }`;

/** Fits the reading of a deck to these rows, then each card's own share of what it leaves, says how well both foretell fights the fit did not see, and writes `deck-fit.ts` from all. */
function fitTo(files: readonly string[]): void {
  const rows = readRows(files);
  const fitOn = (rs: readonly Row[]): { reads: Reads; own: Map<string, number> } => {
    const reads = fitReads(casesOf(rs), READS, () => {});
    // The shares move from where they stood: all of them by one size first (easier foes make every card count for less),
    // then each by itself, so a few hundred fights mend them and do not start them again from nothing.
    const left = rs.map((r) => ({ ...r, lost: r.lost - costOfRow(r, reads) }));
    const size = sizeOf(left.map((r) => ({ id: r.fight, told: -ownOfRow(r, (c) => OWN[c] ?? 0), lost: r.lost })));
    const stood = (c: string): number => size * (OWN[c] ?? 0);
    return { reads, own: new Map([...shares(left.map((r) => ({ ...r, lost: r.lost + ownOfRow(r, stood) })), OWN_PULL)].map(([k, w]) => [k, stood(k) + w.worth])) };
  };
  // Every fight is foretold by a fit that did not see it, a fifth of them at a time.
  const told = [0, 1, 2, 3, 4].flatMap((fold) => {
    const tried = fitOn(rows.filter((_, i) => i % 5 !== fold));
    return rows.filter((_, i) => i % 5 === fold).map((r) => ({ id: r.fight, lost: r.lost, told: costOfRow(r, tried.reads) - ownOfRow(r, (c) => tried.own.get(c) ?? 0) }));
  });
  const before = foretellsRows(rows, (r) => costOfRow(r, READS) - ownOfRow(r, (c) => OWN[c] ?? 0));
  console.log(`${rows.length} fights. Of what a deck adds to a fight's cost, each foretold by a fit that did not see it: ${(100 * before).toFixed(0)}% as it stood, ${(100 * share(told)).toFixed(0)}% as fitted.`);
  const { reads, own } = fitOn(rows);
  writeFileSync(
    FIT,
    `// Written by \`node games/only-skating/players/worths.ts --refit\`: do not edit. What fights say of a deck's price (deck.ts).\n\nimport type { Reads } from "./deck.ts";\n\nexport const READS: Reads = ${short(reads, 3)};\n\nexport const OWN: Readonly<Record<string, number>> = ${short(Object.fromEntries([...own].sort(([a], [b]) => (a < b ? -1 : 1))), 2)};\n`,
  );
}

if (process.argv[1]?.endsWith("players/worths.ts") === true) {
  const arg = (name: string): string | undefined => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
  if (arg("--play") !== undefined) play(Number(arg("--play")), Number(arg("--from") ?? 1), arg("--decks") === undefined ? [] : hadOf(readRuns([arg("--decks")!])));
  else if (process.argv.includes("--refit")) {
    const files = await playMany(Number(arg("--refit")), Number(arg("--workers") ?? 4), arg("--out") ?? join(tmpdir(), "worths"), arg("--decks"));
    fitTo(files);
  } else if (process.argv.includes("--fit")) fitTo(process.argv.slice(process.argv.indexOf("--fit") + 1).filter((a) => !a.startsWith("--")));
  else {
    const rows = readRows(process.argv.slice(process.argv.indexOf("--read") + 1));
    const s = shares(rows);
    // A card's price here is its mean one in the decks it was seen in.
    const seen = new Map<string, number[]>();
    for (const row of rows) for (const c of new Set(row.cards)) if (!c.endsWith("+")) seen.set(c, [...(seen.get(c) ?? []), priceIn(row.cards.filter((x) => x !== c), c)]);
    const table = [...s].map(([id, w]) => ({ id, ...w, price: (seen.get(id) ?? []).reduce((a, b) => a + b, 0) / Math.max(1, seen.get(id)?.length ?? 0) })).sort((a, b) => b.worth - a.worth);
    const m = (f: (r: (typeof table)[number]) => number): number => table.reduce((a, r) => a + f(r), 0) / table.length;
    const [mw, mp] = [m((r) => r.worth), m((r) => r.price)];
    const like = m((r) => (r.worth - mw) * (r.price - mp)) / Math.sqrt(m((r) => (r.worth - mw) ** 2) * m((r) => (r.price - mp) ** 2));
    console.log(`${rows.length} fights, ${(rows.reduce((n, r) => n + r.lost, 0) / rows.length).toFixed(1)} health lost a fight; price and share go together ${like.toFixed(2)}`);
    for (const r of table) console.log(`${r.id.padEnd(20)} ${r.worth.toFixed(1).padStart(6)} ±${r.se.toFixed(1)} (${String(r.n).padStart(4)})   price ${r.price.toFixed(1).padStart(6)}`);
  }
}
