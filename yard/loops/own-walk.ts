// `pnpm sim:walk` for a game with rules of its own (`"rules": "own"`): whole runs by the rules alone, through its client's
// engine (own-player.ts), and one question: does anything stop a person from playing on? A new run starts, every run ends,
// and nothing on the way throws, refuses what it offers or leaves a page with no action. `pnpm yard playable` asks it.
//
//   node loops/own-walk.ts --game ID [--out FILE] [--run <any|looks|knows>:<regular|hard>:<seed>]
//
// Players that pick from what is offered meet every kind of action and die early. The later acts are met by the game's two
// test players (heads.ts), and what each won is said: a person who plays it lies between them. Exits 0, or 1 on a finding.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import type { Manifest } from "../packages/core/node/manifest.ts";
import { packUrl } from "../packages/core/node/manifest.ts";
import { loadShellClient } from "../packages/shell/node/load.ts";
import type { WalkFinding } from "../packages/sim/bin/walk-run.ts";
import { thrown } from "../packages/sim/bin/walk-run.ts";
import type { Head, Heads, Player } from "./heads.ts";
import { headsOf } from "./heads.ts";
import type { Door, E, S } from "./own-player.ts";
import { anyPick, doorOf, legalOf } from "./own-player.ts";
import { loopGame } from "./steps.ts";

export type OwnRun = { readonly player: "any" | Head; readonly difficulty: "regular" | "hard"; readonly seed: number };
export type OwnFinding = Omit<WalkFinding, "run"> & { readonly run: string };
export type OwnWalked = { readonly run: string; readonly end: "won" | "lost" | "found"; readonly act: number | null; readonly actions: number; readonly finding: OwnFinding | null };

/** Past it a run does not end: a won one of the games there are takes some hundreds. */
const CAP = 5_000;
const ANY = 40;
const THINKING = 20;
/** The players that think start no new run past this many seconds each, once they have LEAST. */
const THINKS_S = 25;
const LEAST = 3;

export const nameOf = (r: OwnRun): string => `${r.player}:${r.difficulty}:${r.seed}`;
export function parseRun(name: string): OwnRun | null {
  const m = /^(any|looks|knows):(regular|hard):(\d+)$/.exec(name);
  return m === null ? null : { player: m[1] as OwnRun["player"], difficulty: m[2] as OwnRun["difficulty"], seed: Number(m[3]) };
}

const actOf = (s: S): number | null => {
  const act = (s as { readonly act?: unknown }).act;
  return typeof act === "number" ? act : null;
};

/** One run, to its end or to what stops it. */
export function walkOwn(e: E, heads: Partial<Readonly<Record<Head, Pick<Player, "make">>>>, run: OwnRun, cap = CAP): OwnWalked {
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
    const pick = (run.player === "any" ? undefined : heads[run.player])?.make(run.seed) ?? anyPick(e, run.seed);
    while (n < cap) {
      if (legalOf(e, s).length === 0) return found("stuck", "no action is offered and the run is not over");
      for (const key of pick(s)) {
        const r = e.step(s, key);
        if (!r.ok) return found("refused", `${run.player === "any" ? "it offers" : `the player that ${run.player} takes`} ${key} and it is refused: ${r.reason}`);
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
  const won = (player: Head): { readonly said: string; readonly share: number } => {
    const of = runs.filter((w) => w.run.startsWith(`${player}:`));
    const n = of.filter((w) => w.end === "won").length;
    return { said: of.length === 0 ? "" : `; the player that ${player} won ${n} of ${of.length}`, share: n / of.length };
  };
  const [looks, knows] = [won("looks"), won("knows")];
  // Nobody lies between two that won as much, or the wrong way round.
  return `${ended.length} of ${runs.length} runs to an end by its own rules${act(runs)}${looks.said}${knows.said}${knows.share > looks.share ? ": a person lies between them" : ""}`;
}

/** The game's engine, its pack's door and its test players, as its manifest names them. */
export async function ownGame(m: Manifest): Promise<{ readonly e: E; readonly door: Door | null; readonly heads: Heads }> {
  const e = (await loadShellClient(m)).engine as unknown as E;
  const pack = ((await import(packUrl(m))) as Readonly<Record<string, unknown>>)[m.pack.export];
  return { e, door: doorOf(pack), heads: await headsOf(m, e) };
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
    console.error(`own-walk: '${named}' is not a run (<any|looks|knows>:<regular|hard>:<seed>)`);
    return 2;
  }
  const runs: OwnWalked[] = [];
  try {
    const { e, heads } = await ownGame(m);
    for (const r of only !== null ? [only] : plan("any", ANY)) runs.push(walkOwn(e, heads, r));
    // With no player of its own a game may have one for both, or the one above.
    const thinking = (["looks", "knows"] as const).filter((h) => only === null && !heads[h].blind && (h === "looks" || heads.knows !== heads.looks));
    for (const h of thinking) {
      const t0 = performance.now();
      for (const [i, r] of plan(h, THINKING).entries()) {
        if (i >= LEAST && performance.now() - t0 > THINKS_S * 1000) break;
        runs.push(walkOwn(e, heads, r));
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
