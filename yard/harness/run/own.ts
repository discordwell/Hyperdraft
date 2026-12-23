// A game's own page (harness/starter/own.md, copied by `yard new` as games/<id>/own.md): his message, which
// whoever paints it reads first (tools/art/handoff.ts), and what the game still has of the starter's economy:
// its one tension and a row for each count, answered by the game or not yet. The owner, 2026-12-22 (BRIEF 5.103): "I like
// not providing a single structure", since one shape for all ends in clones. A line of advice; it holds nothing.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { YARD } from "../../loops/steps.ts";

export type Own = { readonly tension: string | null; readonly open: readonly string[]; readonly rows: number };

/** A page's answers: the sentence after "Its one tension", and the rows whose last cell is empty. */
export function ownOf(page: string): Own {
  const tension = /^\*\*Its one tension[^\n]*?:\*\*[ \t]*\n*([^\n]*)/m.exec(page)?.[1]?.trim() ?? "";
  const rows = page
    .split("\n")
    .filter((l) => l.startsWith("|"))
    .map((l) => l.split("|").slice(1, -1).map((c) => c.trim()))
    .filter(([what]) => what !== undefined && what !== "" && !/^-+$/.test(what));
  return { tension: tension === "" || tension.startsWith("(") || tension.startsWith("|") ? null : tension, open: rows.filter((r) => r.length < 2 || r.at(-1) === "").map((r) => r[0]!), rows: rows.length };
}

/** The starter's stand-in for his words. */
export const NOT_SAID = "(paste them here)";

/** His message as the head of the page quotes it (its lines that start with ">", up to the tension or the first table), or null. */
export function worldOf(page: string): string | null {
  const head = page.split(/^(?:\*\*Its one tension|\|)/m)[0]!;
  const said = [...head.matchAll(/(?:^>[^\n]*(?:\n|$))+/gm)].map(([q]) => q.replace(/^> ?/gm, "").trim()).join("\n\n");
  return said === "" || said === NOT_SAID ? null : said;
}

/** The page with his message at its head: over the starter's stand-in, or under the title of a page that has no place for it. */
export function withWorld(page: string, message: string): string {
  const said = message.trim().split(/\r?\n/).map((l) => `> ${l}`.trimEnd()).join("\n");
  const standIn = `> ${NOT_SAID}`;
  return page.includes(standIn) ? page.replace(standIn, () => said) : page.replace(/^(?:# [^\n]*\n)?/, (title) => `${title}\n**His message, whole:**\n\n${said}\n`);
}

/** What `yard playable` says of it, or null: a game with no page began before there was one, or has answered. */
export function ownAdvice(id: string, yard: string = YARD): string | null {
  const file = join(yard, "games", id, "own.md");
  if (!existsSync(file)) return null;
  const { tension, open, rows } = ownOf(readFileSync(file, "utf8"));
  const lacks = [...(tension === null ? ["its one tension is not said"] : []), ...(open.length > rows / 3 ? [`${open.length} of ${rows} rows are still the starter's (${open.slice(0, 3).join("; ")}${open.length > 3 ? "; ..." : ""})`] : [])];
  return lacks.length === 0 ? null : `games/${id}/own.md: ${lacks.join(", and ")}`;
}
