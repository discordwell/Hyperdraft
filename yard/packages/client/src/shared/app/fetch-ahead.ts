// Fetches what the player can meet next while they look at what is up (assets/next.ts says what, assets/ahead.ts how): the
// title fetches the first scene, a fight the way home, the board every lead and the fight behind it. The code of what
// comes next goes with its pictures (parts.ts): the first scene's place by itself, then the fight's page, the title's picture and
// the fight's stage; the screens between fights before the pictures of them.

import type { Errand } from "../assets/ahead.ts";
import { ahead, pictureErrand } from "../assets/ahead.ts";
import type { Here } from "../assets/next.ts";
import { filesOf, nextFrom } from "../assets/next.ts";
import type { Later } from "./later.tsx";
import { BETWEEN, FIGHT, OPENING, STAGE, TITLE_PICTURE } from "./parts.ts";
import type { Snapshot, Store } from "./store.ts";

const code = (name: string, part: Later<unknown>): Errand => ({ name, go: () => part.load(), alone: true });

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
    reading: s.reading,
  };
}

export function installFetchAhead(store: Store): void {
  let was = "";
  let unheard = () => {};
  const follow = () => {
    const here = hereOf(store.getSnapshot());
    const now = [here.screen, here.act, here.encounter?.case.id, here.prologue !== null, here.deck.length, here.reading, ...here.leads].join(" ");
    if (now === was) return;
    was = now;
    unheard();
    const next = nextFrom(store.game, here);
    const pictures = filesOf(next.near, here.act).map(pictureErrand);
    const far = [code("the run's screens", BETWEEN), ...filesOf(next.far, here.act).map(pictureErrand)];
    // Before a run the first scene's place has the line to itself, then each part of the code; in one, the code of what is
    // on screen has, and the rest of the deck waits.
    const place = here.encounter === null ? pictures.splice(0, 1).map((p) => ({ ...p, alone: true })) : [];
    ahead.want([...place, code("the fight", FIGHT), code("the title's picture", TITLE_PICTURE), code("the stage", STAGE), ...pictures], here.encounter === null || here.prologue !== null ? [code("the opening", OPENING), ...far] : far, filesOf(next.soon, here.act).map(pictureErrand));
    // Who stands in the scene goes with the stage that draws them, not after it; and after the fight's page, as the stage does.
    if (here.encounter !== null) {
      const people = filesOf(next.now, here.act).map(pictureErrand);
      const go = () => { for (const p of people) void p.go(); };
      if (FIGHT.got() !== null) go();
      else unheard = FIGHT.heard(() => { unheard(); go(); });
    }
  };
  store.subscribe(follow);
  follow();
}
