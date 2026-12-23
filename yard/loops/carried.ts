// Whether `migrateSave` leaves a run of today alone, wherever it stands. The state is saved as this build saves it, told to
// be another build's (its content hash is changed), and carried over: what comes back must equal it. Mothlight's step from
// an old currency to a new one knew by a mark that it had been done, a mechanic wrote its run state anew after a won fight
// and dropped the mark, and each new build took nine tenths of the money again (2026-12-23). Its test had opened the
// carried save twice in a row, and was green: the mark goes only as the run is played on. So runs are played, with
// `moments.ts`: every stop and every fight, the hero healed on the way, so that the later acts are met too.
//
//   node loops/carried.ts --game ID [--out FILE]
//
// `pnpm yard playable` says what differs as advice, by its path in the state. Exits 0, or 1 where something does.

import { writeFileSync } from "node:fs";
import type { Manifest } from "../packages/core/node/manifest.ts";
import { packUrl } from "../packages/core/node/manifest.ts";
import { loadShellClient } from "../packages/shell/node/load.ts";
import { thrown } from "../packages/sim/bin/walk-run.ts";
import type { Heads } from "./heads.ts";
import { headsOf } from "./heads.ts";
import { walkMoments } from "./moments.ts";
import type { E, S } from "./own-player.ts";
import { loopGame } from "./steps.ts";

/** One thing that a run of today loses or gains: where in the state, what it was and is, and where it was met first and how often. */
export type Differs = { readonly path: string; readonly was: string; readonly is: string; readonly run: string; readonly stop: string; readonly stops: number };
export type Carried = { readonly said: string; readonly differs: readonly Differs[] };

/** In words. */
export const carriedSaid = (d: Differs): string => `${d.path}: ${d.was} came back as ${d.is} (${d.run}, ${d.stop}${d.stops > 1 ? `; ${d.stops} stops` : ""})`;

const OTHER = "another-builds";
/** Runs of the game as it is, before one of each variant. */
const PLAIN = 2;
/** No new run begins past this; one that is under way, by a player who thinks long, goes on for four times as long. */
const MOST_MS = 10_000;

const short = (x: unknown): string => (x === undefined ? "nothing" : JSON.stringify(x).slice(0, 60));
const isTree = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null;

/** Where two states read from JSON differ, by path. */
export function unlike(was: unknown, is: unknown, path = ""): readonly { readonly path: string; readonly was: string; readonly is: string }[] {
  if (!isTree(was) || !isTree(is) || Array.isArray(was) !== Array.isArray(is)) return was === is ? [] : [{ path: path || "the state", was: short(was), is: short(is) }];
  return [...new Set([...Object.keys(was), ...Object.keys(is)])].flatMap((k) => unlike(was[k], is[k], path === "" ? k : `${path}.${k}`));
}

/** What differs in one state, saved and carried over. `current`: the hash this build saves it under. */
export function carriedOnce(migrate: NonNullable<E["migrateSave"]>, state: S, current: string): ReturnType<typeof unlike> {
  const saved = JSON.stringify(state);
  let back: S | null;
  try {
    back = migrate(JSON.parse(saved.replaceAll(JSON.stringify(current), JSON.stringify(OTHER))), OTHER, current);
  } catch (e) {
    return [{ path: "the whole run", was: "saved", is: `refused: it throws ${thrown(e)}` }];
  }
  return back === null ? [{ path: "the whole run", was: "saved", is: "refused" }] : unlike(JSON.parse(saved), JSON.parse(JSON.stringify(back)));
}

/** The fight a moment is a turn of. */
const fightIn = (name: string): string | null => /^(.*) turn \d+$/.exec(name)?.[1] ?? null;

/** Plays a few runs and carries each stop of theirs over, and each fight at the last of its turns: core plays every act of a state it is handed, a tenth of a second each. */
export function carriedRuns(e: E, heads: Heads, content: unknown, most = MOST_MS): Carried {
  if (e.migrateSave === undefined) return { said: "", differs: [{ path: "the whole run", was: "saved", is: "refused, for the engine has no migrateSave", run: "every run", stop: "every stop", stops: 0 }] };
  const met = new Map<string, Differs>();
  const t0 = performance.now();
  let [runs, stops] = [0, 0];
  for (const [seed, variant] of [...Array.from({ length: PLAIN }, (_, i) => [i + 1, undefined] as const), ...e.variants.filter((v) => !v.isDefault).map((v) => [1, v.name as string] as const)]) {
    if (runs > 0 && performance.now() - t0 > most) break;
    runs++;
    const run = `seed ${seed}${variant === undefined ? "" : ` of ${variant}`}`;
    const { moments } = walkMoments(e, heads, content, seed, { heal: true, until: t0 + 4 * most, ...(variant === undefined ? {} : { variant }) });
    for (const [i, { name, state }] of moments.entries()) {
      if (/ the end, /.test(name) || (fightIn(name) !== null && fightIn(name) === fightIn(moments[i + 1]?.name ?? "")) || performance.now() - t0 > 6 * most) continue;
      stops++;
      for (const d of carriedOnce(e.migrateSave, state, e.contentHash(e.variantOf(state))!)) {
        const kind = d.path.replace(/\d+/g, "#");
        const had = met.get(kind);
        met.set(kind, had === undefined ? { ...d, run, stop: name, stops: 1 } : { ...had, stops: had.stops + 1 });
      }
    }
  }
  return { said: `${stops} stops of ${runs} runs carried into the next build${met.size === 0 ? ", each as it was" : ""}`, differs: [...met.values()] };
}

export async function carriedOf(m: Manifest): Promise<Carried> {
  const e = (await loadShellClient(m)).engine as unknown as E;
  const pack = ((await import(packUrl(m))) as Readonly<Record<string, { readonly content?: unknown }>>)[m.pack.export];
  return carriedRuns(e, await headsOf(m, e), pack?.content);
}

if (import.meta.main) {
  const argv = process.argv.slice(2);
  const c = await carriedOf(loopGame(argv));
  const out = argv.indexOf("--out");
  if (out >= 0) writeFileSync(argv[out + 1]!, JSON.stringify(c));
  if (c.said !== "") console.log(c.said);
  for (const d of c.differs) console.log(`  ${carriedSaid(d)}`);
  process.exitCode = c.differs.length === 0 ? 0 : 1;
}
