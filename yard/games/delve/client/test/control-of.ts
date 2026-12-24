// Where an action has its control on a page drawn to words: the button that sends it, or the thing it is paid for, which a
// press only takes up (the shell's `ActionButton` goods; as asked, 2026-12-24: "A CLICK NEVER SPENDS").

import { ATTR } from "../../../../packages/shell/src/page.ts";

const shown = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");

/** Where the control of `key` begins on `page`, or -1. */
export const controlAt = (page: string, key: string): number => Math.max(page.indexOf(`${ATTR.actionKey}="${shown(key)}"`), page.indexOf(`${ATTR.goods}="${shown(key)}"`));
/** Those of `keys` with no control on `page`. */
export const withNone = (page: string, keys: readonly string[]): readonly string[] => keys.filter((k) => controlAt(page, k) < 0);
/** What a thing is paid for by, as its tag has it. */
export const goodsOf = (key: string): string => `${ATTR.goods}="${shown(key)}"`;
