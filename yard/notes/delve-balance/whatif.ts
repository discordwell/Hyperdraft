// What another row would have done at one of his turns: replays his run log to just before action N, lifts what he had
// laid, lays the given row, and Works it, on the game's own engine. Prints his hand and what stood, then the engine's
// own account of the other row and his health after it.
//
//   node notes/delve-balance/whatif.ts <his run log> <N> [card@block ...]
//
// N is the log's action number of the Work (or of any action in that turn); each card@block names a card in his hand
// by its name as the hand shows it (the first not yet laid) and the block counted from 1, left to right. With no row,
// it only prints the hand.

import { readFileSync } from "node:fs";
import { readRunLog } from "../../packages/protocol/src/index.ts";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { loadShellClient } from "../../packages/shell/node/load.ts";
import type { ActionKey } from "../../packages/shell/src/engine.ts";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any -- the engine's observations are JSON to this reader

const [file, nArg, ...row] = process.argv.slice(2);
const log = readRunLog(readFileSync(file!, "utf8")).log;
const h = log.header as Any;
const e = (await loadShellClient(readManifest("delve"))).engine;
let s = e.newRun({ seed: h.setup.seed, difficulty: h.setup.difficulty, variant: h.setup.tuning ?? null }, e.profiles.parse(h.setup.profile ?? null));
const upTo = Number(nArg);
for (const a of log.actions) {
  if (a.n >= upTo) break;
  const r = e.step(s, a.key as ActionKey);
  if (!r.ok) throw new Error(`his action ${a.n} ${a.key} refused: ${r.reason}`);
  s = r.state;
}
const take = (key: string): string[] => {
  const before = e.observe(s);
  const r = e.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`${key} refused: ${r.reason}`);
  const after = e.observe(r.state);
  s = r.state;
  return e.narrate(r.log, before, after) as string[];
};
const o = e.observe(s) as Any;
const scr = o.inner.screen;
console.log(`HP ${o.inner.run.hp}; turn ${scr.turn} of ${scr.case?.name}`);
console.log(`hand: ${(scr.hand as Any[]).map((c) => `${c.name}(${c.tierMark?.word ?? "-"})#${c.uid}`).join(", ")}`);
console.log(`stood: ${(scr.mech.course.blocks as Any[]).filter((b) => b.stands !== null).map((b) => `${b.stands.name}@${b.at + 1}`).join(", ") || "-"}; ${scr.mech.course.len} blocks`);
console.log(`foes: ${(scr.enemies as Any[]).map((x) => `${x.name} ${x.uid} ${x.hp}/${x.maxHp} block ${x.block} [${x.intentHidden ? "hidden" : x.intent?.text}]`).join("; ")}`);
if (row.length > 0) {
  for (const l of o.row as Any[]) take(`lift:${l.uid}`);
  const used = new Set<number>();
  for (const spec of row) {
    const m = /^(.+)@(\d+)$/.exec(spec);
    if (m === null) throw new Error(`${spec} is not card@block`);
    const card = (scr.hand as Any[]).find((c) => c.name === m[1] && !used.has(c.uid));
    if (card === undefined) throw new Error(`no ${m[1]} left in hand`);
    used.add(card.uid);
    const keys = (e.legal(e.observe(s)) as Any[]).map((l) => l.key as string);
    const want = keys.find((k) => k.startsWith(`lay:${card.uid}@`) && k.endsWith(`@${Number(m[2]) - 1}`));
    if (want === undefined) throw new Error(`cannot lay ${spec}; lays of it: ${keys.filter((k) => k.startsWith(`lay:${card.uid}@`)).join(" ")}`);
    take(want);
  }
  const lines = take("work");
  for (const l of lines) console.log(`   ${l}`);
  const after = e.observe(s) as Any;
  console.log(`HP after: ${after.inner.run.hp}; screen ${after.inner.screen.view}`);
}
