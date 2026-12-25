// The Beast on the title sees that somebody is there (2026-12-23, as asked): he looks into the lens and never after the
// pointer, at once as it first moves and then now and then; his hand goes out at the wheel; pressed, he rears up with his
// horn. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/sees.test.tsx

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { watchSomebody } from "../../../../packages/shell/src/cinema/sight.ts";

describe("somebody at the page", () => {
  class Part extends EventTarget {}
  let page = new Part();
  const comes = vi.fn(), press = vi.fn(), stirs = vi.fn();
  const send = (type: string, x: number, y: number): void => { page.dispatchEvent(Object.assign(new Event(type), { clientX: x, clientY: y, button: 0 })); };
  beforeEach(() => { page = new Part(); vi.stubGlobal("Element", Part); vi.stubGlobal("window", page); });
  afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); });

  it("is seen by the first tap on a phone, and each press says what it is on until the page is left", () => {
    const leave = watchSomebody({ comes, press });
    send("pointerdown", 40, 60);
    expect(comes).toHaveBeenCalledTimes(1);
    expect(press).toHaveBeenCalledWith(40, 60, page);
    leave();
    send("pointerdown", 1, 1);
    expect(press).toHaveBeenCalledTimes(1);
  });
});
