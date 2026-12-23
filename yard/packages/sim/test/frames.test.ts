// The frames the graphics loop draws (src/frames.ts, loops/frames.ts): each is a state of real play with the tags its
// own observation gives, and the states taken are the ones scanned.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { GameState } from "@yard/core";
import { observe } from "@yard/core";
import type { Where } from "../src/index.ts";
import { everyFrames, frameTags, framesOf, scanRuns, seedsOf } from "../src/index.ts";

// The one tuning (2026-12-08): the 30th dev seed's greedy run now reaches Act 3 and stalls in Ashworth's Mirrors to the
// builder's fight cap, so it ends with no won or lost screen; the 31st's ends (lost in Act 1; probe-frames.ts in
// notes/one-tuning-lab lists seeds 30 to 35).
const greedy: Where = { kind: "run", skill: "greedy", seed: seedsOf("dev", 1, 31)[0]!, difficulty: "regular", at: 0 };
/** Tags a state's own observation gives, without those only the step into it shows. */
const still = (s: GameState) => frameTags(noir, observe(noir, s), { turnStart: false, waveIn: false, rested: false, actCard: null, meterDown: false }, s.screen.screen === "board" ? (s.run.lastEncounter?.case ?? null) : null);
const without = (tags: readonly string[]) => tags.filter((t) => t !== "turn-start" && t !== "wave-in" && t !== "meter-down" && !t.startsWith("act-card:") && !t.startsWith("found:")).map((t) => (t === "screen:rest" ? "screen:office" : t));

