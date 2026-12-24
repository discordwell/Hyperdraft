import type { Intro } from "../../../packages/shell/src/game.ts";

/**
 * The words and the pictures; story.tsx draws them. How to play is no part of it: the lesson shows that (lesson/waters.ts, 2026-12-23).
 * The Eclipse is named and seen here and is the last fight of every run; the keepers of the first two beacons are not shown before their own acts (the owner, 2026-12-24: one villain).
 */
export const INTRO: Extract<Intro, { readonly screens: unknown }> = {
  who: "Pip", doing: "relighting three beacons to guide the night ferry home",
  screens: [
    { picture: "panel/harbour", lines: ["The Eclipse put out three beacons, and your sister's ferry is out at sea."] },
    { picture: "panel/eclipse", lines: ["Beat each beacon's keeper to relight it. The Eclipse keeps the last one."] },
  ],
};
