// What the undercity is worth, by whole runs on Hard: the same player over the same seeds, sent down the hole, kept in the
// street, sent up the ladder before The Great No, or left to choose (`free`).
//
//   node games/only-skating/players/below.ts --road free,down,street --row careful --runs 40 [--from 0] [--holds can_of_worms] --out below.jsonl
//   node games/only-skating/players/below.ts --read below.jsonl [more.jsonl]
//   node games/only-skating/players/below.ts --choice --row careful --runs 100 [--from 0]
//   node games/only-skating/players/below.ts --each can_of_worms,finders_keepers,stamp_of_approval,nobody --row careful --runs 40 --doors doors.jsonl --out each.jsonl
//
// `--each`: what each of them is worth, from the same door. A run is played down to the page The Great No's prize is on, kept
// in `--doors` (a seed that is there is not played to it again, whatever the parts have come to do since), and goes on
// from it once with each of them, and once with nobody.
// `--holds`: only the runs whose undercity holds that one, of the seeds asked for. `--choice` plays each run only as far as its own choice (the hole, and the ladder for whoever went down) and counts them.
//
// A run is a line of the file as soon as it ends (rows.ts's own, with the road she took and what she brought up), and a run
// the file already holds is not played again. The page says, for each road she was sent and for each she took: runs won,
// how many came through Act 1, and what came up with her.

