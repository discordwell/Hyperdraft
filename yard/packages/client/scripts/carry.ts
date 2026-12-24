// The build carries its own files: every picture, relief, sound and track in public/ goes in under `assets/`, named by
// its content's hash, and the page is given the tables of them, the opening's in its own script and the rest in some that
// come behind it (tables.ts; src/shared/assets/known.ts and rest.ts). The site's server keeps such
// names for a year in the browser, and answers `art/<style>/` from a frozen folder of the host's when a build has an
// `art/<style>/status.json`; so this build has none, and its pictures are the ones the build pressed.
//
// A build whose paintings could not be had (sync-art.ts says so) carries none: `art/` goes in as it is, with its
// status.json, and the page asks the server which pictures there are.

import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";
import type { ArtStatus } from "../src/shared/assets/catalog.ts";
import { hashed, nameOf } from "../src/shared/assets/carried.ts";
import type { ArtJson, Tables } from "../src/shared/assets/tables.ts";
import { sha } from "./paintings.ts";

/** The site's check of the music (scripts/roguelike/yard-beds-built.mjs) reads the index, and a person the credits. */
const PLAIN = /^audio\/[^/]+$/;

export type Carried = {
  /** Each file's hash by its address in public/. */
  readonly hashes: Readonly<Record<string, string>>;
  /** Files that keep their address. */
  readonly plain: readonly string[];
  readonly manifest: ArtJson | null;
  /** The paintings there are, by name (the art folder's status.json). */
  readonly real: ArtStatus["real"];
  readonly sounds: unknown;
};

function under(dir: string, at = ""): string[] {
  return readdirSync(join(dir, at), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? under(dir, `${at}${e.name}/`) : [`${at}${e.name}`]));
}

/** The scripts the rest of the tables lies in (tables.ts), by their number. */
const REST_ID = /^\0?yard-rest\/pictures-(\d+)$/;
/** Whole tables as text the browser parses faster than a script's own objects, and presses as well. */
const text = (value: unknown): string => `JSON.parse(${JSON.stringify(JSON.stringify(value))})`;

/** What a build of public/ carries. */
export function carried(dir: string): Carried {
  const files = under(dir).filter((f) => !basename(f).startsWith(".")).sort();
  const json = (f: string): unknown => (files.includes(f) ? JSON.parse(readFileSync(join(dir, f), "utf8")) : null);
  const hashes: Record<string, string> = {};
  const plain: string[] = [];
  let manifest: ArtJson | null = null;
  const real: Record<string, string> = {};
  for (const s of files.filter((f) => /^art\/[^/]+\/status\.json$/.test(f))) {
    const art = `${dirname(s)}/`;
    const status = json(s) as ArtStatus;
    if (Object.keys(status.real).length === 0) {
      plain.push(...files.filter((f) => f.startsWith(art)));
      continue;
    }
    manifest = json(`${art}manifest.json`) as ArtJson | null;
    Object.assign(real, status.real);
    // A painting is named by what it was made from and how, so another machine's press gives it no other name.
    for (const f of files.filter((f) => f.startsWith(art) && !f.endsWith(".json"))) hashes[f] = status.made?.[f.slice(art.length)] ?? sha(readFileSync(join(dir, f))).slice(0, 8);
  }
  for (const f of files) {
    if (f.startsWith("art/")) continue;
    if (PLAIN.test(f)) plain.push(f);
    else hashes[f] = sha(readFileSync(join(dir, f))).slice(0, 8);
  }
  return { hashes, plain, manifest, real, sounds: json("audio/index.json") };
}

const TABLES = fileURLToPath(new URL("tables.ts", import.meta.url));

/**
 * The bundler's part: the tables into the page, the files into the build. `opens`: the pictures of a
 * first run's first scene, by their keys. `picture`: where the build puts a key's. */
export function carriesItsFiles(dir: string, out: string): Plugin & { readonly opens: () => readonly string[]; readonly picture: (key: string) => string | null } {
  let it: Carried | null = null;
  const read = (): Carried => (it ??= carried(dir));
  let cut: { readonly first: Tables; readonly rest: readonly Tables[]; readonly opens: readonly string[] } | null = null;
  const tables = () => {
    const { hashes, manifest, real } = read();
    return (cut ??= JSON.parse(execFileSync(process.execPath, [TABLES], { input: JSON.stringify({ hashes, manifest, real }), encoding: "utf8", maxBuffer: 64 << 20, stdio: ["pipe", "pipe", "inherit"] })) as NonNullable<typeof cut>);
  };
  return {
    name: "yard-carry",
    opens: () => tables().opens,
    picture: (key) => {
      const f = Object.keys(read().hashes).find((f) => f.startsWith("art/") && nameOf(f) === key.replaceAll("/", "."));
      return f === undefined ? null : hashed(f, read().hashes[f]!);
    },
    apply: "build",
    config: () => ({ build: { copyPublicDir: false } }),
    resolveId: { filter: { id: REST_ID }, handler: (id) => `\0${id}` },
    load: { filter: { id: REST_ID }, handler: (id) => `export default ${text(tables().rest[Number(REST_ID.exec(id)![1])])};` },
    transform: {
      filter: { id: /\/src\/shared\/(?:assets\/(?:carried|known|rest)|wiki\/words)\.ts$/ },
      handler(code, id) {
        if (/known\.ts$/.test(id)) return { code: `import { known } from "./tables.ts";\nexport const KNOWN = known(${text(tables().first)});\n`, map: null };
        // The game's words come behind the first scene (app/parts.ts WIKI).
        if (/words\.ts$/.test(id)) return { code: "export const WORDS = null;\n", map: null };
        const rest = (): string => `() => Promise.all([${tables().rest.map((_, i) => `import("yard-rest/pictures-${i}")`).join(", ")}]).then((all) => all.map((m) => m.default))`;
        const [name, value] = /rest\.ts$/.test(id) ? (["REST", rest()] as const) : (["SOUNDS", JSON.stringify(read().sounds)] as const);
        const re = new RegExp(`(export const ${name}\\b.* = )null;`);
        if (!re.test(code)) throw new Error(`${id} has no ${name} to fill`);
        return { code: code.replace(re, (_, head: string) => `${head}${value};`), map: null };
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
