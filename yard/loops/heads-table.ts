// `pnpm yard heads --game <id>`: how far the two test players of a game get (heads.ts): one that chooses by looks, one that
// knows. Two rows from the first hour on, for one player answers neither question: how a newcomer's first act goes, and
// how hard the whole run is for somebody who has learnt it.
//
//   pnpm yard heads --game ID [--difficulty hard|regular] [--runs 60] [--seconds 90] [--workers 3]
//
// First, within a minute, it prints the turns that can be gone on with for ever (packages/sim/src/loops.ts), for a test
// player looks for those first (BRIEF 5.116). The runs begin after it, so that each has all the threads.
//
// Each plays the same seeds, from 1 on. No run begins past the time there is and every run begun is played to its end, so
// the long ones, which are the won ones, are never left out. It advises, and holds nothing.

import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Manifest } from "../packages/core/node/manifest.ts";
import { loadShellClient } from "../packages/shell/node/load.ts";
import { endlessLines } from "../packages/sim/src/loops-run.ts";
import type { Head } from "./heads.ts";
import { coreIn, headsOf } from "./heads.ts";
import type { E, S } from "./own-player.ts";
import { loopGame } from "./steps.ts";

type Difficulty = "regular" | "hard";
export type Ran = { readonly head: Head; readonly seed: number; readonly won: boolean; readonly act: number; readonly why: string | null };
type Given = { readonly heads: true; readonly manifest: Manifest; readonly runs: number; readonly seconds: number; readonly difficulty: Difficulty; readonly next: SharedArrayBuffer };
type Told = { readonly ran: Ran } | { readonly said: Readonly<Record<Head, string>> };

const CAP = 6_000;
/** Of the time there is, what the one that looks has first: it is much the quicker. */
const LOOKS_SHARE = 0.35;
const HEADS: readonly Head[] = ["looks", "knows"];

/**
 * What each is held to. `knows`: a whole run on Hard, won 25 to 50 times in 100. `looks`: its first act, proposed from the
 * one game whose strangers were counted beside such a player (HOLD FAST, 71 of 100).
 */
const AIM: Readonly<Record<Head, { readonly at: "act 1" | "the run"; readonly from: number; readonly to: number }>> = { looks: { at: "act 1", from: 60, to: 85 }, knows: { at: "the run", from: 25, to: 50 } };

const actOf = (e: E, s: S): number => coreIn(e, s)?.run.act ?? (s as { readonly act?: number }).act ?? 1;

async function work(g: Given): Promise<void> {
  const say = (t: Told): void => parentPort!.postMessage(t);
  const e = (await loadShellClient(g.manifest)).engine as unknown as E;
  const heads = await headsOf(g.manifest, e);
  say({ said: { looks: heads.looks.said, knows: heads.knows.said } });
  const next = new Int32Array(g.next);
  const t0 = performance.now();
  for (const [h, head] of HEADS.entries()) {
    const until = t0 + g.seconds * 1000 * (head === "looks" ? LOOKS_SHARE : 1);
    while (performance.now() < until) {
      const seed = Atomics.add(next, h, 1) + 1;
      if (seed > g.runs) break;
      const pick = heads[head].make(seed);
      let s = e.newRun({ seed, difficulty: g.difficulty, variant: null }, e.profiles.fresh);
      let end: "won" | "lost" | null = null;
      let why: string | null = null;
      try {
        for (let n = 0; n < CAP && end === null; ) {
          const keys = pick(s);
          if (keys.length === 0) throw new Error("it finds nothing to do");
          for (const key of keys) {
            const r = e.step(s, key);
            if (!r.ok) throw new Error(`${key} is refused: ${r.reason}`);
            s = r.state;
            n++;
            if ((end = e.ended(r.log)) !== null) break;
          }
        }
        if (end === null) why = `no end after ${CAP} actions`;
      } catch (x) {
        why = x instanceof Error ? x.message.split("\n")[0]! : String(x);
      }
      say({ ran: { head, seed, won: end === "won", act: actOf(e, s), why } });
    }
  }
}

