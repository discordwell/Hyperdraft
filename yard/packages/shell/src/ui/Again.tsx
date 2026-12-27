// The way on from a run's end (2026-12-22): one press starts the next run on the difficulty just played, with no page
// between and the story's opening not shown again. Every start had cost three presses (the ending's button, HARD, START).
// The other difficulty and the title stand beside it, quieter (`QUIET`). The ending is the game's page, so the game draws
// these where its page has room and gives the words, in its own voice.

import type { CSSProperties, ReactNode } from "react";
import type { Difficulty, GameShape, Send } from "../game.ts";
import { useStore } from "../app/context.tsx";
import { START_CONTROL, beginOn } from "../app/starts.ts";
import { levelName } from "../session/past.ts";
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
 * `children`: a drawing of the game's that stands in the words' place; who cannot see it hears the words.
 */
export function AgainButton<G extends GameShape>(props: { readonly label: string; readonly difficulty: Difficulty; readonly send: Send<G>; readonly noDeal?: boolean; readonly className?: string | undefined; readonly style?: CSSProperties | undefined; readonly children?: ReactNode }) {
  const store = useStore();
  const dress = useDress();
  const { again } = dress.words;
  const on = levelName(props.difficulty, store.hard()?.at);
  const deal = props.noDeal === true ? null : store.deal();
  const variant = deal?.tuning ?? (props.noDeal === true ? store.withoutDeal(props.difficulty) : (store.currentSession()?.variant() ?? null));
  const says = `${props.label}${deal !== null ? (again?.on(deal.name) ?? ` with ${deal.name}`) : props.noDeal === true ? (again?.none ?? ", no deal") : `, on ${on}`}`;
  return (
    <TipButton
      words={{ title: props.label, line: deal !== null ? `Start a new run on ${on} with the same ${oneDeal(dress)} now.` : props.noDeal === true ? `Start a new run on ${on}${withNone(dress)} now.` : `Start a new run on ${on} now.` }}
      data-control="again"
      aria-label={props.children === undefined ? undefined : says}
      data-move-on="new-run"
      className={props.className}
      style={props.style}
      onClick={() => props.send({ kind: "newRun", difficulty: props.difficulty, variant, again: true })}
    >
      {props.children ?? says}
    </TipButton>
  );
}

/**
 * The way to the other difficulty than the one just played, by its name, in one press (2026-12-24, the owner: "instead of the hard/easy start
 * where you have to click new game and then difficulty"): it begins the run, on Hard by the page the deals lie on where the player is offered some.
 */
export function OtherButton(props: { readonly difficulty: Difficulty; readonly className?: string | undefined; readonly style?: CSSProperties | undefined; readonly children?: ReactNode }) {
  const store = useStore();
  const other = props.difficulty === "hard" ? "regular" : "hard";
  const on = levelName(other, store.hard()?.at);
  return (
    <TipButton words={{ title: on, line: `Start a new run on ${on} now.` }} data-control={START_CONTROL[other]} data-move-on="new-run" aria-label={props.children === undefined ? undefined : on} className={props.className} style={props.className === undefined ? { ...QUIET, ...props.style } : props.style} onClick={() => beginOn(store, other, true)}>
      {props.children ?? on}
    </TipButton>
  );
}
