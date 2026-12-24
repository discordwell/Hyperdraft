// What is heard, measured (SPEC §8.7, §8.8, audio.md section 4): every sound
// draws a take inside the loudness rules, the same samples every time; the
// music tool refuses a page that is not CC0, trims, loops without a seam and
// limits; the manifest's beds meet the loudness targets; and each place
// has its beds.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { AIR_IDS } from "../../src/audio/airs.ts";
import { BED_IDS, airOf, bedsFor } from "../../src/audio/beds.ts";
import { AUDIO_MANIFEST } from "../../src/audio/manifest.gen.ts";
import type { ScreenKind } from "../../src/shared/app/store.ts";
import { skin } from "../../src/shared/theme/skin.ts";
import { PATCHES, take } from "../../tools/audio/draw.ts";
import type { SoundId } from "../../tools/audio/draw.ts";
import { limit } from "../../tools/audio/limit.ts";
import { measure } from "../../tools/audio/loudness.ts";
import { sfxProblems } from "../../tools/audio/measure.ts";
import { bakeLoop, readFreesound, readOga, trimSilence } from "../../tools/audio/music.ts";

const HEARD = Object.entries(PATCHES) as [SoundId, (typeof PATCHES)[SoundId]][];

describe("effects", () => {
  // A take of each; `pnpm client:audio-report` measures them all.
  it("every sound draws inside the loudness rules", { timeout: 120_000 }, async () => {
    const problems: string[] = [];
    for (const [id, p] of HEARD) {
      const m = measure(await take(id, 0));
      problems.push(...sfxProblems(p.level, m).map((pr) => `${id}: ${pr}`));
      if (/^(?:blow|guard|sym)\.|^fall\.(?:wood|stone|knee)|^card\.(?:lift|clip|play|over)|^case\.(?:stamp|closed)|^ui\.press/.test(id) && m.leadMs > 5) problems.push(`${id}: struck, and starts ${m.leadMs.toFixed(1)} ms late`);
    }
    expect(problems).toEqual([]);
  });

  it("has three takes at least of whatever is heard often, so that none is heard twice running", () => {
    expect(HEARD.filter(([id, p]) => /^(?:card|ui\.(?:over|press|release)|sym|blow|guard|hurt|swing|step|fall\.(?:go|wood|stone))/.test(id) && p.variants < 3).map(([id]) => id)).toEqual([]);
  });

  it("draws the same samples every time, and different ones for each take", async () => {
    for (const id of ["card.shuffle", "case.typewriter", "blow.fist.2"] as const) {
      const [a, b, c] = [await take(id, 0), await take(id, 0), await take(id, 1)].map((x) => Buffer.from(x.buffer));
      expect(a!.equals(b!), id).toBe(true);
      expect(a!.equals(c!), id).toBe(false);
    }
  });
});

describe("the music tool", () => {
  const oga = (licence: string) =>
    `<title>Moil | OpenGameArt.org</title><div class="field-name-author-submitter"><div class="field-label">Author:&nbsp;</div><span class='username'><a href="/users/ruskerdax">Ruskerdax</a></span></div>` +
    `<a href="https://opengameart.org/sites/default/files/moil.mp3" type="audio/mpeg; length=7403151">moil.mp3</a><div class='license-name'>${licence}</div>`;

  it("reads an OpenGameArt page's own licence field, and the file length the page declares", () => {
    const f = readOga(oga("CC0"), "https://opengameart.org/sites/default/files/moil.mp3");
    expect(f).toMatchObject({ licence: "CC0", title: "Moil", author: "Ruskerdax", declaredBytes: 7403151 });
    // audio.md: Coffee Black and Noire Crime Time are CC-BY 3.0; the tool must not take them.
    expect(readOga(oga("CC-BY 3.0"), "https://opengameart.org/sites/default/files/moil.mp3").licence).toBe("CC-BY 3.0");
    expect(() => readOga(oga("CC0"), "https://opengameart.org/sites/default/files/other.mp3")).toThrow(/does not list/);
  });

  it("takes a Freesound page as CC0 only when every licence link on it is the CC0 deed", () => {
    const page = (deeds: string) =>
      `<meta property="og:audio:artist" content="AugustSandberg" /><meta property="og:audio:title" content="Dharamshala Rain" />` +
      `<a href="https://cdn.freesound.org/previews/508/508527_1934171-hq.mp3"></a><div data-duration="1276.47"></div>${deeds}`;
    expect(readFreesound(page(`<a href="https://creativecommons.org/publicdomain/zero/1.0/">`))).toMatchObject({ licence: "CC0", declaredSeconds: 1276.47 });
    expect(readFreesound(page(`<a href="https://creativecommons.org/licenses/by/4.0/">`)).licence).not.toBe("CC0");
  });

  it("cuts leading and trailing silence, as Moil's 1.75 s lead", () => {
    const x = new Float32Array(2 * 48_000).fill(0);
    for (let i = 20_000; i < 60_000; i++) x[i] = 0.5;
    const r = trimSilence(x, 2);
    expect(r.pcm.length).toBe(40_000);
    expect(r.leadS).toBeCloseTo(10_000 / 48_000, 6);
  });

  it("bakes a loop whose last frame runs into its first with no jump", () => {
    const f = 220;
    const x = new Float32Array(48_000 * 3).map((_, i) => Math.sin((2 * Math.PI * f * i) / 48_000 + 0.3 * Math.sin(i / 9000)));
    const loop = bakeLoop(x, 1, 1000, 48_000, 4800);
    const wrap = Math.abs(loop[0]! - loop[loop.length - 1]!);
    let steepest = 0;
    for (let i = 1; i < loop.length; i++) steepest = Math.max(steepest, Math.abs(loop[i]! - loop[i - 1]!));
    expect(wrap).toBeLessThanOrEqual(steepest * 1.05);
  });

  it("limits every sample under the ceiling and never steps the gain", () => {
    const x = new Float32Array(48_000).map((_, i) => 0.3 * Math.sin(i / 7) * (i > 24_000 && i < 24_100 ? 3.5 : 1));
    const before = Float32Array.from(x);
    const most = limit(x, 1, -2);
    const c = 10 ** (-2 / 20);
    expect(Math.max(...x.map(Math.abs))).toBeLessThanOrEqual(c + 1e-6);
    expect(most).toBeGreaterThan(0);
    // Far from the peak, nothing changes.
    expect(x[1000]).toBeCloseTo(before[1000]!, 6);
  });
});

