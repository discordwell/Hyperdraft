// X4c check: the full text digest's items (packages/sim/bin/text-digest.ts), one shard of them, in this process, each
// line as `textLine` makes it, so a build's lines can be compared with another's. Items named after `--skip` are not
// played and are named: at the trunk's one tuning, "run expert regular 1063010" plays into Act 3's stall for hours (the
// one-tuning check's open item; its trace record leaves it out too), which held a whole digest for two hours here.
//
//   node notes/x4c-check-tools/text-shard.ts <yard> <shard> <shards> [--skip LABEL]... > text-<k>.txt
//   (at each build, two shards at once; then compare the lines of the two builds)
const [yard, shardArg, shardsArg, ...rest] = process.argv.slice(2) as [string, string, string, ...string[]];
const skip = new Set(rest.flatMap((a, i) => (rest[i - 1] === "--skip" ? [a] : [])));
const shard = Number(shardArg), shards = Number(shardsArg);
const sim = await import(`${yard}/packages/sim/src/index.ts`);
const td = await import(`${yard}/packages/sim/src/text-digest.ts`);
const bd = await import(`${yard}/packages/sim/src/behaviour-digest.ts`);
const { gameArg } = await import(`${yard}/packages/core/node/manifest.ts`);
const manifest = sim.manifestOf(gameArg([]));
const game = await sim.loadGame(sim.gameRefOf(manifest));
const lacks: readonly string[] = sim.benchLacks(game);
const items = bd.behaviourItems().filter((it: { kind: string }) => it.kind !== "bench" || lacks.length === 0);
let n = 0;
for (let i = shard; i < items.length; i += shards) {
  const label = sim.traceLabel(items[i]);
  if (skip.has(label)) {
    console.log(`${i}\tSKIPPED\t${label}`);
    continue;
  }
  console.log(`${i}\t${td.textLine(game, items[i])}`);
  n++;
}
console.error(`shard ${shard}/${shards}: ${n} items`);
