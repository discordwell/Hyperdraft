// The run's introduction (packages/shell/src/game.ts `Intro`; B5.24-intro-pictured, L109): three pictured screens before
// the first fight, so the player knows who Maren is, why she goes down, who else wants the whale and why everything hunts her. They are the pack's
// own (content/index.ts `introScreens`, off bible/story.ts), so the text game opens alike.
//
// Each picture is a drawing made in code (LN2035, LN2038; art.tsx answers `panel/intro_<n>`). What each shows:
// 1. the shelf's edge, and a whale sinking past it, the gang on the ledge;
// 2. shapes rising toward the whale from all over the blue, and close by a huge grey shark, very slow;
// 3. squid all round the gang, hundreds of them, flashing red and white, the biggest close.

import type { Intro } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { introPage } from "./scenes.tsx";

const pack = game.content.intro;
if (pack?.screens === undefined) throw new Error("the pack has no intro (content `intro`)");

/** Who the player is and what she is doing are the intro question's right answers, never shown. */
export const INTRO: Intro = { screens: pack.screens, who: pack.who, doing: pack.doing, draw: introPage(pack.screens.flatMap((s) => s.picture ?? [])) };
