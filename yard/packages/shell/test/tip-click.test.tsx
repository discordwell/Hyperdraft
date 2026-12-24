// A mouse's click on a thing with a page of its own opens it (ui/Tip.tsx, rule 6), and a press that went off it is no click.

import { createElement } from "react";
import { afterEach, expect, it } from "vitest";
import { tips, useThing } from "../src/ui/Tip.tsx";
import { forgetPages, setPagesFile } from "../src/wiki/pages.ts";
import { mounted } from "./mounted.ts";

afterEach(() => forgetPages());

// Regression (a game's line pulled at and put back, 2026-12-24): the wiki opened over the fight.
it("opens the page of a thing clicked, and not of one pulled at and put back", async () => {
  setPagesFile({ v: 1, game: "t", title: "T", build: "", pages: [{ id: "t:line", kind: "term", title: "Line", text: "", links: [] }] });
  const opened: string[] = [];
  tips.setWiki((page) => void opened.push(page));
  const Thing = () => createElement("div", { ...useThing("t:line", { title: "42", line: "What your cards add up to." }), "data-thing-at": "" });
  const at = await mounted(createElement(Thing));
  const mouse = { pointerType: "mouse", pointerId: 1, isPrimary: true, button: 0, buttons: 1, clientX: 5, clientY: 5, timeStamp: 1 };
  await at.point("data-thing-at", "", mouse);
  await at.press("data-thing-at", "", mouse);
  await at.point("data-nothing", "", mouse);
  await at.point("data-thing-at", "", mouse);
  await at.click(mouse);
  expect(opened).toEqual([]);
  await at.press("data-thing-at", "", mouse);
  await at.click(mouse);
  expect(opened).toEqual(["t:line"]);
});
