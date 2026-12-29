// The runs the judge learns from: played by the quick player, on a road that strays.
//
//   node scripts/school/road/gather.ts --runs 3000 [--from 100001] [--cores 2] [--out ~/hands/school/road/judge.jsonl]        (goes on where it stopped)
//
// A judge fitted on runs as somebody plays them takes a thin deck for the cause of what a poor player did. So the fights
// are always played by the same player, and what it holds is left to chance: at a share of its choices, another one
// each run, it takes anything there is, and now and then its health is set to a number drawn by lot. What a card or a
// point of health is worth is then what it brings, and not who had it.

import { spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { goOn, has, legal, onTheMap, over, start, wise, won } from "./yard.ts";
import type { Has, State } from "./yard.ts";

/** A run's rows: how it stood each time it chose its next stop, and whether it was won. */
export type Gathered = { n: number; won: boolean; act: number; day: number; stood: Has[] };

/** Numbers by lot, the same for the same `n`. */
export function lots(n: number): () => number {
  let a = (n * 7919) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

function gathered(n: number): Gathered {
  const lot = lots(n), strays = [0.05, 0.2, 0.4, 0.7][Math.floor(lot() * 4)]!, stood: Has[] = [];
  const road = (s: State): string => {
    const all = legal(s);
    return lot() < strays ? all[Math.floor(lot() * all.length)]! : wise(s);
  };
  let s = start(n, "regular"), on = "";
  while (!over(s)) {
    const here = `${s.run.act}/${s.run.day}`;
    if (onTheMap(s) && here !== on) {
      on = here;
      if (lot() < 0.07) s = { ...s, run: { ...s.run, hp: Math.max(1, Math.round((0.15 + 0.85 * lot()) * s.run.maxHp)) } };
      stood.push(has(s));
    }
    const next = goOn(s, (at) => at !== s && onTheMap(at) && `${at.run.act}/${at.run.day}` !== on, road);
    if (next === s) break;
    s = next;
    if (!over(s) && !onTheMap(s)) break; // a fight without an end
  }
  return { n, won: won(s), act: s.run.act, day: s.run.day, stood };
}

const args = process.argv.slice(2);
const flag = (name: string, or: string): string => { const i = args.indexOf(`--${name}`); return i < 0 ? or : args[i + 1]!; };
export const OUT = join(process.env.SCHOOL ?? join(homedir(), "hands/school"), "road/judge.jsonl");

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const from = Number(flag("from", "100001")), runs = Number(flag("runs", "3000")), out = flag("out", OUT), part = flag("part", "");
  mkdirSync(dirname(out), { recursive: true });
  if (part === "") {
    const cores = Number(flag("cores", "2"));
    await Promise.all(Array.from({ length: cores }, (_, k) => new Promise<void>((done) => spawn(process.execPath, [fileURLToPath(import.meta.url), ...args, "--part", `${k}/${cores}`], { stdio: "inherit" }).on("close", () => done()))));
  } else {
    const [k, of] = part.split("/").map(Number) as [number, number];
    const there = new Set(existsSync(out) ? readFileSync(out, "utf8").split("\n").filter(Boolean).map((l) => (JSON.parse(l) as Gathered).n) : []);
    for (let n = from; n < from + runs; n++) if (n % of === k && !there.has(n)) appendFileSync(out, `${JSON.stringify(gathered(n))}\n`);
  }
}
