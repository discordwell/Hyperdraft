import { describe, expect, it } from "vitest";
import type { LastPress } from "../come.ts";
import { GONE, comes, hurries, strays, wasThere } from "../come.ts";

describe("what a mouse has come to since its last press", () => {
  const pressed = { x: 1560, y: 780 };

  it("is nothing while it lies where it pressed, and anything once it has left", () => {
    const last: LastPress = { at: pressed };
    expect(comes(last, { x: 1561, y: 781 }, "mouse")).toBe(false);
    expect(comes(last, { x: 1600, y: 700 }, "mouse")).toBe(true);
    expect(comes(last, pressed, "mouse")).toBe(true);
  });

  // Regression (a player's run on Hard, 2026-12-23): HIGHBALL was pressed, the mouse left over the page while the turn
  // played and the lever took no pointer, and came back to the same point: HIGHBALL's words stood beside END TURN's numbers.
  it("is the notch it pressed, when it left it over another part of the page and came back", () => {
    const last: LastPress = { at: pressed };
    strays(last, { x: 700, y: 400 });
    expect(comes(last, pressed, "mouse")).toBe(true);
  });

  // Regression (played by mouse, 2026-12-23): clicks on END TURN to hurry the turn ran on into the lesson's offer of that
  // turn, and the next one ended the turn after it.
  it("is nothing new where a mouse clicks on and on, shaken a little, until it has gone from there; a finger's tap is", () => {
    const last: LastPress = { at: pressed };
    strays(last, { x: pressed.x + 9, y: pressed.y - 6 }, GONE);
    expect([hurries(last, "mouse"), hurries(last, "touch")]).toEqual([true, false]);
    strays(last, { x: 760, y: 130 }, GONE);
    strays(last, pressed, GONE);
    expect(hurries(last, "mouse")).toBe(false);
  });

  it("is whatever a finger is held on", () => {
    expect(comes({ at: pressed }, pressed, "touch")).toBe(true);
  });

  // Regression (the same run): a card let go on the Hangman, and the page went on as if the sight had moved to him.
  it("is not a foe's figure that is drawn under the mouse where it stands", () => {
    const figure = { left: 1330, top: 430, right: 1550, bottom: 640 };
    expect([wasThere({ x: 1400, y: 500 }, figure), wasThere({ x: 700, y: 400 }, figure), wasThere(null, figure)]).toEqual([true, false, false]);
  });
});
