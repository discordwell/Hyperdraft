// X4 check: real saves from the build before X4, read and played on by the build after it.
//   node saves.ts <yard root> make <out.json>      (at the base: saves at four screens, and N steps played on from each)
//   node saves.ts <yard root> play <in.json>       (at the head: migrate each save, play the same N steps, compare)
import { readFileSync, writeFileSync } from "node:fs";
const [root, mode, file] = process.argv.slice(2) as [string, string, string];
const core = await import(`${root}/packages/core/src/index.ts`);
const { noir } = await import(`${root}/packages/content-noir/src/index.ts`);
const sim = await import(`${root}/packages/sim/src/index.ts`);
const N = 250;

type Trail = { key: string; hp: number; screen: string; gold: number }[];
function playOn(state: any, seedN: number): Trail {
  const r = sim.rand(seedN);
  const out: Trail = [];
  let s = state;
  for (let i = 0; i < N && s.screen.screen !== "over"; i++) {
    const legal = core.legalActions(noir, s);
    const pick = sim.greedyPolicy(r, legal, s, noir);
    const next = core.step(noir, s, pick.action);
    if (!next.ok) throw new Error(`rejected ${pick.key} at ${i}`);
    s = next.state;
    out.push({ key: pick.key, hp: s.run.hp, screen: s.screen.screen, gold: s.run.gold });
  }
  return out;
}

if (mode === "make") {
  const saves: Record<string, unknown> = {};
  for (let run = 1; run <= 30 && Object.keys(saves).length < 4; run++) {
    const r = sim.rand(run);
    let s = core.newRun(noir, { seed: core.seed(run), difficulty: "regular" });
    for (let i = 0; i < 6000 && s.screen.screen !== "over" && Object.keys(saves).length < 4; i++) {
      const legal = core.legalActions(noir, s);
      const off = legal.find((l: any) => l.action.t === "offDuty" && l.action.what === (saves["fence"] ? "study" : "fence"));
      const pick = off ?? sim.greedyPolicy(r, legal, s, noir);
      const next = core.step(noir, s, pick.action);
      if (!next.ok) throw new Error("rejected");
      s = next.state;
      const up = Object.values(s.run.deck).some((c: any) => c.upgraded === true);
      if (!saves["reward"] && s.screen.screen === "reward" && s.screen.queue[0]?.choice === "card") saves["reward"] = JSON.parse(JSON.stringify(s));
      if (!saves["fence"] && s.screen.screen === "fence") saves["fence"] = JSON.parse(JSON.stringify(s));
      if (!saves["upgraded"] && up && s.screen.screen === "board") saves["upgraded"] = JSON.parse(JSON.stringify(s));
      if (!saves["fight"] && up && s.screen.screen === "encounter" && s.screen.enc.turn >= 2 && s.screen.enc.phase === "player") saves["fight"] = JSON.parse(JSON.stringify(s));
    }
  }
  const trails = Object.fromEntries(Object.entries(saves).map(([k, v]) => [k, playOn(JSON.parse(JSON.stringify(v)), 99)]));
  writeFileSync(file, JSON.stringify({ saves, trails }));
  console.log(`made ${Object.keys(saves).join(", ")} at schema ${core.SCHEMA}; trails ${Object.values(trails).map((t: any) => t.length).join(", ")}`);
} else {
  const { saves, trails } = JSON.parse(readFileSync(file, "utf8"));
  let bad = 0;
  for (const [k, v] of Object.entries(saves)) {
    const state = core.migrateSave(v);
    const t = playOn(state, 99);
    const want = trails[k] as Trail;
    const same = JSON.stringify(t) === JSON.stringify(want);
    if (!same) {
      bad++;
      const at = t.findIndex((x, i) => JSON.stringify(x) !== JSON.stringify(want[i]));
      console.log(`${k}: differs at step ${at}: head ${JSON.stringify(t[at])} base ${JSON.stringify(want[at])}`);
    } else console.log(`${k}: schema ${(v as any).schema} -> ${state.schema}, ${t.length} steps played on, the same as the build before`);
  }
  process.exit(bad === 0 ? 0 : 1);
}
