// `pnpm sim:walk` for a game with rules of its own (`"rules": "own"`): whole runs by the rules alone, through its client's
// engine (own-player.ts), and one question: does anything stop a person from playing on? A new run starts, every run ends,
// and nothing on the way throws, refuses what it offers or leaves a page with no action. `pnpm yard playable` asks it.
//
//   node loops/own-walk.ts --game ID [--out FILE] [--run <any|ahead|pilot>:<regular|hard>:<seed>]
//
// Players that pick from what is offered meet every kind of action and die early; one that looks an action ahead in a fight
// goes further, for a game whose pack gives a door to its fight. The later acts are met by the game's own player, where it
// has one: `pilots.knows` in its players/run.ts (heads.ts), or a `pilot()` there, which gives a state's next key. Exits 0, or 1 on a finding.

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Manifest } from "../packages/core/node/manifest.ts";
import { packUrl } from "../packages/core/node/manifest.ts";
import { loadShellClient } from "../packages/shell/node/load.ts";
import type { ActionKey } from "../packages/shell/src/engine.ts";
import type { WalkFinding } from "../packages/sim/bin/walk-run.ts";
import { thrown } from "../packages/sim/bin/walk-run.ts";
import type { Door, E, Pick, S } from "./own-player.ts";
import { anyPick, doorOf, doorPick, legalOf } from "./own-player.ts";
import { loopGame } from "./steps.ts";

export type OwnRun = { readonly player: "any" | "ahead" | "pilot"; readonly difficulty: "regular" | "hard"; readonly seed: number };
export type OwnFinding = Omit<WalkFinding, "run"> & { readonly run: string };
export type OwnWalked = { readonly run: string; readonly end: "won" | "lost" | "found"; readonly act: number | null; readonly actions: number; readonly finding: OwnFinding | null };

/** Past it a run does not end: a won one of the games there are takes some hundreds. */
const CAP = 5_000;
const ANY = 40;
const AHEAD = 20;
const PILOT = 12;
/** The players that think start no new run past this many seconds, once they have LEAST. */
const THINKS_S = { ahead: 25, pilot: 25 } as const;
const LEAST = 3;

/** A game's own player, made afresh for each run: the key it takes from a state. */
export type Pilot = () => (s: S) => string;
/** What a game brings that a player here may use. */
export type Helps = { readonly door: Door | null; readonly pilot?: Pilot | null };

export const nameOf = (r: OwnRun): string => `${r.player}:${r.difficulty}:${r.seed}`;
export function parseRun(name: string): OwnRun | null {
  const m = /^(any|ahead|pilot):(regular|hard):(\d+)$/.exec(name);
  return m === null ? null : { player: m[1] as OwnRun["player"], difficulty: m[2] as OwnRun["difficulty"], seed: Number(m[3]) };
}

const actOf = (s: S): number | null => {
  const act = (s as { readonly act?: unknown }).act;
  return typeof act === "number" ? act : null;
};

/** One run, to its end or to what stops it. */
export function walkOwn(e: E, { door, pilot }: Helps, run: OwnRun, cap = CAP): OwnWalked {
  const name = nameOf(run);
  let s: S | null = null;
  let n = 0;
  const found = (kind: WalkFinding["kind"], what: string): OwnWalked => {
    const place = (s as { readonly place?: { readonly at?: string } } | null)?.place?.at;
    const where = s === null ? "the first page" : `${place === undefined ? "a state" : `at ${place}`}${actOf(s) === null ? "" : `, act ${actOf(s)}`}, after ${n} actions`;
    return { run: name, end: "found", act: s === null ? null : actOf(s), actions: n, finding: { kind, run: name, where, what } };
  };
  try {
    s = e.newRun({ seed: run.seed, difficulty: run.difficulty, variant: null }, e.profiles.fresh);
    const own = run.player === "pilot" ? (pilot ?? null)?.() : undefined;
    const pick: Pick = own !== undefined ? (at) => [own(at) as ActionKey] : run.player === "ahead" && door !== null ? doorPick(e, door, run.seed) : anyPick(e, run.seed);
    while (n < cap) {
      if (legalOf(e, s).length === 0) return found("stuck", "no action is offered and the run is not over");
      for (const key of pick(s)) {
        const r = e.step(s, key);
        if (!r.ok) return found("refused", `${own === undefined ? "it offers" : "its own player takes"} ${key} and it is refused: ${r.reason}`);
        s = r.state;
        n++;
        const end = e.ended(r.log);
        if (end !== null) return { run: name, end, act: actOf(s), actions: n, finding: null };
      }
    }
    return found("no-end", `the run is not over after ${n} actions`);
  } catch (x) {
    return found(s === null ? "no-start" : "crash", thrown(x));
  }
}

