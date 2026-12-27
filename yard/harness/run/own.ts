// A game's own page (harness/starter/own.md, copied by `yard new` as games/<id>/own.md): his message, which
// whoever paints it reads first, and what the game still has of the starter's economy:
// its one tension, what only it does and what it leaves to others, and a row for each count, answered by the game or not yet. The owner, 2026-12-22 (BRIEF 5.103): "I like
// not providing a single structure", since one shape for all ends in clones. A line of advice; it holds nothing.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { YARD } from "../../loops/steps.ts";

export type Own = { readonly tension: string | null; readonly only: string | null; readonly leaves: string | null; readonly open: readonly string[]; readonly rows: number };

/** What the page says after a head of its own in bold, or null: a starter's stand-in is in brackets. */
function after(page: string, head: string): string | null {
  const said = new RegExp(`^\\*\\*${head}[^\\n]*?:\\*\\*\\s*((?:[^\\n]+\\n?)*)`, "m").exec(page)?.[1]?.replace(/\s+/g, " ").trim() ?? "";
  return /^(?:$|[(|]|\*\*)/.test(said) ? null : said;
}

/** A page's answers: what stands after "Its one tension" and the two lines under it, and the rows whose last cell is empty. */
export function ownOf(page: string): Own {
  const rows = page
    .split("\n")
    .filter((l) => l.startsWith("|"))
    .map((l) => l.split("|").slice(1, -1).map((c) => c.trim()))
    .filter(([what]) => what !== undefined && what !== "" && !/^-+$/.test(what));
  return { tension: after(page, "Its one tension"), only: after(page, "What only this game does"), leaves: after(page, "What it leaves to others"), open: rows.filter((r) => r.length < 2 || r.at(-1) === "").map((r) => r[0]!), rows: rows.length };
}

/** The starter's stand-in for his words. */
export const NOT_SAID = "(paste them here)";

/** His message as the head of the page quotes it (its lines that start with ">", up to the tension or the first table), or null. */
export function worldOf(page: string): string | null {
  const head = page.split(/^(?:\*\*Its one tension|\|)/m)[0]!;
  const said = [...head.matchAll(/(?:^>[^\n]*(?:\n|$))+/gm)].map(([q]) => q.replace(/^> ?/gm, "").trim()).join("\n\n");
  return said === "" || said === NOT_SAID ? null : said;
}

/** What he said does not belong in this game, or null: it goes to the painter with every order. */
export const notIn = (page: string): string | null => after(page, "Not in this game");

/** The page with his message at its head: over the starter's stand-in, or under the title of a page that has no place for it. */
export function withWorld(page: string, message: string): string {
  const said = message.trim().split(/\r?\n/).map((l) => `> ${l}`.trimEnd()).join("\n");
  const standIn = `> ${NOT_SAID}`;
  return page.includes(standIn) ? page.replace(standIn, () => said) : page.replace(/^(?:# [^\n]*\n)?/, (title) => `${title}\n**His message, whole:**\n\n${said}\n`);
}

/** What each game there is says only it does, and what it leaves to others: read before the next one is thought of (HOW.md section 2). */
export const ownsOf = (yard: string = YARD): readonly string[] =>
  readdirSync(join(yard, "games")).flatMap((id) => {
    const file = join(yard, "games", id, "own.md");
    const { only, leaves } = ownOf(existsSync(file) ? readFileSync(file, "utf8") : "");
    return only === null ? [] : [`${id}: ${only}${leaves === null ? "" : ` It leaves to others: ${leaves}`}`];
  });

/** What `yard playable` says of it, or null: a game with no page began before there was one, or has answered. */
export function ownAdvice(id: string, yard: string = YARD): string | null {
  const file = join(yard, "games", id, "own.md");
  if (!existsSync(file)) return null;
  const { tension, only, open, rows } = ownOf(readFileSync(file, "utf8"));
  const lacks = [...(tension === null ? ["its one tension is not said"] : []), ...(only === null ? ["what only this game does is not said"] : []), ...(open.length > rows / 3 ? [`${open.length} of ${rows} rows are still the starter's (${open.slice(0, 3).join("; ")}${open.length > 3 ? "; ..." : ""})`] : [])];
  return lacks.length === 0 ? null : `games/${id}/own.md: ${lacks.join(", and ")}`;
}
