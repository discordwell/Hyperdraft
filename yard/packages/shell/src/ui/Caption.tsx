// Lines said over the stage, as a video's captions (game.ts `Caption`; ask T6-video-bar): who says each in the display
// face, then the line, on the frame's caption ink. A fight's captions are lines (`data-words="line"`, counted apart from
// the words at rest, as the first game's line bubble is), at most CAPTION_WORDS words, and stand clear of every intent,
// status, plate, card and control: `screen.dress` fails one that covers any of them. A scene's lines (Scene.tsx) are
// the story's words and are drawn the same way.
//
// No term is marked in a line said or told (Words.tsx): the story says "door" and "cell" of the place it is in. Regression
// (2026-12-22): of twenty lines said over the Beast's fights that marked a term, fifteen meant no term by it ("a
// brand-new fire door", "in his cell for eleven years"), and no press reached one of them.

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef } from "react";
import { ATTR } from "../page.ts";
import { useFontsIn } from "./fonts.ts";
import { struck } from "./struck-out.tsx";

/** A line as a caption draws it: who says it (null: the telling's own), and the line. */
export type Said = { readonly by: string | null; readonly text: string };

/** The most of a line's box its speaker's name takes, where what is said stands on more than one line beside it: there the name goes onto more lines too. */
const NAME_SHARE = 0.4;

/** Whether text with these boxes, a box a run of it on a line, stands on more than one line. */
export const wraps = (boxes: readonly Pick<DOMRect, "top" | "bottom">[]): boolean => boxes.length > 1 && boxes.at(-1)!.top > (boxes[0]!.top + boxes[0]!.bottom) / 2;

/**
 * Keeps the names of lines that have wrapped to their share. Regression (a lead's look at 667 by 331, 2026-12-23): a name
 * never wrapped, and beside a long one a line of speech stood in a column a few words wide and was cut at its foot.
 */
function useNamesGive() {
  const lines = useRef<HTMLDivElement>(null);
  useFontsIn();
  useLayoutEffect(() => {
    for (const line of lines.current?.children ?? []) {
      // Who says it, then the line (`Captions`); the telling's own line stands alone.
      const [name, said] = line.children as unknown as [HTMLElement, HTMLElement | undefined];
      if (said === undefined) continue;
      name.style.maxWidth = "";
      const text = document.createRange();
      text.selectNodeContents(said);
      if (name.offsetWidth > line.clientWidth * NAME_SHARE && wraps([...text.getClientRects()])) name.style.maxWidth = `${NAME_SHARE * 100}%`;
    }
  });
  return lines;
}

/**
 * `words`: how the counter files a line (a fight's `line`, a scene's `story`); `by`: how it files who says it, with the
 * attributes the speaker's run carries (the intro's `data-intro-by`), by default as its line.
 */
export function Captions(props: { readonly lines: readonly Said[]; readonly words?: "line" | "story"; readonly by?: { readonly words: "line" | "screen"; readonly attrs?: Readonly<Record<string, string>> }; readonly style?: CSSProperties }) {
  const words = props.words ?? "line";
  const lines = useNamesGive();
  return (
    <div ref={lines} data-region="captions" className="col" style={{ alignItems: "center", gap: 6, pointerEvents: "none", ...props.style }}>
      {props.lines.map((l, i) => (
        <p key={i} {...{ [ATTR.caption]: "" }} style={{ margin: 0, display: "flex", alignItems: "baseline", gap: 8, maxWidth: "100%", padding: "3px 12px", borderRadius: "var(--radius)", background: "var(--caption, var(--ink))", color: "var(--on-caption, var(--paper))", fontSize: "var(--fs-lg)", lineHeight: 1.3, textAlign: "center", textWrap: "pretty" }}>
          {l.by !== null && (
            <span {...props.by?.attrs} data-words={props.by?.words ?? words} className="display" style={{ flex: "none", minWidth: "min-content", fontSize: "var(--fs-sm)", opacity: 0.85 }}>
              {struck(l.by)}
            </span>
          )}
          {/* Its lines set from the speaker's side: a wrapped line's box is as wide as the row, so centred lines stood far
              from the speaker's label, and the label and the words no longer read as one line said (ask T7-caption-wrap).
              No scrap of a word stands alone on its last row: at 667 by 331 "O-5." was broken there, "5." under the rest (2026-12-24). */}
          <span data-words={words} style={{ textAlign: "left" }}>
            {struck(l.text)}
          </span>
        </p>
      ))}
    </div>
  );
}
