// An owner's number is marked where it is built (P8, the owner: "When I ask for a specific design detail, such as exact
// wording, mark it in the code with a dated comment. Keep that detail through later, broader changes."). For every kept
// row of the game's own marked an owner number (ledger/rows.json, scope `game:<id>`, mark `owner-number`), unless its
// holder names another check (a band's number lives in targets.ts, not in the game's code):
//
// - **Marked where it is built**: a dated comment in the game's source names it, by the row's id or by the owner's own
//   words (eight of them in a row, or all of a shorter quote), as the first game marks its drink cap: `// 2026-12-04, the
//   owner (BRIEF 5.3): "You refuse to drink any more once you've hit ten."`.
// - **Pinned by a test**: a dated comment in one of the game's tests names it the same way.
//
// The game's source is `games/<id>/` and the folders its manifest gives its gameplay lane (game.json `lanes.gameplay`).
// A game the owner gave no number of its own passes with nothing examined.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import type { LedgerRow } from "../../ledger/schema.ts";
import { parseRows } from "../../ledger/schema.ts";
import type { Check, Fault, Verdict } from "../types.ts";

const ROW = "P8";

/** A source file of the game: its path under the yard folder and its text. */
export type Source = { readonly path: string; readonly text: string };

const isTest = (path: string): boolean => /(^|\/)test\//.test(path) || /\.test\.tsx?$/.test(path);
const DATE = /\b20\d\d-\d\d-\d\d\b/;
const norm = (s: string): string[] => s.toLowerCase().replace(/[’‘]/g, "'").split(/[^\p{L}\p{N}']+/u).filter((w) => w !== "");

/** Every run of comment lines in a file, as one text each. */
export function commentBlocks(text: string): string[] {
  const out: string[] = [];
  let cur: string[] = [];
  for (const line of text.split("\n")) {
    const t = line.trim();
    const m = /(?:^|\s)\/\/(.*)$/.exec(line);
    const inBlock = /^(\/\*|\*)/.test(t);
    if (m !== null || inBlock) cur.push(m !== null ? m[1]! : t.replace(/^\/?\*+\/?/, ""));
    else if (cur.length > 0) {
      out.push(cur.join(" "));
      cur = [];
    }
  }
  if (cur.length > 0) out.push(cur.join(" "));
  return out;
}

/** Whether a comment names the row: a date, and the row's id or a run of the owner's own words. */
export function names(block: string, row: Pick<LedgerRow, "id" | "quote">): boolean {
  if (!DATE.test(block)) return false;
  const esc = row.id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (new RegExp(`(^|[^\\w.-])${esc}($|[^\\w-])`).test(block)) return true;
  const quote = norm(row.quote);
  if (quote.length === 0) return false;
  const n = Math.min(8, quote.length);
  const said = ` ${norm(block).join(" ")} `;
  for (let i = 0; i + n <= quote.length; i++) if (said.includes(` ${quote.slice(i, i + n).join(" ")} `)) return true;
  return false;
}

/** The rows the gate reads: the game's own kept owner numbers, but those another check holds. */
export function ownerNumbers(rows: readonly LedgerRow[], gameId: string, self: string): LedgerRow[] {
  const other = (r: LedgerRow): boolean => {
    const h = r.holder;
    if (h.kind === "check") return h.id !== self;
    if (h.kind === "pending") {
      const m = /^check:[a-z]+:(.+)$/.exec(h.then);
      return m !== null && m[1] !== self;
    }
    return false;
  };
  return rows.filter((r) => r.scope === `game:${gameId}` && r.mark === "owner-number" && r.binding === "kept" && !other(r));
}

/** What the game's source fails: an owner number no dated comment names, in its code or in its tests. */
export function ownerNumberFaults(rows: readonly LedgerRow[], sources: readonly Source[]): Fault[] {
  const faults: Fault[] = [];
  const blocks = sources.map((s) => ({ path: s.path, test: isTest(s.path), blocks: commentBlocks(s.text) }));
  for (const r of rows) {
    const where = (test: boolean) => blocks.filter((b) => b.test === test && b.blocks.some((x) => names(x, r))).map((b) => b.path);
    const fix = (what: string) => `write a dated comment by ${what} that names ${r.id} or quotes the owner's words ("${r.quote.length > 80 ? `${r.quote.slice(0, 80)}...` : r.quote}")`;
    if (where(false).length === 0) faults.push({ code: "content.owner-number-unmarked", path: r.id, message: `${r.id} (${r.rule}) is built with no dated comment that names it in the game's code`, row: ROW, fix: fix("the value where it is built") });
    if (where(true).length === 0) faults.push({ code: "content.owner-number-untested", path: r.id, message: `${r.id} (${r.rule}) is pinned by no test with a dated comment that names it`, row: ROW, fix: fix("a test that holds the value") });
  }
  return faults;
}

/** The folders of a game's source under the yard folder: its own, and its manifest's gameplay lane. */
export function sourceDirs(root: string, gameId: string): string[] {
  const dirs = [join("games", gameId)];
  const manifest = join(root, "games", gameId, "game.json");
  if (existsSync(manifest)) {
    const lanes = (JSON.parse(readFileSync(manifest, "utf8")) as { readonly lanes?: { readonly gameplay?: readonly string[] } }).lanes?.gameplay ?? [];
    for (const g of lanes) if (g.startsWith("yard/")) dirs.push(g.slice("yard/".length).replace(/\/\*\*.*$/, ""));
  }
  // A path inside another is read with it.
  return [...new Set(dirs)].filter((d, _, all) => !all.some((o) => o !== d && d.startsWith(`${o}/`)));
}

/** Every .ts and .tsx file under the folders, but built output and installed packages. */
export function readSources(root: string, dirs: readonly string[]): Source[] {
  const out: Source[] = [];
  const walk = (rel: string): void => {
    const abs = join(root, rel);
    if (!existsSync(abs)) return;
    if (statSync(abs).isFile()) {
      if (/\.tsx?$/.test(rel)) out.push({ path: rel, text: readFileSync(abs, "utf8") });
      return;
    }
    for (const e of readdirSync(abs)) if (!["node_modules", "dist", ".cache"].includes(e)) walk(join(rel, e));
  };
  dirs.forEach(walk);
  return out;
}

const check: Check = {
  id: "content.owner-numbers",
  rows: [ROW],
  // A game's own owner number bound to it (the first game's L6 and L72-ten) joins its rows.
  gameRows: true,
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "an owner's number unmarked; the game plays" },
  stages: ["A1", "A3", "A4", "F3"],
  plants: ["content.owner-number-unmarked"],
  needs:
    "each kept owner's number of the game's own is named, by its row's id or the owner's own words, in a dated comment where the value is built and again in a test that holds it.",
  async run(_game, ctx): Promise<Verdict> {
    const { rows } = parseRows(JSON.parse(readFileSync(join(ctx.root, "harness", "ledger", "rows.json"), "utf8")));
    const mine = ownerNumbers(rows, ctx.gameId, check.id);
    const dirs = sourceDirs(ctx.root, ctx.gameId);
    const sources = readSources(ctx.root, dirs);
    const faults = ownerNumberFaults(mine, sources);
    return {
      check: check.id,
      state: faults.length === 0 ? "pass" : "fail",
      examined: mine.length,
      stamp: ctx.stamp,
      faults,
      evidence: [mine.length === 0 ? `the owner gave ${ctx.gameId} no number of its own` : `${mine.length} owner numbers (${mine.map((r) => r.id).join(", ")})`, `read ${sources.length} files under ${dirs.join(", ")}`, faults.length === 0 ? "each marked and pinned" : `${faults.length} faults`].join("; "),
    };
  },
};

export default check;
