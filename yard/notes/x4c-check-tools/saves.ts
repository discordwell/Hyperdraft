// X4c check: saves made by the build before X4c (the trunk), loaded and played on by X4c's head, step for step.
//   node saves.ts <yard root> make <out.json>     (at the trunk: saves at seven screens, and 250 greedy steps from each)
//   node saves.ts <yard root> play <in.json>      (at the head: each save through migrateSave, the same steps, compared)
// The run takes a Study whenever one is offered, so saves hold upgraded cards (X4c moved how a tier reads, not what it
// does), a fight on a later turn with an upgraded card in hand, one with a choice waiting, and a boss fight.
import { readFileSync, writeFileSync } from "node:fs";
const [root, mode, file] = process.argv.slice(2) as [string, string, string];
const core = await import(`${root}/packages/core/src/index.ts`);
const { noir } = await import(`${root}/packages/content-noir/src/index.ts`);
const sim = await import(`${root}/packages/sim/src/index.ts`);
const N = 250;
const KINDS = ["reward", "fence", "study", "upgraded-board", "fight-upgraded-hand", "fight-choice", "boss"] as const;

type Trail = { key: string; hp: number; screen: string; gold: number; deck: string }[];
const deckSig = (s: any) => Object.values(s.run.deck).map((c: any) => `${c.card}:${c.tier}`).sort().join(",");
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
    out.push({ key: pick.key, hp: s.run.hp, screen: s.screen.screen, gold: s.run.gold, deck: deckSig(s) });
  }
  return out;
}

if (mode === "make") {
  const saves: Record<string, unknown> = {};
  const keep = (k: string, s: unknown) => void (saves[k] ??= JSON.parse(JSON.stringify(s)));
  for (let run = 1; run <= 60 && Object.keys(saves).length < KINDS.length; run++) {
    const r = sim.rand(run);
    let s = core.newRun(noir, { seed: core.seed(run), difficulty: "regular" });
    for (let i = 0; i < 8000 && s.screen.screen !== "over"; i++) {
      const legal = core.legalActions(noir, s);
      const study = legal.find((l: any) => l.action.t === "offDuty" && l.action.what === "study");
      const pick = study ?? sim.greedyPolicy(r, legal, s, noir);
      const next = core.step(noir, s, pick.action);
      if (!next.ok) throw new Error("rejected");
      s = next.state;
      const up = Object.values(s.run.deck).some((c: any) => c.tier > 0);
      const sc = s.screen;
      if (sc.screen === "reward" && sc.queue[0]?.choice === "card") keep("reward", s);
      if (sc.screen === "fence") keep("fence", s);
      if (sc.screen === "study") keep("study", s);
      if (up && sc.screen === "board") keep("upgraded-board", s);
      if (sc.screen === "encounter" && sc.enc.phase === "player" && sc.enc.turn >= 2 && sc.enc.piles.hand.some((h: any) => s.run.deck[h.uid]?.tier > 0)) keep("fight-upgraded-hand", s);
      if (sc.screen === "encounter" && sc.enc.pending !== null) keep("fight-choice", s);
      if (sc.screen === "encounter" && noir.content.cases[sc.enc.caseId]?.tier === "boss" && sc.enc.phase === "player") keep("boss", s);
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
    // Its screen as the head reads it, so a save the head cannot observe fails here.
    const text = core.observe(noir, state);
    const t = playOn(state, 99);
    const want = trails[k] as Trail;
    const same = JSON.stringify(t) === JSON.stringify(want);
    if (!same) {
      bad++;
      const at = t.findIndex((x, i) => JSON.stringify(x) !== JSON.stringify(want[i]));
      console.log(`${k}: differs at step ${at}: head ${JSON.stringify(t[at])} base ${JSON.stringify(want[at])}`);
    } else console.log(`${k}: schema ${(v as any).schema} -> ${state.schema}, observed (${text.screen.view}), ${t.length} steps played on, the same as the build before`);
  }
  process.exit(bad === 0 ? 0 : 1);
}
