/**
 * What the wiki's search finds: the search of the page itself (`resultsOf` in yardkit's frame, `src/wiki/kit/`), asked without a page.
 * Out of stdin a line for each game, `{"entries": …, "asks": ["how do i win", …]}`; into stdout a line for each, for every question
 * what is found, in the order it stands on the page: the id of a question, or the address of an entry (`t:taunt`).
 *
 * `tests/wiki/test_what_a_wiki_answers.py` holds the wikis of all twelve games against what people ask them.
 */
import { build } from 'esbuild';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const KIT = join(dirname(fileURLToPath(import.meta.url)), 'src/wiki/kit');
const { outputFiles: [made] } = await build({
  stdin: {
    contents: `export { resultsOf } from './shell/src/wiki/frame/Found.tsx'; export { madeOf } from './shell/src/wiki/frame/made.ts'; export { ALL_SEEN, readEntries } from '../entries.ts';`,
    resolveDir: KIT,
  },
  alias: { '@kit': KIT }, bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'error', external: ['react', 'react-dom'],
});
const search = { exports: {} };
// Hundreds of questions are asked of one wiki here: what a word is without its ending, and how much it tells, is worked out once. That
// takes a third off, and the kit's own text stays as it is.
const ONCE = `
{ const slow = stem, by = new Map(); stem = (w) => { let s = by.get(w); if (s === undefined) by.set(w, s = slow(w)); return s; }; }
{ const slow = tellsOf, by = new WeakMap(); tellsOf = (index, w) => { let m = by.get(index); if (m === undefined) by.set(index, m = new Map()); let n = m.get(w); if (n === undefined) m.set(w, n = slow(index, w)); return n; }; }
`;
new Function('module', 'exports', 'require', made.text + ONCE)(search, search.exports, createRequire(import.meta.url));
const { ALL_SEEN, madeOf, readEntries, resultsOf } = search.exports;

for (const line of readFileSync(0, 'utf8').split('\n').filter(Boolean)) {
  const { entries, asks } = JSON.parse(line), w = madeOf(readEntries(entries));
  console.log(JSON.stringify(asks.map((q) => (resultsOf(w, q, ALL_SEEN, new Set())?.order ?? []).map((r) => r.ask?.id ?? r.to))));
}
