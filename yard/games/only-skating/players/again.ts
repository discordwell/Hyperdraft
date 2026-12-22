// What her choices are worth: the fights of whole runs fought again, each with one thing about the run changed. Fights are
// paired, the same foes with the same shuffles at the same health, so forty decks say what four hundred whole runs would.
//
//   node games/only-skating/players/again.ts --play --out DIR [--player giftless] [--runs 40] [--from 0] [--workers 3] [--seconds 60]
//   node games/only-skating/players/again.ts --fight --out DIR [--arms as,cards-other] [--workers 3] [--seconds 60]
//   node games/only-skating/players/again.ts --ones --out DIR [--rows 12] [--workers 3] [--seconds 60]
//   node games/only-skating/players/again.ts --read DIR [DIR2 ...]
//
// `--play`: whole runs of a player of rows.ts, the careful one unless named, on Hard, to Act 4's door: every fight from Act 2 on is kept as it
// stood before it began, with what she was offered beside each card and part she has. `--fight`: each kept fight fought
// again in every arm. Both write a line as soon as it is known and skip what is there, so a stopped job goes on where it was.
//
// The arms:
// - `as`: as she came to it;
// - `cards-other`: every card she took from a reward changed for another of the same three; `cards-out`: those cards gone;
// - `parts-other`: every part changed for another of the same offer; `parts-out`: all of them gone;
// - `parts-theirs`: her parts changed for as many of another run's, who had another kind of deck.
//
// `--ones`: what each part does alone. Some of the kept fights with no parts at all (`parts-out`), then with one part and
// no other (`one:<part>`), for every part that works in a fight; read apart for the decks it suits (fit.ts `lineSuits`)
// and those it does not.
//
// A fight costs the health it takes; one she loses, all she came with.

import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Action, CardId, CardUid, GameState, RelicId } from "../../../packages/core/src/index.ts";
import { cardId, compareRiskWrites, legalAction, newRun, observe, relicId, seed, step } from "../../../packages/core/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { publicModel, seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import type { PartKey } from "../content/keys.ts";
import { FIGHTS, PART_KEYS } from "../content/keys.ts";
import { PARTS } from "../content/parts.ts";
import { lineSuits } from "../mechanics/line/fit.ts";
import { kindOfDeck, playerOf } from "./rows.ts";

export const ARMS = ["as", "cards-other", "cards-out", "parts-other", "parts-out", "parts-theirs"] as const;
export type Arm = (typeof ARMS)[number] | `one:${PartKey}`;
/** The parts whose rule is the run's, which no fight shows. */
const OF_THE_RUN: readonly PartKey[] = ["wood_chipper", "no_skating_sign"];
const ONES = PART_KEYS.filter((k) => PARTS[k].run === undefined && !OF_THE_RUN.includes(k)).map((k) => `one:${k}` as const);

/** A part she has, how she came by it, and what else she could have taken there. */
type Took = { readonly part: string; readonly from: string; readonly act: number; readonly others: readonly string[] };
/** A fight as it stood before it began: the state, the step that began it, and what she came by on the way. */
type Kept = { readonly fight: string; readonly act: number; readonly before: GameState; readonly action: Action };
type Played = { readonly seed: number; readonly won: boolean; readonly act: number; readonly cards: Readonly<Record<string, readonly string[]>>; readonly parts: readonly Took[]; readonly kind: string; readonly fights: readonly Kept[] };
type Fought = { readonly seed: number; readonly n: number; readonly fight: string; readonly act: number; readonly arm: Arm; readonly hp: number; readonly took: number; readonly lost: boolean; readonly turns: number; /** Of a part alone: that it suits the deck. */ readonly suits?: boolean };

const keyOf = new Map(Object.keys(FIGHTS).map((k) => [k.replace(/-/g, "_"), k]));
/** The act no run is played past: its crowd takes the player minutes a turn. */
const LAST = 3;

