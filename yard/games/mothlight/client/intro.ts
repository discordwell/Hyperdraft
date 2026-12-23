import type { Intro } from "../../../packages/shell/src/game.ts";

/** The words and the pictures; story.tsx draws them. How to play is no part of it: the lesson shows that (lesson/waters.ts, 2026-12-23). */
export const INTRO: Extract<Intro, { readonly screens: unknown }> = {
  who: "Pip", doing: "relighting three beacons to guide the night ferry home",
  screens: [
    { picture: "panel/harbour", lines: ["Three beacons are dark, and your sister's ferry is out at sea."] },
    { picture: "panel/choir", lines: ["Beat each keeper to relight a beacon."] },
  ],
};
