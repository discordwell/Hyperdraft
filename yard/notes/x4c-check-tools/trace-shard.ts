// X4c check: the trace gate's items played by the sim's own traceLine, one shard of them, in this process (no worker
// pool, so no wait on the machine's worker lock), each compared with the game's record by its label. The X4b check's
// tool compared by index, which a record that leaves an item out breaks (the trunk's one-tuning record holds 100 of the
// 101 items: run expert regular 1063010 runs for hours toward the action cap and is not recorded). An item the record
// does not hold is not played, and is named.
//
//   node notes/x4c-check-tools/trace-shard.ts <yard> <shard> <shards> > shard-<k>.txt      (two shards at once: the
//   gate's work on two workers)
import { readFileSync } from "node:fs";
const [yard, shardArg, shardsArg] = process.argv.slice(2) as [string, string, string];
const shard = Number(shardArg), shards = Number(shardsArg);
const sim = await import(`${yard}/packages/sim/src/index.ts`);
const { gameArg, needPart, pathIn } = await import(`${yard}/packages/core/node/manifest.ts`);
const manifest = sim.manifestOf(gameArg([]));
const game = await sim.loadGame(sim.gameRefOf(manifest));
const record: string[] = sim.traceLines(readFileSync(pathIn(manifest, needPart(manifest, "trace", "the trace gate")), "utf8"));
const byLabel = new Map(record.map((l) => [l.slice(0, l.indexOf(":")), l]));
const items = sim.traceItems();
let differ = 0;
let played = 0;
for (let i = shard; i < items.length; i += shards) {
  const label = sim.traceLabel(items[i]);
  const want = byLabel.get(label);
  if (want === undefined) {
    console.log(`${i}\tNOT RECORDED\t${label}`);
    continue;
  }
  const line = sim.traceLine(game, items[i]);
  played++;
  if (line !== want) differ++;
  console.log(`${i}\t${line === want ? "same" : "DIFFERS"}\t${line}`);
}
console.error(`shard ${shard}/${shards}: ${played} items played, ${differ} differ`);
