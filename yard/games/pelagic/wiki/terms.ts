// Pelagic's terms, at the place the wiki and the shell find a game's terms by path alone
// (packages/wiki/src/load-terms.ts `termsFileOf`). The gameplay lane writes them beside the rules they name
// (content/terms.ts: every rule word of the fall and the ink, and the fall's reading of its own data); this file
// hands them on unchanged, so there is one list (asks T4-terms, T4-terms-reading).
export { reading, terms } from "../content/terms.ts";
