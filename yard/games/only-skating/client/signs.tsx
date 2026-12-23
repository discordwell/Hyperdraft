// The kinds of trick as a card tells them: by the very signs the line's strip counts them with. Before each word of its
// rule that names a kind stands that kind's sign. What it lays on the line is seen by its cut (stickers.ts), and where that is
// more than one, by as many signs in its picture's corner, so what a card is need never be looked up (table.tsx `faceOf`,
// skin.tsx `card.pinned`).

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef } from "react";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { icons } from "./skin/flat.ts";
import type { Kind } from "./shape.tsx";
import { KINDS, TERM, kindGlyph } from "./shape.tsx";
import { STICKER } from "./skin/inks.ts";
import { cutName } from "./stickers.ts";

/** Past this many a card's signs are each drawn once, with how often after it ("Four spins"). */
const MOST = 3;

/** What `CardFace.pinned` says for a card that lays these on the line; nothing for one that names no kind at all. */
export const signsPinned = (symbols: readonly Kind[], text: string): string | undefined => (symbols.length > 0 ? symbols.join(" ") : KIND_SAID.test(text) ? "" : undefined);
const KIND_SAID = /\b(spin|grind|hand trick|flip)s?\b/i;

/** The sign before a kind's word, drawn by the word itself, so the two are never on two lines and the rule's text stays the text. */
const beforeWords = (): string =>
  KINDS.map((k) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-13 -13 26 26"><path fill-rule="evenodd" d="${icons[k]}" fill="${STICKER.ink[k]}"/></svg>`;
    return `.card-text [data-term="${TERM.kind[k]}"]::before { background-image: url("data:image/svg+xml,${encodeURIComponent(svg)}"); }`;
  }).join("\n") +
  `\n${KINDS.map((k) => `.card-text [data-term="${TERM.kind[k]}"]`).join(", ")} { white-space: nowrap; }` +
  `\n${KINDS.map((k) => `.card-text [data-term="${TERM.kind[k]}"]::before`).join(", ")} { content: ""; display: inline-block; width: 1.25em; height: 1.25em; margin-right: 0.16em; vertical-align: -0.28em; background-size: contain; background-repeat: no-repeat; }`;

const PLATE: CSSProperties = { position: "absolute", display: "inline-flex", alignItems: "center", gap: 2, padding: "2px 3px", background: "var(--game-ink)", color: "var(--game-bone)", borderRadius: 4, lineHeight: 1, pointerEvents: "none" };

/** How far inside its picture's corner the plate stands, in px. */
const INSIDE = 3;

/**
 * The cut of a card `h` px high, and its signs where it lays more than one, in the lower corner of its picture. Where a small card's words have taken the picture's room
 * they stand in the words alone, never over them.
 */
export function CardSigns(props: { readonly symbols: string; readonly h: number; /** The cut alone: its signs stand elsewhere on the card. */ readonly cutOnly?: boolean }) {
  const all = props.symbols === "" ? [] : (props.symbols.split(" ") as Kind[]);
  const each = [...new Set(all)];
  const plate = useRef<HTMLSpanElement>(null);
  // The card fits itself as it is laid out, and is drawn again for each step: its picture is found after each.
  useLayoutEffect(() => {
    const el = plate.current;
    const picture = el?.closest(".card")?.querySelector<HTMLElement>(".card-window");
    if (el == null) return;
    const holds = picture != null && picture.offsetHeight >= el.offsetHeight + INSIDE;
    el.style.visibility = holds ? "" : "hidden";
    if (holds) el.style.top = `${picture.offsetTop + ((picture.offsetParent as HTMLElement | null)?.offsetTop ?? 0) + picture.offsetHeight - el.offsetHeight - INSIDE}px`;
  });
  const px = Math.max(14, Math.min(28, Math.round(props.h * 0.11)));
  return (
    <>
      <style href="skate-kind-signs" precedence="default">
        {beforeWords()}
      </style>
      <span hidden data-cut={cutName(all)} />
      {all.length > 1 && props.cutOnly !== true && (
        <span ref={plate} aria-hidden="true" data-card-signs={props.symbols} className="display" style={{ ...PLATE, right: (props.h < 160 ? 5 : 7) + INSIDE, top: Math.round(28 + props.h * 0.09), fontSize: Math.round(px * 0.85) }}>
          {all.length <= MOST
            ? all.map((k, i) => <Glyph key={i} name={kindGlyph(k)} size={px} />)
            : each.map((k) => (
                <span key={k} style={{ display: "inline-flex", alignItems: "center" }}>
                  <Glyph name={kindGlyph(k)} size={px} />
                  {all.length > each.length && `×${all.filter((x) => x === k).length}`}
                </span>
              ))}
        </span>
      )}
    </>
  );
}
