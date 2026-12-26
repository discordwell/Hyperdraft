// The pages: what is heard as one opens, turns or shuts, read from the snapshot that was and the one that is, so that a
// page is heard however it was come to (a press, a key, a step of the game). A thing that rings or knocks in a picture asks
// for itself where it is drawn (shared/ui/Calls.tsx).

import type { DrawerKind, Snapshot } from "../shared/app/store.ts";
import { paced } from "../shared/app/pace.ts";
import { DEALT } from "../run/goods.ts";
import { GROWS } from "../run/Laid.tsx";
import { STAMP_DOWN } from "../shared/ui/pressed.ts";
import type { Heard, SoundId } from "./cues.ts";

/** What of a snapshot a page is known by. */
export type Page = {
  readonly screen: Snapshot["screen"];
  readonly hub: Snapshot["hub"]["at"];
  /** The lead whose card is up over the map. */
  readonly lead: string | null;
  readonly drawer: DrawerKind | null;
  readonly phase: "close" | "closing" | "heal" | "act" | "opening" | null;
  /** The painting that is up, of the opening or of a cutscene. */
  readonly picture: string | null;
  readonly act: number | null;
  readonly shop: boolean;
  readonly ask: "rest" | "study" | "fence" | null;
  readonly resting: boolean;
  readonly picked: string | null;
  /** How often he has been told no (store `refuse`). */
  readonly noes: number;
  /** How many of the office's passages he has read today. */
  readonly read: number;
  readonly session: number;
  /** How often he has gone back a step (store `undo`). */
  readonly back: number;
  /** He is on his way into the case and not in it yet: the picture of it tells its own door (run/GoThere.tsx). */
  readonly outside: boolean;
};

export function pageOf(s: Snapshot, outside = false): Page {
  const { prologue, cutscene } = s;
  return {
    screen: s.screen,
    hub: s.hub.at,
    lead: s.reading,
    drawer: s.drawer,
    phase: s.seam?.phase ?? null,
    picture: cutscene !== null ? `${cutscene.id}:${cutscene.at}` : prologue?.phase === "panel" ? `prologue:${prologue.panel}` : null,
    act: s.actCard?.act ?? (prologue?.phase === "act" ? 1 : null),
    shop: isShop(s),
    ask: s.ask,
    resting: s.resting,
    picked: s.pickedUp,
    noes: s.noes,
    read: s.page,
    session: s.session,
    back: s.wentBack,
    outside,
  };
}

/** The pawnbroker's own page: before anything is bought it is only asked about, and it is his shop all the same. */
export const isShop = (s: Pick<Snapshot, "screen" | "ask">): boolean => s.screen === "fence" || (s.screen === "board" && s.ask === "fence");

const BOOKS: ReadonlySet<DrawerKind> = new Set(["notebook", "casebook", "log"]);
const PILES: ReadonlySet<DrawerKind> = new Set(["deck", "draw", "discard", "exhausted", "window"]);
/** A run he kept lies in a book of its own. */
const isBook = (d: DrawerKind): boolean => BOOKS.has(d) || d.startsWith("kept:");

const opens = (d: DrawerKind): SoundId => (d === "map" ? "map.open" : isBook(d) ? "book.open" : PILES.has(d) ? "card.slide" : "ui.drawer");
const shuts = (d: DrawerKind): SoundId => (d === "map" ? "map.shut" : isBook(d) ? "book.shut" : PILES.has(d) ? "card.discard" : "ui.drawer.shut");

/** The way from one place in the city to the next. */
function walks(was: Page, now: Page): SoundId | null {
  if (now.screen !== "board" || (was.screen === "board" && was.hub === now.hub)) return null;
  switch (now.hub) {
    case "close":
      return null;
    case "walk":
      return "map.walk";
    case "office":
      return was.screen === "board" ? (was.hub === "map" || was.hub === "district" ? "map.shut" : was.hub === "file" ? "book.shut" : was.hub === "walk" ? "door.open" : null) : null;
    case "map":
      return was.screen === "board" && was.hub === "district" ? "page.turn" : "map.open";
    case "district":
      return "page.turn";
    case "file":
      return "book.open";
  }
}

/** What is heard between two pages. A page that is there as the game opens is heard as nothing, and so is one he goes back to. */
export function pageSounds(was: Page, now: Page): readonly Heard[] {
  const out: Heard[] = [], say = (sound: SoundId | null, more: Omit<Heard, "sound"> = {}) => {
    if (sound !== null) out.push({ sound, ...more });
  };
  // A run taken up from the title: its first page is turned to, whatever it is.
  if (was.session !== now.session) return [{ sound: "page.turn" }];
  if (was.back !== now.back) return [];
  if (now.act !== null && now.act !== was.act) say("act.card", { note: 0 });
  else if (now.picture !== null && now.picture !== was.picture) say("paint.lay");
  else if (now.phase === "heal" && was.phase !== "heal") say("heal", { note: 0 });
  // The bell rings as the shop stands, the page turns with the first of his cards (run/Laid.tsx, run/Study.tsx).
  else if (now.shop !== was.shop) now.shop ? say("shop.bell", { inMs: paced(now.ask === "fence" ? GROWS.comes : 0) }) : say("door.shut");
  else if (now.ask !== was.ask) now.ask === null ? say("card.discard") : say("page.turn", { inMs: paced(now.ask === "study" ? DEALT : 0) });
  else if (now.screen !== was.screen) {
    if (now.screen === "reward" || now.screen === "study" || now.screen === "over") say("page.turn");
    else if (now.screen === "encounter" && was.screen === "board") say(now.outside ? null : "door.open");
    else say(walks(was, now));
  } else say(walks(was, now));
  if (now.read > was.read && now.screen === "board") say("page.turn");
  if (now.resting && !was.resting) say("rest.cot");
  if (now.drawer !== was.drawer) say(now.drawer !== null ? opens(now.drawer) : was.drawer !== null ? shuts(was.drawer) : null);
  if (now.lead !== was.lead && now.screen === "board" && was.screen === "board") say(now.lead !== null ? "card.slide" : "card.discard");
  if (now.picked !== was.picked) say(now.picked !== null ? "card.lift" : now.screen === was.screen ? "card.back" : null);
  if (now.noes !== was.noes) say("ui.no", { inMs: paced(STAMP_DOWN) });
  return out;
}
