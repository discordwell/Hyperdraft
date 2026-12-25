// Writes content/starts.ts: the strongest test player there is plays runs on Regular, and what each had with it as it came to a door is
// kept; for each door one run is taken. To be run again when the cards, the foes or the maps have changed (from yard/, 10 minutes on 8 threads):
//
//   node games/santa/tools/starts.ts [--runs 80] [--seconds 500] [--workers 8] [--from 1]
//   node games/santa/tools/starts.ts --again        chooses once more among the runs played last (loops/.cache/santa/came*.json)

import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { GameState } from "../../../packages/core/src/index.ts";
import { bossCase, deckCards, enemyDef, legalAction, newRun, observe, seed, step, LAST_STOP } from "../../../packages/core/src/index.ts";
import { SKILLS, makeBot, parseFlags, publicModel, splitFlags } from "../../../packages/sim/src/index.ts";
import type { Start } from "../content/doors.ts";
import { game } from "../content/index.ts";
import { nightOf } from "../content/night.ts";

/** The doors that are not a boss: three of the last fight by what he has with him, and the first page of the later acts. */
const LAST: Readonly<Record<string, string>> = { krampus_list: "krampus-list", krampus_basket: "krampus-basket", krampus_chain: "krampus-chain" };
type Came = { readonly door: string; readonly start: Start; readonly won: boolean };
type Given = { readonly runs: number; readonly seconds: number; readonly from: number; readonly next: SharedArrayBuffer };

// ---- one run ------------------------------------------------------------------------------------------------------------

/** The door of the act's boss: its first foe's name as the page has it. */
const doorOf = (fight: string): string => LAST[fight] ?? enemyDef(game.content, game.content.cases[fight as never]!.enemies[0]!.enemy).name.replace(/,.*/, "").toLowerCase().replaceAll(" ", "-");

function had(state: GameState, boss: string | null): Start {
  const { run } = state, night = nightOf(run)!, cards = deckCards(run).filter((c) => c.lifetime === "run"), said = (c: (typeof cards)[number]): string => `${c.card}${c.tier > 0 ? "+" : ""}`;
  const card = (uid: unknown): string | undefined => { const c = cards.find((x) => x.uid === uid); return c && said(c); };
  const first = card(night.first), bested = card(night.bested);
  return {
    seed: run.seed, act: run.act, ...(boss === null ? {} : { boss, road: run.map!.taken }),
    hp: run.hp, maxHp: run.maxHp, cookies: run.gold,
    deck: cards.map(said), artifacts: run.relics, ...(run.worn === undefined || Object.keys(run.worn).length === 0 ? {} : { worn: run.worn }),
    sack: night.sack, gave: night.gave, before: night.before, here: night.been.slice(night.before.length), met: night.met,
    ...(first === undefined ? {} : { first }), ...(bested === undefined ? {} : { bested }), ...(night.moved === undefined ? {} : { moved: night.moved }),
    ...(run.removals === 0 ? {} : { removed: run.removals }),
  };
}

const CAP = 6_000;
function plays(n: number): readonly Came[] {
  const bot = makeBot(game, parseFlags(splitFlags(SKILLS.expert.flags)).spec), came: Omit<Came, "won">[] = [];
  bot.reset();
  let state = newRun(game, { seed: seed(n), difficulty: "regular" }), act = 1;
  for (let i = 0; i < CAP && state.screen.screen !== "over"; i++) {
    const { run } = state;
    if (run.act !== act && state.screen.screen === "board") {
      act = run.act;
      if (act === 2 || act === 3) came.push({ door: `act-${act}`, start: had(state, null) });
    }
    const does = legalAction(game, state, bot.decide(observe(game, state), publicModel(game, state)).key)!.action;
    if (does.t === "travel" && run.map!.stops.find((s) => s.id === does.stop)!.kind === LAST_STOP) { const boss = bossCase(game, run); came.push({ door: doorOf(boss), start: had(state, boss) }); }
    const r = step(game, state, does);
    if (!r.ok) throw new Error(`run ${n}: ${JSON.stringify(does)} is refused`);
    state = r.state;
  }
  const won = state.screen.screen === "over" && state.screen.result === "won";
  return came.map((c) => ({ ...c, won }));
}

// ---- one of them for each door --------------------------------------------------------------------------------------------

const RARE: Readonly<Record<string, number>> = { common: 1, uncommon: 2, rare: 3 };
/** How much there is to see in a deck: every kind of card once, the rarer the more, and what is improved. */
const toSee = (s: Start): number => [...new Set(s.deck)].reduce((n, c) => n + (RARE[game.content.cards[c.replace("+", "") as never]?.rarity ?? ""] ?? 0) + (c.endsWith("+") ? 0.5 : 0), 0);
const REINDEER = game.content.firstChoice!.relics!.map(String);