function choose(bot: Bot, state: GameState): Action {
  const legal = legalAction(game, state, bot.decide(observe(game, state), publicModel(game, state)).key);
  if (legal === null) throw new Error("the player chose what is not legal");
  return legal.action;
}
function after(state: GameState, action: Action): GameState {
  const r = step(game, state, action, { events: false });
  if (!r.ok) throw new Error("a legal action was rejected");
  return r.state;
}

/** Where a part came from, by the screen it was taken on. */
function placeOf(s: GameState): string {
  if (s.screen.screen === "fence") return "shop";
  if (s.screen.screen !== "reward") return "other";
  const q = s.screen.queue[0];
  if (q?.choice === "prizeRelic") return "opening" in q && q.opening === true ? "first" : "stash";
  return q?.choice === "eliteRelic" ? "hard" : q?.choice === "bossRelic" ? "boss" : "other";
}

export function playOut(runSeed: number, bot: Bot): Played {
  let state: GameState = newRun(game, { seed: seed(runSeed), difficulty: "hard" });
  bot.reset();
  const cards: Record<string, readonly string[]> = {};
  const parts: Took[] = [];
  const fights: Kept[] = [];
  let won = false;
  for (let i = 0; i < 20_000; i++) {
    const s = state.screen;
    if (s.screen === "over") {
      won = s.result === "won";
      break;
    }
    if (state.run.act > LAST) {
      won = true;
      break;
    }
    const action = choose(bot, state);
    const next = after(state, action);
    if (action.t === "takeCard" && s.screen === "reward" && s.queue[0]?.choice === "card") {
      const others = s.queue[0].options.map((o) => o.card as string).filter((c) => c !== (action.card as string));
      for (const uid of Object.keys(next.run.deck)) if (!(uid in state.run.deck) && s.queue[0].all !== true) cards[uid] = others;
    }
    if (action.t === "takeRelic" || action.t === "buyRelic") {
      const q = s.screen === "reward" ? s.queue[0] : undefined;
      const shown = s.screen === "fence" ? s.stock.relics.filter((r) => !r.sold).map((r) => r.relic) : q !== undefined && q.choice !== "card" && q.choice !== "thing" ? q.options : [];
      parts.push({ part: action.relic, from: placeOf(state), act: state.run.act, others: shown.filter((r) => r !== action.relic) });
    }
    if (s.screen !== "encounter" && next.screen.screen === "encounter" && next.run.act >= 2) {
      const id = next.screen.enc.caseId as string;
      fights.push({ fight: keyOf.get(id) ?? id, act: next.run.act, before: state, action });
    }
    state = next;
  }
  const deck = Object.values(state.run.deck).filter((c) => c.lifetime === "run").map((c) => c.card as string);
  return { seed: runSeed, won, act: state.run.act, cards, parts, kind: kindOfDeck(deck)[0], fights };
}

/** A number in [0, 1) that is always the same for the same words. */
function draw(...of: readonly (string | number)[]): number {
  let h = 2166136261;
  for (const c of of.join("|")) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
  return ((h ^ (h >>> 13)) >>> 0) / 2 ** 32;
}

/** The parts of a run changed for these, with what a part gives or takes of her most health as it comes and goes. */
function withParts(s: GameState, to: readonly string[]): void {
  const most = (ids: readonly string[]): number => ids.reduce((n, r) => n + (game.content.relics[relicId(r)]?.maxHp ?? 0), 0);
  const more = most(to) - most(s.run.relics);
  s.run.maxHp = Math.max(1, s.run.maxHp + more);
  s.run.hp = Math.min(s.run.maxHp, Math.max(1, s.run.hp + Math.min(0, more)));
  s.run.relics = to.map((r) => relicId(r) as RelicId);
}

