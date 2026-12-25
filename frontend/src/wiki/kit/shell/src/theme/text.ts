/// <reference lib="dom" />
// How large the words stand, as the player has it (game.ts `Settings.text`): every size of the shell's (theme/css.ts
// `--fs-*`), and any size a game says by `asText`. A card's words are none of them: they go by the card's own fitting.
// The title's first script and the wiki's frame read this too, so it hangs on nothing.

/** How large a player has the words. */
export type TextSize = "normal" | "large" | "largest";

/** What a size is more by, as a share of itself (proposed 2026-12-24: 1, 1.15, 1.3). */
export const TEXT_MORE: Readonly<Record<TextSize, number>> = { normal: 0, large: 0.15, largest: 0.3 };

/** The page's own words, in px. What is larger is read already: it grows by as many px as these do, and no more. */
const BODY = 16;

/** The root's attribute that says it, while it is not the normal one. */
export const TEXT_ATTR = "data-text";

/** A size in design px, for a style or a sheet. */
export const asText = (px: number): string => `calc(${px}px + ${Math.min(px, BODY)}px * var(--text-more, 0))`;

/** The same as a number, for what is laid out by it. */
export const textPx = (px: number, text: TextSize): number => px + Math.min(px, BODY) * TEXT_MORE[text];

/** How large the words stand as one factor, 1 at the normal size: for a page the shell does not draw, a canvas or a window of its own, which is told a number and no style. */
export const textFactor = (text: TextSize): number => 1 + TEXT_MORE[text];

/** A sheet whose sizes are written in px, each of them the player's but in the rules whose selector is one of `still`. */
export const sheetAsText = (css: string, still?: RegExp): string =>
  css.replace(/([^{}]*)\{([^{}]*)\}/g, (rule, on: string, says: string) => (still?.test(on) ? rule : `${on}{${says.replace(/(font-size: ?|font: ?(?:[^;()]|var\([\w-]+\))*?)(\d+(?:\.\d+)?)px/g, (_, said: string, px: string) => said + asText(Number(px)))}}`));

/** What the page says of it, for a part that knows none of the shell's stores. With no page, the normal size. */
export function textShown(root: Pick<HTMLElement, "getAttribute"> | undefined = globalThis.document?.documentElement): TextSize {
  const said = root?.getAttribute(TEXT_ATTR);
  return said === "large" || said === "largest" ? said : "normal";
}

/** Says it on the page; whether that is news there. */
export function showText(text: TextSize, root: HTMLElement = document.documentElement): boolean {
  const say = text === "normal" ? null : text;
  if (say === root.getAttribute(TEXT_ATTR)) return false;
  if (say === null) root.removeAttribute(TEXT_ATTR);
  else root.setAttribute(TEXT_ATTR, say);
  return true;
}
