// The ways to begin on a title's own buttons (starts.ts has what they are and why). `useStarts` hands a page the ways as
// they stand now, each with its word, its line and what goes on its button: the shell's own title draws them with
// `StartButton`, and a title a game draws itself hangs `way.button` on whatever it has for one, or uses `StartButton` in
// its own dress. The question a press asks, the double click, Escape and a press elsewhere are all kept here.

import type { ButtonHTMLAttributes, CSSProperties, MouseEvent, ReactNode } from "react";
import { useEffect, useState } from "react";
import type { Difficulty } from "../game.ts";
import { useHeldKey } from "../ui/click.ts";
import { useEscape } from "../ui/escape.ts";
import { ruleSays } from "../session/harder.ts";
import { levelName } from "../session/past.ts";
import type { TipExtra, TipWords } from "../ui/Tip.tsx";
import { useTip } from "../ui/Tip.tsx";
import { useAsLeft } from "./as-left.ts";
import { useSnap, useStore } from "./context.tsx";
import { goingOn } from "./going-on.ts";
import type { Asking, StartId } from "./starts.ts";
import { GIVES_UP, START_CONTROL, START_WORD, beginOn, beside, dealsFirst, givesUpQuestion, litOf, pressOn, tutorialTip, underIt } from "./starts.ts";

/** One way to begin, as it stands now. */
export type Way = {
  readonly id: StartId;
  readonly word: string;
  /** What stands under the word now: the question while it asks one, else its own line; null for none. */
  readonly line: string | null;
  /** The line it has at rest, and the question a press on it asks first (null: it begins at once), for a button that keeps room for both. */
  readonly rests: string | null;
  readonly asks: string | null;
  readonly asking: boolean;
  /** The one to press. */
  readonly lit: boolean;
  /** What its button carries: its name on the page, its press and its explanation. */
  readonly button: ButtonHTMLAttributes<HTMLButtonElement>;
};

/** `onward`: the run that waits, first of all where there is one. `ending`: a run that is over, whose ending can be seen again; a quiet button, never first. */
export type Starts = { readonly onward: Way | null; readonly regular: Way; readonly hard: Way; readonly tutorial: Way | null; readonly ending: Way | null };

/**
 * What a title may have of its own in how it begins. `goes`: a way out of its picture: it is handed what begins the run and
 * calls it when it is through (the page of deals comes at once). `under`: false on a title with no line under Regular and
 * Hard: what stands there in other games is said with the rest as one points at them. `hard`: what is drawn under what Hard is.
 */
export type OwnStarts = { readonly goes?: (begin: () => void) => void; readonly under?: false; readonly hard?: TipExtra | undefined };

