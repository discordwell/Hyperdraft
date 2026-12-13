// A share-alike source credited as the bible writes it (the HV check, not held 2; B5.26-licence: material taken under a
// share-alike licence is credited and shared alike): the frame fixture with a bible line under CC BY-SA 3.0, and a
// client and a wiki that credit the line with no word that what the game makes from it is shared under the same
// licence. `page.credits-shown` must fail on both.

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import { game as scaffold } from "../../scaffold/content/index.ts";
import { FIXTURE, plantedRoot } from "./base.ts";
import { plantBible } from "./credit-missing.plant.ts";

const plant: Plant = {
  id: "page.share-alike-unsaid",
  rows: ["B5.26-licence"],
  what: "the frame fixture's bible names a CC BY-SA source its credits page and its wiki credit with no word of sharing alike",
  async make(_game, ctx) {
    const { LINE } = await import("../../../games/stub-frame/client/planted/credit.ts");
    const client = "yard/games/stub-frame/client/planted/credited-unshared.tsx";
    const planted = plantedRoot(ctx, plant.id, client);
    plantBible(planted, LINE);
    const manifest = { id: FIXTURE, title: "Stub, dressed", hook: "The scaffold's pack, dressed as a video.", pack: { module: "yard/harness/scaffold/content/index.ts", export: "game" }, client, wiki: "yard/games/stub-frame/client/planted/credited-unshared-wiki.ts" };
    writeFileSync(join(planted.root, "games", FIXTURE, "game.json"), `${JSON.stringify(manifest, null, 2)}\n`);
    return { game: scaffold, ctx: planted };
  },
};

export default plant;
