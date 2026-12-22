// What the page's first scripts carry so that no scene stands empty on a slow line, a place as a few hundred bytes
// (assets/tiny.gen.ts) and everybody's outline (stage/outline.ts), cut in two: what a new run can open on goes with the
// first scripts, and the rest once that scene stands (app/parts.ts REST). Both grow with every fight made.

import { readdirSync, statSync } from "node:fs";
import { brotliCompressSync } from "node:zlib";
import type { Plugin, Rollup } from "vite";
import { TINY } from "../src/shared/assets/tiny.gen.ts";
import { bodyOutlines, madeBodies } from "./made-bodies.ts";

const cut = <T>(all: Readonly<Record<string, T>>, first: (name: string) => boolean): readonly [string, string] => {
  const [a, b]: [Record<string, T>, Record<string, T>] = [{}, {}];
  for (const [k, v] of Object.entries(all)) (first(k) ? a : b)[k] = v;
  return [JSON.stringify(a), JSON.stringify(b)];
};

/** The scene a first run opens on, as next.ts names what is in it. */
let first: readonly string[] = [];

/** The build's words for them (vite.config.ts `define`). */
export async function firstAndRest(): Promise<Readonly<Record<string, string>>> {
  // next.ts says who stands in a scene, by the bodies the page knows of (stage/made.ts), which the build tells it so.
  (globalThis as { __BODIES__?: readonly string[] }).__BODIES__ = madeBodies();
  const [{ noir, noirStory }, { sceneKeys }] = await Promise.all([import("@yard/content-noir"), import("../src/shared/assets/next.ts")]);
  const opens = noir.content.acts[0]!.coldOpens.map((id) => sceneKeys(noir.content, id).opens);
  first = opens[0] ?? [];
  const scenes = opens.flat();
  const stands = new Set(scenes.filter((k) => k.endsWith(".bin")).map((k) => k.slice("bodies/".length, -".bin".length)));
  const places = new Set([...scenes, ...noirStory.intro.map((p) => p.panel)].map((k) => k.replaceAll("/", ".")));
  const [outlines, moreOutlines] = cut(await bodyOutlines(), (f) => stands.has(f));
  const [tiny, moreTiny] = cut(TINY, (f) => places.has(f));
  return { __OUTLINES__: outlines, __MORE_OUTLINES__: moreOutlines, __TINY__: tiny, __MORE_TINY__: moreTiny };
}

/** What a new player's first scene may weigh, in KB as the site sends it: on a line of 0.64 Mbit/s each 80 KB are a second. */
const BUDGET_KB = 1075;
/** The parts it waits for (shared/app/parts.ts), by the module each is asked for as. */
const WAITS_FOR = ["src/main.tsx", "src/game.tsx", "src/encounter/fight.ts", "src/stage/app.ts", "src/stage/parts.ts"];

/** Says at the end of a build what the first scene weighs, and when it is over its budget, where the weight is. Advice: the build stands. */
export function weighsFirstScene(pub: string): Plugin {
  return {
    name: "yard-first-scene",
    apply: "build",
    writeBundle(_, bundle) {
      const chunks = Object.values(bundle).filter((c): c is Rollup.OutputChunk => c.type === "chunk");
      const parts = new Map<string, number>();
      const add = (file: string): void => {
        const c = chunks.find((x) => x.fileName === file);
        if (c === undefined || parts.has(file)) return;
        parts.set(file, brotliCompressSync(c.code).length);
        c.imports.forEach(add);
      };
      for (const at of WAITS_FOR) chunks.filter((c) => c.facadeModuleId?.endsWith(at) === true || (at === "src/main.tsx" && c.isEntry)).forEach((c) => add(c.fileName));
      for (const f of Object.keys(bundle)) if (/latin-\d+-(normal|italic)-[^/]*\.woff2$/.test(f)) parts.set(f, Buffer.byteLength((bundle[f] as Rollup.OutputAsset).source));
      const art = `${pub}art/B/`;
      const pictures = readdirSync(art);
      for (const k of first) {
        const file = k.startsWith("bodies/") ? `${pub}${k}` : k.startsWith("bg/") ? pictures.filter((p) => p.startsWith(`${k.replaceAll("/", ".")}.`)).map((p) => art + p)[0] : undefined;
        if (file !== undefined) parts.set(k, statSync(file).size);
      }
      const kb = [...parts.values()].reduce((a, b) => a + b, 0) / 1000;
      const most = [...parts].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([f, n]) => `${f.replace(/^assets\//, "")} ${Math.round(n / 1000)}`);
      console.log(`The first scene asks for ${Math.round(kb)} KB of its ${BUDGET_KB}.${kb > BUDGET_KB ? ` Over: a new player waits ${((kb - BUDGET_KB) / 80).toFixed(1)} s longer on a slow line. The most of it: ${most.join(", ")}.` : ""}`);
    },
  };
}
