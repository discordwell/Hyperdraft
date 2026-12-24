// Throwaway (think:road): what a fight costs when the one before it leaves something behind. A pair of fights, the first as it is, the second
// as it is (`plain`), without the best trick of the landing that won the first (`best`), without all of that landing's tricks (`all`), those
// held by the first foe of the second until he falls (`pound`), or with what was left in the hand on top of the deck (`left`).
//   node games/only-skating/players/try-road-count.ts <boards.jsonl> <names,> <first,> <second,> <arms,> <out.jsonl> <secs> [player] [workers]
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { compareRiskWrites, contentHash, legalAction, observe, seed, step } from "../../../packages/core/src/index.ts";
import { mix, publicModel } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { wholeSave } from "../mechanics/saved.ts";
import { playerBy } from "./last-park.ts";
import { startOn } from "./spots.ts";

compareRiskWrites(false);
const begin = (run0: any, fight: string, shuffle: number, drop: readonly number[] = []): any => {
  const run: any = wholeSave(game, { run: structuredClone(run0), screen: { screen: "board" } } as never).run;
  run.seed = seed(mix(run.seed, 91 + shuffle) >>> 0);
  for (const u of drop) delete run.deck[u];
  const s: any = startOn(game, fight, run); s.contentHash = contentHash(game.content); return s;
};
/** The hand a fight opens with, with these first and the rest of it as it was dealt. */
function openWith(s: any, first: readonly number[]): void {
  const p = s.screen.enc.piles, n = p.hand.length, inHand: number[] = p.hand.map((c: any) => c.uid), rest = [...p.window, ...p.unseen, ...inHand];
  const want = first.filter((u) => rest.includes(u)), all = [...want, ...inHand.filter((u) => !want.includes(u))];
  p.hand = all.slice(0, n).map((uid) => ({ uid, paired: false })); const mine = new Set(p.hand.map((c: any) => c.uid));
  p.window = [...all.slice(n), ...p.window.filter((u: number) => !want.includes(u))].filter((u) => !mine.has(u)); p.unseen = p.unseen.filter((u: number) => !want.includes(u));
}
type Win = { all: number[]; best: number[]; left: number[] };
function play(s: any, bot: any, held: { deck: Record<string, any>; on: number } | null): { s: any; turns: number; took: number; dead: boolean; win: Win } {
  const hp = s.run.hp; let turns = 0; let win: Win = { all: [], best: [], left: [] }; let mine = held;
  for (let k = 0; k < 3000 && s.screen.screen === "encounter"; k++) {
    const o: any = observe(game, s), l: any = legalAction(game, s, bot.decide(o, publicModel(game, s)).key), v = o.screen.mech.line;
    const r: any = step(game, s, l.action, { events: false }); if (!r.ok) throw new Error("rejected " + l.key);
    if (l.key.startsWith("endTurn")) turns++;
    if (r.state.screen.screen !== "encounter") {
      const t = v.cards.filter((c: any) => !c.plain).sort((a: any, b: any) => b.points - a.points).map((c: any) => Number(c.uid ?? c.card));
      win = { all: [...new Set<number>(t)], best: t.slice(0, 1), left: o.screen.hand.map((c: any) => Number(c.uid)) };
    }
    s = r.state;
    // The pound: the man who has them is down, and they are on top of the draw pile.
    if (mine && s.screen.screen === "encounter" && !s.screen.enc.enemies.some((e: any) => e.uid === mine!.on && e.hp > 0)) {
      s = structuredClone(s); Object.assign(s.run.deck, mine.deck); const p = s.screen.enc.piles, back = Object.keys(mine.deck).map(Number), room = Math.max(0, 10 - p.hand.length);
      p.hand = [...p.hand, ...back.slice(0, room).map((uid) => ({ uid, paired: false }))]; p.window = [...back.slice(room), ...p.window]; mine = null;
    }
  }
  const dead = s.screen.screen === "over" && s.screen.result !== "won"; return { s, turns, took: dead ? hp : hp - s.run.hp, dead, win };
}
if (!isMainThread) {
  const bots = new Map<string, any>();
  parentPort!.on("message", ({ b, a, z, arms, player }: any) => {
    const bot = bots.get(player) ?? playerBy(player); bots.set(player, bot); bot.reset(); const t0 = Date.now();
    const one = play(begin(b.run, a, 0), bot, null); const rows: any[] = [];
    if (!one.dead) for (const arm of arms) {
      bot.reset(); const run = b.run; const gone: number[] = arm === "best" ? one.win.best : arm === "all" || arm === "pound" ? one.win.all : [];
      const s = begin(run, z, 1, gone); if (arm === "left") openWith(s, one.win.left);
      const deck = Object.fromEntries(gone.map((u) => [u, (run.deck as any)[u]]).filter(([, c]) => c !== undefined));
      const r = play(s, bot, arm === "pound" && gone.length > 0 ? { deck, on: s.screen.enc.enemies[0].uid } : null);
      rows.push({ name: b.name, a, z, arm, player, cards: Object.keys(run.deck).length, gone: gone.length, left: one.win.left.length, took: r.took, turns: r.turns, dead: r.dead });
    }
    parentPort!.postMessage({ rows, secs: (Date.now() - t0) / 1000 });
  });
} else if (process.argv[1]?.endsWith("try-road-count.ts")) {
  const [file, names, firsts, seconds, arms, out, secs, player = "careful", workers = "3"] = process.argv.slice(2); const until = Date.now() + Number(secs) * 1000;
  const B = file!.split(",").flatMap((f) => readFileSync(f, "utf8").trim().split("\n").map((l) => JSON.parse(l))).filter((b) => names!.split(",").includes(b.name));
  const had = new Set(existsSync(out!) ? readFileSync(out!, "utf8").trim().split("\n").filter(Boolean).map((l) => { const r = JSON.parse(l); return [r.name, r.a, r.z, r.player].join(); }) : []);
  const jobs = seconds!.split(",").flatMap((z, i) => B.map((b) => ({ b, a: firsts!.split(",")[i % firsts!.split(",").length]!, z, arms: arms!.split(","), player }))).filter((j) => !had.has([j.b.name, j.a, j.z, j.player].join()));
  console.log(jobs.length, "pairs to do");
  await Promise.all(Array.from({ length: Math.min(Number(workers), jobs.length) }, () => new Promise<void>((done, fail) => {
    const w = new Worker(new URL(import.meta.url)); const next = (): void => { const j = jobs.shift(); if (!j || Date.now() > until) void w.terminate().then(() => done()); else w.postMessage(j); };
    w.on("message", (r: any) => { for (const q of r.rows) appendFileSync(out!, JSON.stringify(q) + "\n"); next(); }); w.on("error", fail); next();
  })));
  console.log(jobs.length, "left");
}
