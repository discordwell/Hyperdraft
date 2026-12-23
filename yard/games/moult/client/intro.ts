// The run's introduction (packages/shell/src/game.ts `Intro`): the pack's words (content/index.ts `intro`), on a page of
// our own (pages/opening.tsx). A pack that has only words has them on the wood she is about to walk into.

import type { Intro } from "../../../packages/shell/src/game.ts";
import { introScreens } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { drawOpening } from "./pages/scene.tsx";

const intro = game.content.intro;
if (intro === undefined) throw new Error("the pack has no intro (content/index.ts `intro`)");

const [first, ...more] = introScreens(intro).map((s) => ({ ...s, picture: s.picture ?? "ground/hanger-wood" }));

export const INTRO: Intro = { who: intro.who, doing: intro.doing, screens: [first!, ...more], draw: drawOpening(more.length === 0, [first!, ...more].map((s) => s.picture)) };
