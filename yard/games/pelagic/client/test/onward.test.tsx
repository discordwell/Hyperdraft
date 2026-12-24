// She swims on from one water of the lesson into the next (board/onward.ts, slides.ts, live.ts `quiet`): nothing is written
// before those who come are there, any press has it all there at once, and of the water she left nothing stays. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/onward.test.tsx

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Board } from "../board/board.ts";
import { boardOf } from "../board/board.ts";
import { figuresNow } from "../board/draw.ts";
import { live } from "../board/live.ts";
import { measureOf } from "../board/measure.ts";
import type { Onward } from "../board/onward.ts";
import { slide } from "../board/slides.ts";
import { waters } from "../lesson/waters.ts";
import { DESK, modelOf } from "./told.ts";
import { layoutFor } from "../table.tsx";

const model = (over: string) => modelOf(waters().find((w) => w.over === over)!.state.from!);
const u = measureOf(layoutFor(model("Strike"), DESK)!.stage, false);
const board = (over: string): Board => boardOf(model(over))!;
const show = (b: Board, atOnce = false): void => live.show(b, u, () => true, (_, place) => place, atOnce);
/** So many seconds of the stage's, a frame at a time. */
const runs = (secs: number): void => {
  for (let t = 0; t < secs; t += 0.016) {
    live.scene!.step(0.016);
    live.ride();
  }
};
const off = (): readonly string[] => [...live.scene!.actors.values()].filter((a) => a.x - a.w / 2 > u.W).map((a) => a.id);

describe("the way on", () => {
  let win: EventTarget;
  beforeEach(() => vi.stubGlobal("window", (win = new EventTarget())));
  afterEach(() => {
    live.leave();
    vi.unstubAllGlobals();
  });
  const from = (a: string, b: string, atOnce = false): void => {
    show(board(a));
    runs(0.5);
    live.onward();
    show(board(b), atOnce);
  };

  it("has the next of the hunt swim in, and writes nothing till they are there", () => {
    from("Strike", "Guard");
    expect({ off: off(), quiet: live.quiet(), swims: live.swims() }).toEqual({ off: ["e11", "e2"], quiet: true, swims: "on" });
    expect(figuresNow(live.scene!).map((f) => f.id)).toContain("e1");
    runs(1.4);
    expect({ off: off(), quiet: live.quiet(), placed: live.scene!.placed() }).toEqual({ off: [], quiet: false, placed: true });
  });

  it("leaves nothing of the water before", () => {
    from("Strike", "Guard");
    runs(1.4);
    expect(live.scene!.way).toBeNull();
    expect(figuresNow(live.scene!).map((f) => f.id).sort()).toEqual(["e11", "e2", "f1", "hero"]);
  });

  it.each(["pointerdown", "keydown"])("writes it all at once at a press: %s", (press) => {
    from("Strike", "Guard");
    runs(0.2);
    win.dispatchEvent(new Event(press));
    expect({ quiet: live.quiet(), swims: live.swims() }).toEqual({ quiet: false, swims: "up" });
    live.take(1, null, { touch: false, stuck: false });
    expect(live.scene!.hand?.id).toBe(1);
  });

  it("is not shown to one who asked for no replays", () => {
    from("Strike", "Guard", true);
    expect({ off: off(), quiet: live.quiet(), way: live.scene!.way }).toEqual({ off: [], quiet: false, way: null });
  });

  it("has more of the hunt come into the water she is in, whose board waits for them", () => {
    show(board("Cards"));
    runs(0.5);
    const { scene } = live;
    live.more();
    show(board("Ink"));
    expect({ same: live.scene === scene, off: off(), quiet: live.quiet(), swims: live.swims() }).toEqual({ same: true, off: ["e4", "e5", "e6", "e7"], quiet: true, swims: null });
    runs(1);
    expect({ off: off(), quiet: live.quiet() }).toEqual({ off: [], quiet: false });
  });
});

describe("what goes by under her", () => {
  it("is one picture and its other side, and only one of them stays", () => {
    const page: unknown[] = [];
    const element = () => {
      const el = { style: { transform: "", clipPath: "" }, clientWidth: 1000, after: (x: unknown) => page.push(x), remove: () => void page.splice(page.indexOf(el), 1) };
      return el;
    };
    const sand = element();
    const s = slide(() => sand as unknown as HTMLElement, () => element() as unknown as HTMLElement);
    const ends: string[] = [];
    for (const way of [{}, {}] as Onward[]) {
      s.to(way, 0);
      expect(page).toHaveLength(1);
      s.to(way, 0.5);
      s.to(null, 1);
      expect({ page, clip: sand.style.clipPath }).toEqual({ page: [], clip: "" });
      ends.push(sand.style.transform);
    }
    expect(ends).toEqual(["scaleX(-1)", ""]);
  });
});
