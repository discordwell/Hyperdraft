// The in-game wiki fixture's wiki module (packages/wiki/bin/which-game.ts `wikiFrom`): its wiki on what the scaffold's
// pack declares, with its terms (./terms.ts) and nothing a person writes. Its manifest names it, so the fixture is a game
// the shell draws whose manifest names a wiki, which the shelf builds beside its page (harness/test/shelf-build.test.ts).
// `wikiData` is an empty PackWikiData (packages/wiki/src/pack.ts), not typed as one: this folder is in the fixture
// client's TypeScript project (../client/tsconfig.json), which has no Node types, and pack.ts reaches Node's modules.
// Where YARD_BENCH_REFUSED is "wiki" its pages cannot be made: they alone read its people.

const { process } = globalThis as { readonly process?: { readonly env: Readonly<Record<string, string | undefined>> } };

export const wikiData = {
  get people(): readonly never[] {
    if (process?.env["YARD_BENCH_REFUSED"] === "wiki") throw new Error("the bench's wiki cannot be made");
    return [];
  },
};
