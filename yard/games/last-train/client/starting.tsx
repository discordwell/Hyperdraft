// What starts a run: one press on REGULAR or on HARD, on the title (title.tsx), at a run's end (ended.tsx) and past the
// Slag Run (start.tsx).
//
// 2026-12-24, the owner: "general rule instead of the hard/easy start where you have to click new game and then
// difficulty every game should have a "Regular" and a "Hard" difficulty options, as well as a tutorial that you can click
// on". So there is no page between the title and a run: the three stand on the title, and every way to a new run names
// its difficulty.

import type { CSSProperties, ReactNode } from "react";
import type { Difficulty, ViewProps } from "../../../packages/shell/src/game.ts";
import { difficultyLine } from "../../../packages/shell/src/app/NewRun.tsx";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { DIFFICULTY_NAME, streakLine } from "../../../packages/shell/src/session/past.ts";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Shape } from "./shape.tsx";
import { CONTROL, openKey } from "./shape.tsx";

type Send = ViewProps<Shape>["send"];

/** The tutorial, by what it is called wherever it is offered. */
export const TUTORIAL = { title: "Tutorial", line: "Your first fight, one step at a time. A saved run waits." } as const;

/** Opens the tutorial's fight from its first turn. */
export function openTutorial(send: Send): void {
  send({ kind: "start", name: "tutorial" });
  send({ kind: "act", key: openKey("tutorial") });
}

/** What a difficulty is, and his wins in a row on it: to somebody who has won on Regular, those say more than whom it is for. */
export function useRunWords(difficulty: Difficulty): TipWords {
  const store = useStore();
  const line = difficultyLine(store.game.words, difficulty);
  const ran = streakLine(store.past.streaks[difficulty], difficulty);
  return { title: DIFFICULTY_NAME[difficulty], line: ran === null ? line : difficulty === "regular" ? ran : `${line} ${ran}` };
}

/** Starts a run on a difficulty with one press. `again`: at the end of another, whose player has just had the story's opening. */
export function RunButton(props: { readonly difficulty: Difficulty; readonly send: Send; readonly again?: boolean; readonly style?: CSSProperties; readonly children: ReactNode }) {
  const { difficulty } = props;
  const store = useStore();
  return (
    <TipButton words={useRunWords(difficulty)} data-control={CONTROL[difficulty]} data-move-on="start" {...(props.style === undefined ? {} : { style: props.style })} onClick={() => props.send({ kind: "newRun", difficulty, variant: store.getSnapshot().shell.variant, ...(props.again === true ? { again: true } : {}) })}>
      {props.children}
    </TipButton>
  );
}
