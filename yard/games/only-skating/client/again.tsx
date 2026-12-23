// Why the same card is worth less, said once in a run: beside the first of her cards that comes round again used, in Scuff's
// words, where its stamp is (line.tsx `HandStamp`) and its smaller number. After that the picture says it (scuffed.tsx), and
// the words under the pointer.

import type { CSSProperties } from "react";
import { useEffect, useRef } from "react";
import type { Send } from "../../../packages/shell/src/game.ts";
import type { LineView } from "../mechanics/types.ts";
import type { Model, Shape } from "./shape.tsx";

/** 2026-12-23, the owner's own words: "Done it already this turn."; and of a card she did before this turn, in a line that has lain over it, "Done it already this line." */
export const AGAIN = { turn: "Done it already this turn.", line: "Done it already this line." } as const;

/** Which card of her hand it stands beside, the first of those that are used, and what it says there; null once it was said in this run, and while anything plays. */
export function againAt(m: Pick<Model, "toldAgain" | "shell">, hand: readonly { readonly uid: number }[], line: Pick<LineView, "worn" | "wornBefore"> | null): { readonly uid: number; readonly says: string } | null {
  if (line === null || m.toldAgain === true || m.shell.replayKind !== null) return null;
  const used = hand.find((h) => line.worn[String(h.uid)] !== undefined);
  return used === undefined ? null : { uid: used.uid, says: line.wornBefore.includes(String(used.uid)) ? AGAIN.line : AGAIN.turn };
}

/**
 * The words, drawn as a line said is (the shell's ui/Caption.tsx), on the card itself beside its stamp: they lie over nothing
 * of another card and move with this one. Her next press, wherever it falls, ends them, and does what it would have done without.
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
    <p data-again="" role="status" data-words="line" style={{ position: "absolute", margin: 0, padding: "3px 6px", boxSizing: "border-box", borderRadius: "var(--radius)", background: "var(--caption, var(--ink))", color: "var(--on-caption, var(--paper))", lineHeight: 1.15, textAlign: "left", textWrap: "balance", pointerEvents: "none", zIndex: 3, animation: "skate-would var(--short) ease-out", ...props.style }}>
      {props.says}
    </p>
  );
}