/** The fight's start in one arm, or null where the arm changes nothing about this run. */
export function startOf(run: Played, n: number, arm: Arm, theirs: readonly string[]): GameState | null {
  const kept = run.fights[n]!;
  const s = structuredClone(kept.before);
  if (arm === "cards-other" || arm === "cards-out") {
    let some = false;
    for (const [uid, others] of Object.entries(run.cards)) {
      const at = Number(uid) as unknown as CardUid;
      const c = s.run.deck[at];
      if (c === undefined) continue;
      some = true;
      if (arm === "cards-out") delete s.run.deck[at];
      else if (others.length > 0) (c as { card: CardId }).card = cardId(others[Math.floor(draw(run.seed, uid) * others.length)]!);
    }
    if (!some) return null;
  }
  const own = s.run.relics as readonly string[];
  if (arm === "parts-out") withParts(s, []);
  if (arm.startsWith("one:")) withParts(s, [arm.slice(4)]);
  if (arm === "parts-theirs") withParts(s, theirs.slice(0, own.length));
  if (arm === "parts-other") {
    const to: string[] = [];
    for (const r of own) {
      const others = (run.parts.find((p) => p.part === r)?.others ?? []).filter((o) => !to.includes(o) && !own.includes(o));
      to.push(others.length === 0 ? r : others[Math.floor(draw(run.seed, r) * others.length)]!);
    }
    withParts(s, to);
  }
  if (arm.startsWith("parts") && own.length === 0) return null;
  // Without Bolt Cutters she could not have gone there at all.
  const r = step(game, s, kept.action, { events: false });
  return r.ok ? r.state : null;
}

function fightOut(run: Played, n: number, arm: Arm, theirs: readonly string[], bot: Bot): Fought | null {
  let s = startOf(run, n, arm, theirs);
  if (s === null || s.screen.screen !== "encounter") return null;
  bot.reset();
  const hp = s.run.hp;
  let turns = 0;
  for (let i = 0; i < 2000 && s.screen.screen === "encounter"; i++) {
    const a = choose(bot, s);
    if (a.t === "endTurn") turns++;
    s = after(s, a);
  }
  const lost = s.screen.screen === "over" || s.screen.screen === "encounter";
  const left = lost ? 0 : Math.max(0, s.run.hp);
  const suits = arm.startsWith("one:") ? { suits: lineSuits(game, run.fights[n]!.before.run)(relicId(arm.slice(4)) as RelicId) } : {};
  return { seed: run.seed, n, fight: run.fights[n]!.fight, act: run.fights[n]!.act, arm, hp, took: hp - left, lost, turns, ...suits };
}

// ---- the table ---------------------------------------------------------------------------------------------------------

const lines = <T>(f: string): T[] => (existsSync(f) ? readFileSync(f, "utf8").split("\n").filter((l) => l !== "").map((l) => JSON.parse(l) as T) : []);
const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);
const se = (xs: readonly number[]): number => (xs.length < 2 ? 0 : Math.sqrt(xs.reduce((a, x) => a + (x - mean(xs)) ** 2, 0) / (xs.length - 1) / xs.length));

