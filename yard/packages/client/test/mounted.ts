// A piece of the page mounted as a browser keeps it (the shell's mounted.ts), taken down with the test that stood it up. The
// files of a worker share the shell's module, whose own clearing up is the first file's alone.

import type { ReactNode } from "react";
import { onTestFinished, vi } from "vitest";
import { mounted as stands } from "../../shell/test/mounted.ts";

export { Knot } from "../../shell/test/mounted.ts";

/** What a test has standing: all of it goes at once, and the browser made up for it after that. */
const standing: { away(): Promise<unknown> }[] = [];

export async function mounted(node: ReactNode, has: object = {}): ReturnType<typeof stands> {
  const page = await stands(node, has);
  if (standing.push(page) === 1)
    onTestFinished(async () => {
      // React asks the window what is happening as it takes a page down, and the test may have put its own away.
      if (!("window" in globalThis)) vi.stubGlobal("window", {});
      for (const p of standing.splice(0)) await p.away();
      vi.unstubAllGlobals();
    });
  return page;
}
