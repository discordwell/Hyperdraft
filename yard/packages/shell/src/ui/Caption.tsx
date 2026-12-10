// Lines said over the stage, as a video's captions (game.ts `Caption`; ask T6-video-bar): who says each in the display
// face, then the line, on the frame's caption ink. A fight's captions are lines (`data-words="line"`, counted apart from
// the words at rest, as the first game's line bubble is), at most CAPTION_WORDS words, and stand clear of every intent,
// status, plate, card and control: `screen.dress` fails one that covers any of them. A scene's lines (Scene.tsx) are
// the story's words and are drawn the same way.

import type { CSSProperties } from "react";
import { ATTR } from "../page.ts";

/** A line as a caption draws it: who says it (null: the telling's own), and the line. */
export type Said = { readonly by: string | null; readonly text: string };

export function Captions(props: { readonly lines: readonly Said[]; readonly words?: "line" | "story"; readonly style?: CSSProperties }) {
  return (
    <div data-region="captions" className="col" style={{ alignItems: "center", gap: 6, pointerEvents: "none", ...props.style }}>
      {props.lines.map((l, i) => (
        <p key={i} {...{ [ATTR.caption]: "" }} data-words={props.words ?? "line"} style={{ margin: 0, display: "flex", alignItems: "baseline", gap: 8, maxWidth: "100%", padding: "3px 12px", borderRadius: "var(--radius)", background: "var(--caption, var(--ink))", color: "var(--on-caption, var(--paper))", fontSize: "var(--fs-lg)", lineHeight: 1.3, textAlign: "center" }}>
          {l.by !== null && (
            <span className="display" style={{ flex: "none", fontSize: "var(--fs-sm)", opacity: 0.85 }}>
              {l.by}
            </span>
          )}
          <span>{l.text}</span>
        </p>
      ))}
    </div>
  );
}
