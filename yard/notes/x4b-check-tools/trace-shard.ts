// X4b check: the trace gate's items played by the sim's own traceLine (the gate's hash), one shard of them, in this
// process: no worker pool, so it does not wait on the machine's worker lock while long sims hold it. Two shards at
// once are the gate's work on two workers. Prints the shard's lines; compare their union with the game's record:
//
//   node trace-shard.ts <yard> <shard> <shards> > shard-<k>.txt
import { readFileSync } from "node:fs";
const [yard, shardArg, shardsArg] = process.argv.slice(2) as [string, string, string];
const shard = Number(shardArg), shards = Number(shardsArg);
const sim = await import(`${yard}/packages/sim/src/index.ts`);
const { gameArg, needPart, pathIn } = await import(`${yard}/packages/core/node/manifest.ts`);
const manifest = sim.manifestOf(gameArg([]));
const game = await sim.loadGame(sim.gameRefOf(manifest));
const record = sim.traceLines(readFileSync(pathIn(manifest, needPart(manifest, "trace", "the trace gate")), "utf8"));
const items = sim.traceItems();
let differ = 0;
for (let i = shard; i < items.length; i += shards) {
  const line = sim.traceLine(game, items[i]);
  const same = line === record[i];
  if (!same) differ++;
  console.log(`${i}\t${same ? "same" : "DIFFERS"}\t${line}`);
}
console.error(`shard ${shard}/${shards}: ${Math.ceil((items.length - shard) / shards)} items, ${differ} differ`);
