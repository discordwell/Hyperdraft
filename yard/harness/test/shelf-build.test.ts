// One game's build for the site's shelf (harness/cmd/shelf-build.ts; docs/yard/site/DESIGN.md 3.3): the entry reads
// the manifest and the build, a game the shell draws publishes the save format the shell keeps, and a game with no
// client is refused before anything is built.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { RUNLOG_FORMAT } from "../../packages/protocol/src/index.ts";
import { loadShellClient } from "../../packages/shell/node/load.ts";
import { ENVELOPE_VERSION } from "../../packages/shell/src/game.ts";
import { shelfBuild, shelfEntry, shellSaveFormat } from "../cmd/shelf-build.ts";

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

  // The shelf offers "Continue the run" when the save under the format's key carries its version, schema and content
  // hash (frontend/src/roguelike/visit.ts). The shell's build publishes no format of its own, so the site's build writes
  // it: it must be the save the shell writes for that game (packages/shell/src/session/save.ts), or a run in progress
  // is never offered, or one the game refuses is.
  it("gives a game the shell draws the save format the shell keeps: its own key, the shell's envelope, every tuning", async () => {
    const stub = (await loadShellClient(readManifest("stub"))) as Awaited<ReturnType<typeof loadShellClient>> & { readonly ns: string };
    const format = shellSaveFormat(stub);
    expect(format.key).toBe("yard.stub.save");
    expect(format.v).toBe(ENVELOPE_VERSION);
    expect(format.schema).toBe(stub.engine.schema);
    expect(format.contentHash).toBe(stub.engine.contentHash(null));
    expect(Object.keys(format.variants)).toEqual(stub.engine.variants.map((v) => v.name));
    for (const v of stub.engine.variants) expect(format.variants[v.name]).toBe(stub.engine.contentHash(v.name));

    const e = shelfEntry(readManifest("stub"), { game: "stub", format, screen: null, cover: null });
    expect([e.id, e.game, e.title, e.saveKey, e.artStyle]).toEqual(["stub", "stub", "Stub", "yard.stub.save", null]);
  }, 60_000);

  it("refuses a tuning whose content hash the engine does not give", () => {
    const engine = { schema: 3, contentHash: (v: string | null) => (v === null ? "h" : null), variants: [{ name: "loose", title: "Loose", isDefault: false }] };
    expect(() => shellSaveFormat({ ns: "toy", engine } as never)).toThrow("no content hash for the variant loose");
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
