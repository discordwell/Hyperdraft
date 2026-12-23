// What a boss's relic does to the rest of a run: every run is played once to the choice after a boss, and from there to
// its end with each of them and with none, on the same seed.
//
//   node games/moult/players/prizes.ts play --act 1 --seeds 1-8 --things none,key,trap --minutes 8 > prizes.jsonl
//   node games/moult/players/prizes.ts read prizes.jsonl more.jsonl

import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import { actionKey, legalAction, newRun, observe, relicId, seed, step } from "../../../packages/core/src/index.ts";
import type { GameState } from "../../../packages/core/src/index.ts";
import { leans } from "../content/cards/index.ts";
import type { Way } from "../content/cards/index.ts";
import { game } from "../content/index.ts";
import type { Pilot } from "./run.ts";
import { PILOTS } from "./run.ts";

const [mode, ...argv] = process.argv.slice(2);
const flag = (name: string, or: string): string => { const i = argv.indexOf(`--${name}`); return i < 0 ? or : argv[i + 1]!; };
const act = Number(flag("act", "1"));
const ALL = Object.values(game.content.relics).filter((r) => r.rarity === "boss" && (r.place?.at !== "case" || r.place.cases.some((c) => c.startsWith(`a${act}_`)))).map((r) => r.id as string);

const rand = (n: number): ((below: number) => number) => {
  let a = n >>> 0;
  return (below) => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) % below; };
};
type Screen = GameState["screen"];
const choosing = (s: Screen): Extract<Screen, { screen: "reward" }> | null => (s.screen === "reward" && s.queue[0]?.choice === "bossRelic" ? s : null);

/** Plays on until `until`, or the run is over. */
function on(state: GameState, pilot: Pilot, roll: (n: number) => number, until: (s: GameState) => boolean): GameState {
  for (let guard = 0; guard < 6000 && state.screen.screen !== "over" && !until(state); guard++) {
    if (state.screen.screen === "encounter" && state.screen.enc.turn > 80) break;
    const obs = observe(game, state);
    const move = obs.screen.view === "encounter" ? pilot.fight(game, state, obs, roll) : pilot.road(game, state, obs, roll);
    const key = typeof move === "string" ? move : actionKey(move);
    const done = step(game, state, legalAction(game, state, key as never)!.action);
    if (!done.ok) throw new Error(`refused: ${key}`);
    state = done.state;
  }
  return state;
}
const wayOf = (state: GameState): Way | "none" => {
  const counts = new Map<Way, number>();
  for (const c of Object.values(state.run.deck)) for (const w of leans[c.card] ?? []) counts.set(w, (counts.get(w) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "none";
};

type Line = { readonly seed: number; readonly thing: string; readonly won: boolean; readonly act: number; readonly row: number; readonly hp: number; readonly way: string; readonly offered: readonly string[]; readonly broke?: string };
function* prizes(n: number, things: readonly string[]): Generator<Line> {
  const make = PILOTS["knows"]!;
  const at = on(newRun(game, { seed: seed(n), difficulty: "hard" }), make(), rand(n * 7919), (s) => s.run.act === act && choosing(s.screen) !== null);
  const choice = choosing(at.screen);
  if (choice === null) return;
  const offered = (choice.queue[0] as unknown as { options: readonly string[] }).options, way = wayOf(at);
  for (const thing of things) {
    const mine = structuredClone(at);
    // None: the Horn is taken and laid down again before anything reads it.
    const takes = relicId(thing === "none" ? "horn" : thing);
    (choosing(mine.screen)!.queue[0] as unknown as { options: unknown[] }).options = [takes];
    const base = { seed: n, thing, way, offered };
    try {
      const done = step(game, mine, { t: "takeRelic", relic: takes });
      if (!done.ok) throw new Error("the relic is refused");
      if (thing === "none") done.state.run.relics = done.state.run.relics.filter((r) => r !== takes);
      const end = on(done.state, make(), rand(n * 7919 + 1), () => false);
      yield { ...base, won: end.screen.screen === "over" && end.screen.result === "won", act: end.run.act, row: end.run.day, hp: end.run.hp };
    } catch (e) { yield { ...base, won: false, act: 0, row: 0, hp: 0, broke: String((e as Error).stack).slice(0, 600) }; }
  }
}

if (mode === "play") {
  const part = flag("part", "");
  const [from, to] = flag("seeds", "1-8").split("-").map(Number) as [number, number];
  const things = flag("things", ["none", ...ALL].join(",")).split(",");
  if (part === "") {
    const n = Math.min(availableParallelism(), to - from + 1);
    await Promise.all(Array.from({ length: n }, (_, k) => new Promise<void>((ok) => spawn(process.execPath, [fileURLToPath(import.meta.url), "play", ...argv, "--part", `${k}/${n}`], { stdio: ["ignore", "inherit", "inherit"] }).on("close", () => ok()))));
  } else {
    const [k, n] = part.split("/").map(Number) as [number, number];
    const until = performance.now() + Number(flag("minutes", "8")) * 60_000;
    for (let s = from + k; s <= to && performance.now() < until; s += n) for (const line of prizes(s, things)) process.stdout.write(`${JSON.stringify(line)}\n`);
  }
} else {
  const lines = argv.filter((a) => a.endsWith(".jsonl")).flatMap((f) => readFileSync(f, "utf8").split("\n").flatMap((l) => { try { return [JSON.parse(l) as Line]; } catch { return []; } }));
  const none = new Map(lines.filter((l) => l.thing === "none").map((l) => [l.seed, l]));
  const pct = (ls: readonly Line[], f: (l: Line) => boolean): string => (ls.length === 0 ? "-" : `${Math.round((100 * ls.filter(f).length) / ls.length)}`);
  // How far a run came, a won one furthest: a finer measure than won or lost.
  const far = (l: Line): number => (l.won ? 48 : l.act * 16 + l.row - 16);
  const rows = [...new Set(lines.map((l) => l.thing))].map((thing) => {
    const mine = lines.filter((l) => l.thing === thing && l.broke === undefined && none.has(l.seed));
    const same = mine.map((l) => none.get(l.seed)!);
    const ways = [...new Set(mine.map((l) => l.way))].map((w) => `${w} ${pct(mine.filter((l) => l.way === w), (l) => l.won)}/${pct(same.filter((l) => l.way === w), (l) => l.won)}`).join(", ");
    return { thing, n: mine.length, won: pct(mine, (l) => l.won), without: pct(same, (l) => l.won), rows: mine.reduce((a, l, i) => a + far(l) - far(same[i]!), 0) / Math.max(1, mine.length), broke: lines.filter((l) => l.thing === thing && l.broke !== undefined).length, ways };
  }).sort((a, b) => b.rows - a.rows);
  console.log(["thing", "runs", "won", "without", "rows further", "broke", "won with/without by way"].join("\t"));
  for (const r of rows) console.log([r.thing, r.n, r.won, r.without, r.rows.toFixed(1), r.broke, r.ways].join("\t"));
}
