// A name that is struck out: a game writes it as blocks and what is left of it ("█████ O5"), and its own face draws the
// blocks as one black box. These letters stand wherever plain letters stand, a window's title and copied text too. A voice
// that reads the page has no word for a block: it says "redacted, O5". The Beast, 2026-12-25 (its owner: "everywhere it shows
// up as a black box followed by "O5"").

import type { ReactNode } from "react";
import { Fragment } from "react";

const BOX = "█", BOXES = /(█+)/;

/** A line as a voice reads it, the names struck out in it said so: for a label, and for what is told to who does not see the page. */
export const aloud = (line: string): string => (line.includes(BOX) ? line.replace(/█+[\u00a0 ]*(?=[\p{L}\p{N}])/gu, "redacted, ").replace(/█+/g, "redacted") : line);

/** A line as the page draws it: the letters it is, each box in it with a voice's word for it. A line with none is itself, not a node more. It may stand in a list as it is. */
export function struck(line: string): ReactNode {
  if (!line.includes(BOX)) return line;
  return <Fragment key={line}>{line.split(BOXES).map((part, i) => (part.startsWith(BOX) ? <span key={i} role="img" aria-label="redacted," data-struck-out="">{part}</span> : part))}</Fragment>;
}

/** What of an element is read aloud and stands in no text. */
const SAID = ["aria-label", "aria-valuetext", "aria-description", "alt"] as const;
const IN_ONE = SAID.map((a) => `[${a}*="${BOX}"]`).join(",");

/**
 * Has every label on the page said so, whoever wrote it: a name stands in the label of a plate, a picture, a card aimed at
 * it, a stop on a map, and in those of pages still to be made. React writes a label again only where it has another.
 */
export function sayStruckOut(page: Document): void {
  if (typeof MutationObserver === "undefined") return;
  const mend = (el: Element): void => {
    for (const a of SAID) {
      const was = el.getAttribute(a);
      if (was?.includes(BOX) === true) el.setAttribute(a, aloud(was));
    }
  };
  const all = (root: ParentNode): void => root.querySelectorAll(IN_ONE).forEach(mend);
  new MutationObserver((seen) => {
    for (const s of seen) {
      if (s.type === "attributes") mend(s.target as Element);
      else for (const n of s.addedNodes) if (n.nodeType === 1) (mend(n as Element), all(n as Element));
    }
  }).observe(page, { subtree: true, childList: true, attributes: true, attributeFilter: [...SAID] });
  all(page);
}
