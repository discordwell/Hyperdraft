// The look (2026-12-12): a lost run's account drew four day tiles black (A Wedding Band, The Cook Won't Go Down, Mr.
// Ashworth's Letter, The Brakeman's Tab). The journal names a case by the title of the lead followed to it, and the tile
// looked its picture up by the case's own name, which those leads' titles are not.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { caseOfDay } from "../../src/run/last-case.ts";
import { assets, render } from "../encounter/helpers.ts";
import { lose } from "../shared/ends.ts";
import { testStore } from "../shared/store-runs.ts";

describe("every day of the run's account finds its case's picture", () => {

  it("every lead's title and every case's name finds a case", () => {
    const missing = [...Object.values(noir.content.leads).map((l) => l.title), ...Object.values(noir.content.cases).map((c) => c.name)].filter((n) => caseOfDay(noir.content, n) === null);
    expect(missing).toEqual([]);
  });

  it("and the page of a lost run shows where it ended", async () => {
    await assets();
    const p = testStore();
    p.store.startRun("hard");
    lose(p);
    const place = /<span class="end-place"[^>]*>(.*?)<\/span>/s.exec(render(p.store))?.[1];
    expect(place).toMatch(/<img|url\(/);
  });
});
