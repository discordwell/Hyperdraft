// The wiki's answers about what the page itself does (wiki/questions.ts), what UNDO takes back and what a page that was
// shut opens on, played on the page's own engine. The proofs are test/questions/page.ts; that each question has one is asked
// with all the others, in test/wiki-questions.test.ts.

import { expect, it } from "vitest";
import { saysOf } from "../../test/helpers/proof.ts";
import type { PageEngine } from "../../test/questions/page.ts";
import { PROOFS } from "../../test/questions/page.ts";
import { QUESTIONS } from "../../wiki/questions.ts";
import { engine } from "../engine.tsx";

it.each(Object.values(QUESTIONS).flat().filter(({ id }) => PROOFS[id] !== undefined))("$id: $q $a", { timeout: 240_000 }, ({ id, a }) => {
  expect(PROOFS[id]!.says, "the way the answer goes").toBe(saysOf(a));
  PROOFS[id]!.run(a, engine as unknown as PageEngine);
});