const plan = (player: OwnRun["player"], n: number): OwnRun[] => Array.from({ length: n }, (_, i) => ({ player, difficulty: i % 2 === 0 ? "regular" : "hard", seed: i + 1 }));

/** What the runs were like, in a line. */
export function ownSaid(runs: readonly OwnWalked[]): string {
  const ended = runs.filter((w) => w.finding === null);
  const act = (of: readonly OwnWalked[]): string => {
    const far = Math.max(0, ...of.map((w) => w.act ?? 0));
    return far === 0 ? "" : `, the furthest in act ${far}`;
  };
  const won = (player: OwnRun["player"], who: string): string => {
    const of = runs.filter((w) => w.run.startsWith(`${player}:`));
    return of.length === 0 ? "" : `; ${who} won ${of.filter((w) => w.end === "won").length} of ${of.length}`;
  };
  return `${ended.length} of ${runs.length} runs to an end by its own rules${act(runs)}${won("ahead", "a player that looks an action ahead")}${won("pilot", "its own player")}`;
}

/** The game's engine and its pack's door, as its manifest names them, and its own player. */
export async function ownGame(m: Manifest): Promise<{ readonly e: E } & Required<Helps>> {
  const e = (await loadShellClient(m)).engine as unknown as E;
  const pack = ((await import(packUrl(m))) as Readonly<Record<string, unknown>>)[m.pack.export];
  const players = join(m.root, "yard/games", m.id, "players/run.ts");
  const own = existsSync(players) ? ((await import(pathToFileURL(players).href)) as { readonly pilot?: Pilot; readonly pilots?: { readonly knows?: (seed: number) => (s: S) => string } }) : {};
  const knows = own.pilots?.knows;
  return { e, door: doorOf(pack), pilot: knows !== undefined ? () => knows(1) : (own.pilot ?? null) };
}

async function main(argv: readonly string[]): Promise<number> {
  const flag = (name: string): string | undefined => {
    const i = argv.indexOf(name);
    return i < 0 ? undefined : argv[i + 1];
  };
  const m = loopGame(argv);
  const named = flag("--run");
  const only = named === undefined ? null : parseRun(named);
  if (named !== undefined && only === null) {
    console.error(`own-walk: '${named}' is not a run (<any|ahead>:<regular|hard>:<seed>)`);
    return 2;
  }
  const runs: OwnWalked[] = [];
  try {
    const { e, ...helps } = await ownGame(m);
    for (const r of only !== null ? [only] : plan("any", ANY)) runs.push(walkOwn(e, helps, r));
    for (const [player, n] of [["ahead", helps.door === null ? 0 : AHEAD], ["pilot", helps.pilot === null ? 0 : PILOT]] as const) {
      const t0 = performance.now();
      for (const [i, r] of (only !== null ? [] : plan(player, n)).entries()) {
        if (i >= LEAST && performance.now() - t0 > THINKS_S[player] * 1000) break;
        runs.push(walkOwn(e, helps, r));
      }
    }
  } catch (x) {
    runs.push({ run: "any:regular:1", end: "found", act: null, actions: 0, finding: { kind: "no-start", run: "any:regular:1", where: "the game's own module", what: `threw: ${thrown(x)}` } });
  }
  const findings = runs.flatMap((w) => (w.finding === null ? [] : [{ ...w.finding, again: `node loops/own-walk.ts --game ${m.id} --run ${w.run}` }]));
  const said = ownSaid(runs);
  const out = flag("--out");
  if (out !== undefined) {
    mkdirSync(dirname(resolve(out)), { recursive: true });
    writeFileSync(resolve(out), `${JSON.stringify({ said, findings, runs }, null, 1)}\n`);
  }
  console.log(`own-walk ${m.id}: ${said}`);
  for (const f of findings) console.log(`  ${f.kind}: ${f.run}: ${f.where}: ${f.what}`);
  return findings.length === 0 ? 0 : 1;
}

if (import.meta.main) process.exit(await main(process.argv.slice(2)));
