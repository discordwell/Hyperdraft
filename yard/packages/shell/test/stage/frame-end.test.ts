// One picture a frame (stage/frame-end.ts), on a clock moved by hand: a stage's own round of the clock, the cues of a
// replay and the page's own writing all ask for the frame's picture.

import { describe, expect, it } from "vitest";
import { ManualClock } from "../../src/stage/clock.ts";
import { frameEnd } from "../../src/stage/frame-end.ts";

/** The frame is over: everything queued at its end has run. */
const over = () => new Promise((done) => setTimeout(done));

describe("a stage's picture at the frame's end", () => {
  // Regression (the kit, 2026-12-22): a frame on which a blow landed drew three pictures, and the press that ends a foe's turn 37.
  it("is drawn once, with all that asked for it in it: the stage's round, every cue, and what the page writes after", async () => {
    const clock = new ManualClock();
    const pictures: string[] = [];
    const told: string[] = [];
    const end = frameEnd(() => pictures.push(told.join(" ")));
    clock.loop(() => {
      told.push("round");
      end.ask();
      return true;
    });
    clock.loop(() => {
      for (const cue of ["blow", "number", "fall"]) {
        told.push(cue);
        end.ask();
      }
      // As React writes a store's change outside its own events: in a task at the frame's end, which draws at once.
      queueMicrotask(() => {
        told.push("page");
        end.drew();
        pictures.push(told.join(" "));
      });
      return true;
    });
    clock.advance(16);
    expect(pictures).toEqual([]);
    await over();
    expect(pictures).toEqual(["round blow number fall page"]);
    clock.advance(16);
    await over();
    expect(pictures).toHaveLength(2);
  });

  it("comes by itself where the page writes nothing, and never where nobody asked", async () => {
    let drawn = 0;
    const end = frameEnd(() => drawn++);
    await over();
    expect(drawn).toBe(0);
    end.ask();
    end.ask();
    await over();
    expect(drawn).toBe(1);
  });

  it("is drawn at once for one who reads it before the frame is over, and not again at its end", async () => {
    let drawn = 0;
    const end = frameEnd(() => {
      end.drew();
      drawn++;
    });
    end.settle();
    expect(drawn).toBe(0);
    end.ask();
    end.settle();
    end.settle();
    expect(drawn).toBe(1);
    await over();
    expect(drawn).toBe(1);
  });
});
