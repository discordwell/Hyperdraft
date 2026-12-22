// wiki.term-unused (the YARD kit's design 2.6; row LN473): a term the registry holds that no player text says is a
// finding. Player text is everything the engine renders for a player (packages/wiki/src/said.ts `playerSaid`: each card
// at every tier, each trophy, each foe's moves, each status's note, each module rule, the content's told lines) and every
// other term's popout and page; a status's own note is no use of it. A status counts as said when something makes it,
// since its chip then shows its name; a status row the game did not write, which nothing makes and nothing says, is a
// row of the status table nobody meets: listed in the evidence, never a fault.

import type { Game } from "../../../packages/core/src/index.ts";
import type { GameTerms } from "../../../packages/wiki/src/registry.ts";
import type { Check, Fault, Verdict } from "../types.ts";
import { KEYWORDED, WIKI_WORDS, TERM_STAGES, noRegistry, some, termsFor, verdictOf } from "./terms-read.ts";

/** The terms no player text says, as faults; the status rows nobody meets; how many terms were read. */
export async function unusedTerms(game: Game, terms: GameTerms, file: string, title?: string): Promise<{ readonly faults: Fault[]; readonly quiet: string[]; readonly examined: number }> {
  const { compileTerms } = await import("../../../packages/wiki/src/registry.ts");
  const { termsOf } = await import("../../../packages/wiki/src/game-terms.ts");
  const { rolesOf } = await import("../../../packages/wiki/src/roles.ts");
  const { termsSaid } = await import("../../../packages/wiki/src/said.ts");
  const all = termsOf(game, terms);
  const c = compileTerms(all, title);
  const used = termsSaid(game, all, title);
  const core = rolesOf(game);
  const own = new Set(terms.terms.map((t) => t.id));
  const faults: Fault[] = [];
  const quiet: string[] = [];
  for (const t of c.terms) {
    if (used.has(t.id)) continue;
    if (t.kind === "status" && (t.makes.length > 0 || core.makes(t.id).length > 0)) continue;
    if (t.kind === "status" && !own.has(t.id)) {
      quiet.push(t.name);
      continue;
    }
    const forms = (t.forms ?? [t.name]).map((f) => JSON.stringify(f)).join(", ");
    faults.push({
      code: "wiki.term-unused",
      path: `${file}#${t.id}`,
      message: `${t.name} is a term no player text says: no card at any tier, trophy, foe, status, rule or other term's words use ${forms}`,
      row: KEYWORDED,
      fix: "give it the forms the game's words use, or take it out of the terms; a word nothing says has no keyword to open its page",
    });
  }
  return { faults, quiet, examined: c.terms.length };
}

const check: Check = {
  id: "wiki.term-unused",
  rows: [KEYWORDED],
  level: "data",
  cls: "gate",
  side: WIKI_WORDS,
  stages: [...TERM_STAGES],
  plants: ["wiki.term-unsaid"],
  needs: "every term in the game's terms (`yard/games/<game>/wiki/terms.ts`, from the scaffold's `yard/harness/scaffold/wiki/terms.ts`) is a word the game's own text says, in one of its forms.",
  async run(game, ctx): Promise<Verdict> {
    const { terms, title, file } = await termsFor(ctx);
    if (terms === null) return noRegistry(check, ctx, file);
    const r = await unusedTerms(game, terms, file, title);
    return verdictOf(check, ctx, r.faults, r.examined, `${r.examined} terms read against every card at every tier, trophy, foe, status, rule and term line; ${r.faults.length === 0 ? "each is said" : `${r.faults.length} said nowhere`}${r.quiet.length > 0 ? `; status rows nothing makes or says, left alone: ${some(r.quiet)}` : ""}`);
  },
};

export default check;
