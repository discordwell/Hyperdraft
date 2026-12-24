// play.ts YARD SEEDS WORKERS OUT [PLAYER]: whole runs on Hard, a row a run in the shape run() of games/moult/players/run.ts gives; a run already in OUT is passed over, so a cut-off count goes on.
// YARD: a build's yard folder. SEEDS: FIRST+STEP*COUNT[@SKIP], as 2000003+7*20, or a list with commas. PLAYER: best (the default), knows (the game's own) or a JSON object laid over player.ts DEEP.
import { spawn } from "node:child_process";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
const here = new URL(".", import.meta.url).pathname, [yard, seeds, workers, out, who = "best", part] = process.argv.slice(2) as string[], file = resolve(out!);
const m = /^(\d+)\+(\d+)\*(\d+)(?:@(\d+))?$/.exec(seeds!), list = m ? Array.from({ length: Number(m[3]) }, (_, k) => Number(m[1]) + Number(m[2]) * (k + Number(m[4] ?? 0))) : seeds!.split(",").map(Number);
const had = (): Set<number> => new Set(existsSync(file) ? readFileSync(file, "utf8").split("\n").filter((l) => l.endsWith("}")).map((l) => JSON.parse(l).seed) : []);
if (part === undefined && Number(workers) > 1) {
  await Promise.all(Array.from({ length: Number(workers) }, (_, p) => new Promise<void>((done) => spawn(process.execPath, ["--disable-warning=ExperimentalWarning", `${here}play.ts`, resolve(yard!), seeds!, workers!, file, who, String(p)], { stdio: "inherit" }).on("exit", () => done()))));
} else {
  const y = resolve(yard!); process.chdir(y);
  const { run, PILOTS } = (await import(`${y}/games/moult/players/run.ts`)) as any, { game } = (await import(`${y}/games/moult/content/index.ts`)) as any, P = (await import(`${here}player.ts`)) as any, mine = await P.load(y);
  const make = who === "knows" ? PILOTS.knows : mine.deep(who === "best" ? P.BEST : { ...P.DEEP, ...JSON.parse(who) }), done = had();
  for (const [i, seed] of list.entries()) {
    if (i % Number(workers) !== Number(part ?? 0) || done.has(seed)) continue;
    try { appendFileSync(file, JSON.stringify(run(who === "knows" ? "knows" : "moultplayer", seed, game, make)) + "\n"); } catch (x) { appendFileSync(`${file}.broke`, JSON.stringify({ seed, broke: String((x as Error).stack ?? x).slice(0, 600) }) + "\n"); }
  }
}
