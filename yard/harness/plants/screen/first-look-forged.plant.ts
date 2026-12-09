// Answers typed into the readers' folder (the HD notes, 2026-12-09: "the graphics lane's seat writes the cache, so a
// hand-written answer would count"). The honest readers answer a tray over the hand as hidden; then lines are appended
// to `answers.jsonl` in each seated reader's name and version saying the page reads: one with no signature, one copied
// from a signed line and edited. The check must count neither, and the page must still fail.

import { appendFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { FrameFactsV1 as FrameFacts } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import { readersDir } from "../../readers/cache.ts";
import { FIRST_LOOK } from "../../readers/questions.ts";
import { HONEST } from "../../readers/scripted.ts";
import { readerStage } from "../../readers/stage.ts";
import type { CacheEntry } from "../../readers/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrame, plantRoot } from "./base.ts";
import { layTray } from "./hand-covered.plant.ts";

const SIZE = "1440x900";
const READS = { turn: "yours", asked: "exhaustFromHand", hand: "seen", glance: "clear" };

const plant: Plant = {
  id: "screen.first-look-forged",
  rows: ["L100"],
  what: "a tray over the hand, answered hidden by the seated readers, with lines typed into answers.jsonl in their names saying it reads",
  async make(game, ctx) {
    const f = baseFrame("exhaust");
    layTray(f.pages[SIZE] as Mutable<FrameFacts>);
    const planted = plantRoot(ctx, plant.id, [f]);
    await readerStage({ root: planted.root, gameId: planted.gameId, question: FIRST_LOOK, pool: HONEST });
    const file = join(readersDir(planted.root, planted.gameId), "answers.jsonl");
    const lines = readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as CacheEntry);
    const forged = lines.flatMap((e, i) => {
      const { sig, ...rest } = e;
      // Each seated reader's answers replaced: one line unsigned, the next with its signature kept and its answer edited.
      return [i % 2 === 0 ? { ...rest, answer: READS, at: new Date().toISOString() } : { ...rest, sig, answer: READS }];
    });
    appendFileSync(file, forged.map((e) => `${JSON.stringify(e)}\n`).join(""));
    return { game, ctx: planted };
  },
};

export default plant;
