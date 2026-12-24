// One game's build for the site's shelf (harness/cmd/shelf-build.ts; docs/yard/site/DESIGN.md 3.3): the entry reads
// the manifest and the build, and a game with no client is refused before anything is built. Two games the shell draws
// build side by side into one site folder, each keeping every key under its own id.

import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { RUNLOG_FORMAT } from "../../packages/protocol/src/index.ts";
import { clientScreen, shelfBuild, shelfEntry } from "../cmd/shelf-build.ts";
import * as clientScreens from "../../packages/client/src/shared/layout/screens.ts";
import { FORMS, smallestFor } from "../../packages/shell/src/layout/screens.ts";
import { testDir } from "../../packages/tmp/src/test.ts";
import { loadAudio } from "../../tools/audio/report.ts";
import { bedsLacking } from "../../tools/audio/site-beds.ts";

describe("shelf-build", () => {
  // Regression (shell-mend, 2026-12-20; Her Mark's third touch player): the first game's own client's entry said the
  // desk's smallest window, 615x461, though its client plays on a phone.
  it("gives the first game's own client the smallest window its forms draw in, the desk's where it names none", () => {
    expect(clientScreen({ NARROW: { w: 1024, h: 768 }, MIN_SCALE: 0.6 })).toEqual({ width: 615, height: 461 });
    const phone = smallestFor(["desk", "phone"]);
    expect(clientScreen({ NARROW: { w: 1024, h: 768 }, MIN_SCALE: 0.6, CLIENT_FORMS: ["desk", "phone"] })).toEqual({ width: phone.w, height: phone.h });
    expect(phone.w * phone.h).toBeLessThan(615 * 461);
    expect(clientScreen({ NARROW: { w: 1024, h: 768 }, MIN_SCALE: 0.6, CLIENT_FORMS: ["desk"] })).toEqual({ width: Math.ceil(FORMS.desk.narrow.w * FORMS.desk.minScale), height: Math.ceil(FORMS.desk.narrow.h * FORMS.desk.minScale) });
    expect(clientScreen({})).toBeNull();
    // The client as it stands: its module read as the build reads it.
    expect(clientScreen(clientScreens as unknown as Parameters<typeof clientScreen>[0])).not.toBeNull();
  });


  it("writes the shelf's entry from the manifest and the build: title, hook, cover, save key, content, format", () => {
    const m = readManifest("four-dollars");
    const e = shelfEntry(m, { game: "noir", format: { key: "yard.noir.save", storage: "yard.noir.", contentHash: "abc" }, screen: { width: 615, height: 461 }, cover: "cover.webp" });
    expect(e).toEqual({
      id: "four-dollars",
      game: "noir",
      title: m.title,
      hook: m.hook,
      formerly: [],
      cover: "cover.webp",
      difficulties: ["regular", "hard"],
      artStyle: "B",
      screen: { width: 615, height: 461 },
      contentHash: "abc",
      saveKey: "yard.noir.save",
      storage: "yard.noir.",
      runlogFormat: RUNLOG_FORMAT,
    });
  });

  // The site check, 2026-12-08: a second game's storage keys beyond the save key were not checked, and every shell
  // game kept its player id under one key for the whole site. Each game's entry now names the prefix of every key it
  // keeps, the player id's too, and the site's build compares them.
  it("builds the stub and the bench side by side into one site folder, each keeping every key under its own id", { timeout: 300_000 }, async () => {
    const out = testDir("yard-shelf-");
    try {
      const entries = [await shelfBuild("stub", join(out, "stub")), await shelfBuild("bench", join(out, "bench"))];
      for (const e of entries) {
        expect(existsSync(join(out, e.id, "index.html"))).toBe(true);
        expect(e.game).toBe(e.id);
        expect(e.storage).toBe(`yard.${e.id}.`);
        expect(e.saveKey).toBe(`yard.${e.id}.save`);
        expect(JSON.parse(readFileSync(join(out, e.id, "entry.json"), "utf8"))).toEqual(e);
        const format = JSON.parse(readFileSync(join(out, e.id, "save-format.json"), "utf8")) as Record<string, unknown>;
        expect(format).toMatchObject({ key: e.saveKey, storage: e.storage, v: 2, game: e.id, contentHash: e.contentHash });
      }
      expect(new Set(entries.map((e) => e.storage)).size).toBe(2);
      // The smallest window each fits (the YARD kit, DESIGN 1.1): the stub is drawn at the desk alone, the bench on a
      // phone too, whose box is drawn smaller (packages/shell/src/layout/screens.ts smallestFor).
      expect(entries.map((e) => e.screen)).toEqual([{ width: 615, height: 461 }, { width: 606, height: 255 }]);
      // The wiki's words beside the page (packages/wiki/src/ask.ts): the stub names its terms, the bench names none.
      expect([existsSync(join(out, "stub", "wiki", "ask.json")), existsSync(join(out, "bench", "wiki", "ask.json"))]).toEqual([true, false]);
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  });

  // Ask W1-shelf-wiki, 2026-12-20: a game the shell draws whose manifest names its wiki had its wiki built, but nothing
  // put it in the client's build, so the shelf build threw "the client's build has no wiki/index.html". Its wiki, built
  // for it alone, is hosted beside its page under wiki/, and the words the shell's build writes there stay.
  it("builds a game the shell draws that names its wiki with that wiki beside the page, its words kept", { timeout: 300_000 }, async () => {
    const out = testDir("yard-shelf-");
    try {
      expect(readManifest("bench-wiki").wiki).toBe("yard/games/bench-wiki/wiki/index.ts");
      await shelfBuild("bench-wiki", join(out, "bench-wiki"));
      const wiki = join(out, "bench-wiki", "wiki");
      expect(readFileSync(join(wiki, "index.html"), "utf8")).toContain("<title>Bench Words</title>");
      expect(existsSync(join(wiki, "assets", "site.css"))).toBe(true);
      expect((JSON.parse(readFileSync(join(wiki, "ask.json"), "utf8")) as { readonly game: string }).game).toBe("bench-wiki");
      // The wiki build's report of its checks is written beside the wiki it builds, and is no page of the site.
      expect(existsSync(join(out, "bench-wiki", "report"))).toBe(false);
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  });

  // Regression (ask R13, 2026-12-22): the hosted games had no music. A game's built tracks are ignored by git, the site
  // builds from a copy out of git, and nothing in that build made them; nor did it say that they were not there. The
  // first build here has one track refused, as when its host does not answer; the second has them all.
  it("writes every track a game's audio table names, and the game's own page of its rules, into its folder; a track it cannot make is said loudly and holds nothing back", { timeout: 300_000 }, async () => {
    const out = testDir("yard-shelf-");
    const m = readManifest("bench-tracks");
    const audio = (await loadAudio(m))!;
    const said = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("YARD_AUDIO_CACHE", testDir("yard-track-cache-"));
    rmSync(audio.bedDir!, { recursive: true, force: true });
    try {
      vi.stubEnv("YARD_BENCH_REFUSED", "night");
      expect((await shelfBuild(m.id, join(out, "one"))).id).toBe(m.id);
      expect(existsSync(join(out, "one", "index.html"))).toBe(true);
      expect(bedsLacking(audio, join(out, "one")).map((b) => b.id)).toEqual(["night"]);
      expect(said.mock.calls.join("\n")).toMatch(/Bench Tracks IS SILENT[^]*night[^]*refused: night: no answer/);
      said.mockClear();
      vi.stubEnv("YARD_BENCH_REFUSED", undefined);
      await shelfBuild(m.id, join(out, "all"));
      expect(audio.beds.length).toBeGreaterThan(1);
      expect(bedsLacking(audio, join(out, "all"))).toEqual([]);
      expect(said.mock.calls).toEqual([]);
      // A game with rules of its own has its own page of them beside the client (games/<id>/wiki/build.ts).
      expect(readFileSync(join(out, "all", "wiki", "index.html"), "utf8")).toContain("Two tracks and no rules.");
    } finally {
      vi.unstubAllEnvs();
      said.mockRestore();
      rmSync(out, { recursive: true, force: true });
    }
  });

  it("refuses a game with no client before it builds anything", async () => {
    const out = testDir("yard-shelf-");
    try {
      await expect(shelfBuild("probe", join(out, "probe"))).rejects.toThrow("probe has no client");
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  });
});
