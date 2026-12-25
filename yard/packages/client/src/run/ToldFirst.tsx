// Somebody who may tell the next run on Hard, chosen by finger, wherever they stand (TitlePage.tsx, Room9.tsx, Bench.tsx). A
// pointer has read who it is and what is different their way before it presses, and one click begins the run. A finger has
// read nothing: its first press says it, large, on a paper that stays, and a press on that paper or on the same face begins.
//
// Regression (a stranger with a phone, 2026-12-24): one press on a face began the run, and that whoever is beaten gets up
// again was learned in its fourth turn. The title's first script draws this too: nothing of the game is imported here.

import type { MouseEvent, ReactNode } from "react";
import { useEffect, useState } from "react";
import type { Asking } from "../../../shell/src/app/starts.ts";
import { pressOn } from "../../../shell/src/app/starts.ts";
import { inputKind } from "../shared/app/input.ts";

/** Whether a finger (or a pen) made the click that is being answered. Asked of the press and not of its click: Safari says of a finger's click that a mouse made it. */
export const byFinger = (): boolean => inputKind() === "touch";

/** What a press asks, or says (`told`: on the paper below), until the next one. */
export type Asked<W extends string> = Asking<W> & { readonly told?: boolean };

/** What stands open on a page until it is pressed again: closed by a press anywhere but on `of` it, and by Escape. `kept`: beside the page, for one whose place another takes. */
export function useAsking<W extends string>(of: (on: W) => string, kept?: { now: Asked<W> | null }) {
  const [asked, set] = useState<Asked<W> | null>(kept?.now ?? null);
  const ask = (a: Asked<W> | null) => {
    if (kept !== undefined) kept.now = a;
    set(a);
  };
  const what = asked?.on ?? null;
  useEffect(() => {
    if (what === null) return;
    const elsewhere = (e: Event) => {
      if (!(e.target instanceof Element) || e.target.closest(of(what)) === null) ask(null);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopImmediatePropagation();
      ask(null);
    };
    window.addEventListener("pointerdown", elsewhere, true);
    window.addEventListener("keydown", key, true);
    return () => {
      window.removeEventListener("pointerdown", elsewhere, true);
      window.removeEventListener("keydown", key, true);
    };
  }, [what]);
  return { asked, ask };
}

/** Where a run has ended: whose words stand open, and what a press on one of them does. */
export function useToldFirst(begin: (id: string) => void) {
  const { asked, ask } = useAsking<string>((id) => `[data-witness="${id}"]`);
  return {
    open: asked?.on ?? null,
    press: (id: string) => (e: MouseEvent) => {
      const now = pressOn(asked, id, e.timeStamp, byFinger());
      ask(now === "begin" ? null : now);
      if (now === "begin") begin(id);
    },
  };
}

/** The paper: who it is, what is different their way, and the bar that begins it, or, over a saved run, asks what is given up. The whole of it is the button. It is to be read the moment it comes, so it is no `data-move-on` (shared/ui/aim.ts), which stands dark under the finger it came up by: `pressOn` keeps a second tap off it. */
export function ToldFirst(props: { readonly name: string; readonly face: ReactNode; /** None before the game has come. */ readonly line?: string | undefined; readonly has?: string | null | undefined; readonly asks?: ReactNode; readonly at: Readonly<Record<`data-${string}`, string>>; readonly onClick: (e: MouseEvent) => void }) {
  return (
    <button type="button" className="told-first" data-region="told-first" {...props.at} onClick={props.onClick}>
      <span className="told-face">{props.face}</span>
      <span className="told-name">
        {props.name}
        <small>on Hard</small>
      </span>
      <span className="told-line" role="status" data-words="rules">
        {props.line}
      </span>
      {props.has != null && <span className="told-has">{props.has}</span>}
      <span className="told-begins">{props.asks ?? "BEGIN"}</span>
    </button>
  );
}

export const TOLD_CSS = `/* What a finger's first press on somebody says (ToldFirst.tsx): a paper as large as its words, with the yellow bar at its foot. */
button.told-first { position: absolute; z-index: 4; display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 0.5em 0.7em; min-width: 0; min-height: 0; padding: 0.7em 0.7em 0; border: 0; border-radius: 0; background: var(--paper); color: var(--on-paper); box-shadow: 6px 8px 0 color-mix(in srgb, var(--paper-shade) 55%, transparent); font-family: var(--font-body); line-height: 1.28; letter-spacing: 0; text-align: left; text-transform: none; white-space: normal; animation: told-comes calc(130ms * var(--pace)) var(--ease-out); }
@keyframes told-comes { from { opacity: 0; translate: 0 14px; } }
.told-face { position: relative; display: block; width: 3.4em; aspect-ratio: 1; overflow: hidden; background: var(--ink); }
.told-name { font-family: var(--font-display); font-size: 1.6em; line-height: 1; letter-spacing: 0.02em; text-transform: uppercase; }
.told-name small { display: block; margin-top: 0.15em; font-size: 0.62em; }
.told-line, .told-has, .told-begins { grid-column: 1 / -1; }
/* Three rows are kept for words that have still to come. */
.told-line:empty { min-height: 3.84em; }
.told-has { font-size: 0.8em; opacity: 0.8; }
.told-begins { display: flex; align-items: center; margin: 0.15em -0.5em 0; padding: 0 0.5em; min-height: var(--told-bar, 44px); background: var(--spot); color: var(--on-spot); font-family: var(--font-display); font-size: 1.4em; line-height: 1; letter-spacing: 0.02em; }
.told-begins .front-asks { font-size: 1em; padding: 6px 0; white-space: normal; }`;
