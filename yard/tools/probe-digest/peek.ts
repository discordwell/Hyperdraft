// Probe tool: print the beast engine's observation at a few steps of one run, on a build copy (to learn its shape).
//   node <this> <copy yard folder> <run log> <step numbers, comma separated>
const [copy, file, at] = process.argv.slice(2) as [string, string, string];
process.chdir(copy);
const { readFileSync } = await import("node:fs");
const { readManifest } = await import(`${copy}/packages/core/node/manifest.ts`);
const { loadShellClient } = await import(`${copy}/packages/shell/node/load.ts`);
const { replayShellRun } = await import(`${copy}/packages/shell/node/replay.ts`);
const { readRunLog } = await import(`${copy}/packages/protocol/src/index.ts`);
const client = await loadShellClient(readManifest("beast"));
const log = readRunLog(readFileSync(file, "utf8")).log;
const want = new Set(at.split(",").map(Number));
const r = replayShellRun({ id: client.id, engine: client.engine }, log, log.header.build.commit, (s: any) => {
  if (want.has(s.entry.n)) {
    console.log(`=== step ${s.entry.n} ${s.entry.key}`);
    { const o: any = client.engine.observe(s.before); const sc = { ...o.screen }; delete sc.hand; console.log(JSON.stringify({ screen: sc, turn: o.turn, hype: o.hype, cellHeads: o.cellHeads, inCells: o.inCells, paid: o.paid, owed: o.owed, wonLast: o.wonLast, legal: o.legal?.slice(0, 40), runKeys: Object.keys(o.run), topKeys: Object.keys(o) }).slice(0, 15000)); }
    console.log("--- state screen keys", Object.keys(s.before.screen), s.before.screen.screen);
  }
});
console.log("ok", r.ok, r.ok ? r.run.result : r.refusal);
