// What each thing a picture tells (door.ts) sounds like, and which of them are heard already: the page itself hears every
// pointer and press (hand.ts) and every page that turns (pages.ts), and a card gained is an event, so a picture that tells
// one of those too is not heard twice.

import type { DoorName, Told } from "./door.ts";
import type { Heard } from "./cues.ts";
import { CASE_OPENS } from "./cues.ts";
import type { SoundId } from "./patches.ts";

/** A row climbs a step with each. */
const CLIMB = 45;
const row = (sound: SoundId, cents = CLIMB) => (t: Told): readonly Heard[] => [{ sound, detune: cents * Math.min(t.nth ?? 0, 14) }];

const TOLD: { readonly [N in DoorName]: (t: Told) => readonly Heard[] } = {
  over: row("ui.over", 0),
  press: row("ui.press", 0),
  lift: row("card.lift", 0),
  carry: row("card.carry", 0),
  aim: row("card.ready", 0),
  back: row("card.back", 0),
  clip: row("card.clip", 90),
  unclip: row("card.unclip", 0),
  // Heard as the turn itself ends (install.ts).
  turnEnd: () => [],
  away: (t) => [{ sound: `away.${t.sym ?? "wild"}` }],
  // The symbol in its own voice, and the step's next note under it.
  home: (t) => [{ sound: `sym.${t.sym ?? "wild"}` }, { sound: "case.note", note: t.ring ?? t.nth ?? 0 }],
  open: row("ui.drawer", 0),
  close: row("ui.drawer.shut", 0),
  book: row("book.open", 0),
  bookShut: row("book.shut", 0),
  leaf: row("paper.tear", 0),
  pin: row("card.pin"),
  turn: row("page.turn", 0),
  flip: row("card.flick"),
  fly: row("card.slide"),
  taken: row("card.gather"),
  coin: row("coin", 30),
  stamp: () => [{ sound: "ui.stamp", note: 0 }],
  step: row("step.stone", 0),
  place: row("door.open", 0),
  painting: row("paint.lay", 0),
  act: () => [{ sound: "act.card", note: 0 }],
  heal: () => [{ sound: "heal", note: 0 }],
  fileShuts: () => [{ sound: "book.shut", db: -8 }],
  fileGoes: row("card.slide", 0),
  // Lighter than those who come at him.
  tread: (t) => [{ sound: `step.${t.floor ?? "wood"}`, db: -3 - (t.less ?? 0) }],
  // Ten under the shop's bell: he lays them out while it still rings.
  laid: () => [{ sound: "card.flick", db: -5 }],
  lampOff: row("lamp.off", 0),
  file: () => [{ sound: "case.open", ...CASE_OPENS }],
  bell: row("phone.ring", 0),
  knock: row("door.knock", 0),
  door: row("door.open", 0),
  shop: row("shop.bell", 0),
  flash: row("lamp.flash", 0),
  bulb: row("lamp.on", 0),
  key: row("type.key", 0),
  paperDown: row("news.down", 0),
};

export type Already = "hand" | "page" | "gain";
const HEARD_BY: Partial<Readonly<Record<DoorName, Already>>> = { over: "hand", press: "hand", lift: "hand", open: "page", close: "page", book: "page", bookShut: "page", turn: "page", place: "page", painting: "page", act: "page", shop: "page", fly: "gain" };
/** How long after the page has heard one of a kind a picture's telling of it is the same one, ms. */
export const SAME: Readonly<Record<Already, number>> = { hand: 90, page: 450, gain: 60 };

/** What to play for a telling, `since` the page itself last heard something of that kind, ms. */
export function toldSounds(name: DoorName, t: Told, since: (what: Already) => number): readonly Heard[] {
  const by = HEARD_BY[name];
  if (by !== undefined && since(by) < SAME[by]) return [];
  return TOLD[name](t).map((h) => (t.inMs === undefined ? h : { ...h, inMs: t.inMs }));
}
