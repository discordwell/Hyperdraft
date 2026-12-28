// A page whose drawing threw. React takes the whole page away then, and what was left was the bare ground with no word on
// it: a player in the middle of a fight had an empty page, and only one who thought to load it anew and press CONTINUE
// found the run again (a stranger's run, 2026-12-24). Now the page says that it stopped, and one press goes on: it loads the
// page anew, which opens the run where it was saved. The run is written with every step, so nothing of it is lost.
//
// A page that stops again soon after such a press would stop at the same place for ever: then the title is offered.
// Nothing here goes on by itself. A page whose script never came says so in the same manner (`The game did not load.`).

import type { ReactNode } from "react";
import { Component } from "react";
import type { Namespace } from "../game.ts";
import { KEY, storageKey } from "../game.ts";
import type { KeyValueStore } from "../session/save.ts";

export const STOPPED_WORDS = { stopped: "The page stopped.", again: "The page stopped again.", saved: "Your run is saved.", on: "Go on", title: "To the title" } as const;

/** A page that came by GO ON and stops within this long stopped at the same thing. */
export const AGAIN_MS = 30_000;
/** How long the page that comes may take to go on with the run: later, he has come to it for something else. */
export const BACK_MS = 120_000;

/** Leaves word for the page that comes next in this tab to open the run. Where the tab keeps nothing it opens on the title, which offers it. */
export function leaveBack(tab: KeyValueStore | null, ns: Namespace, now: number): void {
  try {
    tab?.setItem(storageKey(ns, KEY.back), String(now));
  } catch {
    // The title offers the run.
  }
}

/** Whether the page before this one left it the run to open: said once. */
export function takeBack(tab: KeyValueStore | null, ns: Namespace, now: number): boolean {
  try {
    const at = tab?.getItem(storageKey(ns, KEY.back)) ?? null;
    if (at === null) return false;
    tab!.removeItem(storageKey(ns, KEY.back));
    return Math.abs(now - Number(at)) <= BACK_MS;
  } catch {
    return false;
  }
}

type Props = {
  /** Whether this page came by GO ON (`takeBack`). */
  readonly back: boolean;
  /** Whether a run is saved now. */
  readonly saved: () => boolean;
  /** Loads the page anew: into the run, or on the title. */
  readonly load: (into: "run" | "title") => void;
  readonly now: () => number;
  readonly children: ReactNode;
};

const inset = (side: "top" | "right" | "bottom" | "left"): string => `calc(20px + env(safe-area-inset-${side}, 0px))`;

/** Stands round the whole page, outside all it is drawn with. */
export class Stopped extends Component<Props, { readonly stopped: boolean }> {
  override state = { stopped: false };
  private readonly came = this.props.now();
  private again: boolean | null = null;
  static getDerivedStateFromError(): { readonly stopped: boolean } {
    return { stopped: true };
  }
  override render(): ReactNode {
    const { back, saved, load, now, children } = this.props;
    if (!this.state.stopped) return children;
    const again = (this.again ??= back && now() - this.came < AGAIN_MS), words = STOPPED_WORDS;
    return (
      <div data-region="stopped" role="alert" style={{ position: "absolute", inset: 0, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, padding: `${inset("top")} ${inset("right")} ${inset("bottom")} ${inset("left")}`, background: "var(--ground)", color: "var(--on-ground, var(--paper))", textAlign: "center" }}>
        <p style={{ margin: 0, fontSize: 22, lineHeight: 1.35, textWrap: "balance" }}>
          {again ? words.again : words.stopped}
          {saved() && ` ${words.saved}`}
        </p>
        <button type="button" data-control={again ? "to-title" : "go-on"} autoFocus onClick={() => load(again ? "title" : "run")} style={{ minHeight: 48, padding: "0 24px", fontSize: 20 }}>
          {again ? words.title : words.on}
        </button>
      </div>
    );
  }
}
