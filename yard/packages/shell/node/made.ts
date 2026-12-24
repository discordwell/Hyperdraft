// What a game's client draws the same for everybody and at every visit (the first picture of its story), made by the build
// and not by the page: a file of the client named `<name>.made.ts` is run once, in Node, with the pack the manifest names,
// and the page gets what it exports as it stands, with none of what makes it. One game's first picture is 25 KB so, packed,
// where the figures and the library that draw it are 218, three seconds of the owner's line (2026-12-23). Such a file
// exports nothing but plain values. Only in a build: the dev server and Node run the file itself.

import { dirname, join } from "node:path";
import type { Plugin } from "vite";
import type { Manifest } from "../../core/node/manifest.ts";
import { yardPack } from "./pack.ts";

const MADE = /\.made\.ts$/;

/** The exports of a file run in Node as the game's client is (load.ts `loadShellClient`). */
export type Run = (file: string) => Promise<Readonly<Record<string, unknown>>>;

export const runWith = (clientModule: string, m: Pick<Manifest, "root" | "pack">): Run => async (file) => {
  const { runnerImport } = await import("vite");
  const SHELL = join(import.meta.dirname, "..");
  const r = await runnerImport<Readonly<Record<string, unknown>>>(file, {
    root: SHELL,
    configFile: false,
    logLevel: "error",
    plugins: [yardPack(clientModule, m)],
    resolve: { dedupe: ["react", "react-dom", "pixi.js", "three"] },
    server: { fs: { allow: [join(SHELL, "../..")] } },
  });
  return r.module;
};

export function yardMade(clientModule: string, run: Run): Plugin {
  const dir = dirname(clientModule);
  return {
    name: "yard-made",
    enforce: "pre",
    apply: "build",
    load: async (id) => {
      if (!MADE.test(id) || !id.startsWith(`${dir}/`)) return null;
      const all = Object.entries(await run(id));
      for (const [name, value] of all) {
        // It throws on a function however deep in the value, which would else be left out without a word.
        try {
          structuredClone(value);
        } catch (cause) {
          throw new Error(`${id}: ${name} is no plain value, so a build cannot make it`, { cause });
        }
      }
      return all.map(([name, value]) => (name === "default" ? `export default ${JSON.stringify(value)};` : `export const ${name} = ${JSON.stringify(value)};`)).join("\n");
    },
  };
}
