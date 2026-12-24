// The stage as presented during a replay (shared/app/stage.ts), as a step fills (Her Mark 4b, K5; rules 175 and 184):
// the bystanders whose `until` is the step leave the picture on its `stepFilled`, and the step's line is said then and
// kept through a beat that opens with none of its own, as core's staging keeps it.

import { describe, expect, it } from "vitest";
import type { GameEvent, PersonId, StepKey } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { PresentedStage } from "../../src/shared/app/stage.ts";
import { stageOnEvent } from "../../src/shared/app/stage.ts";
import type { Said, Talk } from "../../src/encounter/said.ts";
import { SILENCE, readingTime, talk, turnsIn } from "../../src/encounter/said.ts";

const person = (who: string, at: number) => ({ who: who as PersonId, name: who, at });
const start: PresentedStage = {
  place: { plate: "bg/case/c", mirror: false, ways: [] } as unknown as PresentedStage["place"],
  people: [person("strikers", 0.86), person("rosa", 0.1)],
  waiting: [],
  tell: null,
  line: null,
  said: [],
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

// Regression (a whole run on Hard, 2026-12-22): three friends woke at once on the Incline, and only the last one's line
// could be read.
describe("several lines said at once", () => {
  const rosa = { by: "person" as const, person: "rosa" as PersonId };
  const lines = ["What day is it?", "There was nobody in it.", "If you print that, I'll kill you."];
  const woke = lines.reduce((s, says, i) => stageOnEvent(s, filled({ step: `name_${i}` as StepKey, line: { who: rosa, says } }), null, noir.content)!, start);
  /** What is in the picture at each look, `said` as it was heard then. */
  const watch = (looks: readonly (readonly [number, readonly Said[]])[]): (string | null)[] => {
    let t: Talk = SILENCE;
    return looks.map(([at, said]) => (t = talk(t, said, at)).on?.says ?? null);
  };
  const [a, b, c] = lines as [string, string, string];
  const second = readingTime(a), third = second + 1 + readingTime(b);

  it("are shown one after another, each for as long as it takes to read, and the last stays", () => {
    expect(woke.said.map((l) => l.says)).toEqual(lines);
    expect(watch([[0, woke.said.slice(0, 1)], [300, woke.said.slice(0, 2)], [600, woke.said], [second - 1, woke.said], [second + 1, woke.said], [third - 1, woke.said], [third + 1, woke.said], [99999, woke.said]])).toEqual([a, a, a, a, b, b, c, c]);
    // Nobody waits for the last one, so nothing is counted down.
    expect(turnsIn(talk(SILENCE, woke.said.slice(0, 1), 0), 0)).toBe(null);
  });

  it("are still said once you have gone on playing, and then the picture is quiet", () => {
    expect(watch([[0, woke.said], [500, []], [second + 1, []], [third + 1, []], [99999, []]])).toEqual([a, a, b, c, null]);
  });

  it("said alone, it goes with your next action", () => {
    expect(watch([[0, woke.said.slice(0, 1)], [100, []]])).toEqual([a, null]);
    expect(watch([[0, woke.said.slice(0, 1)], [100, woke.said.slice(1, 2)]])).toEqual([a, b]);
  });
});
