import { describe, expect, it } from "vitest";
import { dragOf, ordersIn, wentAndCame } from "./look.ts";
import { type Met, holds, linesOf, say } from "./touch-lines.ts";

const met = (kind: Met["kind"], on: string, more: Partial<Met> = {}): Met => ({ kind, on, card: true, gesture: "a press", what: `what ${on} did`, orders: [`press ${on}`], state: `state ${on}`, ...more });

describe("what touch says", () => {
  it("puts where nobody can play on first, and only that holds", () => {
    const lines = linesOf([met("control-dead", "Close"), met("press-spends", "Duck"), met("no-answer", "Sneak Peek")], "look");
    expect(lines.map((l) => l.kind)).toEqual(["no-answer", "press-spends", "control-dead"]);
    expect(lines.map(holds)).toEqual([true, false, false]);
    expect(say(lines[0]!)).toMatch(/^NOBODY CAN PLAY ON: Sneak Peek/);
  });

  it("says the same fault on several cards in one line, with the command that shows the first", () => {
    const [line, ...rest] = linesOf([met("press-dead", "Quick Step"), met("press-dead", "Brace"), met("press-dead", "Brace")], "pnpm yard look --game g");
    expect(rest).toEqual([]);
    expect(line!.on).toEqual(["Quick Step", "Brace"]);
    expect(line!.see).toBe('pnpm yard look --game g "state Quick Step" "press Quick Step"');
  });
});

describe("the orders look takes", () => {
  it("takes the words of one order loose, and several orders each in its quotes", () => {
    expect(ordersIn(["press", "End", "turn"])).toEqual(["press End turn"]);
    expect(ordersIn(["state Duck", "said"])).toEqual(["state Duck", "said"]);
    expect(ordersIn(["said"])).toEqual(["said"]);
  });

  it("splits a drag at its last to", () => {
    expect(dragOf("Back to Back to the Beast")).toEqual({ card: "Back to Back", place: "the Beast" });
    expect(dragOf("Duck")).toBeNull();
  });

  it("says which words an order brought and which went, two alike counted as two", () => {
    expect(wentAndCame(["22 / 22", "22 / 22", "UNDO"], ["22 / 22", "16 / 22", "UNDO"])).toBe("now: 16 / 22\ngone: 22 / 22");
    expect(wentAndCame(["UNDO"], ["UNDO"])).toBe("no words on the page changed");
  });
});
