// The build carries its own files: every picture, relief, sound and track in public/ goes in under `assets/`, named by
// its content's hash, and the page is given the table (src/shared/assets/carried.ts). The site's server keeps such
// names for a year in the browser, and answers `art/<style>/` from a frozen folder of the host's when a build has an
// `art/<style>/status.json`; so this build has none, and its pictures are the ones the build pressed.
//
// A build whose paintings could not be had (sync-art.ts says so) carries none: `art/` goes in as it is, with its
// status.json, and the page asks the server which pictures there are.

import { copyFileSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import type { Plugin } from "vite";
import type { ArtStatus } from "../src/shared/assets/catalog.ts";
import { hashed } from "../src/shared/assets/carried.ts";
import { sha } from "./paintings.ts";

/** The site's check of the music (scripts/roguelike/yard-beds-built.mjs) reads the index, and a person the credits. */
const PLAIN = /^audio\/[^/]+$/;

export type Carried = {
  /** Each file's hash by its address in public/. */
  readonly hashes: Readonly<Record<string, string>>;
  /** Files that keep their address. */
  readonly plain: readonly string[];
  readonly manifest: unknown;
  readonly sounds: unknown;
};

function under(dir: string, at = ""): string[] {
  return readdirSync(join(dir, at), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? under(dir, `${at}${e.name}/`) : [`${at}${e.name}`]));
}

/** What a build of public/ carries. */
export function carried(dir: string): Carried {
  const files = under(dir).filter((f) => !basename(f).startsWith(".")).sort();
  const json = (f: string): unknown => (files.includes(f) ? JSON.parse(readFileSync(join(dir, f), "utf8")) : null);
  const hashes: Record<string, string> = {};
  const plain: string[] = [];
  let manifest: unknown = null;
  for (const s of files.filter((f) => /^art\/[^/]+\/status\.json$/.test(f))) {
    const art = `${dirname(s)}/`;
    const status = json(s) as ArtStatus;
    if (Object.keys(status.real).length === 0) {
      plain.push(...files.filter((f) => f.startsWith(art)));
      continue;
    }
    manifest = json(`${art}manifest.json`);
    // A painting is named by what it was made from and how, so another machine's press gives it no other name.
    for (const f of files.filter((f) => f.startsWith(art) && !f.endsWith(".json"))) hashes[f] = status.made?.[f.slice(art.length)] ?? sha(readFileSync(join(dir, f))).slice(0, 8);
  }
  for (const f of files) {
    if (f.startsWith("art/")) continue;
    if (PLAIN.test(f)) plain.push(f);
    else hashes[f] = sha(readFileSync(join(dir, f))).slice(0, 8);
  }
  return { hashes, plain, manifest, sounds: json("audio/index.json") };
}

/** The bundler's part: the tables into the page, the files into the build. */
export function carriesItsFiles(dir: string, out: string): Plugin {
  let it: Carried | null = null;
  const read = (): Carried => (it ??= carried(dir));
  return {
    name: "yard-carry",
    apply: "build",
    config: () => ({ build: { copyPublicDir: false } }),
    transform: {
      filter: { id: /\/src\/shared\/assets\/carried\.ts$/ },
      handler(code) {
        const c = read();
        const put = (s: string, name: string, value: unknown): string => {
          const re = new RegExp(`(export const ${name}\\b[^=]*= )(?:\\{\\}|null);`);
          if (!re.test(s)) throw new Error(`carried.ts has no ${name} to fill`);
          return s.replace(re, (_, head: string) => `${head}${JSON.stringify(value)};`);
        };
        return { code: put(put(put(code, "HASHES", c.hashes), "MANIFEST", c.manifest), "SOUNDS", c.sounds), map: null };
      },
    },
    writeBundle() {
      const c = read();
      for (const [from, to] of [...Object.entries(c.hashes).map(([f, h]) => [f, hashed(f, h)] as const), ...c.plain.map((f) => [f, f] as const)]) {
        mkdirSync(dirname(join(out, to)), { recursive: true });
        copyFileSync(join(dir, from), join(out, to));
      }
    },
  };
}
