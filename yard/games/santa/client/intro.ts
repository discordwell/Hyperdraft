// The run's introduction (packages/shell/src/game.ts `Intro`): the pack's lines (content/index.ts `intro`) as his list, on the first page (ridge.tsx).

import type { Intro } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { drawFirstPage } from "./ridge.tsx";

const intro = game.content.intro;
if (intro === undefined || intro.lines === undefined) throw new Error("the pack has no intro (content `intro`): write one from its story's opening");

export const INTRO: Intro = { who: intro.who, doing: intro.doing, screens: [{ picture: "panel/ridge", lines: intro.lines }], draw: drawFirstPage };
