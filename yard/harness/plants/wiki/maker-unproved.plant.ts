// A maker excused from the engine's probe that no test proves (the YARD kit's design 2.6): the fixture's registry with
// one `reading.unseen` entry, the scaffold's Guard said to make Block where the probe never looks, and no test of the
// game's naming the Guard and Block. `wiki.maker-excused` must list it as a finding.

import type { Plant } from "../../checks/types.ts";
import type { ExcusedCtx } from "../../checks/wiki/maker-excused.check.ts";
import type { TermsCtx } from "../../checks/wiki/terms-read.ts";
import { reading, terms } from "../../scaffold/wiki/terms.ts";

const plant: Plant = {
  id: "wiki.maker-unproved",
  rows: ["LN4001"],
  what: "an excused maker no test proves",
  async make(game, ctx) {
    const planted: TermsCtx & ExcusedCtx = {
      ...ctx,
      terms,
      reading: { ...reading, unseen: [{ ref: { kind: "card", id: "scaffold_guard" }, term: "block", why: "it gives Block on a turn the probe does not play" }] },
      title: "Stub",
      plant: plant.id,
      testFiles: [{ path: "games/stub/test/other.test.ts", text: 'it("draws", () => expect(draw("scaffold_look")).toBe(2));' }],
    };
    return { game, ctx: planted };
  },
};

export default plant;
