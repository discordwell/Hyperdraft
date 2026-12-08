// `node harness/plants/screen/make-base.ts`: copies the screen plants' base frames (base.ts BASE_IDS) out of the facts
// cache that `pnpm gfx` wrote, at every size of the grid, into base.json.gz. Rerun it when the facts' shape changes
// (FACTS_VERSION in packages/client/src/shared/facts.ts) or a base frame leaves the recorded frames.

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import type { FactsIndex, FrameFacts } from "../../checks/screen/facts.ts";
import { FACTS_SUBDIR, GRID_NAMES } from "../../checks/screen/facts.ts";
import type { Base, BaseFrame } from "./base.ts";
import { BASE_FILE, BASE_IDS } from "./base.ts";

const YARD = fileURLToPath(new URL("../../../", import.meta.url));
const dir = join(YARD, FACTS_SUBDIR);
const index = JSON.parse(readFileSync(join(dir, "index.json"), "utf8")) as FactsIndex;
if (index.filtered) throw new Error("make-base: the facts index is of a filtered pass; run the facts step over every frame first");

const frames: BaseFrame[] = Object.values(BASE_IDS).map((id) => {
  const f = index.frames.find((x) => x.id === id);
  if (f === undefined) throw new Error(`make-base: frame ${id} is not in the facts index`);
  const pages: Record<string, FrameFacts> = {};
  for (const size of GRID_NAMES) {
    const name = f.files[size];
    if (name === undefined) throw new Error(`make-base: ${id} has no fact file at ${size}`);
    pages[size] = JSON.parse(readFileSync(join(dir, name), "utf8")) as FrameFacts;
  }
  return { id: f.id, tags: f.tags, hash: f.hash, pages };
});

const base: Base = { taken: { build: index.build, walker: index.walker, at: new Date().toISOString().slice(0, 10) }, frames };
const out = gzipSync(JSON.stringify(base), { level: 9 });
writeFileSync(BASE_FILE, out);
console.log(`make-base: ${frames.length} frames at ${GRID_NAMES.length} sizes from build ${index.build}, ${Math.round(out.length / 1024)} KB: ${fileURLToPath(BASE_FILE)}`);
