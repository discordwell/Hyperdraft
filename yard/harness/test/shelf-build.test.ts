// A game built for the site (cmd/shelf-build.ts): what a player of the hosted games once went without.

import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { expect, it, vi } from "vitest";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { testDir } from "../../packages/tmp/src/test.ts";
import { loadAudio } from "../../tools/audio/report.ts";
import { bedsLacking } from "../../tools/audio/site-beds.ts";
import { shelfBuild } from "../cmd/shelf-build.ts";

const built = async (id: string) => {
  const out = join(testDir("yard-shelf-"), id), entry = await shelfBuild(id, out);
  return { out, entry, read: (f: string): string => readFileSync(join(out, f), "utf8") };
};

// Two bugs. 2026-12-20: the wiki that a game's manifest names was built and never put beside its page. 2026-12-08: every game
// kept its player under one key for the whole site, so each entry names the prefix of all that its game keeps.
it("a game stands on the site with its wiki, and keeps what it saves under its own name", { timeout: 300_000 }, async () => {
  const { out, entry, read } = await built("bench-wiki");
  expect(existsSync(join(out, "index.html"))).toBe(true);
  expect(read("wiki/index.html")).toContain("<title>Bench Words</title>");
  expect(JSON.parse(read("wiki/ask.json"))).toMatchObject({ game: "bench-wiki" });
  expect(entry).toMatchObject({ id: "bench-wiki", storage: "yard.bench-wiki.", saveKey: "yard.bench-wiki.save" });
  expect(JSON.parse(read("save-format.json"))).toMatchObject({ key: entry.saveKey, storage: entry.storage, contentHash: entry.contentHash });
});

// Bug (2026-12-25): the Beast kept a room for its saved runs and not the foe in it, so its wiki could not be made, and the
// site's command then made nothing of the game at all.
it("a game whose wiki cannot be made stands on the site without it, and that is said loudly", { timeout: 300_000 }, async () => {
  const said = vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubEnv("YARD_BENCH_REFUSED", "wiki");
  const { out, entry } = await built("bench-wiki");
  expect(["index.html", "save-format.json", "entry.json", "wiki/index.html"].map((f) => existsSync(join(out, f)))).toEqual([true, true, true, false]);
  expect(entry.id).toBe("bench-wiki");
  expect(said.mock.calls.join("\n")).toMatch(/WITHOUT ITS WIKI[^]*wiki\/index\.html/);
  said.mockRestore();
});

// Bug (2026-12-22): the hosted games had no music. Git ignores a game's tracks, the site builds from a copy out of git, and
// nothing there made them or said that they were missing. One track is refused here, as when its host does not answer.
it("a game stands on the site with its tracks; one that cannot be made is said loudly and holds nothing back", { timeout: 300_000 }, async () => {
  const audio = (await loadAudio(readManifest("bench-tracks")))!, said = vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubEnv("YARD_AUDIO_CACHE", testDir("yard-track-cache-"));
  vi.stubEnv("YARD_BENCH_REFUSED", "night");
  rmSync(audio.bedDir!, { recursive: true, force: true });
  const { out, read } = await built("bench-tracks");
  expect(audio.beds.length).toBeGreaterThan(1);
  expect(bedsLacking(audio, out).map((b) => b.id)).toEqual(["night"]);
  expect(said.mock.calls.join("\n")).toMatch(/IS SILENT[^]*night/);
  // A game with rules of its own has its own page of them beside it.
  expect(read("wiki/index.html")).toContain("Two tracks and no rules.");
  said.mockRestore();
});
