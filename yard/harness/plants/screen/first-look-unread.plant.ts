// A frame the readers never saw (DESIGN 7.4: "The loop reads that cache and fails only on a frame with no verdict"):
// the reader stage answers an exhaust choice at every size, then a scry choice joins the recorded frames unasked. The
// check must fail the scry choice's pages for want of a verdict, and must not call a reader to get one.

import type { Plant } from "../../checks/types.ts";
import { openFacts } from "../../checks/screen/facts.ts";
import { FIRST_LOOK } from "../../readers/questions.ts";
import { HONEST } from "../../readers/scripted.ts";
import { readerStage } from "../../readers/stage.ts";
import { BASE_IDS, baseFrame, plantRoot } from "./base.ts";

const plant: Plant = {
  id: "screen.first-look-unread",
  rows: ["L100"],
  what: "a scry choice recorded after the reader stage ran, with no verdict on file",
  async make(game, ctx) {
    const planted = plantRoot(ctx, plant.id, [baseFrame("exhaust"), baseFrame("scry")]);
    const got = await openFacts(planted);
    if (!("set" in got)) throw new Error(`the planted facts did not open: ${got.why}`);
    const set = got.set;
    // The stage as it ran before the scry choice was recorded: it saw the exhaust choice alone.
    const before = { ...set, *pages() {
      for (const p of set.pages()) if (p.frame.id !== BASE_IDS.scry) yield p;
    } };
    await readerStage({ root: planted.root, gameId: planted.gameId, question: FIRST_LOOK, pool: HONEST, facts: before });
    return { game, ctx: planted };
  },
};

export default plant;
