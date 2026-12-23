// Why the same card is worth less, said once in a run: at the first of her cards that comes round again used, in Scuff's
// words, over its stamp (line.tsx `HandStamp`) and its smaller number. After that the picture says it (scuffed.tsx), and
// the words under the pointer.

import type { CSSProperties } from "react";
import { useEffect, useRef } from "react";
import type { Send } from "../../../packages/shell/src/game.ts";
import type { LineView } from "../mechanics/types.ts";
import type { Model, Shape } from "./shape.tsx";

/** 2026-12-23, the owner's own words: "Done it already this turn."; and of a card she did before this turn, in a line that has lain over it, "Done it already this line." */
export const AGAIN = { turn: "Done it already this turn.", line: "Done it already this line." } as const;

/** In ems of the words: the stamp's width and how far down its number reaches, the longest word with its box, and the first line of two ("Done it already"). */
const STAMP_EM = 3, STAMP_HIGH_EM = 1.3, WORD_EM = 3.8, TWO_LINES_EM = 7.4;

/** Which card of her hand it stands beside, the first of those that are used, and what it says there; null once it was said in this run, and while anything plays. */
export function againAt(m: Pick<Model, "toldAgain" | "shell">, hand: readonly { readonly uid: number }[], line: Pick<LineView, "worn" | "wornBefore"> | null): { readonly uid: number; readonly says: string } | null {
  if (line === null || m.toldAgain === true || m.shell.replayKind !== null) return null;
  const used = hand.find((h) => line.worn[String(h.uid)] !== undefined);
  return used === undefined ? null : { uid: used.uid, says: line.wornBefore.includes(String(used.uid)) ? AGAIN.line : AGAIN.turn };
}

/**
 * Where the words stand on a card with `sight` px in sight, its top at `top` and its stamp `stamp` px under that, so that
 * its name is never under them: right of the stamp; where that is no room for two lines, over the stamp on the card's edge;
 * where the stamp stands too high for that, right of it on more lines; where not one word fits there, under the stamp down
 * the card's picture; and on one narrower than a word over the row, which a foe's landing sign may hide.
 */
export function besideStamp(top: number, stamp: number, sight: number, px: number): CSSProperties {
  const left = px * STAMP_EM, room = sight - left - 3, two = px * TWO_LINES_EM;
  const wraps = { width: "max-content", fontSize: px } as const;
  if (room >= two) return { left, top: top + px * 0.7, maxWidth: room, ...wraps };
  if (sight >= two && stamp >= px) return { left: 0, top: top + stamp - 2 * px - 6, maxWidth: sight, ...wraps };
  if (room >= px * WORD_EM) return { left, top: top - px / 3, maxWidth: room, ...wraps };
  if (sight >= px * WORD_EM) return { left: 0, top: top + stamp + px * STAMP_HIGH_EM, maxWidth: sight, ...wraps };
  return { left: 0, top: top - px - 4, whiteSpace: "nowrap", fontSize: px };
}

/**
 * The words, on a line's own ground (the shell's ui/Caption.tsx) in her verdigris, on the card's own picture beside its
 * stamp (`besideStamp`): they lie over nothing of another card, clear of the landing signs that hang into the strip over
 * the hand, and move with this one. Her next press, wherever it falls, ends them, and does what it would have done without.
 */
export function Again(props: { readonly says: string; readonly send: Send<Shape>; readonly style: CSSProperties }) {
  const send = useRef(props.send);
  send.current = props.send;
  useEffect(() => {
    const told = (): void => send.current({ kind: "local", msg: { t: "toldAgain" } });
    for (const press of ["pointerdown", "keydown"]) addEventListener(press, told, true);
    return () => {
      for (const press of ["pointerdown", "keydown"]) removeEventListener(press, told, true);
    };
  }, []);
  return (
    <p data-again="" role="status" className="display" data-words="line" style={{ position: "absolute", margin: 0, padding: "2px 4px", boxSizing: "border-box", borderRadius: "var(--radius)", background: "var(--caption, var(--ink))", color: "var(--hot)", lineHeight: 1, pointerEvents: "none", zIndex: 3, animation: "skate-would var(--short) ease-out", ...props.style }}>
      {props.says}
    </p>
  );
}
