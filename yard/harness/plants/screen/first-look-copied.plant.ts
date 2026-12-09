// Another game's answers copied into the readers' folder (the HE check, 2026-12-09: the fixture's own signed answers,
// copied from its folder into a planted game's, passed the planted game's first look at all five sizes, since the
// signature named the machine and not the game). Planted: the judged game's readers calibrated on its own build, with
// no answer of its own; the same page read by the same readers in another game's folder, signed there, and those lines
// copied into the judged game's `answers.jsonl`. None may count, so every page has no verdict.

import { copyFileSync, cpSync, rmSync } from "node:fs";
import { join } from "node:path";
import { clientOf, gameIds, readManifest } from "../../../packages/core/node/manifest.ts";
import { factsSubdir } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import { readersDir } from "../../readers/cache.ts";
import { FIRST_LOOK } from "../../readers/questions.ts";
import { HONEST } from "../../readers/scripted.ts";
import { readerStage } from "../../readers/stage.ts";
import { baseFrame, plantRoot } from "./base.ts";

const plant: Plant = {
  id: "screen.first-look-copied",
  rows: ["L100"],
  what: "an exhaust choice with no answer of its game's own, and the answers another game's folder holds for the same page copied in",
  async make(game, ctx) {
    const planted = plantRoot(ctx, plant.id, [baseFrame("exhaust")]);
    await readerStage({ root: planted.root, gameId: planted.gameId, question: FIRST_LOOK, pool: HONEST });
    const own = join(readersDir(planted.root, planted.gameId), "answers.jsonl");
    rmSync(own);
    // Another game with a client, under the same root, so under the same machine's key: the same pages, read there.
    const other = gameIds().find((id) => id !== planted.gameId && clientOf(readManifest(id)) !== null);
    if (other === undefined) throw new Error("no other game with a client to copy answers from");
    cpSync(join(planted.root, factsSubdir(planted.gameId)), join(planted.root, factsSubdir(other)), { recursive: true });
    await readerStage({ root: planted.root, gameId: other, question: FIRST_LOOK, pool: HONEST });
    copyFileSync(join(readersDir(planted.root, other), "answers.jsonl"), own);
    return { game, ctx: planted };
  },
};

export default plant;
