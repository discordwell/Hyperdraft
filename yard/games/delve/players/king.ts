// The last fight, for the decks of runs that came that far: what he costs whoever beats him, whom he ends, how many notches
// of his health bar go in one Work, and how his fight ends.
//
//   node games/delve/players/king.ts --rows runs.jsonl[,more.jsonl] [--ways men,house,gold] [--each 2] [--own] [--full] [--keep fights.jsonl] [--works]
//
// `--rows` are whole runs of packages/sim/bin/play-build.ts made with --acts. Each deck that stood before him meets him in
// every way named, with `--each` shuffles, by the player that played the run. `--own`: only the way its run met him, as it
// did. `--full`: as if she came to him with all her health. `--works`: a line for each Work. Also [--workers 8].

import { appendFileSync, readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import type { CaseId, Game, GameEvent, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { legalAction, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { parseFlags, splitFlags } from "../../../packages/sim/src/cli.ts";
import type { KitRow } from "../../../packages/sim/src/kit-row.ts";
import { publicModel } from "../../../packages/sim/src/index.ts";
import { makeBot } from "../../../packages/sim/src/task.ts";
import { KINGS } from "../content/act3/foes.ts";
import type { KingsWay } from "../content/act3/ways.ts";
import { KING_COMES } from "../content/act3/ways.ts";
import { game as delve } from "../content/index.ts";
import { NOTCHED } from "../mechanics/course/foes/counts.ts";

const flag = (name: string, or: string): string => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : (process.argv[i + 1] ?? or); };
const has = (name: string): boolean => process.argv.includes(`--${name}`);

/** One Work: what it took from him, the notches it took him past, his health after it, and what she lost in it and in the foes' turn after it. */
type Work = { readonly took: number; readonly notches: number; /** Those he came to in the foes' turn after it, by Cracks nearly always. */ readonly later: number; readonly left: number; readonly inWork: number; readonly after: number; /** The notches still ahead of him as the Work began that a blow ended him past. */ readonly skipped: number };
type Fight = { readonly seed: number; readonly way: KingsWay; readonly shuffle: number; readonly hard: boolean; readonly hpIn: number; readonly maxHp: number; readonly won: boolean; readonly lost: number; readonly healed: number; readonly works: readonly Work[] };

const flat = (xs: readonly LogEntry[], foes = false): { readonly ev: GameEvent; readonly foes: boolean }[] => xs.flatMap((x) => ("block" in x ? flat(x.children, foes || x.block === "enemyTurn" || x.block === "enemyAct") : [{ ev: x, foes }]));

const act = (game: Game, state: GameState, key: string): { readonly state: GameState; readonly events: readonly LogEntry[] } => {
  const legal = legalAction(game, state, key as Parameters<typeof legalAction>[2]);
  const next = legal === null ? null : step(game, state, legal.action, { events: true });
  if (next === null || !next.ok) throw new Error(`refused: ${key}`);
  return { state: next.state, events: next.events };
};

/** The game with him coming in this one way. */
const comingAs = (way: KingsWay): Game => {
  const fight = KING_COMES.find((k) => k.way === way)!.fight;
  const only = (a: Game["content"]["acts"][number]): typeof a => { const { bosses: _, ...others } = a.others ?? {}; return { ...a, boss: { variants: [], fallback: fight as CaseId }, others }; };
  return { ...delve, content: { ...delve.content, acts: delve.content.acts.map((a) => (a.act === 3 ? only(a) : a)) as unknown as Game["content"]["acts"] } };
};

/** The run as it stood before the step into his fight, and that step; null for a run that never came to him. */
function before(row: KitRow): { readonly state: GameState; readonly key: string; readonly way: KingsWay } | null {
  const met = row.fights.find((f) => f.act === 3 && f.tier === "boss"), way = KING_COMES.find((k) => k.fight === met?.case)?.way;
  if (way === undefined || row.acts === undefined) return null;
  let state = newRun(delve, { seed: seed(row.seed), difficulty: row.difficulty as "hard" });
  for (const key of row.acts.keys) {
    const next = act(delve, state, key).state;
    if (next.screen.screen === "encounter" && next.screen.enc.caseId === met!.case) return { state, key, way };
    state = next;
  }
  return null;
}

const him = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc.enemies.find((e) => KINGS.includes(e.enemy)) : undefined);

function fightOf(row: KitRow, from: { readonly state: GameState; readonly key: string }, way: KingsWay, shuffle: number): Fight {
  const game = comingAs(way), flags = splitFlags(row.plays ?? "").filter((x, i, all) => x !== "--draft" && all[i - 1] !== "--draft" && x !== "--route" && all[i - 1] !== "--route" && x !== "--habits" && all[i - 1] !== "--habits" && x !== "--overlooks" && all[i - 1] !== "--overlooks");
  const bot = makeBot(game, parseFlags(["--game", "delve", ...flags]).spec);
  bot.reset();
  const run = { ...from.state.run, ...(shuffle === 0 ? {} : { seed: seed(row.seed + 7919 * shuffle) }), ...(has("full") ? { hp: from.state.run.maxHp } : {}) };
  let { state } = act(game, { ...from.state, run }, from.key);
  const parts = NOTCHED[KINGS_KEY[way]]!.parts, hpIn = state.run.hp, { maxHp } = state.run;
  const works: Work[] = [];
  let lost = 0, healed = 0, king = him(state)!, was = king.hp, high = 0, now = { took: 0, notches: 0, later: 0, inWork: 0, after: 0 };
  const behind = (hp: number): number => Array.from({ length: parts - 1 }, (_, i) => i + 1).filter((i) => hp * parts <= king.maxHp * i).length;
  for (let i = 0; i < 4000 && state.screen.screen === "encounter" && state.screen.enc.turn <= 40; i++) {
    const turn = state.screen.enc.turn, start = high;
    const next = act(game, state, bot.decide(observe(game, state), publicModel(game, state)).key);
    for (const { ev, foes } of flat(next.events)) {
      if (ev.e === "encounterEnded") break;
      if (ev.e !== "hp") continue;
      if (ev.unit.unit === "player") {
        if (ev.delta > 0) healed += ev.delta;
        else { lost -= ev.delta; if (foes) now.after -= ev.delta; else now.inWork -= ev.delta; }
      } else if (ev.unit.uid === king.uid) {
        if (ev.delta < 0 && !foes) now.took -= ev.delta;
        was = ev.after;
        const at = ev.after <= 0 ? high : behind(ev.after);
        if (at > high) { if (foes) now.later += at - high; else now.notches += at - high; high = at; }
      }
    }
    state = next.state;
    king = him(state) ?? king;
    const ended = state.screen.screen !== "encounter";
    if (state.screen.screen !== "encounter" || state.screen.enc.turn !== turn) {
      works.push({ ...now, left: ended && was > 0 ? was : Math.max(0, was), skipped: was <= 0 ? parts - 1 - start - now.notches - now.later : 0 });
      now = { took: 0, notches: 0, later: 0, inWork: 0, after: 0 };
    }
  }
  const won = was <= 0;
  return { seed: row.seed, way, shuffle, hard: row.difficulty === "hard", hpIn, maxHp, won, lost, healed, works };
}
const KINGS_KEY: Readonly<Record<KingsWay, string>> = { men: "stowe", house: "kinghouse", gold: "kinggold" };

const rowsOf = (): KitRow[] => flag("rows", "").split(",").flatMap((f) => readFileSync(f, "utf8").split("\n").filter((l) => l.trim() !== "").map((l) => JSON.parse(l) as KitRow)).filter((r) => r.fights.some((f) => f.act === 3 && f.tier === "boss"));

const mean = (xs: readonly number[]): string => (xs.length === 0 ? "-" : (xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(1));
const mid = (xs: readonly number[]): number => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? Number.NaN;
const share = (n: number, of: number): string => `${n} of ${of}`;

function told(name: string, fights: readonly Fight[]): string {
  const won = fights.filter((f) => f.won), free = won.filter((f) => f.lost === 0), most = (f: Fight): number => Math.max(...f.works.map((w) => w.notches + w.skipped));
  const quick = (of: readonly Fight[]): string => `${of.filter((f) => most(f) >= 2).length} pass two notches or more in one Work (${of.filter((f) => f.works.some((w) => w.skipped > 0)).length} end past one), ${of.filter((f) => most(f) < 2).length} never do`;
  const all = fights.flatMap((f) => f.works), sum = (of: (w: Work) => number): number => all.reduce((n, w) => n + of(w), 0);
  const by = [1, 2, 3, 4, 5, 6, 7, 8].flatMap((t) => { const of = fights.filter((f) => (t === 8 ? f.works.length >= 8 : f.works.length === t)); return of.length === 0 ? [] : [`${t}${t === 8 ? "+" : ""}: ${of.filter((f) => f.won).length}/${of.length} at ${mean(of.filter((f) => f.won).map((f) => f.lost))}`]; });
  return [
    `${name}: ends ${share(fights.length - won.length, fights.length)}. Whoever beats him lost ${mean(won.map((f) => f.lost))} (middle ${mid(won.map((f) => f.lost))}) of ${mean(won.map((f) => f.hpIn))}, in ${mean(won.map((f) => f.works.length))} turns; ${free.length} of ${won.length} lost nothing, ${won.filter((f) => f.lost >= 10).length} lost 10 or more`,
    `   lost in her Work ${mean(won.map((f) => f.works.reduce((s, w) => s + w.inWork, 0)))}, in the foes' turn ${mean(won.map((f) => f.works.reduce((s, w) => s + w.after, 0)))}; those he ended lost ${mean(fights.filter((f) => !f.won).map((f) => f.works.reduce((s, w) => s + w.inWork, 0)))} and ${mean(fights.filter((f) => !f.won).map((f) => f.works.reduce((s, w) => s + w.after, 0)))}, in ${mean(fights.filter((f) => !f.won).map((f) => f.works.length))} turns`,
    `   of the wins: ${quick(won)}; of the free ones: ${quick(free)}. Notches come to in her Work ${sum((w) => w.notches)}, in the foes' turn ${sum((w) => w.later)}, gone past by the blow that ends him ${sum((w) => w.skipped)}`,
    `   won and what it cost, by the turn it ended: ${by.join(", ")}`,
  ].join("\n");
}

if (!isMainThread) {
  const { step: mine, of } = workerData as { readonly step: number; readonly of: number }, rows = rowsOf(), out: Fight[] = [];
  for (let i = mine; i < rows.length; i += of) {
    const row = rows[i]!, from = before(row);
    if (from === null) continue;
    for (const way of has("own") ? [from.way] : (flag("ways", "men,house,gold").split(",") as KingsWay[])) for (let s = 0; s < (has("own") ? 1 : Number(flag("each", "1"))); s++) {
      try { out.push(fightOf(row, from, way, s)); } catch (e) { console.error(`${row.seed} ${way} ${s}: ${e instanceof Error ? e.message : String(e)}`); }
    }
  }
  parentPort?.postMessage(out);
} else if (import.meta.main) {
  const of = Math.min(Number(flag("workers", String(availableParallelism()))), rowsOf().length);
  const fights = (await Promise.all(Array.from({ length: of }, (_, step) => new Promise<readonly Fight[]>((good, bad) => { const w = new Worker(fileURLToPath(import.meta.url), { argv: process.argv.slice(2), workerData: { step, of } }); w.once("message", good); w.once("error", bad); })))).flat().sort((a, b) => a.seed - b.seed || a.shuffle - b.shuffle);
  if (flag("keep", "") !== "") appendFileSync(flag("keep", ""), fights.map((f) => `${JSON.stringify(f)}\n`).join(""));
  if (has("works")) for (const f of fights) console.log(`${f.seed} ${f.way} ${f.shuffle} ${f.won ? "won" : "LOST"} ${f.hpIn} of ${f.maxHp}, lost ${f.lost}: ${f.works.map((w) => `${w.took}${w.notches > 0 ? ` (${w.notches} notches)` : ""}${w.later > 0 ? ` (then ${w.later})` : ""}${w.skipped > 0 ? ` past ${w.skipped}` : ""}${w.inWork > 0 ? ` -${w.inWork} in it` : ""}${w.after > 0 ? ` -${w.after}` : ""}`).join(" | ")}`);
  for (const way of new Set(fights.map((f) => f.way))) console.log(told(way, fights.filter((f) => f.way === way)));
  if (!has("brief")) console.log(told("all", fights));
}
