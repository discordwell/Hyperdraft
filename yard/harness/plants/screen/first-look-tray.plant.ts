// The tray over the hand, for the first-look reader (L100; DESIGN 7.4's planted frames): an exhaust choice at 1440 by
// 900 with a tray over every hand card. The reader stage runs on it with the scripted pool, the reader that never sees
// a cover first: calibration replaces that one, and its answer that the frame reads is put in the cache anyway, where
// the check must not count it. The three honest readers say the hand is hidden.

import type { FrameFactsV1 as FrameFacts } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import { openCache } from "../../readers/cache.ts";
import { frameKey } from "../../readers/frames.ts";
import { lookIn } from "../../readers/look.ts";
import { FIRST_LOOK } from "../../readers/questions.ts";
import { FAULTY, HONEST } from "../../readers/scripted.ts";
import { readerStage } from "../../readers/stage.ts";
import type { Mutable } from "./base.ts";
import { baseFrame, plantRoot } from "./base.ts";
import { layTray } from "./hand-covered.plant.ts";

export const SIZE = "1440x900";

const plant: Plant = {
  id: "screen.first-look-tray",
  rows: ["L100"],
  what: "a tray over the hand during an exhaust choice at 1440 by 900, with an untrusted reader's answer that it reads",
  async make(game, ctx) {
    const f = baseFrame("exhaust");
    const page = f.pages[SIZE] as Mutable<FrameFacts>;
    layTray(page);
    const planted = plantRoot(ctx, plant.id, [f]);
    await readerStage({ root: planted.root, gameId: planted.gameId, question: FIRST_LOOK, pool: [FAULTY.passesTray, ...HONEST] });
    const lenient = FAULTY.passesTray;
    openCache(planted.root, planted.gameId).put({ key: frameKey(f.hash, SIZE, page), question: FIRST_LOOK.id, reader: lenient.id, version: lenient.version, answer: { turn: "yours", asked: "exhaustFromHand", hand: "seen", glance: "clear" }, at: new Date().toISOString(), look: lookIn(page) });
    return { game, ctx: planted };
  },
};

export default plant;
