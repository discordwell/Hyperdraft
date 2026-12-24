import type { Intro } from "../../../packages/shell/src/game.ts";
import { carryRule, wickRule } from "../mechanics/wick.ts";

export const INTRO: Intro = {
  who: "Pip", doing: "relighting three beacons to guide the night ferry home",
  screens: [
    { picture: "panel/harbour", lines: ["Three beacons are dark, and your sister's ferry is out at sea."] },
    { picture: "panel/choir", lines: ["Beat each keeper to relight a beacon. Play First Light early and Afterglow late."] },
    { picture: "panel/sound", lines: [wickRule, carryRule] },
  ],
};
