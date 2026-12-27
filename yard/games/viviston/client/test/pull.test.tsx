// What was taken on a page of hands (`look/pull.ts`).
import { afterEach, expect, it, vi } from "vitest";
import { WAITS } from "../../../../packages/shell/src/app/turn.ts";
import { rests } from "../../look/pull.ts";

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

// Regression (2026-12-24): on a slow line the hand somebody had taken, and all it had sent away, stood there again as if nobody had pressed, up to four seconds before the next page came.
it("stays taken for as long as the page waits for the next one", () => {
  const marks = new Set<string>([WAITS]), free = vi.fn();
  vi.useFakeTimers(); vi.stubGlobal("document", { documentElement: { hasAttribute: (name: string) => marks.has(name) } });
  rests(2000, free);
  vi.advanceTimersByTime(5000); expect(free).not.toHaveBeenCalled();
  marks.clear(); vi.advanceTimersByTime(1000); expect(free, "the next one is only just coming").not.toHaveBeenCalled();
  vi.advanceTimersByTime(1000); expect(free).toHaveBeenCalledOnce();
});
