// The way on from a run's end (2026-12-22): one press starts the next run on the difficulty just played, with no page
// between and the story's opening not shown again. Every start had cost three presses (the ending's button, HARD, START).
// The page that says how hard and the title stay beside it, quieter (`QUIET`). The ending is the game's page, so the
// game draws these where its page has room and gives the words, in its own voice.

import type { CSSProperties } from "react";
import type { Difficulty, GameShape, Send } from "../game.ts";
import { useStore } from "../app/context.tsx";
import { DIFFICULTY_NAME } from "../session/past.ts";
import { TipButton } from "./Button.tsx";

/** A control beside the main one: the page's own ink on its ground, with a thin line round it. */
export const QUIET: CSSProperties = { background: "transparent", color: "inherit", border: "var(--stroke-hair) solid currentColor" };

/** The main control of an ending: `label` is the game's ("Next video"), and the difficulty the next run plays is said after it. */
export function AgainButton<G extends GameShape>(props: { readonly label: string; readonly difficulty: Difficulty; readonly send: Send<G>; readonly className?: string | undefined; readonly style?: CSSProperties | undefined }) {
  const store = useStore();
  const on = DIFFICULTY_NAME[props.difficulty];
  return (
    <TipButton
      words={{ title: props.label, line: `Start a new run on ${on} now.` }}
      data-control="again"
      data-move-on="new-run"
      className={props.className}
      style={props.style}
      onClick={() => props.send({ kind: "newRun", difficulty: props.difficulty, variant: store.currentSession()?.variant() ?? null, again: true })}
    >
      {props.label}, on {on}
    </TipButton>
  );
}

/** The quiet way to the new-run page, where the other difficulty is. */
export function ChooseButton<G extends GameShape>(props: { readonly send: Send<G>; readonly className?: string | undefined; readonly style?: CSSProperties | undefined }) {
  return (
    <TipButton words={{ title: "Choose how hard", line: "Pick Regular or Hard, then start a run." }} data-control="choose-run" data-move-on="new-run" className={props.className} style={props.className === undefined ? { ...QUIET, ...props.style } : props.style} onClick={() => props.send({ kind: "newRunPage" })}>
      Choose how hard
    </TipButton>
  );
}
