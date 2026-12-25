// The words unit's tests (T7 r10, 2026-12-15; round 1's, at the tag beast-v0.5, less the pen): the run's introduction,
// the words the client hands the shell (index.tsx `words`) and its credits, held to docs/yard/harness/WORDS.md, the
// game's voice page, the send-up's lines (LN12, B5.26) and the cage's own rules and numbers.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/words.test.tsx
import { describe, expect, it } from "vitest";
import { shareAlike } from "../../../../packages/protocol/src/credits.ts";
import { creditsMarkup } from "../../../../packages/shell/node/credits-page.tsx";
import { story } from "../../bible/story.ts";
import client, { words } from "../index.tsx";
import { SHARED } from "../credits.ts";

/** A page's words as the credits check reads them: tags dropped, entities said, one space between words. */
const textOf = (html: string): string =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

describe("the credits", () => {
  const credited = (story.strings ?? []).filter((s) => s.path.startsWith("credits/"));
  const shown = creditsMarkup(client as never);
  const lines = [...shown.page.matchAll(/<p[^>]*data-credit[^>]*>([\s\S]*?)<\/p>/g)].map((m) => ({ text: textOf(m[1]!), html: m[1]! }));

  // LN356 (the HV check: a client that copied the bible's line as written said nothing of sharing alike).
  it("says on a share-alike source's own line that what the game makes from it is shared under the same licence", () => {
    for (const s of credited.filter((x) => shareAlike(x.text))) expect([s.path, lines.some((l) => l.text.includes(s.text) && l.text.includes(SHARED))]).toEqual([s.path, true]);
  });
});

