// A save written by the build before Her Mark (the trunk at 99032af4, 2026-12-08; old-build.save.json, as that build
// wrote it): its run holds the relic renamed `float`, its profile saw the first intro (a stored `true`) and Room 9's old
// Act 2 scene, and it died once in Act 2. This build refuses the run, as it refuses any run of other content (SPEC
// 3.5), and keeps the profile: the title says the save is another build's, the next run plays the four new panels once,
// and the next loss plays Where It Says Witness.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { INTRO_VERSION, noir } from "@yard/content-noir";
import { Store } from "../../src/shared/app/store.ts";
import { room9Scene } from "../../src/run/Room9.tsx";
import { SAVE_KEY, memoryStore, readSave } from "../../src/shared/session/save.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { assets, render } from "../encounter/helpers.ts";

const RAW = readFileSync(new URL("old-build.save.json", import.meta.url), "utf8");

/** A browser's storage holding the old build's save, as the owner's does. */
function slot() {
  const storage = memoryStore();
  storage.setItem(SAVE_KEY, RAW);
  return storage;
}

describe("a save from the build before Her Mark", () => {
  it("is that build's: a run holding the relic's old id, a profile that saw the first intro and the old Act 2 scene", () => {
    const env = JSON.parse(RAW) as { state: { run: { relics: string[] } }; profile: { introSeen: unknown; room9Seen: string[] } };
    expect(env.state.run.relics).toHaveLength(1);
    expect(noir.content.relics[env.state.run.relics[0] as keyof typeof noir.content.relics]).toBeUndefined();
    expect(env.profile.introSeen).toBe(true);
    expect(env.profile.room9Seen).not.toContain("strands-pen");
  });

  it("refuses the run as another build's and keeps the profile, its intro read as the first", () => {
    const load = readSave(slot(), noir);
    expect(load.kind).toBe("stale");
    expect(load.kind === "stale" && load.profile).toEqual({ runsPlayed: 3, coldOpensSeen: ["somebodys_been_in_her_room"], deaths: [{ act: 2 }], room9Seen: ["from-the-top", "another-dollar"], introSeen: 1, taught: [], named: [] });
  });

  it("opens on the title with no run to continue, then plays the new intro once and Where It Says Witness after a loss", async () => {
    await assets();
    const storage = slot();
    const store = new Store({ game: noir, clock: new ManualClock(), storage, strict: true, randomSeed: () => 5 });
    store.setSettings({ speed: "instant" });
    const title = render(store);
    expect(title).toContain("This save was made by a different version of the game.");
    expect(title).not.toContain('data-control="continue"');
    // Regression (the hosted phone build, 2026-12-20): NEW RUN over it said nothing of the saved run it throws away.
    store.openNewRun();
    expect(render(store)).toMatch(/data-region="replaces"[^>]*>A new run throws away your saved one, which this version can&#x27;t open\.</);
    store.newRun("regular", { seed: 3 });
    const beats: string[] = [];
    for (let i = 0; i < 10 && store.getSnapshot().prologue !== null; i++) {
      const p = store.getSnapshot().prologue!;
      beats.push(p.phase === "panel" ? `panel${p.panel}` : p.phase);
      store.advancePrologue();
    }
    expect(beats).toEqual(["freeze", "black", "panel0", "panel1", "panel2", "panel3", "act"]);
    const profile = store.getSnapshot().profile;
    expect(profile.introSeen).toBe(INTRO_VERSION);
    expect(profile.runsPlayed).toBe(3);
    expect(room9Scene({ ...profile, deaths: [...profile.deaths, { act: 1 }] })?.id).toBe("strands-pen");
  });
});
