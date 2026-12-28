// The way on from a run's end, the title's own rows (TitlePage.tsx): the run just played first and lit (after a win on
// Regular by one who has not won on Hard, HARD), the other difficulty under it, each begun at one press, and the title
// beside it, small.

import type { ReactNode } from "react";
import type { Difficulty } from "@yard/core";
import { useStore } from "../../shared/app/context.tsx";
import type { TipWords } from "../../shared/ui/Tip.tsx";
import { useTip } from "../../shared/ui/Tip.tsx";
import { frontChoice } from "../TitlePage.tsx";
import { hardDoes } from "../hard-does.ts";

/** One of the rows. */
export function Row(props: { readonly control: string; readonly on: "again" | "title"; readonly first?: boolean; readonly small?: boolean; readonly tip?: TipWords; readonly press: () => void; readonly children: ReactNode }) {
  const tip = useTip(props.tip ?? { title: "", line: "" });
  return (
    <button type="button" {...(props.tip === undefined ? {} : tip)} data-control={props.control} data-move-on={props.on} {...frontChoice(props.first === true, props.small)} onClick={props.press}>
      {props.children}
    </button>
  );
}

/** What Hard is, for whoever points at it. */
export function useHardTip(): TipWords {
  const store = useStore();
  return { page: "t:hard", title: "Hard", line: hardDoes(store.pageGame.content), large: true, width: 400 };
}

/** HARD or REGULAR, begun straight from here; `again`, the one he has just won. `of`: what of it one has not had yet, which `means` explains under the pointer. */
export function Begins(props: { readonly difficulty: Difficulty; readonly first?: boolean; readonly again?: boolean; readonly of?: ReactNode; readonly means?: string }) {
  const store = useStore();
  const does = useHardTip();
  const hard = props.means === undefined ? does : { ...does, line: `${props.means}\n${does.line}` };
  return (
    <Row control={props.difficulty} on="again" first={props.first === true} {...(props.difficulty === "hard" ? { tip: hard } : {})} press={() => store.next(props.difficulty)}>
      {props.difficulty.toUpperCase()}
      {props.again === true && " AGAIN"}
      {props.of}
    </Row>
  );
}

/** The run just played, once more: `on` says as what. */
export function Again(props: { readonly on: ReactNode }) {
  const store = useStore();
  return (
    <Row control="again" on="again" first press={() => store.again()}>
      AGAIN, FROM THE TOP
      <span className="serif end-on" data-region="again-on">
        {props.on}
      </span>
    </Row>
  );
}

export const ToTitle = () => {
  const store = useStore();
  return (
    <Row control="title" on="title" small press={() => store.toTitle()}>
      TITLE
    </Row>
  );
};
