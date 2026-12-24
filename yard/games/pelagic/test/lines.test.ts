// Every line of every card and keepsake reads: a line that names what the engine does not know is a fault of the pack.

import { describe, expect, it } from "vitest";
import { NAMED_CARDS } from "../content/cards.ts";
import { NAMED_KEEPSAKES } from "../content/keepsakes.ts";
import { lineFaults, lineOf } from "../mechanics/fall/lines.ts";

describe("lines", () => {
  it("reads every line of every card and keepsake", () => {
    const rules = [
      ...Object.entries(NAMED_CARDS).flatMap(([key, c]) => c.data.faces.flatMap((f) => f.rule.map((r) => [key, r] as const))),
      ...Object.entries(NAMED_KEEPSAKES).flatMap(([key, k]) => (k.data.fall?.rule ?? []).map((r) => [key, r] as const)),
    ];
    expect(rules.length).toBeGreaterThan(300);
    expect(rules.flatMap(([key, r]) => lineFaults(r).map((f) => `${key}: ${r}: ${f}`))).toEqual([]);
  });
  it("says what is wrong with one that does not read", () => {
    expect(lineFaults("joins: dance(me)")).toEqual(['"dance" is no verb']);
    expect(lineFaults("joins: drop(moon)")).toEqual(['"moon" is no name a line can read']);
    expect(lineFaults("wakes: drop(1)")).toEqual(['"wakes" is nothing a line waits for']);
    expect(lineFaults("joins: drop()")).toHaveLength(1);
  });
  it("tells where, when, whom and how often a line listens", () => {
    expect(lineOf("anywhere sinks yours if n%4==0: joinfree(me,n)")).toMatchObject({ where: "anywhere", when: "sinks", whom: "yours", once: null });
    expect(lineOf("keep: joins yours: hit(hunter,1)")).toMatchObject({ where: "keep", when: "joins", whom: "yours" });
    expect(lineOf("hurts yours if n>=6 and it is hunter once: draw(2)")).toMatchObject({ when: "hurts", whom: "yours", once: "once" });
    expect(lineOf("keep: smoker=1")).toMatchObject({ where: "keep", when: "static", name: "smoker" });
  });
});