describe("the beds", () => {
  it("lists every bed once, CC0, with its evidence page, at the loudness targets", () => {
    expect(AUDIO_MANIFEST.map((f) => f.id)).toEqual(BED_IDS);
    for (const f of AUDIO_MANIFEST) {
      expect(f.licence, f.id).toBe("CC0 1.0");
      expect(f.evidence, f.id).toMatch(/^https:\/\/(opengameart\.org\/content|freesound\.org\/people)\//);
      expect(Math.abs(f.lufs - (f.bus === "music" ? skin.audio.musicLufs : skin.audio.ambienceLufs)), f.id).toBeLessThanOrEqual(1);
      expect(f.truePeak, f.id).toBeLessThanOrEqual(skin.audio.truePeak + 0.5);
      expect(f.play, f.id).toBe(f.seconds < 45 ? "buffer" : "element");
      expect(f.sha256, f.id).toMatch(/^[0-9a-f]{64}$/);
    }
  });

  it("gives each screen kind its tune (SPEC §8.8)", () => {
    const at = (screen: ScreenKind, act: 1 | 2 | 3 | null = 1, tier: "normal" | "elite" | "boss" | null = null) => bedsFor({ screen, act, tier }).music;
    expect(at("title")).toBe("once-in-a-while");
    expect(at("board")).toBe("stay-around");
    expect(at("study")).toBe("stay-around");
    expect(at("fence")).toBe("drunken-saloon");
    expect(at("encounter", 1, "normal")).toBe("moil");
    expect(at("encounter", 1, "elite")).toBe("moil");
    expect(at("encounter", 1, "boss")).toBe("spy-loop");
    expect(at("encounter", 2, "boss")).toBe("passenger");
    expect(at("encounter", 3, "normal")).toBe("ambient-horror");
    expect(at("encounter", 3, "boss")).toBe("shadows-gather");
    expect(bedsFor({ screen: "room9", act: 1, tier: null })).toEqual({ music: null, ambience: "room-tone", rain: false });
  });

  // Regression (2026-12-23, a watcher): the pawnbroker's tune began at the first purchase.
  it("the pawnbroker's shop is his from the first look at it", () => {
    expect(bedsFor({ screen: "board", act: 1, tier: null, hub: "office", shop: true })).toEqual(bedsFor({ screen: "fence", act: 1, tier: null }));
  });

  it("gives every case the air of its place, and the room just won its own until he is out of it", () => {
    for (const id of Object.keys(noir.content.cases)) expect([...BED_IDS, ...AIR_IDS], id).toContain(airOf(id));
    const [bar, quay, cellar] = [airOf("last_call_at_the_gilded_bell"), airOf("a_truck_off_pier_nine_act1"), airOf("down_number_nine")];
    expect(new Set([bar, quay, cellar]).size).toBe(3);
    expect(bedsFor({ screen: "reward", act: 1, tier: null, caseId: "down_number_nine" }).ambience).toBe(cellar);
    expect(bedsFor({ screen: "board", act: 1, tier: null, caseId: "down_number_nine", hub: "office" }).ambience).toBe("air.office");
  });

  it("rains where it is seen to rain, and nowhere else", () => {
    // owner 2026-12-03: rain "for scenes where it's raining", occasionally.
    expect(bedsFor({ screen: "encounter", act: 1, tier: "normal", raining: true }).rain).toBe(true);
    // Regression (2026-12-23, a watcher): rain was heard in the office, whose window is dry.
    for (const screen of ["title", "board", "reward", "encounter"] as const) expect(bedsFor({ screen, act: 1, tier: null, hub: "office" }).rain, screen).toBe(false);
  });
});
