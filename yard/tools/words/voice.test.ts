// The words check's own tests: each fault planted in a string is caught, and the table as decided passes.
//   pnpm exec vitest run --config tools/words/vitest.config.ts   (from yard/)

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { Row } from "./rows.ts";
import type { Said } from "./voice.ts";
import { faults } from "./voice.ts";

const said = (text: string, over: Partial<Said> = {}): Said => ({ key: "leadHooks[a2_4_the_hill_account]", text, act: 2, kind: "lead card", ...over });

describe("the words check", () => {
  it("catches the line the standard exists to stop", () => {
    expect(faults(said("Read me this carbon. Bring my Dot home.", { key: "noirStory.intro[1].line", act: 1, kind: "intro panel" }))).toHaveLength(1);
  });

  it.each(["Rule 7: close the case before this fills.", "Close the case before this fills (rule 181).", "Close the case, per ruling 18.", "Close the case (W12).", "Close the case (F7).", "Close the case (§7.2).", "Close the case (BRIEF 5.4).", "Close the case (5.21)."])(
    "catches a rule number: %s",
    (text) => {
      expect(faults(said(text)).join(" ")).toContain("a rule number");
    },
  );

  it("catches a 60-word speech on a lead card", () => {
    const long = Array.from({ length: 60 }, (_, i) => (i % 9 === 8 ? "Friday." : "silver")).join(" ");
    expect(faults(said(long)).join(" ")).toContain("60 words");
  });

  it("passes the lines and labels the game now shows", () => {
    for (const s of [
      said("My Stanley hasn't been home in nine days, Mr. Sloane. He's a good boy. Then I saw him at the fish market, holding another man's wallet.", { act: 1 }),
      said("Witness: A. Sloane, Fourth Pct.", { key: "new:intro-panel-4:witness", kind: null, act: 1 }),
      said("HALE COLLIERY · NO. 9", { key: "new:act2-open-panel-3:headframe", kind: null }),
      said("A drink costs $1.50.", { kind: "case line" }),
      said("{place}. You heal {heal} HP.", { key: "yard/packages/client/src/run/hub/dayoff.tsx:74", kind: "notice", act: null }),
    ])
      expect(faults(s)).toEqual([]);
  });

  // The owner, 2026-12-09: "Period talk is fine, BTW." A name keeps its period word, and so does a line.
  it.each([
    ["Yard Bull", "enemy name", 1],
    ["the dry squad dick", "enemy name", 2],
    ["Torpedo", "enemy name", 2],
    ["Not a bull", "step name", 1],
    ["Off his bindle", "step name", 3],
    ["Dips on the Trolley", "case card", 1],
    ["Telephone Slug", "relic name", null],
    ["Sneaky Pete", "card name", null],
    ["A yard bull's got a drifter against a boxcar at the yards. The drifter says he knew you on the force.", "lead card", 1],
  ] as const)("passes a period word: %s", (text, kind, act) => {
    expect(faults(said(text, { kind, act }))).toEqual([]);
  });

  // Regression (check A, 2026-12-09): "THE FENCE" planted back on the calendar's label passed every check.
  it.each([
    ["THE FENCE", "label", "yard/packages/client/src/run/account.ts:34"],
    ["No relics yet. A case can pay one, and the Fence sells them.", "notice", "yard/packages/client/src/run/drawers/Drawers.tsx:77"],
    ["SPOT THE DIPS", "button", "yard/packages/client/src/run/LeadCard.tsx:1"],
  ] as const)("catches a period word in the game's own words: %s", (text, kind, key) => {
    expect(faults(said(text, { key, kind, act: null })).join(" ")).toContain("a period word in the game's own words");
  });

  it("keeps a period word in a mouth and a name off that list", () => {
    expect(faults(said("She give me the scarf, honest. She picked the Ragman's book of debts right off his wrist, and now every fence in town is after it.", { kind: "case close", act: 1 }))).toEqual([]);
    expect(faults(said("SHOP", { key: "yard/packages/client/src/run/account.ts:34", kind: "label", act: null }))).toEqual([]);
  });

  it("keeps the act a name belongs to: the Alderman in Act 3 only", () => {
    expect(faults(said("Defeat Alderman Ashworth", { kind: "step name", act: 3 }))).toEqual([]);
    expect(faults(said("Defeat Alderman Ashworth", { kind: "step name", act: 1 }))).toHaveLength(1);
  });

  it("passes words.json as decided", () => {
    const dir = fileURLToPath(new URL("../../../docs/yard/noir/words/", import.meta.url));
    const census = new Map((JSON.parse(readFileSync(`${dir}census.json`, "utf8")) as { rows: Row[] }).rows.map((r) => [r.key, r]));
    const table = (JSON.parse(readFileSync(`${dir}words.json`, "utf8")) as { entries: { key: string; new: string | null; section: string }[] }).entries;
    const found = table.flatMap((e) => {
      if (e.new === null) return [];
      const row = census.get(e.key);
      const act = row?.act ?? (e.section === "act1" ? 1 : e.section === "act2" ? 2 : e.section === "act3" ? 3 : null);
      return faults({ key: e.key, text: e.new, act, kind: row?.kind ?? null }).map((f) => `${e.key}: ${f}`);
    });
    expect(found).toEqual([]);
  });
});
