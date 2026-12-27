// @yard/protocol: what a player sees, as JSON (core observe; page.ts), and text, and a
// line-based driver. Game-agnostic: it depends on core only.

export type { Fight, Page, Unlisted } from "./page.ts";
export { PAGE_VERSION } from "./page.ts";
export * from "./page-of.ts";
export { cardTextKey, shownCardTexts, statusNote, statusNoteKey } from "./page-fight.ts";
export { tell } from "./tell.ts";
export { wildIn } from "./views.ts";
export * from "./text.ts";
export * from "./names.ts";
export { leavesTold, leavesOf } from "./leaves.ts";
export * from "./narrate.ts";
export * from "./ahead.ts";
export * from "./credits.ts";
export * from "./ended.ts";
export * from "./runlog/index.ts";
