// A game's client plays the pack its manifest names, wherever the client module is loaded (packages/shell/node/pack.ts): in the build,
// and in Node, where `pnpm full`, `pnpm sim:runlog` and `yard owner-runs` load it. The map's fixture game is drawn by
// the client template itself with a pack of its own (a run on a map): loaded in Node, its engine must start runs of
// that pack, not of the template's. It played the template's lead board, and `pnpm full` stopped on its first step.

import { describe, expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { contentHash } from "../../../packages/core/src/index.ts";
import { loadShellClient } from "../../../packages/shell/node/load.ts";
import { game } from "../content/index.ts";

describe("a client plays its manifest's pack", () => {
  it("loads the map's fixture in Node with the fixture's own pack", async () => {
    const client = await loadShellClient(readManifest("stub-map"));
    const state = client.engine.newRun({ seed: 1, difficulty: "regular", variant: null }, client.engine.profiles.fresh) as { readonly contentHash: string; readonly run: { readonly map?: unknown } };
    expect(state.run.map).toBeDefined();
    expect(state.contentHash).toBe(contentHash(game.content));
  }, 60_000);
});
