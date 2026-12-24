// The file beside a built page that says which build it is (src/app/build.ts reads it): a game's own client writes it too.

import { createHash } from "node:crypto";
import type { Plugin } from "vite";
import type { BuildFile } from "../src/app/build.ts";
import { BUILD_FILE } from "../src/app/build.ts";

/**
 * The commit the build is made from, written beside the page as `build.json` (src/app/build.ts reads it as the page
 * starts), never into the bundle: the bundle's hashes, so the page and the build's id (loops/facts.ts `buildId`), are
 * then of the source alone, and two builds of one source have one id whatever the commit or the tree's state. With the
 * commit in the bundle, every commit and every tracked change anywhere under yard/ made a new id (the HG check saw two
 * ids for one source: one build of a dirty tree, one of a clean), and a gate after any merge made its records again.
 * Beside it the page's first script, by which a page left open finds a newer build at its address (src/app/newest.ts):
 * its name is made of every script of the build, for by itself it would not change where the scripts ask for each other
 * by names that stay (cut.ts).
 */
export function buildFile(commit: string | null): Plugin {
  const scripts = new Map<string, string>();
  return {
    name: "yard-build-file",
    renderStart: () => scripts.clear(),
    renderChunk: { order: "post", handler: (code, chunk) => void scripts.set(chunk.fileName, code) },
    augmentChunkHash: (chunk) => (chunk.isEntry ? [...scripts.values()].map((code) => createHash("sha256").update(code).digest("hex")).sort().join() : undefined),
    generateBundle(_, bundle) {
      const page = Object.values(bundle).find((f) => f.type === "chunk" && f.isEntry)?.fileName ?? null;
      this.emitFile({ type: "asset", fileName: BUILD_FILE, source: `${JSON.stringify({ commit, page } satisfies BuildFile)}\n` });
    },
  };
}
