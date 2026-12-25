// One picture a frame (stage/frame-end.ts). Regression (2026-12-22): a frame on which a blow landed drew three pictures, and the press that
// ends a foe's turn 37.

import { expect, it } from "vitest";
import { ManualClock } from "../../src/stage/clock.ts";
import { frameEnd } from "../../src/stage/frame-end.ts";

it("a frame's picture is drawn once, with all in it that asked for it, and none where nobody asked", async () => {
  const over = () => new Promise((done) => setTimeout(done));
  const clock = new ManualClock(), pictures: string[] = [], told: string[] = [];
  const end = frameEnd(() => pictures.push(told.join(" ")));
  await over();
  expect(pictures).toEqual([]);
  let page = false;
  clock.loop(() => {
    for (const cue of ["round", "blow", "fall"]) {
      told.push(cue);
      end.ask();
    }
    // As React writes a change outside its own events: at the frame's end, and draws at once.
    if (page) queueMicrotask(() => {
      told.push("page");
      end.drew();
      pictures.push(told.join(" "));
    });
    return true;
  });
  for (page of [false, true]) {
    clock.advance(16);
    await over();
    expect(pictures.splice(0)).toEqual([`round blow fall${page ? " page" : ""}`]);
    told.splice(0);
  }
});
