// Rules 150 and 161 over the noir game: a profile picks the cold open a
// player has not seen, and with none, as the simulator plays, each seed rolls
// one of Act 1's four. Before the profile was data, every run opened on the
// first (notes/integrate-4a.notes.md, step 8).

import { describe, expect, it } from "vitest";
import { NEW_PROFILE, newRun, profileAfterRun, seed } from "@yard/core";
import { noir } from "../src/index.ts";

const opens = noir.content.acts[0].coldOpens;
const coldOpen = (s: number) => newRun(noir, { seed: seed(s), difficulty: "regular" }).run.coldOpen;

describe("Act 1's cold open", () => {
  it("with no profile, seeds open on all four, each about a quarter of the time, and a seed always on the same one", () => {
    const counts = new Map<string, number>();
    for (let s = 0; s < 300; s++) counts.set(coldOpen(s), (counts.get(coldOpen(s)) ?? 0) + 1);
    expect([...counts.keys()].sort()).toEqual([...opens].sort());
    for (const n of counts.values()) expect(n).toBeGreaterThan(50);
    expect(coldOpen(12345)).toBe(coldOpen(12345));
  });

  it("with a profile, a new player gets the first, and each later run one not yet seen", () => {
    let profile = NEW_PROFILE;
    const seen: string[] = [];
    for (let run = 0; run < opens.length; run++) {
      const state = newRun(noir, { seed: seed(77), difficulty: "regular", profile });
      seen.push(state.run.coldOpen);
      profile = profileAfterRun(profile, state);
    }
    expect(seen).toEqual([...opens]);
    expect(profile).toMatchObject({ runsPlayed: opens.length, coldOpensSeen: [...opens] });
  });

  it("the run starts on the chosen case", () => {
    const state = newRun(noir, { seed: seed(4), difficulty: "regular", profile: { runsPlayed: 1, coldOpensSeen: [opens[0]] } });
    expect(state.screen.screen === "encounter" && state.screen.enc.caseId).toBe(opens[1]);
  });
});

// Story v2 C3 (Her Mark 4b): Act 2 opens on Section Four, a rescue with nobody to fight, straight after its opening
// cutscene; Last Call at the Gilded Bell, the cold open before, is a pool lead (acts-2-3.test.ts).
describe("Act 2's cold open", () => {
  it("is Section Four, with no enemies and no waves: the Roof hurts, and Strand and the company guard watch from the gate", () => {
    const act2 = noir.content.acts[1]!;
    expect(act2.coldOpens).toEqual(["section_four"]);
    const c = noir.content.cases[act2.coldOpens[0]]!;
    expect([c.enemies, c.waves, c.scene.name]).toEqual([[], [], "The Roof"]);
    expect(c.people.map((p) => p.who)).toEqual(["company_guard", "strand", "trapped_sandhog"]);
    expect(c.opening?.who).toEqual({ by: "person", person: "strand" });
    expect(c.beats[1]!.line).toEqual({ who: { by: "person", person: "shift_boss" }, says: "That's five of them tapping. There's only four men down there." });
  });
});
