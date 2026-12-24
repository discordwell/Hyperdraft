// The look (2026-12-12): a lost run's account drew four day tiles black (A Wedding Band, The Cook Won't Go Down, Mr.
// Ashworth's Letter, The Brakeman's Tab). The journal names a case by the title of the lead followed to it, and the tile
// looked its picture up by the case's own name, which those leads' titles are not.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { caseOfDay } from "../../src/run/Statement.tsx";

describe("every day of the run's account finds its case's picture", () => {
  it("the four tiles the look found black name their cases", () => {
    for (const title of ["A Wedding Band", "The Cook Won't Go Down", "Mr. Ashworth's Letter", "The Brakeman's Tab"]) {
      expect(caseOfDay(noir.content, title), title).not.toBeNull();
    }
  });

  it("every lead's title and every case's name finds a case", () => {
    const missing = [...Object.values(noir.content.leads).map((l) => l.title), ...Object.values(noir.content.cases).map((c) => c.name)].filter((n) => caseOfDay(noir.content, n) === null);
    expect(missing).toEqual([]);
  });
});