export function tableOf(dir: string): string {
  const fought = lines<Fought>(join(dir, "fights.jsonl"));
  const runs = lines<{ seed: number; won: boolean; act: number; parts: Took[]; kind: string }>(join(dir, "runs.jsonl"));
  const by = new Map<string, Partial<Record<Arm, Fought>>>();
  for (const f of fought) if (!f.arm.startsWith("one:")) by.set(`${f.seed}:${f.n}`, { ...by.get(`${f.seed}:${f.n}`), [f.arm]: f });
  // The fights she won as she was, each arm beside them.
  const won = [...by.values()].filter((x) => x.as !== undefined && !x.as.lost);
  const out = [`${dir}: ${runs.length} runs, ${runs.filter((r) => r.won).length} through Act 3; ${won.length} fights won as they were, in at ${mean(won.map((x) => x.as!.hp)).toFixed(0)}`];
  const tier = (k: string): string => FIGHTS[k]?.tier ?? "?";
  const groups: readonly (readonly [string, (f: Fought) => boolean])[] = [
    ["all", () => true],
    ["Act 2", (f) => f.act === 2],
    ["Act 3", (f) => f.act === 3],
    ["ordinary", (f) => tier(f.fight) === "normal"],
    ["hard", (f) => tier(f.fight) === "elite"],
    ["bosses", (f) => tier(f.fight) === "boss"],
  ];
  out.push(`${"".padEnd(13)} ${groups.map(([g]) => g.padStart(9)).join("")}   more than as it was   lost`);
  for (const arm of ARMS) {
    const pairs = won.flatMap((x) => (x[arm] === undefined ? [] : [[x.as!, x[arm]!] as const]));
    const cells = groups.map(([, is]) => mean(pairs.filter(([a]) => is(a)).map(([, b]) => b.took)).toFixed(1).padStart(9));
    const more = pairs.map(([a, b]) => b.took - a.took);
    out.push(`${arm.padEnd(13)} ${cells.join("")}   ${mean(more).toFixed(1).padStart(6)} +-${se(more).toFixed(1).padStart(4)} (${pairs.length})   ${Math.round(100 * mean(pairs.map(([, b]) => (b.lost ? 1 : 0))))}%`);
  }
  const froms = ["first", "stash", "hard", "boss", "shop", "other"];
  const through = runs.filter((r) => r.act >= LAST);
  out.push(`parts a run that came to Act 3 (${through.length}): ${mean(through.map((r) => r.parts.length)).toFixed(1)}, by act ${[1, 2, 3].map((a) => mean(through.map((r) => r.parts.filter((p) => p.act === a).length)).toFixed(1)).join(" / ")}; from ${froms.map((f) => `${f} ${mean(through.map((r) => r.parts.filter((p) => p.from === f).length)).toFixed(1)}`).join(", ")}`);
  return out.join("\n");
}

/** What each part does alone, by what it saves of her health a fight, in the decks it suits and in the others. */
export function onesOf(dir: string): string {
  const fought = lines<Fought>(join(dir, "fights.jsonl"));
  const none = new Map(fought.filter((f) => f.arm === "parts-out").map((f) => [`${f.seed}:${f.n}`, f]));
  const rows = ONES.map((arm) => {
    const of = fought.filter((f) => f.arm === arm && none.has(`${f.seed}:${f.n}`));
    const saves = (is: boolean): number[] => of.filter((f) => f.suits === is).map((f) => none.get(`${f.seed}:${f.n}`)!.took - f.took);
    return { part: arm.slice(4), suited: saves(true), other: saves(false) };
  });
  const cell = (xs: readonly number[]): string => (xs.length === 0 ? "" : `${mean(xs).toFixed(1)} +-${se(xs).toFixed(1)} (${xs.length})`).padStart(18);
  const all = (at: "suited" | "other"): string => cell(rows.flatMap((r) => r[at]));
  return [`${"".padEnd(20)} ${"suits".padStart(18)} ${"does not".padStart(18)}`, ...rows.sort((a, b) => mean(b.suited) - mean(a.suited)).map((r) => `${r.part.padEnd(20)} ${cell(r.suited)} ${cell(r.other)}`), `${"all".padEnd(20)} ${all("suited")} ${all("other")}`].join("\n");
}

// ---- the jobs ----------------------------------------------------------------------------------------------------------

type Job = { readonly do: "play"; readonly seed: number } | { readonly do: "fight"; readonly run: number; readonly n: number; readonly arm: Arm; readonly theirs: readonly string[] };

