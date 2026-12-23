// Flags in words a player reads (brand.md). Core's texts name a flag by its id
// in Markdown italics ("sets *cufflink*") and the narration says "Flag set:
// *cufflink*: ..."; the screen says what the flag means instead, as the
// CASEBOOK drawer already does: "writes in the casebook: Augie pocketed the
// cufflink in the Ashworth study". Regression (2026-12-03, VERIFY-client
// defect 6): the side column and the LOG printed raw flag ids.

import type { Content, FlagId } from "@yard/core";

type Run = { readonly act: number; readonly flags: readonly FlagId[]; readonly promises?: readonly { readonly open: boolean }[] };

/** What the run knows that still holds: an act's calendar (who joins its cases from what day) is over with the act. */
export function known(content: Content, run: Run): readonly FlagId[] {
  const over = new Set(content.acts.filter((a) => a.act !== run.act).flatMap((a) => (a.calendar ?? []).map((c) => c.flag)));
  return run.flags.filter((f) => !over.has(f));
}

/** What the Casebook counts: what you have learned, and what you were promised and have not had yet. */
export const inCasebook = (content: Content, run: Run): number => known(content, run).length + (run.promises ?? []).filter((p) => p.open).length;

export type FlagPart = { readonly text: string } | { readonly meaning: string };

const meaningOf = (id: string, meanings: Readonly<Record<string, string>>): string => (meanings[id] ?? id.replace(/_/g, " ")).replace(/\.$/, "");

/** A text with each "set(s) *flag*" as writing the flag's meaning in the casebook, and any other "*flag*" as its meaning. */
export function flagParts(text: string, meanings: Readonly<Record<string, string>>): FlagPart[] {
  const out: FlagPart[] = [];
  const re = /(\b[Ss]ets? )?\*([^*]+)\*/g;
  let at = 0;
  for (const m of text.matchAll(re)) {
    const start = m.index;
    if (start > at) out.push({ text: text.slice(at, start) });
    if (m[1] !== undefined) {
      const verb = m[1].trim();
      const write = verb.startsWith("S") ? "W" : "w";
      out.push({ text: `${verb === "Sets" ? "Writes" : verb === "sets" ? "writes" : "write"} in the Casebook: ` });
    }
    out.push({ meaning: meaningOf(m[2]!, meanings) });
    at = start + m[0].length;
  }
  if (at < text.length) out.push({ text: text.slice(at) });
  return out;
}

/**
 * A narration line for the LOG and the live region: "Flag set: *x*: meaning" reads "In the casebook: meaning", and a
 * cutscene's picture line ("[panel.a1.book] Ten years of names.", the text game's) reads its words alone. Regression
 * (Her Mark 4a's look, finding 11): the live region and the LOG read every cutscene line with its art key before it.
 */
/** A sentence with its stop. */
const stop = (x: string): string => (/[.!?]$/.test(x.trim()) ? x : `${x.trim()}.`);

export function plainLine(line: string, meanings: Readonly<Record<string, string>>): string {
  const panel = /^\[panel[./][^\]]*\]\s*(.*)$/.exec(line);
  if (panel !== null) return plainLine(panel[1]!, meanings);
  const set = /^Flag set: \*([^*]+)\*(?::\s*(.*))?$/.exec(line);
  // With its stop, so the log's next words do not run on ("In the casebook: Sorkin's pawn tickets You heal 5", the words
  // build's cold look, 2026-12-09).
  if (set !== null) return `In the casebook: ${stop(set[2] ?? meaningOf(set[1]!, meanings))}`;
  return flagParts(line, meanings)
    .map((p) => ("text" in p ? p.text : p.meaning))
    .join("");
}