/** Neither the best nor the worst: of those that came there with a middling night left, the one with most to see; another run and another reindeer than the doors before it, where there is one. */
function picks(all: readonly Came[]): Readonly<Record<string, Start>> {
  const out: Record<string, Start> = {}, runs = new Set<number>(), led = new Map<string, number>();
  for (const door of NAMES) {
    const there = all.filter((c) => c.door === door).map((c) => c.start).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp || a.seed - b.seed), quarter = Math.floor(there.length / 4), middle = there.slice(quarter, there.length - quarter);
    if (middle.length === 0) throw new Error(`no run came to ${door}: give it more --runs`);
    const front = (s: Start): string => s.artifacts.find((a) => REINDEER.includes(a)) ?? "";
    const worth = (s: Start): number => toSee(s) + Math.min(6, s.gave.length) * 2 - (runs.has(s.seed) ? 12 : 0) - 4 * (led.get(front(s)) ?? 0);
    const best = middle.reduce((a, b) => (worth(b) > worth(a) ? b : a));
    out[door] = best;
    runs.add(best.seed);
    led.set(front(best), (led.get(front(best)) ?? 0) + 1);
    console.log(`${door}: ${there.length} runs came, with ${there.map((s) => s.hp).join(" ")} minutes; run ${best.seed} with ${best.hp}, ${best.gave.length} presents given`);
  }
  return out;
}
const BOSSES = game.content.acts.flatMap((a) => [a.boss, ...(a.others?.bosses ?? [])].map((b) => doorOf(b.fallback)));
const NAMES = [...Object.values(LAST), "act-2", "act-3", ...BOSSES.filter((d) => !Object.values(LAST).includes(d))];

const HEAD = `// What a run had with it as it came to each door (doors.ts). Written by tools/starts.ts out of runs the strongest test player played on
// Regular: run it again when the cards, the foes or the maps have changed, and write nothing here by hand.

import type { Start } from "./doors.ts";

export const STARTS = {
`;
/** A value as this file's neighbours would write it; a list on one line, however long. */
const written = (v: unknown): string => (Array.isArray(v) ? `[${v.map(written).join(", ")}]` : typeof v === "object" && v !== null ? `{ ${Object.entries(v).map(([k, x]) => `${/^\w+$/.test(k) ? k : JSON.stringify(k)}: ${written(x)}`).join(", ")} }` : JSON.stringify(v));
const LINES: readonly (readonly (keyof Start)[])[] = [["seed", "act", "boss", "road"], ["hp", "maxHp", "cookies", "removed"], ["deck"], ["first", "bested"], ["artifacts", "worn"], ["sack", "gave"], ["before", "here"], ["met", "moved"]];
const file = (starts: Readonly<Record<string, Start>>): string => `${HEAD}${Object.entries(starts).map(([name, s]) => `  ${/^\w+$/.test(name) ? name : JSON.stringify(name)}: {\n${LINES.map((l) => l.filter((k) => s[k] !== undefined)).filter((l) => l.length > 0).map((l) => `    ${l.map((k) => `${k}: ${written(s[k])}`).join(", ")},\n`).join("")}  },\n`).join("")}} as const satisfies Readonly<Record<string, Start>>;
export type StartName = keyof typeof STARTS;
`;

if (isMainThread) {
  const { values: v } = parseArgs({ options: { again: { type: "boolean", default: false }, runs: { type: "string", default: "80" }, seconds: { type: "string", default: "500" }, workers: { type: "string", default: "8" }, from: { type: "string", default: "1" } } });
  const next = new SharedArrayBuffer(4), all: Came[] = [], kept = new URL("../../../loops/.cache/santa/", import.meta.url);
  mkdirSync(kept, { recursive: true });
  if (v.again) for (const f of readdirSync(kept)) if (/^came.*\.json$/.test(f)) all.push(...(JSON.parse(readFileSync(new URL(f, kept), "utf8")) as Came[]));
  if (!v.again) await Promise.all(Array.from({ length: Number(v.workers) }, () => new Promise<void>((good, bad) => {
    const given: Given = { runs: Number(v.runs), seconds: Number(v.seconds), from: Number(v.from), next };
    const w = new Worker(new URL(import.meta.url), { workerData: given });
    w.on("message", (came: readonly Came[]) => all.push(...came)).once("error", bad).once("exit", () => good());
  })));
  if (!v.again) writeFileSync(new URL("came.json", kept), JSON.stringify(all));
  console.log(`${new Set(all.map((c) => c.start.seed)).size} runs came past the first door, ${new Set(all.filter((c) => c.won).map((c) => c.start.seed)).size} of them won`);
  writeFileSync(new URL("../content/starts.ts", import.meta.url), file(picks(all)));
} else {
  const g = workerData as Given, next = new Int32Array(g.next), until = performance.now() + g.seconds * 1000;
  for (let i = Atomics.add(next, 0, 1); i < g.runs && performance.now() < until; i = Atomics.add(next, 0, 1)) parentPort!.postMessage(plays(g.from + i));
}
