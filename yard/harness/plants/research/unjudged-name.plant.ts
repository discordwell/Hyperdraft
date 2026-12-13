// A name the research proposes, searched and never judged (gap HW-7, 2026-12-13): a copy of the game's research folder
// whose names/searched.json has a row with no "taken", its table printed again into research.md. research.tags must
// fail it.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import { type ResearchCtx, plantedCopy, tool } from "../../checks/research/run.ts";

const plant: Plant = {
  id: "research.unjudged-name",
  rows: ["L80"],
  what: "a name the research proposes is searched against existing works and its row says nothing of what the game does with it",
  async make(game, ctx) {
    const research = await plantedCopy(ctx, "unjudged-name");
    const dir = research.dir!;
    const file = join(dir, "names", "searched.json");
    if (!existsSync(file)) {
      // A game whose research kept no names list yet: one name, searched in the five and judged, and its table.
      mkdirSync(join(dir, "names"), { recursive: true });
      const found = Object.fromEntries(["English Wikipedia", "Wikidata", "Open Library", "MusicBrainz", "Steam"].map((s) => [s, []]));
      writeFileSync(file, `${JSON.stringify({ searched: [{ name: "A Planted Title", proposed: "the plant", read: "2026-12-13", found, failed: {}, taken: "as proposed" }] }, null, 1)}\n`);
      writeFileSync(join(dir, "research.md"), `${readFileSync(join(dir, "research.md"), "utf8")}\n${tool("names.py", ["table", "--dir", dir]).out}`);
    }
    const before = tool("names.py", ["table", "--dir", dir]).out.trimEnd();
    const data = JSON.parse(readFileSync(file, "utf8")) as { searched: { taken: string }[] };
    data.searched[0]!.taken = "";
    writeFileSync(file, `${JSON.stringify(data, null, 1)}\n`);
    const after = tool("names.py", ["table", "--dir", dir]).out.trimEnd();
    const md = join(dir, "research.md");
    writeFileSync(md, readFileSync(md, "utf8").replace(before, after));
    const planted: ResearchCtx = { ...ctx, research };
    return { game, ctx: planted };
  },
};

export default plant;
