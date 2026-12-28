// What a game's client carries of its terms (packages/wiki/src/registry.ts `GameTerms`): the words a sentence is marked
// by and a tooltip says. A term's page, what makes and reads it, the questions and the words a player brings for a page
// are the wiki's, and the build writes those beside the page (wiki/ask.json, bin/build.ts `writeShellAsk`), read behind
// the title: in the page's first script they were 20 KB of the owner's line and every tooltip did without them
// (2026-12-22). Only in a build: the dev server and Node, where no file stands beside the page, read the game's terms whole.

import { dirname, resolve } from "node:path";
import type { Plugin } from "vite";
import type { GameTerms } from "../../wiki/src/registry.ts";

/** A game's terms as its client carries them: each term's page and roles left out, and what only the ask box reads. */
export const wordsOf = (t: GameTerms): GameTerms => ({
  game: t.game,
  ...(t.names === undefined ? {} : { names: t.names }),
  ...(t.kinds === undefined ? {} : { kinds: t.kinds }),
  ...(t.goes === undefined ? {} : { goes: t.goes }),
  ...(t.foes === undefined ? {} : { foes: t.foes }),
  terms: t.terms.map((x) => ({ ...x, page: [], rules: [], makes: [], reads: [] })),
});

/** The module a game's terms are in: its file, what it exports, and its terms. */
export type TermsModule = { readonly file: string; readonly exports: readonly string[]; readonly terms: GameTerms };

const LIGHT = "\0yard-terms";

/**
 * In a build, every import of the game's terms gets their words alone. Whatever else the module exports is the game's own,
 * and comes with the module only where something takes it.
 */
export function yardTerms(file: string | null, read: () => Promise<TermsModule>): Plugin {
  return {
    name: "yard-terms",
    enforce: "pre",
    apply: "build",
    resolveId: (id, importer) => {
      if (file === null || importer === undefined) return null;
      if (importer === LIGHT) return { id: file, moduleSideEffects: false };
      return id.startsWith(".") && resolve(dirname(importer), id) === file ? LIGHT : null;
    },
    load: async (id) => {
      if (id !== LIGHT) return null;
      const m = await read();
      const rest = m.exports.filter((n) => n !== "terms");
      return `export const terms = ${JSON.stringify(wordsOf(m.terms))};\n${rest.length === 0 ? "" : `export { ${rest.join(", ")} } from ${JSON.stringify(m.file)};\n`}`;
    },
  };
}
