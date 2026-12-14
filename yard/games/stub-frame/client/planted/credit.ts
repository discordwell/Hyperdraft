// A source the credits check's fixtures name (harness/test/credits-check.test.ts, the plant page.credit-missing): one
// line of a planted bible's `credits/` strings, as a game's story stage writes it, and the page it names.
export const LINE = '"SCP-0000" ("A Fixture") by an author, from the SCP Wiki, page scp-0000, licensed under CC BY-SA 3.0. A boss is based on it.';
export const PAGE = "https://example.org/scp-0000";
/** What a share-alike credit adds, as protocol creditOf says it (the HV check, not held 2). */
export const SHARED = "What the game makes from it is shared under the same licence.";
export const CREDITED = [{ title: "Story", lines: [{ line: `${LINE} ${SHARED}`, page: PAGE }] }];
/** The line credited as the bible writes it, with no word that what is made from it is shared alike. */
export const UNSHARED = [{ title: "Story", lines: [{ line: LINE, page: PAGE }] }];
