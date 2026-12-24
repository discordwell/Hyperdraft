// Where each moment of a run stood, by which UNDO says where it leads and its list names the floors gone back over
// (packages/shell/src/session/stood.ts): a fight by its people, a page by its title, each with its floor.

import type { ActionKey, Did } from "../../../packages/shell/src/engine.ts";
import type { FightAct } from "../../../packages/run/src/index.ts";
import type { Stood } from "../../../packages/shell/src/session/stood.ts";
import { EVENTS } from "../content/events.ts";
import { floorOf } from "../content/says.ts";
import { GROUP_NAMES, STOPS, WAY, words } from "../content/words.ts";
import type { Fight } from "../fight/door.ts";
import type { Shape } from "./engine.ts";

type Obs = Shape["obs"];

/** The floor a stop of the map is on; the one they stand on where none is named. */
const floorAt = (o: Obs, id: string | null = o.chart.at): number => floorOf(o.act, o.chart.stops.find((s) => s.id === id)?.row ?? 0);

export function stood(o: Obs): Stood | null {
  const { page } = o, on = (name: string): string => `${name} on floor ${floorAt(o)}`;
  // A key picked out of the deck is part of the stop it is picked at.
  if ("ask" in page) return page.ask === "pick" ? null : page.from === "opening" ? { stop: "the start" } : page.cards === null ? { stop: on("the thing to take up") } : { stop: on("the new key"), sign: "deck" };
  switch (page.at) {
    case "chart":
      return { stop: "the map", before: "you went up", chart: true, sign: "map" };
    case "fight":
      return { turn: (page.fight as Fight).turn, fight: on(GROUP_NAMES[page.group] ?? STOPS.fight.name), sign: "arms" };
    case "shop":
      return { stop: on(STOPS.shop.name), before: "you bought anything", sign: "door" };
    case "rest":
      return { stop: on(STOPS.rest.name), sign: "home" };
    case "event":
      return { stop: on(words.name(page.id)), sign: "word" };
    case "seam":
      return { stop: WAY.seam, before: "you went on" };
    case "end":
      return null;
  }
}

const told = (does: string, did: string, done = did): Did => ({ do: does, did, done });

/** What the player did by a step whose button is no order. */
export function did(o: Obs, key: ActionKey): Did | null {
  const a = o.legal.find((l) => l.key === key);
  switch (a?.do) {
    case "go":
      return ((to) => told(`go up to ${to}`, `went up to ${to}`, `gone up to ${to}`))(`floor ${floorAt(o, a.stop)}`);
    case "fight": {
      const { kind, text } = a.fight as FightAct;
      return kind === "play" ? told(`play ${text}`, `played ${text}`) : kind === "lift" ? told(`move ${text.toLowerCase()}`, `moved ${text.toLowerCase()}`) : null;
    }
    case "pick":
      return ((c) => (c === undefined ? null : told(`pick ${words.name(c.id)}`, `picked ${words.name(c.id)}`)))(o.deck.find((c) => c.uid === a.uid));
    case "choose":
      return "at" in o.page && o.page.at === "event" ? ((name) => (name === undefined ? null : told(`choose "${name}"`, `chose "${name}"`, `chosen "${name}"`)))(EVENTS[o.page.id]?.named[a.id]) : null;
    default:
      return null;
  }
}