import { appendFileSync, existsSync, readFileSync } from "node:fs";
import type { GameState, LegalAction, Observation } from "../../../packages/core/src/index.ts";
import type { Bot, Decision, PublicModel } from "../../../packages/sim/src/index.ts";
import { contentHash, initialRun, legalAction, legalActions, makeMap, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { publicModel, seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { part } from "../content/keys.ts";
import { PARTS } from "../content/parts.ts";
import type { Run } from "./rows.ts";
import { playRow, playerOf } from "./rows.ts";

const ROADS = ["free", "down", "ladder", "street"] as const;
type Road = (typeof ROADS)[number];
type Row = Run & { readonly road: Road; readonly took: Road; readonly prize: string | null };

/** The ways she may go from the stop she stands on: at the hole and at the ladder only the road's, elsewhere all of them. */
function sent(road: Road, inner: Bot): Bot {
  const narrowed = (obs: Observation): readonly LegalAction[] => {
    const map = obs.run.map;
    const go = obs.legal.filter((l) => l.action.t === "travel");
    if (road === "free" || map === undefined || map === null) return obs.legal;
    const stop = (l: LegalAction) => map.stops.find((s) => l.action.t === "travel" && s.id === l.action.stop)!;
    const below = go.filter((l) => stop(l).detour === true);
    if (below.length === 0 || below.length === go.length) return obs.legal;
    const down = road === "down" || (road === "ladder" && stop(below[0]!).kind === "door");
    return obs.legal.filter((l) => l.action.t !== "travel" || below.includes(l) === down);
  };
  return {
    name: `${inner.name}, ${road}`,
    reset: () => inner.reset(),
    decide: (obs: Observation, model: PublicModel): Decision => inner.decide({ ...obs, legal: [...narrowed(obs)] }, model),
  };
}

/** The end of a run played only as far as its choice. */
class Chose extends Error {
  readonly took: Road;
  constructor(took: Road) {
    super(took);
    this.took = took;
  }
}

/** She plays by herself and stops where the choice is made: past the hole, up the ladder, or on to The Great No. */
function toTheChoice(inner: Bot): Bot {
  return {
    name: `${inner.name}, to her choice`,
    reset: () => inner.reset(),
    decide: (obs: Observation, model: PublicModel): Decision => {
      const d = inner.decide(obs, model);
      const goes = obs.legal.find((l) => l.key === d.key)?.action;
      const stops = obs.run.map?.stops ?? [];
      const at = (id: string) => stops.find((s) => s.id === id);
      const ways = obs.legal.flatMap((l) => (l.action.t === "travel" ? [at(l.action.stop)] : []));
      if (goes?.t !== "travel" || ways.every((s) => s?.detour === true) || ways.every((s) => s?.detour !== true)) return d;
      const hole = stops.find((s) => s.id === obs.run.map?.at)?.detour !== true;
      const under = at(goes.stop)?.detour === true;
      if (hole && under) return d;
      throw new Chose(hole ? "street" : under ? "down" : "ladder");
    },
  };
}

const road = (r: Run): Road => {
  const met = new Set(r.fights.map(([k]) => k));
  return met.has("a1-under-last") ? "down" : met.has("a1-under-robe") ? "ladder" : "street";
};
const prizeOf = (parts: readonly string[]): string | null => parts.find((p) => PARTS[p as keyof typeof PARTS]?.from === "road") ?? null;

/** What a fight of each act cost her and how many turns it took: where nearly every run is won, this is what still tells them apart. */
function fightsOf(rs: readonly Row[]): string {
  const in_ = (a: string) => rs.flatMap((r) => r.fights.filter(([k]) => k.startsWith(a)));
  const mean = (xs: readonly number[]): string => (xs.reduce((n, x) => n + x, 0) / Math.max(1, xs.length)).toFixed(1);
  return `      ${["a2", "a3", "a4"].map((a) => `act ${a.slice(1)}: ${mean(in_(a).map(([, i, o]) => i - o))} health and ${mean(in_(a).map(([, , , t]) => t))} turns a fight`).join("; ")}; ${mean(rs.map((r) => r.deck.length))} cards at the end`;
}

function page(rows: readonly Row[]): string {
  const of = (n: number, all: number): string => `${n} of ${all}${all === 0 ? "" : ` (${Math.round((100 * n) / all)})`}`;
  const line = (name: string, rs: readonly Row[]): string => {
    const through = rs.filter((r) => r.act > 1 || r.won);
    const acts = [1, 2, 3, 4].map((a) => rs.filter((r) => !r.won && r.act === a).length).join(" / ");
    return `${name.padEnd(34)} won ${of(rs.filter((r) => r.won).length, rs.length).padEnd(15)} through Act 1 ${of(through.length, rs.length).padEnd(15)} won of those ${of(through.filter((r) => r.won).length, through.length).padEnd(15)} lost in ${acts}`;
  };
  const out: string[] = [];
  for (const s of ROADS) {
    const rs = rows.filter((r) => r.road === s);
    if (rs.length === 0) continue;
    out.push(line(`sent ${s}`, rs));
    if (s === "free") for (const t of ROADS.slice(1)) out.push(line(`  went ${t}`, rs.filter((r) => r.took === t)));
    for (const p of new Set(rs.map((r) => r.prize))) if (p !== null) out.push(line(`  with ${p}`, rs.filter((r) => r.prize === p)), fightsOf(rs.filter((r) => r.prize === p)));
  }
  return out.join("\n");
}

/** The run as far as the page with whoever comes up with her on it, or null for one lost before. */
function toTheDoor(runSeed: number, bot: Bot): GameState | null {
  let state: GameState = newRun(game, { seed: seed(runSeed), difficulty: "hard" });
  bot.reset();
  for (let i = 0; i < 20_000 && state.screen.screen !== "over" && state.run.act === 1; i++) {
    const open = state.screen.screen === "reward" ? state.screen.queue[0] : undefined;
    if (open?.choice === "prizeRelic" && open.options.some((r) => PARTS[r as unknown as keyof typeof PARTS]?.from === "road")) return state;
    state = took(state, bot.decide(observe(game, state), publicModel(game, state)).key);
  }
  return null;
}

function took(state: GameState, key: string): GameState {
  const legal = legalAction(game, state, key);
  const r = legal === null ? null : step(game, state, legal.action, { events: false });
  if (r?.ok !== true) throw new Error(`${key} was not taken`);
  return r.state;
}

/** The run past that page, with `who` beside her. */
function through(door: GameState, who: string): GameState {
  const at = structuredClone(door) as GameState;
  if (at.screen.screen !== "reward") throw new Error("no page");
  const at_ = { ...at, contentHash: contentHash(game.content) };
  if (who !== "nobody") at.screen.queue[0] = { choice: "prizeRelic", options: [part(who as keyof typeof PARTS)] };
  const ways = legalActions(game, at_);
  return took(at_, ways.find((l) => l.action.t === (who === "nobody" ? "leaveRelic" : "takeRelic"))!.key);
}

const linesOf = (file: string): string[] => (existsSync(file) ? readFileSync(file, "utf8").split("\n").filter((l) => l !== "") : []);

const flag = (name: string): string | undefined => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? undefined : process.argv[i + 1];
};
if (process.argv.includes("--read")) {
  const files = process.argv.slice(process.argv.indexOf("--read") + 1);
  console.log(page(files.flatMap((f) => readFileSync(f, "utf8").split("\n").filter((l) => l !== "").map((l) => JSON.parse(l) as Row))));
} else if (process.argv.includes("--choice")) {
  const row = flag("row") ?? "careful";
  const bot = toTheChoice(playerOf(row));
  const took = new Map<string, number>();
  for (const s of seedsOf("dev", Number(flag("runs") ?? 100), Number(flag("from") ?? 0))) {
    let went = "lost before it";
    try {
      playRow(row, s, bot);
    } catch (e) {
      if (!(e instanceof Chose)) throw e;
      went = e.took;
    }
    took.set(went, (took.get(went) ?? 0) + 1);
  }
  console.log([...took].map(([k, n]) => `${k} ${n}`).join(", "));
} else if (flag("each") !== undefined) {
  const [row, out, doors] = [flag("row") ?? "careful", flag("out")!, flag("doors")!];
  const kept = new Map(linesOf(doors).map((l) => JSON.parse(l) as { row: string; seed: number; state: GameState | null }).filter((d) => d.row === row).map((d) => [d.seed, d.state]));
  const done = new Set(linesOf(out).map((l) => JSON.parse(l) as Row).map((r) => `${r.prize} ${r.row} ${r.seed}`));
  const inner = playerOf(row);
  const down = sent("down", inner);
  for (const s of seedsOf("dev", Number(flag("runs") ?? 40), Number(flag("from") ?? 0))) {
    if (!kept.has(s)) {
      const state = toTheDoor(s, down);
      kept.set(s, state);
      appendFileSync(doors, `${JSON.stringify({ row, seed: s, state })}\n`);
    }
    const door = kept.get(s);
    if (door === null || door === undefined) continue;
    for (const who of flag("each")!.split(",")) {
      if (done.has(`${who} ${row} ${s}`)) continue;
      appendFileSync(out, `${JSON.stringify({ ...playRow(row, s, inner, through(door, who)), road: "down", took: "down", prize: who } satisfies Row)}\n`);
    }
  }
} else if (flag("out") !== undefined) {
  const out = flag("out")!;
  const row = flag("row") ?? "careful";
  const done = new Set(existsSync(out) ? readFileSync(out, "utf8").split("\n").filter((l) => l !== "").map((l) => JSON.parse(l) as Row).map((r) => `${r.road} ${r.row} ${r.seed}`) : []);
  const roads = (flag("road") ?? "free").split(",") as Road[];
  const bots = roads.map((r) => [r, sent(r, playerOf(row))] as const);
  const holds = flag("holds");
  const waits = (s: number): boolean => holds === undefined || makeMap(game, initialRun(game, { seed: seed(s), difficulty: "hard" }), 1).stops.some((x) => x.holds === part(holds as keyof typeof PARTS));
  for (const s of seedsOf("dev", Number(flag("runs") ?? 40), Number(flag("from") ?? 0)).filter(waits)) {
    for (const [r, bot] of bots) {
      if (done.has(`${r} ${row} ${s}`)) continue;
      const run = playRow(row, s, bot);
      appendFileSync(out, `${JSON.stringify({ ...run, road: r, took: road(run), prize: prizeOf(run.parts) } satisfies Row)}\n`);
    }
  }
}
