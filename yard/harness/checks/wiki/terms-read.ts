// What the wiki's checks of a game's terms share (the YARD kit's design 2.6): the game's registry, read from its terms
// file (packages/wiki/src/load-terms.ts) or given by a plant, and the one plain finding for a game that names none. The
// four checks hold what the registry says against the game: `wiki.term-unused` (a term no player text says),
// `wiki.rule-word` (a word that reads like a rule and is no term), `wiki.term-figures` (a term's numbers against what the
// engine's own words say) and `wiki.term-makers` (its makers against the engine's fights).
//
// None of them holds a stage: the registry is the wiki's, not the game's play. A game without a registry passes each
// with one finding, so a game made before the registry builds as it did.

import type { GameTerms } from "../../../packages/wiki/src/registry.ts";
import type { RoleReading } from "../../../packages/wiki/src/roles.ts";
import type { Check, Ctx, Fault, Verdict } from "../types.ts";

/** What a check of the terms is given beside the context: the terms (null for none), the game's reading of its ops and the game's title, where a plant gives them. */
export type TermsCtx = Ctx & { readonly terms?: GameTerms | null; readonly reading?: RoleReading; readonly title?: string };

/** The rows the four hold: the owner's keywords (LN473) and the wiki that says what the engine does (LN4001). */
export const KEYWORDED = "LN473";
export const TRUE_TO_ENGINE = "LN4001";

/** What every check of the terms does not hold. */
export const NOT_HELD = { stage: false, why: "the wiki's words, not the game's play" } as const;

/** The stages that read them: the wiki's (W1) and the finish's (F5), as `wiki.pages`. */
export const TERM_STAGES = ["W1", "F5"] as const;

/** The game's terms, its reading of its ops, its title and the file they are read from: a plant's, else the game's terms file. */
export async function termsFor(ctx: Ctx): Promise<{ readonly terms: GameTerms | null; readonly reading: RoleReading; readonly title: string | undefined; readonly file: string }> {
  const given = ctx as TermsCtx;
  const file = `games/${ctx.gameId}/wiki/terms.ts`;
  if (given.terms !== undefined) return { terms: given.terms, reading: given.reading ?? {}, title: given.title, file };
  const { readManifest } = await import("../../../packages/core/node/manifest.ts");
  const { loadTermsFile } = await import("../../../packages/wiki/src/load-terms.ts");
  const m = readManifest(ctx.gameId);
  const got = await loadTermsFile(m);
  return { terms: got?.terms ?? null, reading: got?.reading ?? {}, title: m.title, file };
}

/** A game that names no terms: one plain finding, and a pass (the design's 2.6: not a failed gate). */
export function noRegistry(check: Check, ctx: Ctx, file: string): Verdict {
  const f: Fault = {
    code: "wiki.no-registry",
    path: file,
    message: `the game names no terms: there is no ${file}, so no keyword has a page and nothing here is read`,
    row: KEYWORDED,
    fix: "copy the scaffold's yard/harness/scaffold/wiki/terms.ts to yard/games/<game>/wiki/terms.ts and state each of the game's terms in it",
  };
  return { check: check.id, state: "pass", examined: 0, stamp: ctx.stamp, faults: [f], evidence: f.message };
}

/** A verdict of faults found over `examined` things. */
export function verdictOf(check: Check, ctx: Ctx, faults: readonly Fault[], examined: number, evidence: string): Verdict {
  return { check: check.id, state: faults.length === 0 ? "pass" : "fail", examined, stamp: ctx.stamp, faults, evidence };
}

/** At most `n` of a list, with how many more. */
export function some(xs: readonly string[], n = 4): string {
  return xs.length <= n ? xs.join(", ") : `${xs.slice(0, n).join(", ")} and ${xs.length - n} more`;
}
