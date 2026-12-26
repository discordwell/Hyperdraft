// The last act's kit on screen (rules 189-193; Her Mark 4c, K4): the run bar's four slots from Act 3's day 1, the book's
// first, each piece's name under the pointer and none before Act 3; the Act 3 office's bare blotter carrying the pieces;
// a lead's find beside its pay on its card and its pin, gone the day the kit would not take it; the receipt's find, what
// it put out, or the refused find and its 15 gold. Rendered to markup in Node.

import { describe, expect, it } from "vitest";
import { free } from "../../src/run/hub/Margin.tsx";
import { s1 } from "../encounter/helpers.ts";

// Regression (a stranger with a phone, 2026-12-24): "These help in the last case, and you can carry four." came up in the
// middle of an empty stage, before the people of the last case were drawn and before its arrow.
describe("a note in a fight", () => {
  it("waits until its people stand there, and only there", () => {
    const now = { ...s1().store.getSnapshot(), mode: "run" as const, prologue: null, cutscene: null, seam: null, caseName: null, hook: false, drawer: null };
    expect(now.screen).toBe("encounter");
    expect(free(now, false)).toBe(false);
    expect(free(now, true)).toBe(true);
    expect(free({ ...now, screen: "board" }, false)).toBe(true);
  });
});
