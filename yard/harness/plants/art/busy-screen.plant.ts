// The state L57 corrects, on a composed screen: style B as the owner was shown it, "I love the vibrancy of B I just wish
// it weren't so busy" (2026-12-03; art-runs/yard-noir/review/b-quiet/img/screen_B_shown.jpg, its figure band 23.8%
// against the accepted screens' 10.55%). `art.screens` must fail it on the figure band. A game names its own busy
// screens in its art run's plants.json (the second game's round 1: style/draft-1/screens).

import type { Plant } from "../../checks/types.ts";
import { plantFolder, plantSource, screensSource } from "../../checks/art/run.ts";

const FIRST = "review/b-quiet/img";

const plant: Plant = {
  id: "art.busy-screen",
  rows: ["L57"],
  what: "the composed screens are a style's busy first screens (the game's own in its art run's plants.json, else the first game's B as the owner was shown it)",
  make: async (game, ctx) => ({
    game,
    ...(await plantSource(
      ctx,
      (runs) => {
        const f = plantFolder(runs, "art.busy-screen", FIRST);
        return f.what === FIRST ? { what: `a style's first screen, too busy: ${FIRST}/screen_B_shown`, dir: f.dir, screens: true, only: ["screen_B_shown"] } : { what: `a style's first screens, too busy: ${f.what}`, dir: f.dir, screens: true };
      },
      screensSource,
    )),
  }),
};

export default plant;
