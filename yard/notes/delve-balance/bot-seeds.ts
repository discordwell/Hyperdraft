// The game's strongest player on the owner's own seeds, told as his runs are (account.ts).
//
//   node notes/delve-balance/bot-seeds.ts <his run logs or folders> --out DIR [--skill expert] [--flags "--fallible 3 --salt 5"]
//
// For each run log of delve under the paths, the run starts as his did (his header's seed, difficulty, variant and
// profile, checked against his start hash) and the sim's player plays it to the end on the browser's own engine
// (loops/player.ts `enginePlayer`, as pnpm full does). Each step is recorded as the shell's replay records one (its
// observation before and after, its name, the engine's narration), so account.ts reads it as it reads his. Writes
// DIR/<his run id>.<skill>.json and .fights.md, and prints each run's end and its wall time.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { readRunLog } from "../../packages/protocol/src/index.ts";
import { stateHash } from "../../packages/protocol/src/runlog/hash.ts";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { filesUnder } from "../../packages/shell/node/runs.ts";
import { loadShellClient } from "../../packages/shell/node/load.ts";
import type { ActionKey } from "../../packages/shell/src/engine.ts";
import { SKILLS, gameRefOf, loadGame, makeBot, parseFlags, splitFlags } from "../../packages/sim/src/index.ts";
import type { SkillName } from "../../packages/sim/src/index.ts";
import { enginePlayer } from "../../loops/player.ts";
import { fightsMd, readRun } from "./account.ts";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any -- the engine's observations are JSON to this reader

const argv = process.argv.slice(2);
const flag = (name: string): string | null => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1]! : null;
};
const out = resolve(flag("--out") ?? "notes/delve-balance/out");
const skill = (flag("--skill") ?? "expert") as SkillName;
const extra = flag("--flags") ?? "";
const label = flag("--label") ?? skill;
const named = new Set(["--out", "--skill", "--flags", "--label"]);
const paths = argv.filter((x, i) => !named.has(x) && !named.has(argv[i - 1] ?? ""));
mkdirSync(out, { recursive: true });

const m = readManifest("delve");
const client = await loadShellClient(m);
const e = client.engine;
const pack = await loadGame(gameRefOf(m));
const spec = parseFlags(splitFlags(`${SKILLS[skill].flags} ${extra}`.trim())).spec;

for (const file of filesUnder(paths)) {
  if (!file.endsWith(".jsonl")) continue;
  const log = readRunLog(readFileSync(file, "utf8")).log;
  const h = log.header as Any;
  if (h.game !== "delve") continue;
  const setup = h.setup;
  let s = e.newRun({ seed: setup.seed, difficulty: setup.difficulty, variant: setup.tuning ?? null }, e.profiles.parse(setup.profile ?? null));
  if (stateHash(s) !== h.start) throw new Error(`${file}: this build starts seed ${setup.seed} in another state than his`);
  const player = enginePlayer(e, pack, makeBot(pack, spec));
  const steps: Any[] = [];
  const t0 = performance.now();
  let result: string = "unfinished";
  let n = 0;
  run: while (n < 6000) {
    for (const key of player.next(s)) {
      const before = e.observe(s);
      const options = e.legal(before).map((l) => ({ key: l.key as string, name: e.name(before, l.key) }));
      const r = e.step(s, key as ActionKey);
      if (!r.ok) throw new Error(`the engine refused ${key} at action ${n + 1}: ${r.reason}`);
      const after = e.observe(r.state);
      n++;
      steps.push({ entry: { n, key }, before, options, name: e.name(before, key as ActionKey), after, lines: e.narrate(r.log, before, after) });
      s = r.state;
      const ended = e.ended(r.log);
      if (ended !== null) {
        result = ended;
        break run;
      }
    }
  }
  const secs = (performance.now() - t0) / 1000;
  const got = readRun({ steps });
  const id = `${h.runId}.${label}`;
  writeFileSync(join(out, `${id}.json`), JSON.stringify({ id, his: h.runId, seed: setup.seed, difficulty: setup.difficulty, skill, flags: extra, result, actions: n, seconds: secs, ...got }, null, 1));
  writeFileSync(join(out, `${id}.fights.md`), fightsMd(id, setup.seed, result, got.fights));
  const last = got.fights.at(-1);
  console.log(`${h.runId} seed ${setup.seed} ${label}: ${result} at ${last?.name ?? "?"} (act ${last?.act ?? "?"}, fight ${got.fights.length}), ${n} actions, ${secs.toFixed(0)} s`);
}
