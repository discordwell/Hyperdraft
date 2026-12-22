// What the undercity is worth, by whole runs on Hard: the same player over the same seeds, sent down the hole, kept in the
// street, sent up the ladder before Old No, or left to choose (`free`).
//
//   node games/only-skating/players/below.ts --road free,down,street --row careful --runs 40 [--from 0] [--holds can_of_worms] --out below.jsonl
//   node games/only-skating/players/below.ts --read below.jsonl [more.jsonl]
//   node games/only-skating/players/below.ts --choice --row careful --runs 100 [--from 0]
//
// `--holds`: only the runs whose undercity holds that one, of the seeds asked for. `--choice` plays each run only as far as its own choice (the hole, and the ladder for whoever went down) and counts them.
//
// A run is a line of the file as soon as it ends (rows.ts's own, with the road she took and what she brought up), and a run
// the file already holds is not played again. The page says, for each road she was sent and for each she took: runs won,
// how many came through Act 1, and what came up with her.

import { appendFileSync, existsSync, readFileSync } from "node:fs";
import type { LegalAction, Observation } from "../../../packages/core/src/index.ts";
import type { Bot, Decision, PublicModel } from "../../../packages/sim/src/index.ts";
import { initialRun, makeMap, seed } from "../../../packages/core/src/index.ts";
import { seedsOf } from "../../../packages/sim/src/index.ts";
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

/** She plays by herself and stops where the choice is made: past the hole, up the ladder, or on to Old No. */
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
    for (const p of new Set(rs.map((r) => r.prize))) if (p !== null) out.push(line(`  with ${p}`, rs.filter((r) => r.prize === p)));
  }
  return out.join("\n");
}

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
