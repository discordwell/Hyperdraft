// `node tools/art/check/restamp.ts --game <id> | --refs <file> [--pictures <checkout>] [--dry]` (from yard/): measures
// each screen.py block a references file records (picked.screens, picked.scenes, accepted.screens, accepted.scenes,
// accepted.outline) again on its own pictures, and where every field but `method` is the same writes the measure's
// current method into that block. A block that measures otherwise keeps its record, and the tool names each field that
// moved; a block whose pictures are not checked out names the folders to materialize. It changes nothing else.
//
// The pictures are read under `--pictures` (a checkout's root that holds them, given once or more, each picture from the
// first that holds it; this repository's by default), by the paths the blocks record, under the worker lock. Exit 0 when every block is current after the run, 1 otherwise.

import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual, parseArgs } from "node:util";
import { withSlots } from "../../../packages/lock/src/index.ts";
import { maskOf } from "./batch.ts";
import { REPO, referencesAt } from "./game.ts";
import { PICTURE_CODE, SCREEN_CODE, isCurrent, method, readsMethod } from "./pixels.ts";
import { recordOutlineOf, recordScreens, recordStyleScenes, recordStyleScreens } from "./record.ts";

/** The blocks screen.py measures, by their place in a references file. */
export const SCREEN_BLOCKS = ["picked.screens", "picked.scenes", "accepted.screens", "accepted.scenes", "accepted.outline"] as const;
export type ScreenBlock = (typeof SCREEN_BLOCKS)[number];

export type BlockResult =
  | { readonly block: ScreenBlock; readonly state: "current"; readonly method: string }
  | { readonly block: ScreenBlock; readonly state: "restamped"; readonly from: string; readonly to: string }
  | { readonly block: ScreenBlock; readonly state: "moved"; readonly from: string; readonly moved: readonly string[] }
  | { readonly block: ScreenBlock; readonly state: "absent"; readonly missing: number; readonly folders: readonly string[] };

type Json = Record<string, unknown>;
const isObj = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);

/** A recorded file that holds a picture: there, and not a Git LFS pointer. */
const pictured = (f: string): boolean => existsSync(f) && !readFileSync(f).subarray(0, 40).toString("latin1").startsWith("version https://git-lfs");

/** The pictures a block was measured on, by the paths it records, in order. */
function picturesOf(block: ScreenBlock, b: Json): string[] {
  if (block === "accepted.outline") return [...new Set((b["figures"] as Json[]).map((f) => f["screen"] as string))];
  return (b["files"] as Json[]).map((f) => f["file"] as string);
}

/** Each field where `now` differs from `was`, as `path: was -> now`. */
export function moved(was: unknown, now: unknown, at = ""): string[] {
  if (isDeepStrictEqual(was, now)) return [];
  if (Array.isArray(was) && Array.isArray(now)) {
    const out = was.length === now.length ? [] : [`${at}.length: ${was.length} -> ${now.length}`];
    for (let i = 0; i < Math.min(was.length, now.length); i++) out.push(...moved(was[i], now[i], `${at}[${i}]`));
    return out;
  }
  if (isObj(was) && isObj(now)) return [...new Set([...Object.keys(was), ...Object.keys(now)])].flatMap((k) => moved(was[k], now[k], at === "" ? k : `${at}.${k}`));
  const said = (v: unknown) => (typeof v === "string" && v.length > 16 ? `${v.slice(0, 12)}...` : JSON.stringify(v));
  return [`${at}: ${said(was)} -> ${said(now)}`];
}

/** The block measured again on its pictures, found at `at`, each shown by the path the block records. */
function again(block: ScreenBlock, b: Json, at: readonly string[], shown: (f: string) => string, workers: number): Json {
  const what = b["what"] as string;
  if (block === "picked.screens") return recordStyleScreens(at, what, workers, shown);
  if (block === "picked.scenes") return recordStyleScenes(at, what, workers, shown);
  if (block === "accepted.outline") return recordOutlineOf(at.map((path) => ({ path, mask: maskOf(path)! })), what, workers, b["dE"] as number, shown);
  return recordScreens(at, b["widths"] as number[], what, workers, shown);
}

/** Where a recorded picture is: the first root that holds it (and, for an outline, its mask too), or null. */
function found(f: string, roots: readonly string[], masked: boolean): string | null {
  for (const r of roots) {
    const p = join(r, f);
    if (!pictured(p)) continue;
    if (!masked) return p;
    const m = maskOf(p);
    if (m !== null && pictured(m)) return p;
  }
  return null;
}

/**
 * Every screen.py block of a references file measured again where it is not of the current method: restamped where
 * every other field is the same, else left as it was. Returns the file's new value and each block's result.
 */
