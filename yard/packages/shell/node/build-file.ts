// The file beside a built page that says which build it is (src/app/build.ts reads it): a game's own client writes it too.

import type { Plugin } from "vite";
import type { BuildFile } from "../src/app/build.ts";
import { BUILD_FILE } from "../src/app/build.ts";

/**
 * The commit the build is made from, written beside the page as `build.json` (src/app/build.ts reads it as the page
 * starts), never into the bundle: the bundle's hashes, so the page and the build's id (loops/facts.ts `buildId`), are
 * then of the source alone, and two builds of one source have one id whatever the commit or the tree's state. With the
 * commit in the bundle, every commit and every tracked change anywhere under yard/ made a new id (the HG check saw two
 * ids for one source: one build of a dirty tree, one of a clean), and a gate after any merge made its records again.
 * Beside it the page's first script, by which a page left open finds a newer build at its address (src/app/newest.ts).
 */
export function buildFile(commit: string | null): Plugin {
  return {
    name: "yard-build-file",
    generateBundle(_, bundle) {
      const page = Object.values(bundle).find((f) => f.type === "chunk" && f.isEntry)?.fileName ?? null;
      this.emitFile({ type: "asset", fileName: BUILD_FILE, source: `${JSON.stringify({ commit, page } satisfies BuildFile)}\n` });
    },
  };
}
