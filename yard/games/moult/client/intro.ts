// The run's introduction (packages/shell/src/game.ts `Intro`): the pack's words (content/index.ts `intro`), on a page of
// our own (pages/opening.tsx). A pack that has only words has them on the wood she is about to walk into.

import type { Intro } from "../../../packages/shell/src/game.ts";
import { introScreens } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { drawOpening } from "./pages/scene.tsx";

const intro = game.content.intro;
if (intro === undefined) throw new Error("the pack has no intro (content/index.ts `intro`)");

const [first, ...more] = introScreens(intro).map((s) => ({ ...s, picture: s.picture ?? "ground/hanger-wood" }));

// Her hand is cards side by side: painted upright from the left, the most the browser makes ready for one picture falls from 17 to 22 programs to 12 to 14 (yardkit, 2026-12-25).
export const INTRO: Intro = { paintedFrom: "left", who: intro.who, doing: intro.doing, screens: [first!, ...more], draw: drawOpening(more.length === 0, [first!, ...more].map((s) => s.picture)) };
