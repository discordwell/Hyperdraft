// Every lead's line names a lead the content has. The words build (BUILD-WORDS W1, 2026-12-09) retired the per-line
// limits (12 words, two sentences): WORDS.md rule 6 budgets a screen, not a sentence, and a card may have no line at
// all, its title saying it (Big Sal's calling card). Who says each line is story.test.ts's ("the speakers").

import { describe, expect, it } from "vitest";
import { content, leadHooks } from "../src/index.ts";

const allLeads = Object.values(content.leads);

describe("lead hooks", () => {
  it("are one line each, a string", () => {
    for (const [lead, hook] of Object.entries(leadHooks)) expect(hook, lead).toBeTypeOf("string");
  });

  it("name only leads the content has", () => {
    const ids = new Set(allLeads.map((l) => l.id as string));
    expect(Object.keys(leadHooks).filter((k) => !ids.has(k))).toEqual([]);
  });
});
