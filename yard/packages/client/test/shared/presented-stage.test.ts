// The stage as presented during a replay (shared/app/stage.ts), as a step fills (Her Mark 4b, K5; rules 175 and 184):
// the bystanders whose `until` is the step leave the picture on its `stepFilled`, and the step's line is said then and
// kept through a beat that opens with none of its own, as core's staging keeps it.

import { describe, expect, it } from "vitest";
import type { GameEvent, PersonId, StepKey } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { PresentedStage } from "../../src/shared/app/stage.ts";
import { stageOnEvent } from "../../src/shared/app/stage.ts";

const person = (who: string, at: number) => ({ who: who as PersonId, name: who, at });
const start: PresentedStage = {
  place: { plate: "bg/case/c", mirror: false, ways: [] } as unknown as PresentedStage["place"],
  people: [person("strikers", 0.86), person("rosa", 0.1)],
  waiting: [],
  tell: null,
  line: null,
};
const filled = (e: Omit<Extract<GameEvent, { e: "stepFilled" }>, "e" | "optional">): GameEvent => ({ e: "stepFilled", optional: false, ...e });

describe("the presented stage as a step fills", () => {
  it("takes out the bystanders who leave as the step fills, and nobody else", () => {
    const s = stageOnEvent(start, filled({ step: "get_the_men_out" as StepKey, leaves: ["strikers" as PersonId] }), null, noir.content)!;
    expect(s.people.map((p) => p.who)).toEqual(["rosa"]);
    // A step with nobody leaving keeps everyone.
    expect(stageOnEvent(start, filled({ step: "other" as StepKey }), null, noir.content)!.people).toEqual(start.people);
  });

  it("says the step's line as it fills, and a beat opening with no line of its own keeps it", () => {
    const line = { who: { by: "person" as const, person: "rosa" as PersonId }, says: "Words." };
    const s = stageOnEvent(start, filled({ step: "the_mens_debts" as StepKey, line }), null, noir.content)!;
    expect(s.line).toEqual({ who: line.who, name: noir.content.people["rosa" as PersonId]?.name ?? "rosa", says: "Words." });
    const opened = stageOnEvent(s, { e: "beatOpened", beat: 2, augie: "x" as StepKey, place: null, people: null, line: null }, null, noir.content)!;
    expect(opened.line?.says).toBe("Words.");
  });
});