export function useStarts(own: OwnStarts = {}): Starts {
  const store = useStore();
  const { save } = useSnap().shell;
  const { words } = store.game, harder = store.hard();
  const [asking, setAsking] = useState<Asking | null>(null);
  const takeBack = () => setAsking(null);
  useEscape(takeBack, asking !== null);
  useEffect(() => {
    if (asking === null) return;
    const elsewhere = (e: Event) => {
      if ((e.target as Element | null)?.closest?.("[data-asking]") == null) takeBack();
    };
    addEventListener("pointerdown", elsewhere, true);
    return () => removeEventListener("pointerdown", elsewhere, true);
  }, [asking !== null]);

  const { going, litNow, gives, lesson } = useAsLeft(() => ((on) => ({ going: on, litNow: litOf(store, on?.first === true), gives: store.givesUp(), lesson: tutorialTip(store) }))(goingOn(save)));
  // While a button asks, it is the one that is lit: a title that dresses only the lit one shows the question too.
  const lit = asking?.on ?? litNow;
  const question = gives === null ? null : givesUpQuestion(gives);

  const way = (id: StartId, tip: ReturnType<typeof useTip>, moves: string, rests: string | null, press: (e: MouseEvent<HTMLButtonElement>) => void, asks: string | null = null): Way => {
    const asked = asks !== null && asking?.on === id;
    return {
      id,
      word: id === "hard" ? levelName("hard", harder?.at) : START_WORD[id],
      line: asked ? asks : rests,
      rests,
      asks,
      asking: asked,
      lit: lit === id,
      button: {
        type: "button",
        ...tip,
        "data-control": START_CONTROL[id],
        "data-move-on": moves,
        ...(lit === id ? { "data-lit": "" } : {}),
        ...(asked ? { "data-asking": "" } : {}),
        onClick: press,
      } as ButtonHTMLAttributes<HTMLButtonElement>,
    };
  };
  const held = useHeldKey();
  const begins = (on: Difficulty) => (e: MouseEvent<HTMLButtonElement>) => {
    const next = pressOn(asking, on, e.timeStamp, question !== null, held(e));
    if (next !== "begin") return setAsking(next);
    const begin = () => beginOn(store, on);
    // On its way out of a title's picture what he pressed stays the lit one: the light went back to CONTINUE.
    if (own.goes !== undefined && !dealsFirst(store, on)) return own.goes(begin);
    takeBack();
    begin();
  };
  const under = (d: Difficulty): string | null => (own.under === false ? null : underIt(words, d));
  const ends = gives === null ? [] : [GIVES_UP];
  const tips: Readonly<Record<StartId, ReturnType<typeof useTip>>> = {
    continue: useTip(going?.words ?? NO_WORDS),
    regular: useTip({ title: START_WORD.regular, line: [beside(words, "regular"), ...ends].join("\n") }),
    hard: useTip({ title: levelName("hard", harder?.at), line: [beside(words, "hard"), ...(harder?.rules ?? []).map(ruleSays), ...ends].join("\n"), extra: own.hard }),
    tutorial: useTip(lesson),
  };
  const goes = going === null ? null : way("continue", tips.continue, "continue", going.at, () => void store.send({ kind: "continue" }));
  return {
    onward: going?.first === true ? goes : null,
    regular: way("regular", tips.regular, "start", under("regular"), begins("regular"), question),
    hard: way("hard", tips.hard, "start", under("hard"), begins("hard"), question),
    tutorial: store.tutorial === null ? null : way("tutorial", tips.tutorial, "lesson", words.starts?.tutorial ?? null, () => void store.openTutorial()),
    ending: going === null || going.first || goes === null ? null : { ...goes, word: going.label },
  };
}
const NO_WORDS: TipWords = { title: "", line: "" };

/** The line under a way's word, in the room it needs at rest and as it asks: nothing on the page moves between the two. */
export function StartLine({ way, className, style }: { readonly way: Way; readonly className?: string; readonly style?: CSSProperties }) {
  const { rests, asks, asking } = way;
  if (rests === null && asks === null) return null;
  const gone: CSSProperties = { visibility: "hidden" };
  return (
    <small data-start-line={asks === null ? "" : "asks"} data-start-bare={rests === null ? "" : undefined} className={className} style={style}>
      <span {...(way.id === "continue" ? { "data-region": "goes-on" } : {})} {...(asking ? { "aria-hidden": true, style: gone } : {})}>
        {rests}
      </span>
      {asks !== null && (
        <span role="status" {...(asking ? {} : { "aria-hidden": true, style: gone })}>
          {asks}
        </span>
      )}
    </small>
  );
}

/** A way's button: its word and its line, or what a game draws in their place (`children`), which has the line in it by `StartLine`. */
export function StartButton({ way, children, className, style }: { readonly way: Way; readonly children?: ReactNode; readonly className?: string; readonly style?: CSSProperties }) {
  return (
    <button {...way.button} className={className} style={style}>
      {children ?? (
        <>
          <span data-start-word="">{way.word}</span>
          <StartLine way={way} />
        </>
      )}
    </button>
  );
}
