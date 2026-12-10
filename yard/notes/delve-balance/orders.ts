// How much the order of his rows mattered: for each Work in his runs, the same cards laid in every other order on the
// same blocks, each Worked on the game's own engine from the state he Worked in, and his order set against them.
//
//   node notes/delve-balance/orders.ts <his run logs or folders> [--out FILE.json]
//
// For each Work with two or more cards laid: his row's start blocks, sorted; every ordering of his cards over those
// starts that the engine allows (a wider card needs its touching free blocks), up to 720 orderings; each Worked from
// the state just before his Work. A result is Wren's health after the foes' turn, the foes' health taken off, and the
// foes felled. "Best" is the most health, then the most foes felled, then the most foe health taken off. Prints one
// line a run and writes every Work's row to --out.

import { readFileSync, writeFileSync } from "node:fs";
import { readRunLog } from "../../packages/protocol/src/index.ts";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { filesUnder } from "../../packages/shell/node/runs.ts";
import { loadShellClient } from "../../packages/shell/node/load.ts";
import type { ActionKey } from "../../packages/shell/src/engine.ts";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any -- the engine's observations are JSON to this reader

const argv = process.argv.slice(2);
const oi = argv.indexOf("--out");
const outFile = oi >= 0 ? argv[oi + 1]! : null;
const paths = argv.filter((_, i) => i !== oi && i !== oi + 1);
const e = (await loadShellClient(readManifest("delve"))).engine;

type Result = { readonly hp: number; readonly felled: number; readonly dealt: number; readonly over: boolean };

function perms<T>(xs: readonly T[], cap: number): T[][] {
  const out: T[][] = [];
  const go = (rest: readonly T[], acc: T[]): void => {
    if (out.length >= cap) return;
    if (rest.length === 0) return void out.push(acc);
    const seen = new Set<string>();
    rest.forEach((x, i) => {
      const k = JSON.stringify(x);
      if (seen.has(k)) return;
      seen.add(k);
      go([...rest.slice(0, i), ...rest.slice(i + 1)], [...acc, x]);
    });
  };
  go(xs, []);
  return out;
}

const better = (a: Result, b: Result): number => a.hp - b.hp || a.felled - b.felled || a.dealt - b.dealt;

/** Works `row` (card uids, left to right, at the starts) from `s`, whose row is lifted first; null if a lay is refused. */
function workOf(s: Any, laidNow: readonly number[], row: readonly { uid: number; name: string }[], starts: readonly number[]): Result | null {
  let q = s;
  const step = (key: string): boolean => {
    const r = e.step(q, key as ActionKey);
    if (!r.ok) return false;
    q = r.state;
    return true;
  };
  for (const uid of laidNow) if (!step(`lift:${uid}`)) return null;
  const before = e.observe(q) as Any;
  const foes0 = new Map<number, number>((before.inner.screen.enemies as Any[]).map((x) => [x.uid, x.hp]));
  for (let i = 0; i < row.length; i++) {
    const key = (e.legal(e.observe(q)) as Any[]).map((l) => l.key as string).find((k) => k === `lay:${row[i]!.uid}@${starts[i]}`);
    if (key === undefined || !step(key)) return null;
  }
  const r = e.step(q, "work" as ActionKey);
  if (!r.ok) return null;
  const after = e.observe(r.state) as Any;
  const over = after.inner.screen.view !== "encounter" || after.inner.screen.case?.id !== before.inner.screen.case?.id;
  const left = new Map<number, number>(over ? [] : (after.inner.screen.enemies as Any[]).map((x) => [x.uid, x.hp]));
  let felled = 0;
  let dealt = 0;
  for (const [uid, hp] of foes0) {
    const now = left.get(uid);
    if (now === undefined) {
      felled++;
      dealt += hp;
    } else dealt += Math.max(0, hp - now);
  }
  return { hp: after.inner.run.hp, felled, dealt, over };
}

const rows: Any[] = [];
for (const file of filesUnder(paths)) {
  if (!file.endsWith(".jsonl")) continue;
  const log = readRunLog(readFileSync(file, "utf8")).log;
  const h = log.header as Any;
  if (h.game !== "delve") continue;
  let s: Any = e.newRun({ seed: h.setup.seed, difficulty: h.setup.difficulty, variant: h.setup.tuning ?? null }, e.profiles.parse(h.setup.profile ?? null));
  let works = 0;
  let mattered = 0;
  let hisBest = 0;
  let hpGap = 0;
  let worstGap = 0;
  const t0 = performance.now();
  for (const a of log.actions) {
    if (a.key === "work") {
      const o = s as Any;
      const obs = e.observe(o) as Any;
      const hand = new Map<number, string>((obs.inner.screen.hand as Any[]).map((c) => [c.uid, c.name]));
      const laid = [...(obs.row as Any[])].sort((x, y) => x.at - y.at);
      if (laid.length >= 2) {
        const starts = laid.map((l) => l.at);
        const cards = laid.map((l) => ({ uid: l.uid as number, name: hand.get(l.uid) ?? `#${l.uid}` }));
        const his = workOf(o, laid.map((l) => l.uid), cards, starts);
        const all: { order: string[]; r: Result }[] = [];
        for (const p of perms(cards, 720)) {
          const r = workOf(o, laid.map((l) => l.uid), p, starts);
          if (r !== null) all.push({ order: p.map((c) => c.name), r });
        }
        if (his !== null && all.length > 1) {
          works++;
          const best = all.reduce((b, x) => (better(x.r, b.r) > 0 ? x : b));
          const worst = all.reduce((b, x) => (better(x.r, b.r) < 0 ? x : b));
          const matters = better(best.r, worst.r) !== 0;
          if (matters) mattered++;
          if (better(his, best.r) >= 0) hisBest++;
          hpGap += best.r.hp - his.hp;
          worstGap += his.hp - worst.r.hp;
          rows.push({ run: h.runId, n: a.n, starts: starts.map((x: number) => x + 1), his: { order: cards.map((c) => c.name), ...his }, best: { order: best.order, ...best.r }, worst: { order: worst.order, ...worst.r }, orders: all.length, mattered: matters });
        }
      }
    }
    const r = e.step(s, a.key as ActionKey);
    if (!r.ok) throw new Error(`${file}: his action ${a.n} ${a.key} refused: ${r.reason}`);
    s = r.state;
  }
  console.log(`${h.runId} seed ${h.setup.seed}: ${works} Works of 2+ cards; order changed the result in ${mattered}; his order was the best in ${hisBest}; health the best order kept over his: ${hpGap}; health his order kept over the worst: ${worstGap}; ${((performance.now() - t0) / 1000).toFixed(0)} s`);
}
if (outFile !== null) writeFileSync(outFile, JSON.stringify(rows, null, 1));
