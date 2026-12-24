// Scratch, never committed: one of the Devil's ways against kept trains, a row a fight as it ends.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Game, GameState } from "../../../../packages/core/src/index.ts";
import { caseDef, legalAction, observe, step } from "../../../../packages/core/src/index.ts";
import { flat, hpAfterFight, makeBot, publicModel } from "../../../../packages/sim/src/index.ts";
import { fight } from "../../content/keys.ts";
import { loadPack, applySets } from "../forks.ts";
import { dealtIn, fightOfRun, metIn, trainOf } from "../record.ts";
import { parsePayload } from "../../mechanics/train/payload.ts";

const { values: o } = parseArgs({ args: isMainThread ? process.argv.slice(2) : (workerData as { argv: string[] }).argv, options: {
  dir: { type: "string", default: "games/last-train/players/_ways/trains" }, fights: { type: "string", default: "a3_devil_moon" }, seeds: { type: "string", default: "1,2" }, bot: { type: "string", default: "t2" },
  ways: { type: "string", default: "" }, tag: { type: "string", default: "base" }, regular: { type: "boolean", default: false }, threads: { type: "string", default: "4" }, secs: { type: "string", default: "500" }, done: { type: "string", default: "" }, trains: { type: "string", default: "" }, with: { type: "string", multiple: true, default: [] },
} });
type Job = { train: string; seed: number; fight: string };
const id = (j: Job): string => `${o.bot === "t2" ? "" : `${o.bot}:`}${o.tag}|${j.fight}|${j.train}|${j.seed}`;

function play(game: Game, j: Job) {
  const kept = JSON.parse(readFileSync(`${o.dir}/${j.train}.json`, "utf8")) as GameState;
  if (o.regular) (kept.run as { difficulty: string }).difficulty = "regular";
  const bot = makeBot(game, o.bot === "strong" ? { bot: "t2", t2: { beam: 10, maxNodes: 120, chanceSamples: 3, chanceBeam: 3, chanceNodes: 12, distinct: true, maxSteps: Number(process.env["WAYS_S"] ?? 8000) } } : o.bot === "lean" ? { bot: "t2", t2: { beam: 4, maxNodes: 30, chanceSamples: 1, chanceBeam: 2, chanceNodes: 4, distinct: true, maxSteps: Number(process.env["WAYS_S"] ?? 5000) } } : o.bot === "quick" ? { bot: "t2", t2: { beam: 5, maxNodes: 30, chanceSamples: 1 } } : { bot: o.bot as "t2" });
  bot.reset();
  const cid = fight(j.fight as never);
  let s = fightOfRun(game, kept, { fight: cid, hp: kept.run.hp, seed: 7000 + 97 * j.seed + Number(j.train) });
  const hp0 = kept.run.hp;
  const t0 = Date.now();
  const turns: Record<string, unknown>[] = [];
  let now: { t: number; hp: number; foe: number; e: number; h: number; cars: number; played: number; dealt: number } | null = null;
  let won = false, end = 0;
  for (let i = 0; i < 4000; i++) {
    if (s.screen.screen !== "encounter") throw new Error("left");
    const enc = s.screen.enc;
    if (enc.turn > 40) break;
    const noc = enc.piles.hand.filter((h) => s.run.deck[h.uid]?.card !== undefined && !String(s.run.deck[h.uid]!.card).includes("cinder")).length;
    if (now === null || now.t !== enc.turn) now = { t: enc.turn, hp: s.run.hp, foe: enc.enemies.reduce((n, e) => n + Math.max(0, e.hp), 0), e: enc.player.energy, h: noc, cars: Object.keys(trainOf(s)?.cars ?? {}).length, played: 0, dealt: now === null ? 0 : now.dealt };
    const obs = observe(game, s);
    const a = legalAction(game, s, bot.decide(obs, publicModel(game, s)).key)!.action;
    const r = step(game, s, a, { events: true });
    if (!r.ok) throw new Error("refused");
    const ev = flat(r.events);
    if (a.t === "play") now.played++;
    const cut = ev.findIndex((e) => e.e === "turnStarted");
    const mine = cut === -1 ? ev : ev.slice(0, cut);
    now.dealt += dealtIn(mine);
    const over = ev.find((e) => e.e === "encounterEnded") as { result: string } | undefined;
    if ((a.t === "endTurn" && enc.pending === null) || over !== undefined) {
      const w = a.t === "endTurn" ? parsePayload(a.payload) : null;
      const m = metIn(mine);
      const lays = (trainOf(s)?.laid.length ?? 0) + (w?.lays.length ?? 0);
      turns.push({ t: now.t, hp: now.hp, foe: now.foe, e: now.e, h: now.h, cars: now.cars, played: now.played, laid: lays, lever: w?.lever ?? "-", left: noc - (w?.lays.length ?? 0), eLeft: enc.player.energy, block: enc.player.block, dealt: now.dealt, brought: m.brought, blocked: m.blocked, lost: ev.filter((e) => e.e === "mech" && (e as { ev: string }).ev === "loose").length });
      now.dealt = 0;
    }
    if (over !== undefined) { won = over.result === "victory"; end = won ? hpAfterFight(ev, s.run.hp) : 0; break; }
    if (cut !== -1) now.dealt = dealtIn(ev.slice(cut));
    s = r.state;
  }
  const train = kept.run.mech?.["train"] as { flatcars: number };
  return { id: id(j), bot: o.bot, tag: (o.bot === "t2" ? "" : `${o.bot}:`) + o.tag, fight: j.fight, train: j.train, seed: j.seed, deck: Object.keys(kept.run.deck).length, flat: train.flatcars, hp: hp0, won, cost: won ? hp0 - end : hp0, end, turns, ms: Date.now() - t0 };
}

if (isMainThread) {
  const done = new Set(o.done !== "" && existsSync(o.done) ? readFileSync(o.done, "utf8").split("\n").filter((l) => l !== "").map((l) => (JSON.parse(l) as { id: string }).id) : []);
  const trains = readdirSync(o.dir).map((f) => f.replace(".json", "")).filter((t) => o.trains === "" || o.trains.split(",").includes(t)).sort();
  const jobs: Job[] = o.seeds.split(",").flatMap((seed) => trains.flatMap((train) => o.fights.split(",").map((f) => ({ train, seed: Number(seed), fight: f })))).filter((j) => !done.has(id(j)));
  const until = Date.now() + 1000 * Number(o.secs);
  let at = 0;
  await Promise.all(Array.from({ length: Math.min(jobs.length, Number(o.threads)) }, () => new Promise<void>((ok, no) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { argv: process.argv.slice(2) } });
    w.on("message", (r) => { if (r !== "ready") console.log(JSON.stringify(r)); w.postMessage(Date.now() < until ? (jobs[at++] ?? null) : null); });
    w.on("error", no); w.on("exit", () => ok());
  })));
  console.error(`handed out ${Math.min(at, jobs.length)} of ${jobs.length}`);
} else {
  (globalThis as Record<string, unknown>)["__ways"] = o.ways === "" ? {} : JSON.parse(o.ways);
  const game = applySets(await loadPack(), Object.fromEntries(o.with.map((w) => [w.slice(0, w.indexOf("=")), JSON.parse(w.slice(w.indexOf("=") + 1))])), "--with");
  void caseDef;
  parentPort!.on("message", (j: Job | null) => { if (j === null) parentPort!.close(); else parentPort!.postMessage(play(game, j)); });
  parentPort!.postMessage("ready");
}