describe("frames", () => {
  it("tags a run's cold open as its case's first turn: beat 1, its tier, the hand, the enemies, Drunk 0, day 1", () => {
    const [first] = everyFrames(noir, greedy, 1000);
    const enc = first!.save.screen.screen === "encounter" ? first!.save.screen.enc : null;
    expect(enc).not.toBeNull();
    const tier = noir.content.cases[enc!.caseId]!.tier;
    expect(first!.tags).toEqual(expect.arrayContaining([`case:${enc!.caseId}`, "beat:1", `tier:${tier}`, "turn-start", "drunk:0", `hand:${enc!.piles.hand.length}`, `enemies:${enc!.enemies.length}`, "day:1"]));
  });

  it("records every K-th state of a whole run and its summary, each save reading back to its tags", () => {
    const frames = everyFrames(noir, greedy, 10);
    expect(frames.length).toBeGreaterThan(3);
    expect(frames.map((f) => Number(f.id.split("/").at(-1)) % 10 === 0 || f === frames.at(-1))).not.toContain(false);
    expect(frames.at(-1)!.tags.some((t) => t === "screen:won" || t === "screen:lost")).toBe(true);
    for (const f of frames) expect(without(still(JSON.parse(JSON.stringify(f.save)) as GameState)), f.id).toEqual(without(f.tags));
  });

  // The trunk (2026-12-07): with three acts' cases sampled, no round reached the Roofs' last beat, an Act 1 beat the
  // graphics loop must draw, so game:frames failed. A sampled encounter can name its case.
  it("plays a sampled encounter of the case it names, and takes its states again by their id", () => {
    const w: Where = { kind: "encounter", skill: "greedy", seed: 7_600_001, difficulty: "regular", at: 0, case: "the_roofs" };
    const scanned = scanRuns(noir, [w]);
    expect(scanned.length).toBeGreaterThan(5);
    for (const t of scanned) expect(t.tags).toContain("case:the_roofs");
    const wanted = scanned.filter((_, i) => i % 5 === 2).map((t) => t.where);
    const taken = framesOf(noir, wanted);
    expect(taken.map((f) => f.id)).toEqual(wanted.map((x) => `encounter/greedy/the_roofs/7600001/${x.at}`));
    expect(taken.map((f) => f.tags)).toEqual(scanned.filter((_, i) => i % 5 === 2).map((t) => t.tags));
  });

  // Her Mark 4b (K5): the flood's frames. At Sluice Gate Nine a state carries its water's level (`meter:<n>`, the rival's
  // boxes filled), `meter-down` where the step into it took boxes off (rule 60's drain), and `people:<n>`, who still
  // stands in the picture (rule 184: the strikers leave as Get the men out fills).
  it("tags the flood's states with the meter, its fall and the people standing", () => {
    const w: Where = { kind: "encounter", skill: "greedy", seed: 7_600_101, difficulty: "regular", at: 0, case: "sluice_gate_nine" };
    const scanned = scanRuns(noir, [w]);
    expect(scanned.length).toBeGreaterThan(5);
    const taken = framesOf(noir, scanned.map((t) => t.where));
    let before: number | null = null;
    for (const f of taken) {
      if (f.save.screen.screen !== "encounter") continue;
      const o = observe(noir, f.save);
      if (o.screen.view !== "encounter") continue;
      const filled = o.screen.meter?.filled ?? null;
      expect(f.tags, f.id).toContain(`meter:${filled}`);
      expect(f.tags, f.id).toContain(`people:${o.screen.stage.people.length}`);
      if (f.tags.includes("meter-down")) expect(before === null ? null : filled! < before, f.id).toBe(true);
      before = filled;
    }
  });

  // Her Mark 4c (K4): the Ashworth House's frames carry its kit (`kit:<n>`), the rite's pieces on the open beat
  // (`rite:<n>`) and how many of them are set (`set:<n>`, never more than the rite), and who stands in the fight.
  it("tags the house's states with the kit, the rite and its pieces set, and the foes", () => {
    const house = noir.content.acts.at(-1)!.boss.variants.find((v) => v.case.endsWith("bell_candle_chalk"))!.case;
    const w: Where = { kind: "encounter", skill: "greedy", seed: 7_600_201, difficulty: "regular", at: 0, case: house };
    const scanned = scanRuns(noir, [w]);
    expect(scanned.length).toBeGreaterThan(3);
    const first = scanned[0]!.tags;
    expect(first).toEqual(expect.arrayContaining([`case:${house}`, "beat:1", "rite:4", expect.stringMatching(/^set:[0-4]$/)]));
    for (const t of scanned) {
      const rite = Number(t.tags.find((x) => x.startsWith("rite:"))?.slice(5) ?? 4);
      const set = Number(t.tags.find((x) => x.startsWith("set:"))!.slice(4));
      expect(set, t.where.at.toString()).toBeLessThanOrEqual(rite);
      expect(t.tags.some((x) => x.startsWith("foe:")) || t.tags.includes("enemies:0")).toBe(true);
    }
  });

  // Her Mark 4d. C1: Dot stands on the Ragman's vault figure until the vault door fills, then on her own behind Augie
  // (`stands:<figure>`); item 1: whose line shows (`line:<who>`), his face beside it.
  it("tags who stands on which figure, Dot out of the vault from its second beat, and whose line shows", () => {
    const w: Where = { kind: "encounter", skill: "greedy", seed: 7_600_301, difficulty: "regular", at: 0, case: "sorkins_vault" };
    const scanned = scanRuns(noir, [w]);
    expect(scanned.length).toBeGreaterThan(3);
    const beat = (t: (typeof scanned)[number]) => Number(t.tags.find((x) => x.startsWith("beat:"))!.slice(5));
    for (const t of scanned.filter((x) => x.tags.includes("case:sorkins_vault"))) expect(t.tags, t.where.at.toString()).toContain(beat(t) === 1 ? "stands:dot_vault" : "stands:dot");
    expect(scanned.some((t) => beat(t) > 1), "the vault door filled").toBe(true);
    const at = (id: string) => scanRuns(noir, [{ ...w, seed: 7_600_302, case: id }])[0]!.tags;
    expect(at("the_civic_improvement_ball")).toContain("stands:ashworth_lectern");
    // Whoever opens a fight, a foe or a person: his line as it starts. Which fights are opened is the game's to change.
    for (const by of ["enemy", "person"] as const) {
      const opened = Object.values(noir.content.cases).find((c) => c.opening?.who.by === by)!;
      const { who } = opened.opening!;
      expect(at(opened.id), opened.id).toContain(`line:${who.by === "enemy" ? who.enemy : who.by === "person" ? who.person : who.by}`);
    }
  });

  it("takes the very states a scan tagged", () => {
    const scanned = scanRuns(noir, [greedy]);
    const wanted = scanned.filter((_, i) => i % 17 === 5).map((t) => t.where);
    const taken = framesOf(noir, wanted);
    expect(taken.map((f) => f.tags)).toEqual(scanned.filter((_, i) => i % 17 === 5).map((t) => t.tags));
  });
});
