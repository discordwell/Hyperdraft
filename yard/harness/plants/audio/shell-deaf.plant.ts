// A shell that ignores the game's sound table: the frame fixture, whose client gives a table (games/stub-frame/client/
// audio.ts), drawn by a shell whose sound makes its context on the first press and plays nothing the table names
// (deaf-install.ts), handed to the check as the shell under its root. `audio.heard` must fail it.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import { INSTALL } from "../../checks/audio/heard-of.ts";
import { game as scaffold } from "../../scaffold/content/index.ts";
import { plantedRoot } from "../page/base.ts";

const plant: Plant = {
  id: "audio.shell-deaf",
  rows: ["L47"],
  what: "the frame fixture drawn by a shell whose sound plays nothing its table names",
  async make(_game, ctx) {
    const planted = plantedRoot(ctx, plant.id, "yard/games/stub-frame/client/index.tsx");
    const file = join(planted.root, INSTALL);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `export * from ${JSON.stringify(join(import.meta.dirname, "deaf-install.ts"))};\n`);
    return { game: scaffold, ctx: planted };
  },
};

export default plant;
