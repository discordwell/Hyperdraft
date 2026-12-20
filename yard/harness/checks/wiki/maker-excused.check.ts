// wiki.maker-excused (the YARD kit's design 2.6; row LN4001, the owner, 2026-12-19: "I should be able to ask it to
// explain how a particular mechanic works and get a clean answer"): a census of the makers a game excuses from
// `wiki.term-makers`' probe. Each `reading.unseen` entry of its terms (packages/wiki/src/roles.ts `Unseen`: a maker the
// engine's probe never reaches, with why) is listed with the test that proves the maker makes its term: a test file of
// the game's own (under its folder and its pack's) that names both the maker's id and the term (its id or its name). An
// entry no test names is `wiki.maker-unproved`: the wiki says a thing makes a term, and nothing has run it.
//
// Advisory: a list for a person to read, holding no stage.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import type { Unseen } from "../../../packages/wiki/src/roles.ts";
import type { Check, Ctx, Fault } from "../types.ts";
import { NOT_HELD, TERM_STAGES, TRUE_TO_ENGINE, noRegistry, termsFor, verdictOf } from "./terms-read.ts";

const YARD = fileURLToPath(new URL("../../../", import.meta.url));

/** A test file and its words, as the check reads it. */
export type TestFile = { readonly path: string; readonly text: string };

/** What a plant gives beside the context: the test files to read in place of the game's. */
export type ExcusedCtx = Ctx & { readonly testFiles?: readonly TestFile[] };

/** The test files of a game: every `*.test.ts` under its folder and under its pack module's folder. */
export async function gameTests(gameId: string): Promise<TestFile[]> {
  const { readManifest } = await import("../../../packages/core/node/manifest.ts");
  const m = readManifest(gameId) as { readonly pack?: { readonly module?: string } };
  const dirs = new Set([join(YARD, "games", gameId)]);
  const mod = m.pack?.module;
  if (mod !== undefined) {
    const d = dirname(join(YARD, mod.replace(/^yard\//, "")));
    // A pack in a package of its own (packages/<name>/src/index.ts): the package's folder.
    dirs.add(/\/src$/.test(d) ? dirname(d) : d);
  }
  const out: TestFile[] = [];
  const walk = (d: string) => {
    if (!existsSync(d)) return;
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.name === "node_modules" || e.name === "dist" || e.name.startsWith(".")) continue;
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.test\.tsx?$/.test(e.name)) out.push({ path: relative(YARD, p), text: readFileSync(p, "utf8") });
    }
  };
  for (const d of dirs) walk(d);
  return out;
}

/** The test files that name an entry's maker and its term (its id or its name). */
export function proofsOf(u: Unseen, termName: string | undefined, files: readonly TestFile[]): string[] {
  const names = [u.term, termName].filter((x): x is string => x !== undefined && x !== "");
  return files.filter((f) => f.text.includes(u.ref.id) && names.some((n) => f.text.toLowerCase().includes(n.toLowerCase()))).map((f) => f.path);
}

const check: Check = {
  id: "wiki.maker-excused",
  rows: [TRUE_TO_ENGINE],
  level: "data",
  cls: "advisory",
  holds: NOT_HELD,
  stages: [...TERM_STAGES],
  plants: ["wiki.maker-unproved"],
  async run(_game, ctx) {
    const t = await termsFor(ctx);
    if (t.terms === null) return noRegistry(check, ctx, t.file);
    const unseen = t.reading.unseen ?? [];
    const files = (ctx as ExcusedCtx).testFiles ?? (await gameTests(ctx.gameId));
    const faults: Fault[] = [];
    const listed: string[] = [];
    for (const u of unseen) {
      const name = t.terms.terms.find((x) => x.id === u.term)?.name;
      const proofs = proofsOf(u, name, files);
      const what = `${u.ref.kind} ${u.ref.id} makes ${u.term}`;
      if (proofs.length > 0) listed.push(`${what}: proved by ${proofs.slice(0, 2).join(", ")}${proofs.length > 2 ? ` and ${proofs.length - 2} more` : ""}`);
      else faults.push({ code: "wiki.maker-unproved", path: t.file, message: `${what} is excused from the engine's probe ("${u.why}") and no test of the game's names both ${u.ref.id} and ${name ?? u.term}`, row: TRUE_TO_ENGINE, fix: `write a test in yard/games/${ctx.gameId}/ that sets up the moment the probe cannot reach and shows ${u.ref.id} giving ${name ?? u.term} as the term says` });
    }
    const evidence = unseen.length === 0 ? "the game's terms excuse no maker from the engine's probe (no reading.unseen)" : `${unseen.length} makers excused, read against ${files.length} test files: ${listed.length === 0 ? "none proved" : listed.join("; ")}`;
    return verdictOf(check, ctx, faults, unseen.length, evidence);
  },
};

export default check;
