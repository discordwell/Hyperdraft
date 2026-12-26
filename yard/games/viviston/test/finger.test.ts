// A finger on what is pressed and has words. Reported from a film by finger on a slow machine (2026-12-23): a tap on "Regular" opened its explanation instead of beginning
// the run, and the next tap only closed it.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Finger } from "../client/steps/finger.ts";

describe("a finger on a card", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const on = () => { const did: string[] = []; return { did, words: { open: () => void did.push("open"), shut: () => void did.push("shut") } }; };

  it("tapped it though the lift was heard long after the timer ran: the words shut again and the tap presses", () => {
    const f = new Finger(400), { did, words } = on();
    f.lands(1000, 1000, words); vi.advanceTimersByTime(900);
    f.lifts(1060);
    expect([did, f.read()]).toEqual([["open", "shut"], false]);
  });
  it("tapped it: nothing opens, then or later", () => {
    const f = new Finger(400), { did, words } = on();
    f.lands(1000, 1000, words); vi.advanceTimersByTime(60); f.lifts(1060); vi.advanceTimersByTime(1000);
    expect([did, f.read()]).toEqual([[], false]);
  });
});