export function restamp(raw: Json, roots: readonly string[], workers = 2): { readonly raw: Json; readonly results: readonly BlockResult[] } {
  const out: Json = structuredClone(raw);
  const now = readsMethod(SCREEN_CODE);
  const results: BlockResult[] = [];
  for (const block of SCREEN_BLOCKS) {
    const [part, key] = block.split(".") as [string, string];
    const holder = out[part];
    const b = isObj(holder) ? holder[key] : undefined;
    if (!isObj(b) || typeof b["method"] !== "string") continue;
    const from = b["method"];
    if (from === now) {
      results.push({ block, state: "current", method: from });
      continue;
    }
    const files = picturesOf(block, b);
    const at = files.map((f) => found(f, roots, block === "accepted.outline"));
    const missing = files.filter((_, i) => at[i] === null);
    if (missing.length > 0) {
      results.push({ block, state: "absent", missing: missing.length, folders: [...new Set(missing.map((f) => dirname(f)))] });
      continue;
    }
    const recorded = new Map(at.map((p, i) => [p!, files[i]!]));
    const measured = again(block, b, at as string[], (p) => recorded.get(p) ?? p, workers);
    const diff = moved({ ...b, method: "" }, { ...measured, method: "" });
    if (diff.length > 0) {
      results.push({ block, state: "moved", from, moved: diff });
      continue;
    }
    (holder as Json)[key] = { ...b, method: measured["method"] };
    results.push({ block, state: "restamped", from, to: measured["method"] as string });
  }
  return { raw: out, results };
}

/** The lines the tool prints for a block. */
export function said(r: BlockResult): string {
  switch (r.state) {
    case "current":
      return `${r.block}: current (${r.method})`;
    case "restamped":
      return `${r.block}: ${r.from} -> ${r.to}, every other field the same: restamped`;
    case "moved":
      return `${r.block}: measured by ${r.from}, and measured again it differs, so it keeps its record (record it again with record.ts if the change is meant):\n${r.moved
        .slice(0, 12)
        .map((m) => `    ${m}`)
        .join("\n")}${r.moved.length > 12 ? `\n    ... and ${r.moved.length - 12} more` : ""}`;
    case "absent":
      return `${r.block}: not measured, ${r.missing} of its pictures are not checked out here; from the repository's root, materialize ${r.folders.join(", ")}: git sparse-checkout add ${r.folders.join(" ")} && git lfs pull --include "${r.folders.map((f) => `${f}/**`).join(",")}" (or give --pictures a checkout that holds them)`;
  }
}

/** A JSON file as written: its own indent kept. */
const indentOf = (text: string): number => /\n( +)"/.exec(text)?.[1]?.length ?? 1;

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { game: { type: "string" }, refs: { type: "string" }, pictures: { type: "string", multiple: true }, dry: { type: "boolean" }, workers: { type: "string", default: "2" } } });
  if ((values.game === undefined) === (values.refs === undefined)) {
    console.error("usage: node tools/art/check/restamp.ts --game <id> | --refs <references file> [--pictures <checkout root that holds the pictures> ...] [--dry]");
    process.exit(2);
  }
  const file = values.refs !== undefined ? (existsSync(resolve(values.refs)) ? resolve(values.refs) : join(REPO, values.refs)) : referencesAt(values.game!).file;
  if (!existsSync(file)) {
    console.error(`no references file at ${file}`);
    process.exit(2);
  }
  const roots = (values.pictures ?? [REPO]).map((p) => resolve(p));
  const text = readFileSync(file, "utf8");
  const raw = JSON.parse(text) as Json;
  const shownFile = file.startsWith(`${REPO}/`) ? relative(REPO, file) : file;
  console.log(`${shownFile}: screen.py's method is ${readsMethod(SCREEN_CODE)}`);
  if (typeof raw["method"] === "string" && !isCurrent(raw["method"], PICTURE_CODE))
    console.log(`  the references' own measures were made by measure.py ${raw["method"]}, now ${method()}: record them again (a research's with tools/research/refs.py, then record.ts --game; the first game's with record.ts --runs)`);
  // Measured under the worker lock, as every measuring run on the shared machine is.
  const { raw: next, results } = await withSlots(Number(values.workers), ({ slots }) => restamp(raw, roots, slots), { what: "art restamp" });
  for (const r of results) console.log(`  ${said(r)}`);
  const changed = results.filter((r) => r.state === "restamped").length;
  if (changed > 0 && values.dry !== true) {
    writeFileSync(file, `${JSON.stringify(next, null, indentOf(text))}\n`);
    console.log(`wrote ${shownFile}: ${changed} block${changed === 1 ? "" : "s"} restamped (sha256 ${createHash("sha256").update(readFileSync(file)).digest("hex").slice(0, 12)})`);
  } else console.log(changed > 0 ? `not written (--dry): ${changed} would be restamped` : "wrote nothing");
  process.exit(results.every((r) => r.state === "current" || r.state === "restamped") ? 0 : 1);
}
