// `node packages/shell/bin/stage-sample.ts --game <id> [--out <file>] [--play <word>] [--end <word>]` (from yard/): a
// game's fight as a stage built outside its round needs it, as JSON (node/stage-sample.ts): the layout at 1440 by 900
// and 1024 by 768, and the beats of one whole turn, of a multi-target action and of a multi-hit action. The slice (T7)
// writes it into its report. With no --out it prints it. `--play` and `--end` name a game's own words for a card's play
// and the turn's end where its action keys do not start with `play` and `end` (block world: `--play lay --end work`).

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { readManifest } from "../../core/node/manifest.ts";
import type { GameClient, GameShape } from "../src/game.ts";
import { loadClientWith } from "../node/load.ts";
import type { StageSample, TurnWords } from "../node/stage-sample.ts";

const arg = (name: string): string | undefined => {
  const i = process.argv.indexOf(name);
  return i === -1 ? undefined : process.argv[i + 1];
};

const id = arg("--game");
if (id === undefined) {
  console.error("usage: node packages/shell/bin/stage-sample.ts --game <id> [--out <file>]");
  process.exit(2);
}
const { client, other } = await loadClientWith<{ readonly stageSample: (c: GameClient<GameShape>, w: TurnWords) => StageSample }, GameClient<GameShape>>(readManifest(id), join(import.meta.dirname, "../node/stage-sample.ts"));
const sample = other.stageSample(client, { play: arg("--play") ?? "play", end: arg("--end") ?? "end" });
const text = `${JSON.stringify(sample, null, 1)}\n`;
const out = arg("--out");
if (out === undefined) process.stdout.write(text);
else {
  const file = resolve(out);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
  const sayStep = (s: StageSample["multiHit"]): string => ("none" in s ? s.none : `${s.name} (${s.cues.length} cues)`);
  console.log(`stage-sample ${id}: ${sample.layout.map((l) => `${l.size.w}x${l.size.h} ${l.figures.length} figures`).join(", ")}; the turn ${sample.turn.length} steps; multi-target: ${sayStep(sample.multiTarget)}; multi-hit: ${sayStep(sample.multiHit)}; written to ${out}`);
}
