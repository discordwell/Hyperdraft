// node table.mjs [hills] [regular] [from] [names]: how often each player wins the same hills, how, and where it loses them.
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import { FINDS } from "./ground.mjs";
import { MIND, PLAYERS, play } from "./players.mjs";
import { NUM, bearSign, brings, greatAt, start } from "./rules.mjs";

/** Every second hill as somebody has it who has met everything already. */
const metIn = (seed) => (seed % 2 === 0 ? Object.fromEntries(FINDS.map((f, i) => [f, (i * seed) % 7])) : {});

/** One hill played by one player, as the few facts the table counts. */
export function facts(name, seed, hard) {
  const e = play(PLAYERS[name], start({ seed, hard, met: metIn(seed) })), s = e.state, last = e.events.at(-1), swings = [];
  for (const x of e.events) { if (x.e === "swing" || x.e === "meets") swings.push([]); swings.at(-1).push(x); }
  const bangs = swings.filter((ev) => ev.some((x) => x.e === "bang")).map(brings), up = e.events.some((x) => x.e === "hears" && x.rises), meets = e.events.find((x) => x.e === "meets");
  return {
    kind: s.kind, rooms: e.events.filter((x) => x.e === "room").length, ore: e.events.reduce((n, x) => n + (x.ore ?? 0), 0), won: s.end === "won", health: s.health, level: s.level, swings: s.swings, up, hers: s.bear.hers, hurt: e.events.filter((x) => x.e === "struck").map((x) => x.by),
    // The fight with it: what it took, at which of her levels, and whether she went for it asleep.
    cost: meets?.cost ?? 0, asleep: meets !== undefined && !up, over: s.over,
    close: up && !s.bear.hers && last.where === "hall" ? bearSign({ ...s, end: null }).comes : null,
    at: s.end === "won" ? null : last.where === "hall" ? "hall" : last.where === "bear" ? "bear" : `room ${s.fell + 1}`,
    deaf: e.events.some((x) => x.e === "deaf"), great: bangs.some((b) => b.quiet && b.ore >= greatAt),
  };
}

if (!isMainThread) {
  Object.assign(MIND, workerData.mind);
  for (const [k, v] of Object.entries(workerData.num)) NUM[k] = v;
  for (const { name, seed } of workerData.jobs) { const t = performance.now(), f = facts(name, seed, workerData.hard); parentPort.postMessage({ name, seed, ms: performance.now() - t, ...f }); }
}

/** Plays hills `from` to `from + many - 1` with each player, on as many threads as there are, seven at most. */
export function count({ names = Object.keys(PLAYERS), many = 200, from = 1, hard = true, mind = MIND, num = NUM, threads = Math.min(7, availableParallelism()) } = {}) {
  const jobs = names.flatMap((name) => Array.from({ length: many }, (_, n) => ({ name, seed: from + n })));
  return Promise.all(Array.from({ length: threads }, (_, t) => new Promise((done, fail) => {
    const got = [], w = new Worker(fileURLToPath(import.meta.url), { workerData: { hard, mind, num, jobs: jobs.filter((_, n) => n % threads === t) } });
    w.on("message", (m) => got.push(m));
    w.on("error", fail);
    w.on("exit", () => done(got));
  }))).then((all) => { const by = Object.fromEntries(names.map((n) => [n, []])); for (const r of all.flat()) by[r.name][r.seed - from] = r; return by; });
}

