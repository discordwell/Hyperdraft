// What a boss's relic does to the rest of a run: every run is played once to the choice after a boss, and from there to
// its end with each of them and with none, on the same seed.
//
//   node games/moult/players/prizes.ts play --act 1 --seeds 1-8 --things none,key,trap --minutes 8 > prizes.jsonl
//   node games/moult/players/prizes.ts read prizes.jsonl more.jsonl [--table] [--as try_rasp=rasp,...]    `--as`: how it
//                                                          stands if what was tried took the place of what is there
//   ... --things bed+shoehorn                              the two together, the first of them from the boss
//   node games/moult/players/prizes.ts save --act 1 --seeds 1-40 > at.jsonl      the runs as they stand at that choice,
//   node games/moult/players/prizes.ts play --from at.jsonl --things ...         and on from there without playing them again

import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { actionKey, indexById, legalAction, newRun, observe, relicId, seed, step } from "../../../packages/core/src/index.ts";
import type { Game, GameState, RelicDef } from "../../../packages/core/src/index.ts";
import { leans } from "../content/cards/index.ts";
import type { Way } from "../content/cards/index.ts";
import { game as real } from "../content/index.ts";
import { asks } from "../content/relics.ts";
import type { Pilot } from "./run.ts";
import { PILOTS } from "./run.ts";

/** Relics that are only thought of (`relic`, content/relics.ts), to be weighed before they are put in: `--things try_a,try_b`. */
const TRIES: RelicDef[] = [
];
const game: Game = { ...real, content: { ...real.content, relics: { ...real.content.relics, ...indexById(TRIES) } } };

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
const make = PILOTS["knows"]!;
type Kept = { readonly seed: number; readonly at: GameState };
function toChoice(n: number): Kept | null {
  const at = on(newRun(game, { seed: seed(n), difficulty: "hard" }), make(), rand(n * 7919), (s) => s.run.act === act && choosing(s.screen) !== null);
  return choosing(at.screen) === null ? null : { seed: n, at };
}
function* prizes({ seed: n, at }: Kept, things: readonly string[]): Generator<Line> {
  const choice = choosing(at.screen)!;
  const offered = (choice.queue[0] as unknown as { options: readonly string[] }).options, way = wayOf(at);
  for (const thing of things) {
    const mine = structuredClone(at);
    // None: the Horn is taken and laid down again before anything reads it.
    const [first, ...others] = thing.split("+") as [string, ...string[]], takes = relicId(first === "none" ? "horn" : first);
    (choosing(mine.screen)!.queue[0] as unknown as { options: unknown[] }).options = [takes];
    const base = { seed: n, thing, way, offered };
    try {
      const done = step(game, mine, { t: "takeRelic", relic: takes });
      if (!done.ok) throw new Error("the relic is refused");
      if (first === "none") done.state.run.relics = done.state.run.relics.filter((r) => r !== takes);
      done.state.run.relics.push(...others.map((r) => relicId(r)).filter((r) => !done.state.run.relics.includes(r)));
      const end = on(done.state, make(), rand(n * 7919 + 1), () => false);
      yield { ...base, won: end.screen.screen === "over" && end.screen.result === "won", act: end.run.act, row: end.run.day, hp: end.run.hp };
    } catch (e) { yield { ...base, won: false, act: 0, row: 0, hp: 0, broke: String((e as Error).stack).slice(0, 600) }; }
  }
}

