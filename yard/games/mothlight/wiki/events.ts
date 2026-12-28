// The events and the stops of the chart as the wiki lists them (packages/wiki/src/entries.ts): the choices in the dark
// water and the wreck, each with all it asks and gives. The words and the numbers are the road's own (content/road.ts),
// and a stop is explained by its word in the glossary (terms.ts).
//
// The owner, 2026-12-24, of a game whose map says what an unknown stop is: "it would be nice […] to actually be able to
// look up what those are in the wiki!"

import type { EventEntry, EventKind, StopEntry, Way } from "../../../packages/wiki/src/entries.ts";
import type { Answer, Change, Omen } from "../content/road.ts";
import { choices, road, wreck } from "../content/road.ts";
import { comesAfter, says } from "./plan.ts";
import { T, terms } from "./terms.ts";

/** A mixed change as what it takes and what it gives: more Flame for a foe is a price, Bleeding on it is not. */
function parts(change: Change): { readonly asks: readonly Change[]; readonly gives: readonly Change[] } {
  switch (change.do) {
    case "gold":
    case "mostHealth":
      return change.n < 0 ? { asks: [change], gives: [] } : { asks: [], gives: [change] };
    case "health":
      return change.n !== "all" && change.n < 0 ? { asks: [change], gives: [] } : { asks: [], gives: [change] };
    case "lanternOut":
      return change.goldEach === undefined ? { asks: [change], gives: [] } : { asks: [], gives: [change] };
    case "allGold":
    case "soot":
      return { asks: [change], gives: [] };
    case "burn":
      return change.good === true ? { asks: [change], gives: [] } : { asks: [], gives: [change] };
    case "omen": {
      const { fights, foes = {}, you = {} } = change.omen, { draw, ...more } = you;
      const omen = (what: Omit<Omen, "fights">): Change[] => (Object.values(what).some((x) => Object.keys(x).length > 0) ? [{ do: "omen", omen: { fights, ...what } }] : []);
      const less = draw !== undefined && draw < 0;
      return {
        asks: omen({ ...(foes.flame === undefined ? {} : { foes: { flame: foes.flame } }), ...(less ? { you: { draw } } : {}) }),
        gives: omen({ ...(foes.bleeding === undefined ? {} : { foes: { bleeding: foes.bleeding } }), you: less ? more : you }),
      };
    }
    default:
      return { asks: [], gives: [change] };
  }
}

const said = (all: readonly Change[]): string => all.map((c) => `${says(c)}.`).join(" ");

export function wayOf({ says: name, does }: Answer): Way {
  const all = does.map(parts), asks = said(all.flatMap((p) => p.asks)), gives = said(all.flatMap((p) => p.gives));
  return { name, ...(asks === "" ? {} : { asks }), gives };
}

export const eventKinds: readonly EventKind[] = [
  { id: "dark", name: "In dark water", line: "A lit lantern shows what waits there before you sail to it. None comes twice in a run, and those you never met come first. Whom you helped or robbed may find you again in a later act.", stop: "dark", pic: "glyph:unknown" },
  { id: "wreck", name: "At a wreck", stop: "wreck", pic: "glyph:relic" },
];

/** The place itself, as it is met (client/skin/stills.ts draws each). */
const seen = (id: string) => `panel/dark-${id}`;
export const events: readonly EventEntry[] = [
  ...choices.map((c): EventEntry => ({
    id: c.id, name: c.name, kind: "dark", act: c.act, pic: seen(c.id), ...(c.act > 1 ? { waits: { act: c.act } } : {}), says: { text: c.line }, ways: c.answers.map(wayOf), note: [comesAfter(c), "You can always sail on."].filter((x) => x !== null).join(" "),
  })),
  { id: wreck.id, name: wreck.name, kind: "wreck", pic: seen(wreck.id), says: { text: wreck.line }, ways: wreck.answers.map(wayOf), note: "You see both relics before you choose." },
];

const WORD = { fight: T.fight, hard: T.hardFight, cove: T.cove, shop: T.shop, wreck: T.wreck, dark: T.dark } as const;
const stop = (id: string, name: string, word: string): StopEntry => {
  const { short, glyph } = terms.terms.find((t) => t.id === word)!;
  return { id, name, line: short, word, pic: `glyph:${glyph ?? "fights"}` };
};
export const stops: readonly StopEntry[] = [
  ...Object.entries(WORD).map(([kind, word]) => stop(kind, road.kinds[kind]!.word, word)),
  stop("beacon", road.last!.word, T.beacon),
];
