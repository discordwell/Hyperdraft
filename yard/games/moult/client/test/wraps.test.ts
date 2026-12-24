// In Safari's engine `text-wrap: pretty` gave a line more to eight of the ten things in the shop on a phone, and to what an
// event's choices do: the page has no more room for it, and a card's picture was cut to a strip (2026-12-23).

import { expect, it } from "vitest";
import { PAGES_CSS } from "../pages/style.ts";

it("words on a page that is as high as the screen take no more lines than they need, in every engine", () => {
  const pretty = [...PAGES_CSS.matchAll(/([^{}\n]+)\{[^{}]*text-wrap: pretty/g)].map((m) => m[1]!.trim()).sort();
  // Alone on their page, with room under them.
  expect(pretty).toEqual([".m-hook", ".m-sum"]);
});
