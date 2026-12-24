// A movement begins with the first frame of it that is really drawn (ui/seen-first.ts). Regression (a lost run's tape,
// filmed 2026-12-23): its clock and its sound began at the call, the browser took 240 ms over the first frame, and it was
// most of a screen along when it was first seen to move.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { seenFirst } from "../src/ui/seen-first.ts";

let frames: (() => void)[] = [];
beforeEach(() => vi.stubGlobal("requestAnimationFrame", (fn: () => void) => frames.push(fn)));
afterEach(() => {
  frames = [];
  vi.unstubAllGlobals();
});
const frame = (): void => frames.splice(0).forEach((fn) => fn());
const settled = () => new Promise((ok) => setTimeout(ok));

function move() {
  let start = (): void => {}, end = (_: Error): void => {};
  const a = { playState: "running", ready: new Promise<void>((ok, no) => ([start, end] = [ok, no])), pause: () => void (a.playState = "paused"), play: () => void (a.playState = "running"), cancel: () => ((a.playState = "idle"), end(new Error("AbortError"))) };
  a.ready.catch(() => {});
  return { a: a as unknown as Animation, start: () => start(), cancel: a.cancel };
}

it("holds them until their first instant has been seen, and says they began once the browser has them all going", async () => {
  const [one, two] = [move(), move()], began = vi.fn();
  seenFirst([one.a, two.a], began);
  expect([one.a.playState, two.a.playState]).toEqual(["paused", "paused"]);
  frame();
  expect(one.a.playState).toBe("paused");
  frame();
  expect([one.a.playState, two.a.playState]).toEqual(["running", "running"]);
  one.start();
  await settled();
  expect(began).not.toHaveBeenCalled();
  two.start();
  await settled();
  expect(began).toHaveBeenCalledTimes(1);
});

it("does not start anew one that was cancelled meanwhile, nor waits for it, and says nothing once it is let be", async () => {
  const [gone, stays] = [move(), move()], began = vi.fn(), late = vi.fn();
  seenFirst([gone.a, stays.a], began);
  seenFirst([], late)();
  gone.cancel();
  frame();
  frame();
  stays.start();
  await settled();
  expect(gone.a.playState).toBe("idle");
  expect(began).toHaveBeenCalledTimes(1);
  expect(late).not.toHaveBeenCalled();
});
