// The way on from a run's end (2026-12-22): one press starts the next run on the difficulty just played, with no page
// between and the story's opening not shown again. Every start had cost three presses (the ending's button, HARD, START).
// The page that says how hard and the title stay beside it, quieter (`QUIET`). The ending is the game's page, so the
// game draws these where its page has room and gives the words, in its own voice.

import type { CSSProperties, ReactNode } from "react";
import type { Difficulty, GameShape, Send } from "../game.ts";
import { useStore } from "../app/context.tsx";
import { DIFFICULTY_NAME } from "../session/past.ts";
import { TipButton } from "./Button.tsx";
import { oneDeal, useDress, withNone } from "./Deals.tsx";

/** A control beside the main one: the page's own ink on its ground, with a thin line round it. */
export const QUIET: CSSProperties = { background: "transparent", color: "inherit", border: "var(--stroke-hair) solid currentColor" };

/** Whether an ending lays out the deals itself (ui/Deals.tsx `DealOffer`): after a win on Hard, for a player who is offered some. */
export function useEndingOffer(won: boolean, difficulty: Difficulty): boolean {
  const offered = useStore().dealsNow()?.offered.length ?? 0;
  return won && difficulty === "hard" && offered > 0;
}

/**
 * The main control of an ending: `label` is the game's ("Next video"), and after it what the next run plays: the
 * difficulty, or the deal just lost with, the same again. `noDeal`: the deals lie beside it, and this is the way on with none.
 * `says`: the game's own drawing of the two where it plays no deal, `on` "on Hard".
 */
export function AgainButton<G extends GameShape>(props: { readonly label: string; readonly difficulty: Difficulty; readonly send: Send<G>; readonly noDeal?: boolean; readonly says?: (on: string) => ReactNode; readonly className?: string | undefined; readonly style?: CSSProperties | undefined }) {
  const store = useStore();
  const dress = useDress();
  const { again } = dress.words;
  const on = DIFFICULTY_NAME[props.difficulty];
  const deal = props.noDeal === true ? null : store.deal();
  const variant = deal?.tuning ?? (props.noDeal === true ? store.withoutDeal() : (store.currentSession()?.variant() ?? null));
  return (
    <TipButton
      words={{ title: props.label, line: deal !== null ? `Start a new run on ${on} with the same ${oneDeal(dress)} now.` : props.noDeal === true ? `Start a new run on ${on}${withNone(dress)} now.` : `Start a new run on ${on} now.` }}
      data-control="again"
      data-move-on="new-run"
      className={props.className}
      style={props.style}
      onClick={() => props.send({ kind: "newRun", difficulty: props.difficulty, variant, again: true })}
    >
      {props.says !== undefined && deal === null && props.noDeal !== true ? (
        props.says(`on ${on}`)
      ) : (
        <>
          {props.label}
          {deal !== null ? (again?.on(deal.name) ?? ` with ${deal.name}`) : props.noDeal === true ? (again?.none ?? ", no deal") : `, on ${on}`}
        </>
      )}
    </TipButton>
  );
}

/** The quiet way to the new-run page, where the other difficulty is, and the deals once the player is offered some. `deals` false where they lie on this page already. */
export function ChooseButton<G extends GameShape>(props: { readonly send: Send<G>; readonly deals?: boolean; readonly className?: string | undefined; readonly style?: CSSProperties | undefined }) {
  const deals = useStore().dealsNow();
  const one = oneDeal(useDress());
  // A lost ending lays the one it brought beside this (ui/Deals.tsx `useFreshDeal`): only another is worth the way there.
  const more = props.deals !== false && deals?.offered.some((d) => d.id !== deals.fresh?.id) === true;
  const words = more ? { title: `Choose a ${one}`, line: `See the ${one}s laid out for your next run on Hard.` } : { title: "Choose how hard", line: "Pick Regular or Hard, then start a run." };
  return (
    <TipButton words={words} data-control="choose-run" data-move-on="new-run" className={props.className} style={props.className === undefined ? { ...QUIET, ...props.style } : props.style} onClick={() => props.send({ kind: "newRunPage" })}>
      {words.title}
    </TipButton>
  );
}
