// A press meant for one control never lands on another that has just come up in its place (ui/settle.ts, `settleMs`).
// Regression (the Beast's fresh player, 2026-12-22): the pick that closed a card's choice put END TURN back where he was
// pressing DONE, and the press ended his turn: 22 health.

import { describe, expect, it } from "vitest";
import { Settling, type Standing } from "../src/ui/settle.ts";

const MS = 500;
const inside = (parentElement: Standing | null): Standing => ({ parentElement });

describe("a control that has just come up", () => {
  it("takes no press until it has stood in the open for the game's time", () => {
    const s = new Settling(MS);
    const end = inside(null);
    s.came(end, 1000);
    expect(s.takes(end, null, 1120), "the second click of the pick").toBe(false);
    expect(s.takes(end, null, 1499)).toBe(false);
    expect(s.takes(end, null, 1500), "once it has stood there").toBe(true);
  });

  it("and says so to who asks first, without a press: a test's press waits for it", () => {
    const s = new Settling(MS);
    const page = inside(null);
    const take = inside(page);
    s.came(page, 1000);
    expect(s.settled(take, 1499), "the page has just come").toBe(false);
    expect(s.settled(take, 1500)).toBe(true);
    s.came(take, 2000);
    expect(s.settled(take, 2100), "asked").toBe(false);
    expect(s.takes(take, null, 2100), "and pressed").toBe(false);
  });

  it("nor while the page it stands on has just come out from under a panel", () => {
    const s = new Settling(MS);
    const page = inside(null);
    const end = inside(inside(page));
    expect(s.takes(end, null, 50), "a control the page opened with").toBe(true);
    s.came(page, 9000);
    expect(s.takes(end, null, 9100), "the panel over it closed").toBe(false);
    expect(s.takes(end, null, 9600)).toBe(true);
  });

  it("but a telling's own CONTINUE, drawn again for its next page, turns that one too", () => {
    const s = new Settling(MS);
    const first = inside(null);
    s.came(first, 0);
    expect(s.takes(first, "scene-continue", 700)).toBe(true);
    const second = inside(null);
    s.came(second, 720);
    expect(s.takes(second, "scene-continue", 900), "the same button, pressed on").toBe(true);
    const other = inside(null);
    s.came(other, 910);
    expect(s.takes(other, "take", 1000), "another button in its place").toBe(false);
    expect(s.takes(other, null, 1000), "nor one that sends an action").toBe(false);
  });

  // Regression (the Beast's own page, 2026-12-22): TAKE within half a second of the card that opened its sheet, and START
  // within half a second of NEW RUN, went nowhere.
  it("but takes one at once where he pressed elsewhere to bring it up, and never under that press", () => {
    const s = new Settling(MS);
    const take = inside(inside(null));
    s.pressed(1000, false);
    s.came(take.parentElement!, 1016);
    expect(s.settled(take, 1300, false), "TAKE, beside the card he pressed").toBe(true);
    expect(s.settled(take, 1300, true), "a second click where he pressed").toBe(false);
    s.came(take.parentElement!, Infinity, 1016);
    expect(s.settled(take, 1300, false), "not drawn yet").toBe(false);
    s.came(take.parentElement!, 1900, 1016);
    expect(s.settled(take, 2000, false), "drawn late on a busy page").toBe(true);
  });

  it("nor after a card of his hand, nor what comes by itself", () => {
    const s = new Settling(MS);
    const end = inside(null);
    s.pressed(1000, true);
    s.came(end, 1010);
    expect(s.settled(end, 1300, false), "END TURN where DONE stood, as the pick closed the choice").toBe(false);
    s.pressed(2000, false);
    s.came(end, 2800);
    expect(s.settled(end, 3000, false), "what came long after his press").toBe(false);
  });

  it("takes no click whose press came down on what stood there before", () => {
    const s = new Settling(MS);
    const back = inside(null);
    const end = inside(null);
    expect(s.takes(back, null, 1000)).toBe(true);
    expect(s.takes(back, null, 1150), "the second press, before the first has closed the page").toBe(true);
    expect(s.clicks(back, 1050), "the first press's click").toBe(true);
    s.came(end, Infinity);
    expect(s.clicks(end, 1200), "the second's, on what came up and is not drawn yet").toBe(false);
    s.came(end, 1900);
    expect(s.clicks(end, 2000)).toBe(false);
    expect(s.clicks(end, 2400)).toBe(true);
  });
});
