// X4b check: real schema-12 saves (made by the build before X4 with yard/notes/x4-check-tools/saves.ts make) loaded
// through migrateSave and played on by a build, its trail written out, so two builds' trails can be compared:
//
//   node saves-play.ts <yard root> <saves.json> <out.json>     (at the trunk, then at the head; the trails must be equal)
//
// Each trail is the greedy policy's 250 steps from the save: the key taken, HP, the screen and gold after each.
import { readFileSync, writeFileSync } from "node:fs";
const [root, file, out] = process.argv.slice(2) as [string, string, string];
const core = await import(`${root}/packages/core/src/index.ts`);
const { noir } = await import(`${root}/packages/content-noir/src/index.ts`);
const sim = await import(`${root}/packages/sim/src/index.ts`);
const N = 250;

type Trail = { key: string; hp: number; screen: string; gold: number }[];
function playOn(state: { screen: { screen: string } }, seedN: number): Trail {
  const r = sim.rand(seedN);
  const trail: Trail = [];
  let s = state;
  for (let i = 0; i < N && s.screen.screen !== "over"; i++) {
    const legal = core.legalActions(noir, s);
    const pick = sim.greedyPolicy(r, legal, s, noir);
    const next = core.step(noir, s, pick.action);
    if (!next.ok) throw new Error(`rejected ${pick.key} at ${i}`);
    s = next.state;
    trail.push({ key: pick.key, hp: s.run.hp, screen: s.screen.screen, gold: s.run.gold });
  }
  return trail;
}

const { saves, trails } = JSON.parse(readFileSync(file, "utf8")) as { saves: Record<string, { schema: number }>; trails: Record<string, Trail> };
const got: Record<string, Trail> = {};
for (const [k, v] of Object.entries(saves)) {
  const state = core.migrateSave(v);
  got[k] = playOn(state, 99);
  const same = JSON.stringify(got[k]) === JSON.stringify(trails[k]);
  console.log(`${k}: schema ${v.schema} -> ${state.schema}, ${got[k]!.length} steps; ${same ? "the same as the build before X4" : "differs from the build before X4"}`);
}
writeFileSync(out, JSON.stringify(got));
