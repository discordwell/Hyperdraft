// What the player looks at between actions (BRIEF 5.13: what a replay cannot know rides on the next action's record):
// a card's peek, a tooltip, a drawer or pile, an enemy's pattern, a case step, a day off looked at, a place between
// cases, the wiki. The peek and the tooltips are module stores of their own, so they report here and the store, which
// holds the session, listens. Kinds and spellings: @yard/protocol's `Look`.

import type { CardFaceView } from "@yard/core";

let listener: ((what: string) => void) | null = null;

/** The store listens; the returned function stops it. */
export function onLook(fn: (what: string) => void): () => void {
  listener = fn;
  return () => {
    if (listener === fn) listener = null;
  };
}

export function looked(what: string): void {
  listener?.(what);
}

/**
 * A tooltip's look: its title with every number written `#`, so one tooltip is one name however its numbers move
 * (ux look, 2026-12-06, defect 10: "tip:Draw pile, 5 unseen" and "tip:Draw pile, 4 unseen" were two).
 */
export function tipLook(title: string): string {
  return `tip:${title.replace(/\d+/g, "#")}`;
}

/** A card's peek: by uid for a card the player owns, by card id for one offered. */
export function peekLook(face: CardFaceView): string {
  const uid = (face as { readonly uid?: number }).uid;
  return uid === undefined ? `peek:${face.card}` : `peek:c${uid}`;
}

/** Every link into the wiki, from any screen, is a look: `wiki:<page>`. Installed once at start-up. */
export function trackWikiLinks(doc: Document): void {
  doc.addEventListener(
    "click",
    (e) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      const href = a?.getAttribute("href") ?? "";
      const at = href.indexOf("wiki/");
      if (at >= 0) looked(`wiki:${href.slice(at + 5).replace(/\.html$/, "") || "index"}`);
    },
    { capture: true },
  );
}
