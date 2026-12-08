// A new game's art folder in git (DESIGN 7.1, L93): `art-runs/*` is ignored at the repository's root, so the game's
// art run is let back in by a line of `.gitignore`, and its pictures go to Git LFS by lines of `.gitattributes`, the
// same lines the first game's art run has. Then a test picture is staged into a scratch index, never the real one, and
// what git would store for it is read back: it must be an LFS pointer, not the picture.

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, rmdirSync, writeFileSync, mkdirSync, appendFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { GIT_ENV, refuseNever } from "../run/lanes.ts";
import { artFolder } from "./scaffold.ts";

/** The first game's art run, whose LFS lines a new game's copy. */
const FIRST = "art-runs/yard-noir";
/** The kinds of file an art run holds, when the repository has no first game's lines to copy. */
const KINDS = ["png", "webp", "jpg", "jpeg", "wav", "mp3", "ogg", "woff2", "ttf", "pdf", "zip", "mp4", "webm", "gif", "m4a"];

/** The lines a game's art run needs in `.gitignore` and `.gitattributes`. */
export function artLines(repo: string, id: string): { readonly ignore: readonly string[]; readonly lfs: readonly string[] } {
  const art = artFolder(id);
  const attrs = join(repo, ".gitattributes");
  const first = existsSync(attrs) ? readFileSync(attrs, "utf8").split("\n").filter((l) => l.startsWith(`${FIRST}/`)) : [];
  const lfs = first.length > 0 ? first.map((l) => `${art}/${l.slice(FIRST.length + 1)}`) : KINDS.map((k) => `${art}/**/*.${k} filter=lfs diff=lfs merge=lfs -text`);
  // A served copy of a client build is made again from the code at any time, as the first game's is.
  return { ignore: [`!${art}/`, `${art}/review/play-build-*/`], lfs };
}

/** Appends the lines a file lacks, under one comment. Returns the lines added. */
function appendMissing(file: string, lines: readonly string[], comment: string): readonly string[] {
  const have = new Set(existsSync(file) ? readFileSync(file, "utf8").split("\n").map((l) => l.trim()) : []);
  const missing = lines.filter((l) => !have.has(l));
  if (missing.length === 0) return [];
  const text = existsSync(file) ? readFileSync(file, "utf8") : "";
  appendFileSync(file, `${text === "" || text.endsWith("\n") ? "" : "\n"}${comment}\n${missing.join("\n")}\n`);
  return missing;
}

/** Adds the game's art lines where they are missing. Run again, it adds nothing. */
export function addArtLines(repo: string, id: string): { readonly added: readonly string[]; readonly lines: readonly string[] } {
  const { ignore, lfs } = artLines(repo, id);
  const a = appendMissing(join(repo, ".gitignore"), ignore, `# ${id}'s pictures and their history are kept, in Git LFS (yard new).`);
  const b = appendMissing(join(repo, ".gitattributes"), lfs, `# ${id}'s art run: its pictures go to Git LFS (yard new).`);
  const added = [...a.map((l) => `.gitignore: ${l}`), ...b.map((l) => `.gitattributes: ${l}`)];
  return { added, lines: added.length ? [`art lines added: ${a.length} to .gitignore, ${b.length} to .gitattributes`] : ["art lines: in .gitignore and .gitattributes already"] };
}

/** A real 1-by-1 PNG: the test picture. */
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");

const POINTER = /^version https:\/\/git-lfs\.github\.com\/spec\/v1\noid sha256:[0-9a-f]{64}\nsize \d+\n$/;

function gitIn(repo: string, args: readonly string[], env: NodeJS.ProcessEnv): { code: number; out: string; err: string } {
  refuseNever(args);
  const r = spawnSync("git", args, { cwd: repo, env, encoding: "utf8" });
  return { code: r.status ?? 1, out: r.stdout ?? "", err: `${r.stderr ?? ""}${r.error ? String(r.error) : ""}` };
}

export type PointerProof = { readonly ok: boolean; readonly lines: readonly string[] };

/**
 * Stages a test picture of the game's art run into a scratch index and reads back the blob git would store. Passes
 * when it is an LFS pointer. Fails, saying why, when the path is ignored (no `!` line), when git stores the picture
 * itself (no LFS line, or no LFS on this machine), or when git cannot run. The picture is removed after; the real index
 * is never touched.
 */
export function provePointer(repo: string, id: string): PointerProof {
  const art = artFolder(id);
  const rel = `${art}/lfs-test.png`;
  const dir = join(repo, art);
  const made = !existsSync(dir);
  const scratch = mkdtempSync(join(tmpdir(), "yard-new-index-"));
  const env = { ...GIT_ENV(), GIT_INDEX_FILE: join(scratch, "index") };
  try {
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(repo, rel), PNG);
    // --sparse: the trunk's checkout may be sparse, and the art run outside its cones (the scratch index is not).
    const add = gitIn(repo, ["add", "--sparse", "--", rel], env);
    if (add.code !== 0) return { ok: false, lines: [`test picture ${rel}: git would not stage it: ${(add.err || add.out).trim().replace(/\s+/g, " ")}`] };
    const staged = gitIn(repo, ["ls-files", "-s", "--", rel], env).out.trim().split(/\s+/)[1];
    const blob = staged === undefined ? "" : gitIn(repo, ["cat-file", "blob", staged], env).out;
    if (POINTER.test(blob)) return { ok: true, lines: [`test picture ${rel}: staged as an LFS pointer (${blob.split("\n")[2]}); removed`] };
    return { ok: false, lines: [`test picture ${rel}: staged as the picture itself, not an LFS pointer: check its .gitattributes lines and \`git lfs install\``] };
  } finally {
    rmSync(join(repo, rel), { force: true });
    if (made && existsSync(dir) && readdirSync(dir).length === 0) rmdirSync(dir);
    rmSync(scratch, { recursive: true, force: true });
  }
}
