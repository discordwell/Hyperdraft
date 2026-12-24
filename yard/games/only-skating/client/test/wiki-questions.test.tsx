// The wiki's answers about what the page itself does (wiki/questions.ts), what UNDO takes back and what a page that was
// shut opens on, played on the page's own engine. The proofs are test/questions/page.ts; that each question has one is asked
// with all the others, in test/wiki-questions.test.ts.
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/wiki-questions.test.tsx

import { describe, expect, it } from "vitest";
import { saysOf } from "../../test/helpers/proof.ts";
import type { PageEngine } from "../../test/questions/page.ts";
import { PROOFS } from "../../test/questions/page.ts";
import { QUESTIONS } from "../../wiki/questions.ts";
import { engine } from "../engine.tsx";

describe("the questions about the page, each answer played on its own engine", () => {
  for (const { id, q, a } of Object.values(QUESTIONS).flat()) {
    const proof = PROOFS[id];
    if (proof === undefined) continue;
    it(`${id}: ${q} ${a}`, { timeout: 240_000 }, () => {
      expect(proof.says, "the way the answer goes").toBe(saysOf(a));
      expect.hasAssertions();
      proof.run(a, engine as unknown as PageEngine);
    });
  }
});
