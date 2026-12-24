// Nobody in a fight is shown by a picture that is still on its way.

import { createElement } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { forgetComing, hasLanded } from "../../../../packages/shell/src/art/coming.ts";
import { type Fight, people } from "../../fight/beam.ts";
import { NEXT } from "../art.tsx";
import client from "../index.tsx";
import { RUN, drawn } from "./drawn.tsx";

afterEach(() => (vi.unstubAllGlobals(), forgetComing()));

// Regression (12-24, on a slow line): who sat on the lid was gone from it, his number alone still there, until the picture of what he does when he is left alone had come.
it("each of them, and each of the two, is shown by a pose that has come while his others have not", () => {
  // The other holds of the two lie unseen over the one that shows, for the film; and every picture is asked for in a line of its own.
  const seen = (html: string): string => html.replace(/<link[^>]*>|<div[^>]*data-hold="[^>]*opacity:0[^>]*><img[^>]*>/g, "");
  const run = RUN.fight(), fight = (run.place as { readonly fight: Fight }).fight;
  const comes = NEXT.filter((url) => /mover\.[01]\.shoulder|foe\.[a-z]+\.(?:sits|stands|walks|climbs)\.(?!waits)/.test(url)), late = NEXT.filter((url) => /(?:mover|foe)\./.test(url) && !comes.includes(url));
  vi.stubGlobal("Image", class {});
  comes.forEach(hasLanded);
  const html = seen(drawn({ w: 1440, h: 800 }, "desk", (p) => createElement(client.views.fight!, p), {}, run));
  expect(late.length).toBeGreaterThan(20);
  expect(late.filter((url) => html.includes(url))).toEqual([]);
  for (const who of ["mover.0", "mover.1", ...people(fight).map((w) => `foe.${w.id}`)]) expect([who, comes.some((url) => url.includes(`${who}.`) && html.includes(url))]).toEqual([who, true]);
});
