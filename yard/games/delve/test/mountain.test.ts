// The mountain's name (ADDENDUM-18; the owner, 2026-12-20, LN671: "The mountain can be named "Slop Mountain""). It is
// set once, in bible/story.ts `MOUNTAIN`, and every line that names the mountain reads it from there. This pins that one
// source and nothing broader (ADDENDUM-19: the owner wants no scan over the pack's words).

import { expect, it } from "vitest";
import { MOUNTAIN } from "../bible/story.ts";

it("names the mountain Slop Mountain where its name is set (LN671)", () => {
  expect(MOUNTAIN).toBe("Slop Mountain");
});
