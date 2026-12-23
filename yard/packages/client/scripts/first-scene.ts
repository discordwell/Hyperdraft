// What a new player's first scene weighs, said at the end of a build: it grew with every fight and painting made until the
// page's tables were cut in two (tables.ts), and code still can.

import { readdirSync, statSync } from "node:fs";
import { brotliCompressSync } from "node:zlib";
import type { Plugin, Rollup } from "vite";

/** What a new player's first scene may weigh, in KB as the site sends it: on a line of 0.64 Mbit/s each 80 KB are a second, and this is 14 of them. */
const BUDGET_KB = 1055;
/** The parts it waits for (shared/app/parts.ts), by the module each is asked for as. */
const WAITS_FOR = ["src/main.tsx", "src/game.tsx", "src/encounter/fight.ts", "src/stage/app.ts", "src/stage/parts.ts"];

/** The scripts of those parts and what they import, the page's first among them. */
export function firstScripts(bundle: Rollup.OutputBundle): readonly Rollup.OutputChunk[] {
  const chunks = Object.values(bundle).filter((c): c is Rollup.OutputChunk => c.type === "chunk");
  const all = new Set<Rollup.OutputChunk>();
  const add = (c: Rollup.OutputChunk | undefined): void => {
    if (c === undefined || all.has(c)) return;
    all.add(c);
    c.imports.forEach((file) => add(chunks.find((x) => x.fileName === file)));
  };
  for (const at of WAITS_FOR) chunks.filter((c) => c.facadeModuleId?.endsWith(at) === true || (at === "src/main.tsx" && c.isEntry)).forEach(add);
  return [...all];
}

/**
 * Says at the end of a build what the first scene weighs (`opens`: the keys of its pictures, next.ts `sceneKeys`), and when
 * it is over its budget, where the weight is. Advice: the build stands.
 */
export function weighsFirstScene(pub: string, opens: () => readonly string[]): Plugin {
  return {
    name: "yard-first-scene",
    apply: "build",
    writeBundle(_, bundle) {
      const parts = new Map<string, number>(firstScripts(bundle).map((c) => [c.fileName, brotliCompressSync(c.code).length]));
      for (const f of Object.keys(bundle)) if (/-\d+-(normal|italic)-[^/]*\.woff2$/.test(f) && !/-latin-/.test(f)) parts.set(f, Buffer.byteLength((bundle[f] as Rollup.OutputAsset).source));
      const art = `${pub}/art/B/`;
      const pictures = readdirSync(art);
      for (const k of opens()) {
        const file = k.startsWith("bodies/") ? `${pub}/${k}` : k.startsWith("bg/") ? pictures.filter((p) => p.startsWith(`${k.replaceAll("/", ".")}.`)).map((p) => art + p)[0] : undefined;
        if (file !== undefined) parts.set(k, statSync(file).size);
      }
      const kb = [...parts.values()].reduce((a, b) => a + b, 0) / 1000;
      const most = [...parts].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([f, n]) => `${f.replace(/^assets\//, "")} ${Math.round(n / 1000)}`);
      console.log(`The first scene asks for ${Math.round(kb)} KB of its ${BUDGET_KB}.${kb > BUDGET_KB ? ` Over: a new player waits ${((kb - BUDGET_KB) / 80).toFixed(1)} s longer on a slow line. The most of it: ${most.join(", ")}.` : ""}`);
    },
  };
}
