// A press made for the page that is about to come (app/ahead.ts; `Views.ahead`).

import { describe, expect, it } from "vitest";
import { PressAhead } from "../src/app/ahead.ts";

const WAITS = () => true, OPEN = () => false;
const at = (clientX: number, clientY = 0) => ({ pointerId: 1, clientX, clientY });

/** A page on which AGAIN will stand from 100 to 200, once `comes` is called. */
function page() {
  let stands = false;
  const ahead = new PressAhead<string>({ control: (name) => (stands && name === "again" ? "AGAIN" : null), over: (_, p) => p.clientX >= 100 && p.clientX <= 200 });
  return { ahead, comes: () => void (stands = true) };
}

describe("a press on the place where the next page's control is about to stand", () => {
  // Regression (filmed on a Mac, 2026-12-23): SHOOT IT AGAIN pressed as a lost run's page came, before it was drawn, was lost twice.
  it("is kept, and presses it once, as that page stands", () => {
    const { ahead, comes } = page();
    expect(ahead.begins(at(150), "again", WAITS), "it goes on being a press on the page that stands").toBe(false);
    ahead.ends(at(151));
    expect(ahead.lands()).toBeNull();
    comes();
    expect(ahead.lands()).toBe("AGAIN");
    expect(ahead.lands()).toBeNull();
  });

  it("is kept on the control itself too, for as long as that takes no press yet", () => {
    const { ahead, comes } = page();
    comes();
    expect(ahead.begins(at(150), "again", WAITS)).toBe(true);
    expect(ahead.lands(), "it is still down").toBeNull();
    ahead.ends(at(150));
    expect(ahead.lands()).toBe("AGAIN");
    expect(ahead.begins(at(150), "again", OPEN), "one that takes it takes it itself").toBe(false);
    ahead.ends(at(150));
    expect(ahead.lands()).toBeNull();
  });

  it("presses nothing beside it, nor begun before the page was on its way, nor drawn away or taken by the browser", () => {
    const beside = page();
    beside.ahead.begins(at(250), "again", WAITS);
    beside.ahead.ends(at(250));
    beside.comes();
    expect(beside.ahead.lands()).toBeNull();
    for (const [control, end, taken] of [[null, at(150), false], ["again", at(190), false], ["again", at(150), true]] as const) {
      const { ahead, comes } = page();
      ahead.begins(at(150), control, WAITS);
      ahead.ends(end, taken);
      comes();
      expect(ahead.lands()).toBeNull();
    }
  });
});
