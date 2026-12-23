// A plate's bar (ui/plate/Fill.tsx). Regression (the Beast's and Delve's fights looked at frame by frame, 2026-12-23): a
// bar was at its new length on the blow's contact, so what the blow took was never seen.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { StoreContext } from "../src/app/context.tsx";
import { Fill, fillTo } from "../src/ui/plate/Fill.tsx";

const store = { subscribe: () => () => {}, getSnapshot: () => ({ shell: { settings: { speed: "normal" } } }) } as never;

it("a blow's part runs out and a gain runs in, and a run under way goes on through the page's other draws", () => {
  const full = fillTo(null, 1, 1);
  expect(full.runs).toBeNull();
  const hurt = fillTo(full, 0.6, 0.6);
  expect(hurt.runs).toBe("down");
  expect(fillTo(hurt, 0.6, 0.6)).toBe(hurt);
  expect(fillTo(hurt, 0.8, 0.8).runs).toBe("up");
});

it("what a card held would do is shown at once, and taken away at once", () => {
  const full = fillTo(null, 1, 1);
  const held = fillTo(full, 1, 0.7);
  expect(held).toEqual({ share: 1, sure: 0.7, runs: null });
  expect(fillTo(held, 1, 1).runs).toBeNull();
});

it("under a toll said beforehand the pale part stands unseen as far as what is so, and runs out from there", () => {
  const [pale, ink] = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Fill, { share: 1, sure: 0.7, ink: "red" }))).split("</span>");
  expect(pale).toMatch(/width:100%.*opacity:0"/);
  expect(ink).toContain("width:70%");
});
