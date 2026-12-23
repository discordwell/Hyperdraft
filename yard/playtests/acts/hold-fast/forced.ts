// The fourth answer's proof for a choice in a fight: the same fights with one kind of act barred, and with it done once.
//
//   node forced.ts YARD --fights DIR [--who TWO] [--from TWO-looks] [--kinds "pass,change places,..."] [--n 100] [--part 0/2] [--seconds 600] --out DIR
//   node forced.ts --read DIR[,DIR] WHO
//
// `never`: the player does not see such acts. `once`: at one planning in the fight, the first or a later one by the dice, the
// best of the open acts of that kind by the player's own values comes first, and the rest of the turn is planned after it.

import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { flag, load, type Build, type Who } from "./build.ts";
import { columns, pm, share, sign } from "./count.ts";
import { fight, whoOf } from "./fight.ts";
import { kindOf } from "./ledger.ts";
import type { FightRow } from "./runs.ts";
import { read } from "./turns.ts";
import { sample } from "./without.ts";

type One = { readonly won: boolean; readonly to: number; readonly turns: number; readonly theirs: number; readonly did: number };
type Row = { readonly kind: string; readonly how: "own" | "never" | "once"; readonly i: number; readonly act: number; readonly from: number } & One;
export const KINDS = ["pass", "change places", "let go of a caught ship", "let go of a container", "let go of a wound"];

/** A player that does not see acts of this kind. */
export function barred(b: Build, play: any, kind: string): any {
  const proto = b.engine.Fight.prototype, keys = proto.keys;
  return (k: any, s: any, d: any) => {
    proto.keys = function (this: any): string[] { return keys.call(this).filter((key: string) => key === "end" || !kindOf(this, key).startsWith(kind)); };
    try { return play(k, s, d); } finally { proto.keys = keys; }
  };
}
/** A player that once does an act of this kind. `told` hears of it. */
export function once(b: Build, play: any, kind: string, dice: number, told: () => void): any {
  let left = dice % 3, done = false;
  return (k: any, s: any, d: any) => {
    if (done) return play(k, s, d);
    const f = new b.engine.Fight(k, s), open = f.keys().filter((key: string) => key !== "end" && kindOf(f, key).startsWith(kind));
    if (open.length === 0 || left-- > 0) return play(k, s, d);
    done = true;
    told();
    const seen = b.engine.guess(k, s, Math.floor(d() * 1e9));
    let top: { keys: string[]; v: number } | null = null;
    for (const key of open) {
      let x = b.engine.step(k, seen, key, true).state;
      const rest = b.players.quick(k, x, d);
      for (const next of rest) if (b.engine.can(k, x, next)) x = b.engine.step(k, x, next, true).state;
      const v = b.players.value(k, b.engine.forecast(k, x).state);
      if (top === null || v > top.v) top = { keys: [key, ...rest], v };
    }
    return (top as { keys: string[] }).keys;
  };
}
if (process.argv.includes("--read")) {
  const [, , , dir = ".", who = "TWO"] = process.argv;
  const all = dir.split(",").flatMap((d) => readdirSync(d).filter((f) => f.startsWith(`forced-${who}.`)).flatMap((f) => readFileSync(`${d}/${f}`, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Row)));
  const own = new Map(all.filter((r) => r.how === "own").map((r) => [r.i, r]));
  const lines = [...new Set(all.filter((r) => r.how !== "own").map((r) => `${r.kind}|${r.how}`))].sort().map((id) => {
    const [kind = "", how = ""] = id.split("|"), pairs = all.filter((r) => r.kind === kind && r.how === how && own.has(r.i) && (how === "never" || r.did > 0)).map((r) => [own.get(r.i) as Row, r] as const);
    const a = pairs.filter(([p, q]) => p.won && !q.won).length, z = pairs.filter(([p, q]) => !p.won && q.won).length;
    return [`${kind}, ${how}`, `${pairs.length}`, share(pairs.filter(([p]) => p.won).length, pairs.length), share(pairs.filter(([, q]) => q.won).length, pairs.length), `${a} : ${z}, ${sign(a, z).toFixed(2)}`, pm(pairs.map(([p, q]) => q.turns - p.turns), 2), pm(pairs.map(([p, q]) => q.theirs - p.theirs), 2), pm(pairs.map(([p, q]) => p.to - q.to), 2)];
  });
  console.log(columns([[`${who}, the same fights`, "fights", "won as it chooses", "won with the other", "only as it chooses : only the other, chance", "turns more", "their acts more", "blood more"], ...lines]));
} else if (import.meta.main) {
  const b = await load(process.argv[2] as string), who = flag("who", "TWO") as Who, out = flag("out", "."), until = Date.now() + Number(flag("seconds", "600")) * 1000, kinds = flag("kinds", KINDS.join(",")).split(",");
  const [part = 0, of = 1] = flag("part", "0/1").split("/").map(Number), fights = sample(read<FightRow>(flag("fights", "."), "fights", flag("from", "TWO-looks")), Number(flag("n", "100")));
  mkdirSync(out, { recursive: true });
  const file = `${out}/forced-${who}.${part}.jsonl`, had = new Set((existsSync(file) ? readFileSync(file, "utf8").split("\n").filter(Boolean) : []).map((l) => { const r = JSON.parse(l) as Row; return `${r.kind}|${r.how}|${r.i}`; }));
  fights.forEach((f, i) => {
    if (i % of !== part) return;
    const play = whoOf(b, who);
    for (const [kind, how] of [["", "own"], ...kinds.flatMap((k) => [[k, "never"], [k, "once"]])] as [string, Row["how"]][]) {
      if (had.has(`${kind}|${how}|${i}`) || Date.now() > until) continue;
      let did = 0;
      const r = fight(b, f.setup, who, { play: how === "own" ? play : how === "never" ? barred(b, play, kind) : once(b, play, kind, f.seed + f.nth, () => { did++; }) });
      appendFileSync(file, `${JSON.stringify({ kind, how, i, act: f.act, from: f.from, won: r.won, to: r.to, turns: r.turns, theirs: r.theirs, did } satisfies Row)}\n`);
    }
  });
}
