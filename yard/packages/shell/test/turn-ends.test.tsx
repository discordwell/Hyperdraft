// The button that ends the turn, whose words count a card held (ui/hand/TurnEnds.tsx): the number pressed on is the one the turn
// leaves. From film (a game, 2026-12-23): at 7 health the button counted the block of a card still held, and the press ended the run.

import { createElement, useState } from "react";
import { expect, it } from "vitest";
import { takeLayBack } from "../src/ui/hand/now.ts";
import { TurnEnds } from "../src/ui/hand/TurnEnds.tsx";
import { mounted } from "./mounted.ts";

/** A turn that leaves 2 health, or 7 with the card held played first; the hand lays that card back when it is asked to. */
async function turn() {
  const ended: string[] = [];
  let lay = (): void => undefined;
  const Page = () => {
    const [held, setHeld] = useState(true);
    lay = () => setHeld(false);
    return createElement(TurnEnds, { held, children: (counts) => createElement("button", { "data-control": "end-turn", onClick: () => void ended.push(counts ? "7" : "2") }, counts ? "leaves 7" : "leaves 2") });
  };
  const page = await mounted(createElement(Page));
  const off = takeLayBack(() => lay());
  return { page, ended, off };
}

it("says what the turn leaves as it is once the mouse is on it, and the press ends that turn", async () => {
  const { page, ended, off } = await turn();
  expect(page.says()).toBe("leaves 7");
  await page.point("data-control", "end-turn", { pointerType: "mouse" });
  expect(page.says()).toBe("leaves 2");
  await page.click({ detail: 1 });
  expect(ended).toEqual(["2"]);
  await page.point("no such", "", { pointerType: "mouse" });
  expect(page.says()).toBe("leaves 7");
  off();
});

it("says so too once the keys are on it", async () => {
  const { page, off } = await turn();
  await page.focus("data-control", "end-turn");
  expect(page.says()).toBe("leaves 2");
  off();
});

it("ends no turn by a finger's first press, which lays the card back and says what is true; the second ends it", async () => {
  const { page, ended, off } = await turn();
  await page.point("data-control", "end-turn", { pointerType: "touch" });
  expect(page.says()).toBe("leaves 7");
  await page.click({ detail: 1 });
  expect([ended, page.says()]).toEqual([[], "leaves 2"]);
  await page.click({ detail: 1 });
  expect(ended).toEqual(["2"]);
  off();
});