if (!isMainThread && (workerData as { readonly again?: string } | null)?.again !== undefined) {
  compareRiskWrites(false);
  const dir = (workerData as { readonly again: string }).again;
  const careful = playerOf("careful");
  const { player } = workerData as { readonly player: string };
  // The fights are fought by the careful player whoever came to them, so that two players' tables differ by their runs.
  const plays = player === "careful" ? careful : playerOf(player);
  let runs: Map<number, Played> | null = null;
  parentPort!.on("message", (j: Job) => {
    if (j.do === "play") return parentPort!.postMessage(playOut(j.seed, plays));
    runs ??= new Map(lines<Played>(join(dir, "kept.jsonl")).map((r) => [r.seed, r]));
    parentPort!.postMessage(fightOut(runs.get(j.run)!, j.n, j.arm, j.theirs, careful));
  });
} else if (isMainThread && process.argv[1]?.endsWith("players/again.ts") === true) {
  const arg = (name: string): string | undefined => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
  if (process.argv.includes("--read")) {
    for (const d of process.argv.slice(process.argv.indexOf("--read") + 1)) console.log(tableOf(d));
  } else {
    const dir = arg("--out") ?? "again";
    mkdirSync(dir, { recursive: true });
    const until = Date.now() + 1000 * Number(arg("--seconds") ?? 60);
    const kept = join(dir, "kept.jsonl");
    const jobs: Job[] = [];
    if (process.argv.includes("--play")) {
      const had = new Set(lines<{ seed: number }>(join(dir, "runs.jsonl")).map((r) => r.seed));
      jobs.push(...seedsOf("dev", Number(arg("--runs") ?? 40), Number(arg("--from") ?? 0)).filter((s) => !had.has(s)).map((s) => ({ do: "play" as const, seed: s })));
    } else {
      const ones = process.argv.includes("--ones");
      const arms = (ones ? ["parts-out", ...ONES] : (arg("--arms")?.split(",") ?? ARMS)) as readonly Arm[];
      const had = new Set(lines<Fought>(join(dir, "fights.jsonl")).map((f) => `${f.seed}:${f.n}:${f.arm}`));
      const runs = lines<Played>(kept);
      // Another run's parts: the next one whose deck is of another kind and that had as many by then.
      const theirsFor = (at: number, many: number): readonly string[] => {
        const mine = runs[at]!;
        for (let i = 1; i < runs.length; i++) {
          const r = runs[(at + i) % runs.length]!;
          if (r.kind !== mine.kind && r.parts.length >= many) return r.parts.map((p) => p.part);
        }
        return [];
      };
      const rows = runs.flatMap((r, at) => r.fights.map((f, n) => ({ r, n, theirs: theirsFor(at, f.before.run.relics.length) })));
      // Spread over the runs, so that a job cut short says something of every run.
      rows.sort((a, b) => draw(a.r.seed, a.n, "order") - draw(b.r.seed, b.n, "order"));
      for (const { r, n, theirs } of ones ? rows.slice(0, Number(arg("--rows") ?? 12)) : rows) for (const arm of arms) if (!had.has(`${r.seed}:${n}:${arm}`) && !(arm === "parts-theirs" && theirs.length === 0)) jobs.push({ do: "fight", run: r.seed, n, arm, theirs });
    }
    const all = jobs.length;
    let done = 0;
    await Promise.all(
      Array.from({ length: Math.min(Number(arg("--workers") ?? 3), jobs.length) }, () => new Promise<void>((end, fail) => {
        const w = new Worker(new URL(import.meta.url), { workerData: { again: dir, player: arg("--player") ?? "careful" } });
        const next = (): void => {
          const j = Date.now() > until ? undefined : jobs.shift();
          if (j === undefined) void w.terminate().then(() => end());
          else w.postMessage(j);
        };
        w.on("message", (r: Played | Fought | null) => {
          done++;
          if (r !== null && "fights" in r) {
            appendFileSync(kept, `${JSON.stringify(r)}\n`);
            const { fights, cards, ...short } = r;
            void cards;
            appendFileSync(join(dir, "runs.jsonl"), `${JSON.stringify({ ...short, fights: fights.length })}\n`);
          } else if (r !== null) appendFileSync(join(dir, "fights.jsonl"), `${JSON.stringify(r)}\n`);
          next();
        });
        w.on("error", fail);
        next();
      })),
    );
    console.log(`${done} of ${all} done`);
    if (process.argv.includes("--ones")) console.log(onesOf(dir));
    else if (!process.argv.includes("--play")) console.log(tableOf(dir));
  }
}
