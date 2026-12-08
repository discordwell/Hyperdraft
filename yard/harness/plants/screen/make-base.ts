// `node harness/plants/screen/make-base.ts [--game ID] [--from DIR]`: copies the screen plants' base frames out of a
// game's facts, at every size of the grid, into the base of the facts' version (base.ts): version 1 (the first game's
// own client) into base.json.gz, the frames of BASE_IDS; version 2 (a page on the shell) into base-v2.json.gz, the
// frames of BASE_V2_IDS. The facts are `loops/.cache/<game>/facts/` as `pnpm gfx --game <game>` wrote them (default
// the first game), or the folder `--from` names (the contract page's: `node loops/facts.ts --contract --out DIR`).
// Rerun it when the facts' shape changes (FACTS_VERSION of either walker) or a base frame leaves the frames.

import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { gzipSync } from "node:zlib";
import { DEFAULT_GAME } from "../../../packages/core/node/manifest.ts";
import type { FactsIndex, FrameFacts } from "../../checks/screen/facts.ts";
import { GRID_NAMES, factsSubdir } from "../../checks/screen/facts.ts";
import type { Base, BaseFrame } from "./base.ts";
import { BASE_FILE, BASE_IDS, BASE_V2_FILE, BASE_V2_IDS } from "./base.ts";

const YARD = fileURLToPath(new URL("../../../", import.meta.url));
const { values } = parseArgs({ options: { game: { type: "string", default: DEFAULT_GAME }, from: { type: "string" } } });
const dir = values.from === undefined ? join(YARD, factsSubdir(values.game)) : resolve(values.from);
const index = JSON.parse(readFileSync(join(dir, "index.json"), "utf8")) as FactsIndex;
if (index.filtered) throw new Error("make-base: the facts index is of a filtered pass; run the facts step over every frame first");
if (index.version !== 1 && index.version !== 2) throw new Error(`make-base: facts version ${index.version} has no base`);
const ids: readonly string[] = Object.values(index.version === 2 ? BASE_V2_IDS : BASE_IDS);
const file = index.version === 2 ? BASE_V2_FILE : BASE_FILE;

const frames: BaseFrame<FrameFacts>[] = ids.map((id) => {
  const f = index.frames.find((x) => x.id === id);
  if (f === undefined) throw new Error(`make-base: frame ${id} is not in the facts index of ${dir}`);
  const pages: Record<string, FrameFacts> = {};
  for (const size of GRID_NAMES) {
    const name = f.files[size];
    if (name === undefined) throw new Error(`make-base: ${id} has no fact file at ${size}`);
    pages[size] = JSON.parse(readFileSync(join(dir, name), "utf8")) as FrameFacts;
  }
  return { id: f.id, tags: f.tags, hash: f.hash, pages };
});

const base: Base<FrameFacts> = { taken: { build: index.build, walker: index.walker, at: new Date().toISOString().slice(0, 10) }, frames };
const out = gzipSync(JSON.stringify(base), { level: 9 });
writeFileSync(file, out);
console.log(`make-base: ${frames.length} frames (facts version ${index.version}) at ${GRID_NAMES.length} sizes from build ${index.build}, ${Math.round(out.length / 1024)} KB: ${fileURLToPath(file)}`);
