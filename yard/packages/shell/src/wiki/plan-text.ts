// The page a run is planned on, in the player's size of text (theme/text.ts): a page of its own in a frame, whose sheets
// (packages/wiki/src/plan/look.ts, and a game's dress over it) say their sizes in bare px.

import { useEffect, useRef } from "react";
import { sheetAsText, textFactor } from "../theme/text.ts";
import { useTextFactor } from "../ui/text-px.ts";

/** What says of the page that its sheets grow. */
const GROWS = "data-as-text";

/**
 * The page with its words as much larger as the player has them: its sheets are written anew once, and one number moves them
 * from then on. At the normal size they stay as they came.
 * Regression (a stranger on a phone, 2026-12-24): with the text at Largest the plan's stayed as they were.
 */
export function planAsText(page: Pick<Document, "documentElement" | "querySelectorAll">, factor: number): void {
  const root = page.documentElement, more = factor - textFactor("normal");
  if (more > 0 && !root.hasAttribute(GROWS)) {
    root.setAttribute(GROWS, "");
    for (const sheet of page.querySelectorAll("style")) sheet.textContent = sheetAsText(sheet.textContent ?? "");
  }
  root.style.setProperty("--text-more", String(more));
}

/** For the frame the plan stands in: told once it has come, and it follows the settings while it stands. */
export function usePlanText(): (frame: HTMLIFrameElement) => void {
  const factor = useTextFactor(), came = useRef<HTMLIFrameElement | null>(null);
  const say = (): void => {
    const page = came.current?.contentDocument;
    if (page != null) planAsText(page, factor);
  };
  useEffect(say, [factor]);
  return (frame) => {
    came.current = frame;
    say();
  };
}
