// An address in a research folder's other data files (ask T1-data-address, 2026-12-13): the sixth game's verifier
// planted one in a belongs row's why and one in a nested folder's census, and lint, the folder's test and the gate
// passed. A copy of the game's research folder with both. research.tags must fail each.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import { type ResearchCtx, plantedCopy } from "../../checks/research/run.ts";

const plant: Plant = {
  id: "research.address-in-data",
  rows: ["L80"],
  what: "a belongs row's why reads www.example.net, and engine/deep/census.json names https://example.org/census",
  async make(game, ctx) {
    const research = await plantedCopy(ctx, "address-in-data");
    const dir = research.dir!;
    mkdirSync(join(dir, "belongs"), { recursive: true });
    const row = { id: "planted-1", name: "A planted work", kind: "name", owner: "a video game (A Planted Work)", match: ["a planted work"], instead: "", why: "[read R1] at www.example.net" };
    writeFileSync(join(dir, "belongs", "planted.json"), `${JSON.stringify({ unit: "planted", written: "2026-12-13", rows: [row] }, null, 1)}\n`);
    mkdirSync(join(dir, "engine", "deep"), { recursive: true });
    writeFileSync(join(dir, "engine", "deep", "census.json"), `${JSON.stringify({ read: "https://example.org/census" })}\n`);
    const planted: ResearchCtx = { ...ctx, research };
    return { game, ctx: planted };
  },
};

export default plant;
