// The pack a game's client plays is the one its manifest names, wherever the client module is loaded: by the shell's
// build (vite.config.ts) and in Node (node/load.ts, which `pnpm full`, `pnpm sim:runlog` and `yard owner-runs` read a
// game's runs through). A module of the client's folder that imports `../content/index.ts` (the client template's one
// way to its game's pack) gets the module the manifest's `pack` names. For a game whose client is its own copy of the
// template the two are one file; a fixture game drawn by the template itself, with a pack of its own, plays that pack,
// so the page, the Node copy and the harness's tools, which load the pack by the manifest, play one game.

import { dirname, join, resolve } from "node:path";
import type { Plugin } from "vite";
import type { Manifest } from "../../core/node/manifest.ts";

export function yardPack(clientModule: string, m: Pick<Manifest, "root" | "pack">): Plugin {
  const dir = dirname(clientModule);
  const own = resolve(dir, "../content/index.ts");
  const pack = join(m.root, m.pack.module);
  return {
    name: "yard-pack",
    enforce: "pre",
    resolveId: (id, importer) => (importer !== undefined && importer.startsWith(`${dir}/`) && resolve(dirname(importer), id) === own ? pack : null),
  };
}