/** Past this many points either way a share says nothing. */
const TOO_LOOSE = 25;
const share = (n: number, of: number): string => `${Math.round((100 * n) / of)}%`;
/** The table, its rows and what each says beside its aim. */
export function tableOf(ran: readonly Ran[], said: Readonly<Record<Head, string>>): readonly string[] {
  const acts = Math.max(1, ...ran.map((r) => r.act));
  const past = (r: Ran, act: number): boolean => r.won || r.act > act;
  const head = ["", "runs", ...Array.from({ length: acts - 1 }, (_, i) => `past act ${i + 1}`), "won"];
  const rows = HEADS.map((h) => {
    const of = ran.filter((r) => r.head === h && r.why === null);
    return [h, String(of.length), ...(of.length === 0 ? [] : [...Array.from({ length: acts - 1 }, (_, i) => share(of.filter((r) => past(r, i + 1)).length, of.length)), share(of.filter((r) => r.won).length, of.length)])];
  });
  const wide = head.map((_, i) => Math.max(...[head, ...rows].map((r) => (r[i] ?? "").length)));
  const lines = [head, ...rows].map((r) => r.map((c, i) => (i === 0 ? c.padEnd(wide[i]!) : c.padStart(wide[i]!))).join("  ").trimEnd());
  const read = HEADS.flatMap((h) => {
    const of = ran.filter((r) => r.head === h && r.why === null);
    const a = AIM[h];
    if (of.length === 0) return [`${h}: no run ended in the time; give it more with --seconds`];
    const got = of.filter((r) => (a.at === "act 1" ? past(r, 1) : r.won)).length;
    const rate = got / of.length;
    // Two standard errors, by the rate one more of each would give: at few runs a share says little.
    const p = (got + 1) / (of.length + 2);
    const loose = 200 * Math.sqrt((p * (1 - p)) / of.length);
    const where = loose > TOO_LOOSE ? "too few runs to say (--seconds gives it more)" : 100 * rate + loose < a.from ? "under it" : 100 * rate - loose > a.to ? "over it" : 100 * rate >= a.from && 100 * rate <= a.to ? "in it" : "at its edge";
    return [`${h} (${said[h]}): ${share(got, of.length)} ${a.at === "act 1" ? "got past act 1" : "won the run"}, give or take ${Math.round(loose)}; the aim is ${a.from} to ${a.to}%: ${where}`];
  });
  const [looks, knows] = HEADS.map((h) => {
    const of = ran.filter((r) => r.head === h && r.why === null);
    const got = of.filter((r) => past(r, 1)).length;
    const p = (got + 1) / (of.length + 2);
    return { rate: got / Math.max(1, of.length), spread: (p * (1 - p)) / Math.max(1, of.length) };
  }) as [{ rate: number; spread: number }, { rate: number; spread: number }];
  if (looks.rate - knows.rate > 2 * Math.sqrt(looks.spread + knows.spread)) read.push("The one that knows gets less far than the one that looks: it does not know this game yet, and says nothing of how hard it is.");
  const broke = ran.filter((r) => r.why !== null);
  return [...lines, "", ...read, ...(broke.length === 0 ? [] : [`${broke.length} runs did not end, the first by ${broke[0]!.head} on seed ${broke[0]!.seed}: ${broke[0]!.why}`])];
}

export async function main(argv: readonly string[]): Promise<number> {
  const { values: v } = parseArgs({ args: [...argv], options: { game: { type: "string" }, difficulty: { type: "string", default: "hard" }, runs: { type: "string", default: "60" }, seconds: { type: "string", default: "90" }, workers: { type: "string", default: "3" } } });
  const [runs, seconds, workers] = [Number(v.runs), Number(v.seconds), Number(v.workers)];
  if (v.game === undefined || !["regular", "hard"].includes(v.difficulty) || ![runs, seconds, workers].every((n) => n > 0)) {
    console.error("usage: pnpm yard heads --game <id> [--difficulty hard|regular] [--runs 60] [--seconds 90] [--workers 3]");
    return 2;
  }
  const manifest = loopGame(argv);
  const next = new SharedArrayBuffer(8);
  const ran: Ran[] = [];
  let said: Readonly<Record<Head, string>> = { looks: "", knows: "" };
  for (const l of await endlessLines(manifest, { seconds: Math.min(60, seconds), workers, seed: 1 })) console.log(l);
  const t0 = performance.now();
  await Promise.all(
    Array.from({ length: workers }, () => new Promise<void>((good, bad) => {
      const given: Given = { heads: true, manifest, runs, seconds, difficulty: v.difficulty as Difficulty, next };
      const w = new Worker(new URL(import.meta.url), { workerData: given });
      w.on("message", (t: Told | "over") => {
        if (t === "over") return good(), void w.terminate();
        if ("said" in t) said = t.said;
        else ran.push(t.ran);
      });
      w.once("error", bad);
    })),
  );
  console.log(`\n${manifest.title} on ${v.difficulty}, ${Math.round((performance.now() - t0) / 1000)} s`);
  for (const l of tableOf(ran, said)) console.log(l);
  return 0;
}

if (!isMainThread && (workerData as Given | null)?.heads === true) {
  await work(workerData as Given);
  // The game may hold a timer that never ends: the one who started this thread ends it.
  parentPort!.postMessage("over");
} else if (import.meta.main) process.exitCode = await main(process.argv.slice(2));
