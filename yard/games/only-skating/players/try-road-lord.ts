// Throwaway (think:road): Lord Alabaster with what she left at the offers as a line of his own, before and after.
//   node games/only-skating/players/try-road-lord.ts <positions.json> <arms,> <out.jsonl> <secs> [player] [workers] [shuffles]
// Arms: plain; bill-<his hit>; or <line>-<pace>-<cut>: a line of LINES, tricks he puts down a turn, tricks a landing on him takes off (e.g. rich-1-1).
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { compareRiskWrites, legalAction, observe, seed, step } from "../../../packages/core/src/index.ts";
import { mix, publicModel } from "../../../packages/sim/src/index.ts";
import { stateOf } from "../../../packages/sim/src/position.ts";
import { game } from "../content/index.ts";
import { playerBy } from "./last-park.ts";
import { startOn } from "./spots.ts";

compareRiskWrites(false);
/** Tricks as [points, their symbols]: what a road of Act 3 left him by hand (rich), one kind only (one), a road left with thought (poor). */
const LINES: Record<string, [number, Record<string, number>][]> = {
  rich: [[4, { spin: 1, hands: 1 }], [4, { flip: 1 }], [0, {}], [0, { grind: 1 }], [6, { flip: 1 }], [5, { spin: 1 }], [0, {}], [3, { hands: 1 }]],
  one: [[4, { flip: 1 }], [5, { flip: 1 }], [6, { flip: 1 }], [4, { flip: 1 }], [9, { flip: 1 }], [5, { flip: 1 }], [4, { flip: 1 }], [3, { flip: 1 }]],
  poor: [[2, { grind: 1 }], [0, {}], [3, { grind: 1 }], [0, {}], [2, { grind: 1 }], [4, { hands: 1 }], [0, {}], [2, { grind: 1 }]],
};
const whole = (l: readonly [number, Record<string, number>][]): number => {
  const bar: Record<string, number> = {}; let p = 0; for (const [n, sym] of l) { p += n; for (const [k, q] of Object.entries(sym)) bar[k] = (bar[k] ?? 0) + q; }
  const t = Object.values(bar).reduce((a, b) => a + b, 0), k = Object.keys(bar).length; return Math.floor(p * (1 + 0.25 * t + [0, 0, 0.5, 1, 2][k]!));
};
const LORDS = ["lord", "lord_collection", "lord_deep"];
const games = new Map<number, any>();
const HALF = process.env["DEEP_HALF"] === "1";
function withBlow(blow: number): any {
  const had = games.get(blow); if (had) return had;
  const g: any = { ...game, content: { ...game.content, enemies: { ...game.content.enemies } } };
  for (const id of LORDS) { const e: any = structuredClone(g.content.enemies[id]); for (const a of e.pattern.actions) for (const l of [a.effect, a.hardEffect]) for (const op of l ?? []) if (op.op === "attack") op.amount = HALF && id === "lord_deep" ? Math.ceil(blow / 2) : blow; g.content.enemies[id] = e; }
  games.set(blow, g); return g;
}
function play(p: any, arm: string, shuffle: number, bot: any): any {
  const [name, pace, cut, share = "100"] = arm.split("-"); const sum = (l: any): number => Math.floor(whole(l) * Number(share) / 100); const line = name === "bill" ? undefined : LINES[name!], bill = name === "bill" ? withBlow(Number(pace)) : null, per = Number(pace), off = Number(cut); let n = per;
  // A share of it (the fourth number): in the Deep End, where a step multiplies his blow, half of that again.
  const now = (): any => (line && share !== "100" && /deep/.test(p.case) ? withBlow(Math.ceil(sum(line.slice(0, n)) / 2)) : line ? withBlow(sum(line.slice(0, n))) : bill ?? game);
  let s: any = p.run ? startOn(game, p.case, { ...structuredClone(p.run), seed: seed(mix(p.run.seed, 91 + shuffle) >>> 0) } as any) : stateOf(game, p, 7 + shuffle, "hard"); const hp = s.run.hp; let turns = 0, landed = 0; const blows: number[] = []; bot.reset();
  for (let i = 0; i < 4000 && s.screen.screen === "encounter"; i++) {
    let g = now(); const l: any = legalAction(g, s, bot.decide(observe(g, s), publicModel(g, s)).key);
    if (l.key.startsWith("endTurn")) {
      turns++; const at = l.key.split(":"); const foe = s.screen.enc.enemies.find((e: any) => String(e.uid) === at[2])?.enemy;
      if (at[1] === "land" && LORDS.includes(foe)) { landed++; if (line) { n = Math.max(0, n - off); g = now(); } }
      if (line) blows.push(sum(line.slice(0, n)));
    }
    const t = s.screen.enc.turn, r: any = step(g, s, l.action, { events: false }); if (!r.ok) throw new Error("rejected " + l.key); s = r.state;
    if (line && s.screen.screen === "encounter" && s.screen.enc.turn !== t) n = Math.min(line.length, n + per);
  }
  const dead = s.screen.screen === "over" && s.screen.result !== "won"; return { id: p.id, case: p.case, arm, shuffle, hp, took: dead ? hp : hp - s.run.hp, turns, landed, blows, dead };
}
if (!isMainThread) {
  const bots = new Map<string, any>();
  parentPort!.on("message", ({ p, arms, shuffle, player }: any) => { const bot = bots.get(player) ?? playerBy(player); bots.set(player, bot); parentPort!.postMessage(arms.map((a: string) => play(p, a, shuffle, bot))); });
} else if (process.argv[1]?.endsWith("try-road-lord.ts")) {
  const [file, arms, out, secs, player = "careful", workers = "3", shuffles = "1"] = process.argv.slice(2); const until = Date.now() + Number(secs) * 1000;
  const P = JSON.parse(readFileSync(file!, "utf8")); const had = new Set(existsSync(out!) ? readFileSync(out!, "utf8").trim().split("\n").filter(Boolean).map((l) => { const r = JSON.parse(l); return [r.id, r.shuffle, r.arm].join(); }) : []);
  const jobs = Array.from({ length: Number(shuffles) }, (_, shuffle) => P.map((p: any) => ({ p, arms: arms!.split(",").filter((a) => !had.has([p.id, shuffle, a].join())), shuffle, player }))).flat().filter((j: any) => j.arms.length > 0);
  console.log(jobs.length, "to do");
  await Promise.all(Array.from({ length: Math.min(Number(workers), jobs.length) }, () => new Promise<void>((done, fail) => {
    const w = new Worker(new URL(import.meta.url)); const next = (): void => { const j = jobs.shift(); if (!j || Date.now() > until) void w.terminate().then(() => done()); else w.postMessage(j); };
    w.on("message", (r: any) => { for (const q of r) appendFileSync(out!, JSON.stringify({ ...q, player }) + "\n"); next(); }); w.on("error", fail); next();
  })));
  console.log(jobs.length, "left");
}
