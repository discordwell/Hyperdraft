// Fetches what the player can meet next while they look at what is up (assets/next.ts says what, assets/ahead.ts how): the
// title fetches the first scene, a fight the way home, the board every lead and the fight behind it.

import { ahead, pictureErrand } from "../assets/ahead.ts";
import type { Here } from "../assets/next.ts";
import { filesOf, nextFrom } from "../assets/next.ts";
import type { Snapshot, Store } from "./store.ts";

/** What of a snapshot decides what comes next. */
export function hereOf(s: Snapshot): Here {
  const obs = s.obs;
  return {
    screen: s.screen,
    profile: s.profile,
    prologue: s.prologue,
    act: obs?.run.act ?? 1,
    encounter: s.encounter,
    deck: obs?.run.deck.map((c) => c.card) ?? [],
    leads: obs?.screen.view === "board" ? obs.screen.leads.map((l) => l.lead) : [],
  };
}

export function installFetchAhead(store: Store): void {
  let was = "";
  const follow = () => {
    const here = hereOf(store.getSnapshot());
    const now = [here.screen, here.act, here.encounter?.case.id, here.prologue !== null, here.deck.length, ...here.leads].join(" ");
    if (now === was) return;
    was = now;
    const next = nextFrom(store.game, here);
    ahead.want(filesOf(next.near, here.act).map(pictureErrand), filesOf(next.far, here.act).map(pictureErrand));
  };
  store.subscribe(follow);
  follow();
  void import("../../stage/parts.ts").catch(() => undefined);
}
