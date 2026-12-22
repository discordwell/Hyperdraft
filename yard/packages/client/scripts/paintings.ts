// Where the build's paintings come from. In a checkout with the art run they are the art folder's own files. The site
// builds the game from a copy of yard/ alone (scripts/roguelike/build-yard.sh on main), with no art folder, so
// `art/paintings.json` names every painting by its content (the SHA-256 Git LFS knows it by) and it is looked for, in
// this order: what an earlier build fetched, the LFS store of the checkout the build's caches lie in, the art server
// (`.lfsconfig`; it reads to anyone). A painting that went into git as a plain file (games/four-dollars/art/arrivals.ts) is
// on no art server: it is named by its git id too, and that checkout's git has it. `art/manifest.json` is the art folder's
// own, beside it.
//
// Both files are written by sync-art.ts whenever it reads the folder `paintings.json` names. To draw the game from
// another folder, change `folder` there and run `pnpm client:art`.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, realpathSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const SERVER = "https://hyperdraft-lfs.fly.dev/discordwell/Hyperdraft.git/info/lfs/objects/batch";
const LFS = "application/vnd.git-lfs+json";
/** Paintings fetched at a time, and named in one question. */
const AT_ONCE = 4;
const BATCH = 100;

/** A painting's content: its SHA-256, how many bytes it has and, for one that is in git itself, its id there. */
export type Named = readonly [sha: string, bytes: number, blob?: string];
export type Paintings = { readonly folder: string; readonly files: Readonly<Record<string, Named>> };

export const sha = (b: Buffer | string): string => createHash("sha256").update(b).digest("hex");

/** What git calls a file with these bytes. */
export const blobOf = (b: Buffer): string => createHash("sha1").update(`blob ${b.length}\0`).update(b).digest("hex");

/** The files of an art folder that are in git themselves and not through LFS, as its own .gitattributes lists them. */
export function plainFiles(folder: string): ReadonlySet<string> {
  const f = join(folder, ".gitattributes");
  return new Set(existsSync(f) ? readFileSync(f, "utf8").split("\n").flatMap((l) => /^(\S+) -filter\b/.exec(l)?.[1] ?? []) : []);
}

/** What a Git LFS pointer stands for, or null for a file that is the thing itself. */
export function pointerOf(b: Buffer): Named | null {
  if (b.length > 300 || !b.toString("latin1").startsWith("version https://git-lfs")) return null;
  const m = /oid sha256:([0-9a-f]{64})\nsize (\d+)/.exec(b.toString("latin1"));
  return m === null ? null : [m[1]!, Number(m[2])];
}

/**
 * The folder kept between builds: beside the music's downloads, wherever that link leads. The site's build links the
 * music's to its own checkout, and everything else of the copy it builds in goes.
 */
export function artCache(client: string): string {
  const audio = join(client, "node_modules/.cache/yard-audio");
  return join(existsSync(audio) ? dirname(realpathSync(audio)) : join(client, "node_modules/.cache"), "yard-art");
}

/** The LFS store of the checkout `dir` lies in, or null outside one. */
function lfsStore(dir: string): string | null {
  try {
    return join(execFileSync("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"], { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(), "lfs/objects");
  } catch {
    return null;
  }
}

/** A painting out of the git of the checkout `dir` lies in, or null where it is not there. */
function fromGit(dir: string, [id, , blob]: Named): Buffer | null {
  if (blob === undefined) return null;
  try {
    const b = execFileSync("git", ["cat-file", "blob", blob], { cwd: dir, maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] });
    return sha(b) === id ? b : null;
  } catch {
    return null;
  }
}

async function patiently<T>(what: () => Promise<T>): Promise<T> {
  for (let i = 0; ; i++) {
    try {
      return await what();
    } catch (e) {
      if (i === 2) throw e;
      await new Promise((r) => setTimeout(r, 1500 * (i + 1)));
    }
  }
}

/**
 * Where each painting's file is on this machine, by its content, fetching what is on none of its shelves. `missing` is
 * what could not be had.
 */
export async function paintingsByContent(named: readonly Named[], cache: string): Promise<{ readonly at: ReadonlyMap<string, string>; readonly missing: readonly string[]; readonly fetched: number }> {
  const kept = join(cache, "paintings");
  mkdirSync(kept, { recursive: true });
  const store = lfsStore(cache);
  const at = new Map<string, string>();
  const away: Named[] = [];
  const keep = (id: string, bytes: Buffer): void => {
    const part = join(kept, `.${id}.${process.pid}`);
    writeFileSync(part, bytes);
    renameSync(part, join(kept, id));
    at.set(id, join(kept, id));
  };
  for (const n of new Map(named.map((x) => [x[0], x])).values()) {
    const [id] = n;
    const here = [join(kept, id), ...(store === null ? [] : [join(store, id.slice(0, 2), id.slice(2, 4), id)])].find((f) => existsSync(f));
    if (here !== undefined) {
      at.set(id, here);
      continue;
    }
    const plain = fromGit(cache, n);
    if (plain === null) away.push(n);
    else keep(id, plain);
  }
  if (away.length === 0) return { at, missing: [], fetched: 0 };
  console.log(`art: fetching ${away.length} paintings (${(away.reduce((n, [, b]) => n + b, 0) / 1e6).toFixed(0)} MB) from the art server, once`);
  const missing: string[] = [];
  const line: { readonly id: string; readonly href: string }[] = [];
  for (let i = 0; i < away.length; i += BATCH) {
    const some = away.slice(i, i + BATCH);
    try {
      const answer = await patiently(async () => {
        const r = await fetch(SERVER, { method: "POST", signal: AbortSignal.timeout(60_000), headers: { accept: LFS, "content-type": LFS }, body: JSON.stringify({ operation: "download", transfers: ["basic"], objects: some.map(([oid, size]) => ({ oid, size })) }) });
        if (!r.ok) throw new Error(`the art server answers ${r.status}`);
        return (await r.json()) as { objects: { oid: string; actions?: { download?: { href: string } } }[] };
      });
      const href = new Map(answer.objects.map((o) => [o.oid, o.actions?.download?.href]));
      for (const [id] of some) {
        const h = href.get(id);
        if (h === undefined) missing.push(id);
        else line.push({ id, href: h });
      }
    } catch {
      missing.push(...some.map(([id]) => id));
    }
  }
  let next = 0;
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      while (next < line.length) {
        const { id, href } = line[next++]!;
        try {
          keep(id, await patiently(async () => {
            const r = await fetch(href, { signal: AbortSignal.timeout(120_000) });
            if (!r.ok) throw new Error(`${r.status}`);
            const b = Buffer.from(await r.arrayBuffer());
            if (sha(b) !== id) throw new Error("not the painting asked for");
            return b;
          }));
        } catch {
          missing.push(id);
        }
      }
    }),
  );
  return { at, missing, fetched: away.length - missing.length };
}

export const readPaintings = (file: string): Paintings | null => (existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Paintings) : null);
