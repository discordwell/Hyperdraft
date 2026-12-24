// A new run begins on the build that is live as he asks for it, whatever build the tab was opened on: the shell's own way
// (packages/shell/src/app/newest.ts says it whole), over this client's store and pages. AGAIN, a witness's deal, and
// REGULAR or HARD go through `StoreDeps.newest`; where another build stands at the address, the page loads anew and the
// run begins there by itself, as he asked for it. The guided cellar is no run, and begins where he is.

import { readBuild } from "../../../../shell/src/app/build.ts";
import type { Newest, NextRun } from "../../../../shell/src/app/newest.ts";
import { browserNewest, dropNext, isOther, nextRun } from "../../../../shell/src/app/newest.ts";
import { namespaceOf } from "../../../../shell/src/game.ts";
import { browserStore } from "../../../../shell/src/session/save.ts";
import type { KeyValueStore } from "../session/save.ts";
import type { Snapshot, Store } from "./store.ts";

const NS = namespaceOf("noir");

/** Where a run may be about to begin. */
const BEFORE_A_RUN: ReadonlySet<string> = new Set(["title", "tellers", "room9", "over"]);

/** Whether the title may load itself anew: nothing is over it, and it has no run to go on with. A finished run's account is none. */
export function idle(s: Pick<Snapshot, "screen" | "drawer" | "save">, reading: boolean): boolean {
  const { save } = s;
  return s.screen === "title" && s.drawer === null && !reading && save.kind !== "otherVariant" && (save.kind !== "ok" || save.envelope.state.screen.screen === "over");
}

/** The newest build, as this page finds it. `script`: the page's own first script. `reading`: whether the wiki is open. */
export function harrowNewest(store: () => Store, page: { readonly script: string; readonly commit: string | null }, reading: () => boolean): Newest {
  const mine = { base: document.baseURI, ...page };
  return browserNewest({
    ns: NS,
    tab: browserStore(NS, true),
    there: () => readBuild(mine.base),
    isOther: (there) => isOther(there, mine),
    idle: () => idle(store().getSnapshot(), reading()),
  });
}

/** Asks ahead which build is live: as he comes to a page a run may begin from, and as the tab comes back into view on one. */
export function looksAhead(store: Pick<Store, "getSnapshot" | "subscribe">, newest: Pick<Newest, "look">, win: EventTarget, doc: EventTarget & { readonly visibilityState: string }): void {
  let at = "";
  const look = () => {
    if (BEFORE_A_RUN.has(at) && doc.visibilityState === "visible") void newest.look();
  };
  const turned = () => {
    const { screen } = store.getSnapshot();
    if (screen === at) return;
    at = screen;
    look();
  };
  store.subscribe(turned);
  turned();
  doc.addEventListener("visibilitychange", look);
  win.addEventListener("focus", look);
  win.addEventListener("pageshow", look);
}

/** Begins the run the page before this one left for it, once. False where it left none. */
export function beginLeft(store: Pick<Store, "beginAsked">, tab: KeyValueStore | null = browserStore(NS, true), now = Date.now()): boolean {
  const run: NextRun | null = nextRun(tab, NS, now);
  dropNext(tab, NS);
  if (run !== null) store.beginAsked(run);
  return run !== null;
}
