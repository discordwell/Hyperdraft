// What Mothlight writes itself for the wiki every game shares (packages/wiki/src/entries.ts): the choices in the dark
// water, each with all it asks and gives. The words and the numbers are the road's own (content/road.ts). The rest of its
// wiki is read out of the rules.
//
// The owner, 2026-12-24, of a game whose map says what an unknown stop is: "it would be nice […] to actually be able to
// look up what those are in the wiki!"

import type { Entries, EventEntry, EventKind, Way } from "../../../packages/wiki/src/entries.ts";
import type { Answer, Change, Omen } from "../content/road.ts";
import { choices } from "../content/road.ts";
import { says } from "./plan.ts";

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

const eventKinds: readonly EventKind[] = [{ id: "dark", name: "Dark water", line: "A lit lantern shows what waits there before you sail to it.", stop: "dark" }];
const events: readonly EventEntry[] = choices.map((c) => ({ id: c.id, name: c.name, kind: "dark", act: c.act, says: { text: c.line }, ways: c.answers.map(wayOf), note: "You can always sail on." }));

export const entries = { events, eventKinds } satisfies Partial<Entries>;
