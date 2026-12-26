// What is held back (art/held.json): a thing the owner wants out of the game is seen nowhere until its new painting has
// come under the same name, and then it is seen again by itself.

import { expect, it } from "vitest";
import { noirStory } from "@yard/content-noir";
import { HELD } from "../../src/assets/held.gen.ts";
import { peopleOf } from "../../src/shared/assets/catalog.ts";
import { catalogRow } from "../../src/shared/assets/resolve.ts";
import { pageStory } from "../../src/shared/told.ts";

// The owner, 2026-12-24: "there are way too many teakettles in these games. I have no idea why but it doesn't need to be a thing".
it("shows no painting that is held back: a close stands without its picture, a man's fellow stands for him", () => {
  const shown = pageStory.cases.flatMap((c) => [c.picture?.cracked, c.picture?.passed, ...(c.picture?.when ?? []).map((w) => w.then)]).flatMap((k) => (k === undefined ? [] : [k.replaceAll("/", ".")]));
  expect(shown.filter((k) => HELD.includes(k))).toEqual([]);
  expect(pageStory.cases.length).toBe(noirStory.cases.length);
  for (const f of HELD) {
    const [kind, id] = f.split(".") as [string, string];
    if (kind === "char") for (const men of ["sawyer"].map(peopleOf)) expect(men).not.toContain(id);
    else expect(catalogRow(kind === "close" ? f.replace("close.", "close/") : `${kind}/${id}`), f).toBeNull();
  }
});
