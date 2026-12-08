// One game's build for the site's shelf (harness/cmd/shelf-build.ts; docs/yard/site/DESIGN.md 3.3): the entry reads
// the manifest and the build, and a game with no client is refused before anything is built.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { RUNLOG_FORMAT } from "../../packages/protocol/src/index.ts";
import { shelfBuild, shelfEntry } from "../cmd/shelf-build.ts";

describe("shelf-build", () => {
  it("writes the shelf's entry from the manifest and the build: title, hook, cover, save key, content, format", () => {
    const m = readManifest("four-dollars");
    const e = shelfEntry(m, { game: "noir", format: { key: "yard.noir.save", contentHash: "abc" }, screen: { width: 615, height: 461 }, cover: "cover.webp" });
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
      runlogFormat: RUNLOG_FORMAT,
    });
  });

  it("refuses a game with no client before it builds anything", async () => {
    const out = mkdtempSync(join(tmpdir(), "yard-shelf-"));
    try {
      await expect(shelfBuild("probe", join(out, "probe"))).rejects.toThrow("probe has no client");
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  });
});
