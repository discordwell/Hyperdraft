// Every row his hand could have made at one Work, each Worked on the game's own engine: was the turn lost before it
// was laid? Replays his run log to just before action N (a Work), lifts what he laid, and tries every ordered choice of
// his hand's cards laid from the leftmost free block rightwards with no gap (the free blocks in order), up to the free
// blocks' count. Prints how many rows leave Wren standing, the best by her health then the foes felled, and his.
//
//   node notes/delve-balance/brute.ts <his run log> <N>

import { readFileSync } from "node:fs";
import { readRunLog } from "../../packages/protocol/src/index.ts";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { loadShellClient } from "../../packages/shell/node/load.ts";
import type { ActionKey } from "../../packages/shell/src/engine.ts";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any -- the engine's observations are JSON to this reader

const [file, nArg] = process.argv.slice(2);
const log = readRunLog(readFileSync(file!, "utf8")).log;
const h = log.header as Any;
const e = (await loadShellClient(readManifest("delve"))).engine;
let s: Any = e.newRun({ seed: h.setup.seed, difficulty: h.setup.difficulty, variant: h.setup.tuning ?? null }, e.profiles.parse(h.setup.profile ?? null));
for (const a of log.actions) {
  if (a.n >= Number(nArg)) break;
  const r = e.step(s, a.key as ActionKey);
  if (!r.ok) throw new Error(`his action ${a.n} refused`);
  s = r.state;
}
const o = e.observe(s) as Any;
const hand: { uid: number; name: string }[] = (o.inner.screen.hand as Any[]).filter((c) => c.card !== "delve_rubble").map((c) => ({ uid: c.uid, name: `${c.name}(${c.tierMark?.word ?? "-"})` }));
const his = [...(o.row as Any[])].sort((a, b) => a.at - b.at).map((l) => hand.find((c) => c.uid === l.uid)?.name ?? `#${l.uid}`);
let base = s;
for (const l of o.row as Any[]) base = (e.step(base, `lift:${l.uid}` as ActionKey) as Any).state;
const free: number[] = (e.observe(base) as Any).inner.screen.mech.course.blocks.filter((b: Any) => b.free).map((b: Any) => b.at);
console.log(`HP ${o.inner.run.hp}; hand ${hand.map((c) => c.name).join(", ")}; free blocks ${free.map((b) => b + 1).join(" ")}; his row ${his.join(", ")}`);
console.log(`foes: ${(o.inner.screen.enemies as Any[]).map((x) => `${x.name} ${x.hp} [${x.intentHidden ? "hidden" : x.intent?.text}] (truly: ${x.intent?.text ?? "?"})`).join("; ")}`);

let tried = 0;
let standing = 0;
let best: { hp: number; felled: number; row: string[] } | null = null;
/** The best row with a light in it (a Lampstone or Light the Room), and the best without: what laying the light cost here. */
let lit: { hp: number; row: string[] } | null = null;
let dark: { hp: number; row: string[] } | null = null;
const isLight = (x: string): boolean => x.startsWith("Lampstone") || x.startsWith("Light the Room");
const foes0 = (o.inner.screen.enemies as Any[]).length;
function go(q: Any, used: Set<number>, row: string[], next: number): void {
  // Work this row.
  const r = e.step(q, "work" as ActionKey);
  if (r.ok) {
    tried++;
    const after = e.observe(r.state) as Any;
    const hp = after.inner.run.hp;
    const felled = after.inner.screen.view === "encounter" ? foes0 - after.inner.screen.enemies.filter((x: Any) => x.hp > 0).length : foes0;
    if (hp > 0) standing++;
    if (best === null || hp > best.hp || (hp === best.hp && felled > best.felled)) best = { hp, felled, row: [...row] };
    if (row.some(isLight)) {
      if (lit === null || hp > lit.hp) lit = { hp, row: [...row] };
    } else if (dark === null || hp > dark.hp) dark = { hp, row: [...row] };
  }
  if (next >= free.length) return;
  for (const c of hand) {
    if (used.has(c.uid)) continue;
    const key = `lay:${c.uid}@${free[next]}`;
    const legal = (e.legal(e.observe(q)) as Any[]).some((l) => l.key === key);
    if (!legal) continue;
    const r2 = e.step(q, key as ActionKey);
    if (!r2.ok) continue;
    const freeNow = (x: Any): number => (e.observe(x) as Any).inner.screen.mech.course.blocks.filter((b: Any) => b.free).length;
    const took = freeNow(q) - freeNow(r2.state); // the blocks this card took: its width
    used.add(c.uid);
    go(r2.state, used, [...row, `${c.name}@${free[next]! + 1}`], next + Math.max(1, took));
    used.delete(c.uid);
  }
}
const t0 = performance.now();
go(base, new Set(), [], 0);
if (hand.some((c) => isLight(c.name))) console.log(`best with a light: HP ${lit?.hp} (${lit?.row.join(", ")}); best without: HP ${dark?.hp} (${dark?.row.join(", ")})`);
console.log(`${tried} rows tried in ${((performance.now() - t0) / 1000).toFixed(0)} s; ${standing} leave Wren standing; best: HP ${best?.hp} felling ${best?.felled}: ${best?.row.join(", ")}`);
