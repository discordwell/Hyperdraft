// The game's sound, as the shell plays it: every sound and loop drawn in the page by the code beside this file, and which
// loops lie under which page. cues.ts says what each thing that happens sounds like.

import type { GameAudio } from "../../../../packages/shell/src/game.ts";
import type { MothObs, Shape } from "../engine.tsx";
import { weightOf } from "../table.tsx";
import { BEDS, SOUNDS } from "./table.ts";
import type { BedName } from "./table.ts";

/** How far on a fight with a keeper is: 1 with more than half its health, 2 from there down. */
function keeperPart(obs: MothObs): number | null {
  const keeper = obs.screen.view === "encounter" ? obs.screen.enemies.find((e) => weightOf(e.enemy) === "boss") : undefined;
  return keeper === undefined ? null : keeper.hp * 2 > keeper.maxHp ? 1 : 2;
}

const seaOf = (act: number | null) => `sea.${act === 2 ? 2 : act === 3 ? 3 : 1}` as const;

export const audio: GameAudio<Shape> = {
  sounds: SOUNDS,
  beds: BEDS,
  mix: { crossfadeMs: 2200, ringOn: true },
  at: (obs) => {
    const part = keeperPart(obs);
    return { act: obs.run.act, boss: part !== null, ...(part === null ? {} : { part }) };
  },
  bed: (page, at): readonly BedName[] => {
    const sea = seaOf(at.act);
    if (page === "title" || page === "newRun" || page === "ending") return [sea, "ferry"];
    if (page === "fight" && at.boss) {
      const act = at.act === 2 ? 2 : at.act === 3 ? 3 : 1;
      return at.part === 2 ? [sea, `keeper.${act}`, `keeper.${act}.late`] : [sea, `keeper.${act}`];
    }
    return page === "rest" ? [sea, "cove"] : [sea];
  },
  page: (from, to) => (to === "fight" || from === "title" || to === "ending" ? null : { sound: "page" }),
};