if (mode === "play" || mode === "save") {
  const part = flag("part", "");
  const [from, to] = flag("seeds", "1-40").split("-").map(Number) as [number, number];
  const things = flag("things", ["none", ...ALL].join(",")).split(",");
  if (part === "") {
    const n = Number(flag("procs", "3"));
    await Promise.all(Array.from({ length: n }, (_, k) => new Promise<void>((ok) => spawn(process.execPath, [fileURLToPath(import.meta.url), mode, ...argv, "--part", `${k}/${n}`], { stdio: ["ignore", "inherit", "inherit"] }).on("close", () => ok()))));
  } else {
    const [k, n] = part.split("/").map(Number) as [number, number];
    const until = performance.now() + Number(flag("minutes", "8")) * 60_000;
    const file = flag("from", "");
    const kept = file === "" ? [] : readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Kept).filter((x) => x.seed >= from && x.seed <= to);
    const seeds = file === "" ? Array.from({ length: to - from + 1 }, (_, i) => from + i) : kept.map((x) => x.seed);
    for (const s of seeds.filter((_, i) => i % n === k)) {
      if (performance.now() > until) break;
      const at = kept.find((x) => x.seed === s) ?? toChoice(s);
      if (at === null) continue;
      if (mode === "save") process.stdout.write(`${JSON.stringify(at)}\n`);
      else for (const line of prizes(at, things)) process.stdout.write(`${JSON.stringify(line)}\n`);
    }
  }
} else {
  const read = argv.filter((a) => a.endsWith(".jsonl")).flatMap((f) => readFileSync(f, "utf8").split("\n").flatMap((l) => { try { return [JSON.parse(l) as Line]; } catch { return []; } }));
  const as = new Map(flag("as", "").split(",").filter(Boolean).map((x) => x.split("=") as [string, string])), gone = new Set(as.values());
  const lines = read.flatMap((l) => (gone.has(l.thing) ? [] : [{ ...l, thing: as.get(l.thing) ?? l.thing }]));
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
  // Who knows what each is worth to a deck of this way (few runs of a way lean on all of them) takes the best of the three.
  const gains = new Map(rows.map(({ thing }) => {
    const mine = lines.filter((l) => l.thing === thing && l.broke === undefined && none.has(l.seed)).map((l) => ({ way: l.way, by: far(l) - far(none.get(l.seed)!) }));
    const all = mine.reduce((a, l) => a + l.by, 0) / Math.max(1, mine.length);
    return [thing, { all, in: (way: string) => { const those = mine.filter((l) => l.way === way); return (those.reduce((a, l) => a + l.by, 0) + 6 * all) / (those.length + 6); } }] as const;
  }));
  // Every three this act's boss can lay out for each of these runs: one of its own, two of any boss's, one of them for her way.
  const offered = new Map<string, number>(), taken = new Map<string, number>();
  const known = ALL.filter((r) => gains.has(r) && !r.startsWith("try_")), own = known.filter((r) => real.content.relics[relicId(r)]!.place !== undefined), any = known.filter((r) => !own.includes(r));
  for (const { way } of none.values()) for (const o of own) for (const [i, a] of any.entries()) for (const b of any.slice(i + 1)) {
    const three = [o, a, b];
    if (![a, b].some((r) => asks[relicId(r)]?.ways?.includes(way as Way) === true)) continue;
    for (const x of three) offered.set(x, (offered.get(x) ?? 0) + 1);
    const best = three.reduce((x, y) => (gains.get(y)!.in(way) > gains.get(x)!.in(way) ? y : x));
    taken.set(best, (taken.get(best) ?? 0) + 1);
  }
  console.log(["thing", "runs", "won", "without", "rows further", "taken of 100 offered", "broke", "won with/without by way"].join("\t"));
  for (const r of rows) console.log([r.thing, r.n, r.won, r.without, r.rows.toFixed(1), offered.has(r.thing) ? Math.round((100 * (taken.get(r.thing) ?? 0)) / offered.get(r.thing)!) : "-", r.broke, r.ways].join("\t"));
  if (argv.includes("--table")) for (const r of rows) console.log(`  ${r.thing}: [${r.rows.toFixed(1)}, { ${[...new Set(lines.map((l) => l.way))].filter((w) => w !== "none").map((w) => `${w}: ${gains.get(r.thing)!.in(w).toFixed(1)}`).join(", ")} }],`);
}
