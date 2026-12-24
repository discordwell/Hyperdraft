// Where an address leads whose page another entry tells now (src/made/moved.ts).

import { describe, expect, it } from "vitest";
import { movedPages, ruledPages } from "../src/made/moved.ts";

describe("an address that has moved", () => {
  it("leads a page of the game's own to the entry with its name, and to the one with its id before others", () => {
    const among = [{ to: "t:yard", name: "the Dead Yard" }, { to: "v:wreck", name: "The Wreck" }, { to: "s:wreck-2", name: "Wreck" }] as const;
    expect([...movedPages([{ id: "a1-yard", title: "Dead Yard" }, { id: "wreck-2", title: "The Wreck" }, { id: "x", title: "Nowhere" }], among)]).toEqual([["u:a1-yard", "t:yard"], ["u:wreck-2", "s:wreck-2"]]);
  });

  // Regression (2026-12-24): a sign that says "Hits a carriage" led to the page a rule once had, and to nothing.
  it("leads a rule to the word it is about, the one with the fewest rules", () => {
    const words = [{ id: "carriage", rules: ["cars", "sit-out", "car-hit"] }, { id: "block", rules: ["car-hit"] }, { id: "pass", rules: ["cars", "run"] }];
    expect(Object.fromEntries(ruledPages(words))).toEqual({ "u:car-hit": "t:block", "u:cars": "t:pass", "u:run": "t:pass", "u:sit-out": "t:carriage" });
  });
});
