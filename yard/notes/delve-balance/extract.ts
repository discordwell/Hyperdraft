// The owner's delve runs, fight by fight and Work by Work, as JSON and as a compact account (yard/notes/delve-balance).
//
//   node notes/delve-balance/extract.ts <run logs or folders> --out DIR
//
// Each run is replayed through the game's own engine (packages/shell/node/runs.ts, as pnpm sim:runlog does), and every
// step's observation before and after is read: the row laid and its order, what stood, each foe's health and intent
// (or that it was hidden), the health lost to each foe and to snaps (parsed from the engine's own narration and checked
// against the health the observation shows), ore dug, noise rung and what it woke, the player's own time, the looks,
// and between fights the card offered and taken, the forge's offers and raises, the ore carried, and the leads.
// Writes DIR/<run id>.json and DIR/<run id>.fights.md.

import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { readShellRuns, splitRuns } from "../../packages/shell/node/runs.ts";
import { fightsMd, readRun } from "./account.ts";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any -- the header is the log's JSON

const argv = process.argv.slice(2);
const oi = argv.indexOf("--out");
const out = resolve(oi >= 0 ? argv[oi + 1]! : "notes/delve-balance/out");
const paths = argv.filter((x, i) => x !== "--out" && i !== oi + 1);
mkdirSync(out, { recursive: true });
const split = splitRuns(paths, "delve");
const { read, refused } = await readShellRuns(split.shell, null);
for (const x of refused) console.error(`refused ${x.file}: ${x.reason}`);
for (const r of read) {
  const h = r.run.log.header as Any;
  const got = readRun(r.run);
  const id = h.runId as string;
  writeFileSync(join(out, `${id}.json`), JSON.stringify({ id, seed: h.setup.seed, difficulty: h.setup.difficulty, result: r.run.result, startedAt: h.startedAt, player: h.playerId, build: h.build.commit, ...got }, null, 1));
  writeFileSync(join(out, `${id}.fights.md`), fightsMd(id, h.setup.seed, r.run.result, got.fights));
  console.log(`${id} seed ${h.setup.seed} ${r.run.result}: ${got.fights.length} fights, undo steps ${got.undoSteps}`);
}