const share = (list, what) => `${Math.round((100 * list.filter(what).length) / Math.max(1, list.length))}%`;
const mean = (list) => (list.reduce((a, b) => a + b, 0) / Math.max(1, list.length)).toFixed(1);
/** Whether a hill was won by the way the player is named after: a race in which the bear never got up was none. */
const its = { sneak: (r) => r.won && !r.up && !r.hers, race: (r) => r.won && r.up, hunt: (r) => r.won && r.hers };
/** How often each player wins the hills of each kind, as lines of a table; the three ways only where it was that way that won. */
export function kinds(by) {
  const names = Object.keys(by), first = by[names[0]], row = (what, at) => `${String(what ?? "none").padEnd(8)} ${String(at.length).padStart(4)} hills  ${names.map((n) => `${n} ${share(at.map((i) => by[n][i]), its[n] ?? ((r) => r.won)).padStart(4)}`).join("  ")}`;
  return [...new Set(first.map((r) => r.kind))].sort().map((k) => row(k, first.flatMap((r, i) => (r.kind === k ? [i] : [])))).concat(row("all", first.map((_, i) => i)));
}
export function print(by) {
  console.log(kinds(by).join("\n"));
  for (const [name, all] of Object.entries(by)) {
    const died = {}, met = all.filter((r) => r.cost > 0), ran = all.filter((r) => r.won && r.close !== null);
    for (const r of all) if (r.at !== null) died[r.at] = (died[r.at] ?? 0) + 1;
    const hit = ["stone", "bang", "cart"].map((w) => all.filter((r) => r.hurt.includes(w)).length).join("/");
    console.log(`${name.padEnd(6)} wins ${share(all, (r) => r.won).padStart(4)}  health ${mean(all.filter((r) => r.won).map((r) => r.health))}  level ${mean(all.map((r) => r.level))}  swings ${mean(all.map((r) => r.swings))}  | bear up ${share(all, (r) => r.up)}, met asleep ${share(all, (r) => r.asleep)}, beaten ${share(all, (r) => r.hers)} for ${mean(met.map((r) => r.cost))}, hit by stone/keg/cart ${hit}, deaf ${all.filter((r) => r.deaf).length}  | races won ${ran.length}, close ${ran.filter((r) => r.close < 5).length}  | lost at ${Object.entries(died).sort().map(([k, v]) => `${k} ${v}`).join(", ")}  | ${mean(all.map((r) => r.ms))} ms`);
  }
  // What one ends with by each way, over all the players that won by it.
  const ways = { "past it": (r) => !r.up && !r.hers, "away from it": (r) => r.up && !r.hers, "with it": (r) => r.hers };
  for (const [way, is] of Object.entries(ways)) { const won = Object.entries(by).filter(([n]) => n in its).flatMap(([, all]) => all.filter((r) => r.won && is(r))); if (won.length > 0) console.log(`${way.padEnd(12)} ${String(won.length).padStart(4)} won: level ${mean(won.map((r) => r.level))}, ore ${mean(won.map((r) => r.ore))}, rooms ${mean(won.map((r) => r.rooms))}, swings ${mean(won.map((r) => r.swings))}, health left ${mean(won.map((r) => r.health))}`); }
  if (["sneak", "race", "hunt", "best"].every((n) => by[n])) {
    const three = ["sneak", "race", "hunt"], many = by.best.length, wins = by.best.map((r, i) => ({ best: r.won, by: three.filter((n) => by[n][i].won) }));
    const won = wins.filter((w) => w.best), only = (n) => wins.filter((w) => w.by.length === 1 && w.by[0] === n).length;
    console.log(`any of the three wins ${share(wins, (w) => w.by.length > 0)}; only sneak ${only("sneak")}, only race ${only("race")}, only hunt ${only("hunt")}, two of them ${wins.filter((w) => w.by.length === 2).length}, all ${wins.filter((w) => w.by.length === 3).length} of ${many}`);
    console.log(`of the ${won.length} that best wins, ${share(won, (w) => w.by.length === 1)} are won by one of the three only, ${share(won, (w) => w.by.length === 0)} by none; best: past it ${by.best.filter((r) => r.won && !r.up && !r.hers).length}, away from it ${by.best.filter((r) => r.won && r.up && !r.hers).length}, with it ${by.best.filter((r) => r.won && r.hers).length}`);
  }
}

if (isMainThread && process.argv[1] === fileURLToPath(import.meta.url)) {
  const [many = 200, which = "hard", from = 1, names] = process.argv.slice(2);
  print(await count({ many: Number(many), hard: which !== "regular", from: Number(from), ...(names ? { names: names.split(",") } : {}) }));
}
