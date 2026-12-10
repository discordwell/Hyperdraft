// The check's own brute force over one of the owner's Works (check.md): replays his run log through the delve client's
// engine (the shell's own, packages/shell/node/load.ts) up to the start of his Nth Work's turn, then lays every row the
// hand allows (each card at most once, blocks taken left to right so a row is counted once) and Works it, and reports
// what each row leaves: his health after, the fight won or not.
//
//   node notes/delve-balance/check/whatif.ts <run log> <Work ordinal, 1-based> [--show N]
//
// From yard/. It reads no reader's script and changes no game file.

import { readFileSync } from "node:fs";
import { readRunLog } from "../../../packages/protocol/src/index.ts";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { loadShellClient } from "../../../packages/shell/node/load.ts";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any -- the engine's observation is JSON

const [file, ordS, ...rest] = process.argv.slice(2);
const show = rest.includes("--show") ? Number(rest[rest.indexOf("--show") + 1]) : 12;
// --first "k1,k2": lay these keys and Work first (a row he could have laid), then brute-force the turn after it.
const firstKeys = rest.includes("--first") ? rest[rest.indexOf("--first") + 1]!.split(",") : null;
const ord = Number(ordS);
const log = readRunLog(readFileSync(file!, "utf8")).log;
const client = await loadShellClient(readManifest(log.header.game));
const e = client.engine as Any;
const setup = log.header.setup as Any;
let state = e.newRun({ seed: setup.seed, difficulty: setup.difficulty, variant: typeof setup.tuning === "string" ? setup.tuning : null }, e.profiles.parse(setup.profile ?? null));

// Step to the start of the turn of his ord-th Work: every action up to the (ord-1)-th Work, then stop at the first
// lay/lift after it (the turn's first decision).
let works = 0;
let i = 0;
const acts = log.actions;
for (; i < acts.length; i++) {
  const k = acts[i]!.key;
  if (works === ord - 1 && (k.startsWith("lay") || k.startsWith("lift") || k === "work")) break;
  const r = e.step(state, k);
  if (!r.ok) throw new Error(`refused ${k}`);
  state = r.state;
  if (k === "work") works++;
}
const his: string[] = [];
for (let j = i; j < acts.length; j++) {
  his.push(acts[j]!.key);
  if (acts[j]!.key === "work") break;
}
if (firstKeys !== null) {
  for (const k of [...firstKeys, "work"]) {
    const r = e.step(state, k);
    if (!r.ok) throw new Error(`refused ${k}`);
    state = r.state;
  }
  his.length = 0;
  console.log(`after laying ${firstKeys.join(", ")} and Working:`);
}
const obs0 = e.observe(state);
const sc = obs0.inner.screen;
const hp0 = obs0.inner.run.hp;
const hand = sc.hand.map((c: Any) => ({ uid: c.uid, name: c.name, tier: c.tier }));
console.log(`${log.header.runId} Work ${ord}: ${sc.case.name}, its Work ${sc.turn}; hp ${hp0}; hand ${hand.map((h: Any) => `${h.name}@${h.tier}#${h.uid}`).join(", ")}`);
console.log(`foes: ${sc.enemies.map((x: Any) => `${x.name} ${x.uid} hp ${x.hp}+${x.block} hidden ${x.intentHidden === true}`).join("; ")}`);
console.log(`standing: ${obs0.turn.course.blocks.map((b: Any) => (b.stands ? b.stands.name : b.free ? "_" : "x")).join(" | ")}`);

const nameOf = new Map<number, string>(hand.map((h: Any) => [h.uid, `${h.name}@${h.tier}`]));
type Out = { row: string; hp: number; won: boolean; lost: boolean; foes: string };
const outs: Out[] = [];
const seen = new Set<string>();
function rowName(s: Any): string {
  const o = e.observe(s);
  const laid = [...o.row].sort((a: Any, b: Any) => a.at - b.at);
  return laid.map((r: Any) => `${r.at + 1}:${nameOf.get(r.uid) ?? r.uid}`).join(" ");
}
function workIt(s: Any): void {
  const name = rowName(s);
  if (seen.has(name)) return;
  seen.add(name);
  const r = e.step(s, "work");
  if (!r.ok) return;
  const o = e.observe(r.state);
  const ended = e.ended(r.log);
  const view = o.inner.screen.view;
  const sameFight = o.inner.screen.case?.id === sc.case.id && view === "encounter";
  const foes = sameFight ? o.inner.screen.enemies.map((x: Any) => `${x.name} ${x.uid}:${x.hp}`).join(",") : view;
  outs.push({ row: name, hp: o.inner.run.hp, won: !sameFight && ended !== "lost" && o.inner.run.hp > 0, lost: ended === "lost" || o.inner.run.hp <= 0, foes });
}
function dfs(s: Any, minAt: number): void {
  workIt(s);
  const o = e.observe(s);
  for (const l of e.legal(o)) {
    const k = l.key as string;
    if (!k.startsWith("lay:")) continue;
    const at = Number(k.split("@")[1]);
    if (at < minAt) continue;
    const r = e.step(s, k);
    if (r.ok) dfs(r.state, at + 1);
  }
}
const t0 = performance.now();
dfs(state, 0);
// His own row.
let hs = state;
for (const k of his) {
  if (k === "work") break;
  const r = e.step(hs, k);
  hs = r.state;
}
const hisRow = rowName(hs);
const mine = outs.find((x) => x.row === hisRow);
const live = outs.filter((x) => !x.lost);
const won = outs.filter((x) => x.won);
console.log(`${outs.length} distinct rows (cards by name and tier, by block) in ${((performance.now() - t0) / 1000).toFixed(1)} s; alive after: ${live.length}; fight won: ${won.length}`);
const byHp = new Map<number, number>();
for (const x of outs) byHp.set(x.hp, (byHp.get(x.hp) ?? 0) + 1);
console.log(`hp after (hp: rows): ${[...byHp].sort((a, b) => b[0] - a[0]).map(([h, n]) => `${h}: ${n}`).join(", ")}`);
console.log(`his row: ${hisRow} -> hp ${mine?.hp} ${mine?.won ? "won" : mine?.lost ? "lost" : "alive"}`);
for (const x of [...outs].sort((a, b) => Number(b.won) - Number(a.won) || b.hp - a.hp).slice(0, show)) console.log(`  ${x.won ? "WON " : x.lost ? "lost" : "live"} hp ${x.hp}: ${x.row}  [after: ${x.foes}]`);
