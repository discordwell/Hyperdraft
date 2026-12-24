// Whose bodies there are (scripts/arrived.ts), where the art folder is not on the disk: a sparse checkout, or a copy the
// site builds from.

import { expect, it } from "vitest";
import { listsOf } from "../../scripts/arrived.ts";
import { BODIES, FACES, PEOPLE, POSES } from "../../src/assets/arrived.gen.ts";

// Regression (2026-12-23): a build with no art folder took Gray Spats under his towel off the list, who is painted in that
// one pose alone, and left the shorter list in the checkout to be committed.
it("loses nobody that was committed, one who is painted in a single pose among them", async () => {
  expect(BODIES).toContain("char.gray_spats.towel");
  expect(await listsOf(null)).toEqual({ poses: POSES, people: PEOPLE, faces: FACES, bodies: BODIES });
});
