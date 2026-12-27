// The end of an act while its storyteller is still on the way.
import { expect, it, vi } from "vitest";

/** The storyteller's own file, on a line that hangs: it neither comes nor fails. */
vi.mock("../comic/chapter/told.ts", () => new Promise(() => undefined));
vi.mock("../comic/reader.tsx", () => ({ comes: () => Promise.resolve(), Reader: () => null }));
const { actIsOver, actWaits, tellsAct } = await import("../comic/open.tsx");

// Regression (2026-12-27): where that file only came slowly the act did not end before it was here, and on a line that hung it never did.
it("holds nobody up for longer than a few seconds", async () => {
  vi.useFakeTimers();
  try {
    const goesOn = vi.fn(); actIsOver({} as Parameters<typeof actIsOver>[0]); expect(actWaits()).toBe(true);
    tellsAct(goesOn); await vi.advanceTimersByTimeAsync(2000); expect(goesOn, "it is given a moment").not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(5000); expect(goesOn).toHaveBeenCalledOnce();
  } finally { vi.useRealTimers(); }
});
