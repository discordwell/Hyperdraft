// Every lead of every act has its board hook, one line of at most 12 words (screen R4,
// 2026-12-05: "a hook of at most twelve words in the game's voice"), and no hook
// names a lead the content lacks.

import { describe, expect, it } from "vitest";
import { content, leadHooks } from "../src/index.ts";

const allLeads = Object.values(content.leads);

const words = (t: string): number => t.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;

describe("lead hooks", () => {
  it("give every lead one line of at most 12 words", () => {
    for (const lead of allLeads) {
      const hook = leadHooks[lead.id];
      expect(hook, lead.id).toBeTypeOf("string");
      expect(words(hook!), `${lead.id}: ${hook}`).toBeLessThanOrEqual(12);
      expect(hook!.split(/[.!?](\s|$)/).filter((s) => s.trim() !== "").length, `${lead.id}: at most two sentences`).toBeLessThanOrEqual(2);
    }
  });

  it("name only leads the content has", () => {
    const ids = new Set(allLeads.map((l) => l.id as string));
    expect(Object.keys(leadHooks).filter((k) => !ids.has(k))).toEqual([]);
  });
});
