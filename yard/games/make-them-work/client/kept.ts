// A run as the shell reads it for the page of a run the player kept (packages/shell/src/kept/look.ts): the way he took, what each
// stop offered, the days of each fight and his list. Regression (2026-12-28): the shell had no words for a state of this game, and a
// run of six stops was kept as one stop with no name, no card and no shop.

import type { ActionKey, MapFacts, ObsOf } from "../../../packages/shell/src/game.ts";
import type { CardLook, RelicLook, RunLook } from "../../../packages/shell/src/kept/look.ts";
import { GROUP_NAMES, words } from "../content/words.ts";
import type { Fight } from "../fight/door.ts";
import { door } from "../fight/door.ts";
import { PEOPLE } from "../fight/people.ts";
import type { Shape } from "./engine.ts";
import { addsOf, faceOf, uidOf } from "./parts.tsx";

type Obs = ObsOf<Shape>;
type Card = { readonly id: string; readonly level: number };

const cardIn = (o: Obs) => ({ id, level }: Card, uid?: number): CardLook => ((f) => ({ card: id, name: f.title, text: f.text, type: f.kind, rarity: f.rarity, cost: f.cost, tier: level, ...(uid === undefined ? {} : { uid }) }))(faceOf(id, level, 0, addsOf(o)));
const piece = ({ id }: { readonly id: string }): RelicLook => ({ relic: id, name: words.name(id), text: words.artifactWords(id) });

/** What lies there to take: what a fight pays, or what the sale still has. */
function offers(o: Obs): Pick<RunLook, "offers"> {
  const p = o.page, card = cardIn(o);
  if ("ask" in p) return p.ask === "offer" ? { offers: { shop: false, cards: (p.cards ?? []).map((c) => card(c)), relics: (p.artifacts ?? []).map((id) => piece({ id })) } } : {};
  return p.at === "shop" ? { offers: { shop: true, cards: p.cards.map((c) => card(c)), relics: p.artifacts.map(piece) } } : {};
}

/** The name of the stop he is at, where it has one of its own: the building, or whoever is in the elevator. */
const nameOf = ({ page: p }: Obs): string | undefined => (!("at" in p) ? undefined : p.at === "fight" ? GROUP_NAMES[p.group] : p.at === "encounter" ? words.name(p.id) : undefined);

/** His patience. What it costs him to bring the others along is taken as they walk in, and never his last: it is told with the first day, and not as a deed of the stop before. `had`: what he walked in with. */
const patience = (f: Fight, had: number): number => door.health(f).you + (f.day === 1 ? had - Math.max(1, had - Object.values(f.bore ?? {}).reduce((a, b) => a + b, 0)) : 0);

/** `map`: the act's calendar as the shell draws it. */
export function lookAt(o: Obs, map: MapFacts): RunLook {
  const fight = "at" in o.page && o.page.at === "fight" ? (o.page.fight as Fight) : null, name = nameOf(o);
  return {
    act: o.act, hp: fight === null ? o.health : patience(fight, o.health), most: o.healthMax, gold: o.gold,
    map: name === undefined ? map : { ...map, stops: map.stops.map((s) => (s.id === map.at ? { ...s, name } : s)) },
    deck: o.deck.map((c) => cardIn(o)(c, uidOf(c.uid))),
    // All he has to wear, what he has on first: a hat he changes is none he lost.
    relics: [...o.artifacts, ...o.own.bag.map((id) => ({ id }))].map(piece),
    ...(fight === null ? {} : { fight: { turn: fight.day, foes: [...fight.room, ...fight.lift].map((m) => ({ foe: m.who, name: PEOPLE[m.who]!.name, uid: m.id })) } }),
    ...offers(o),
  };
}

/** What he said in the elevator, and who came along or went home, are told though no number changed by it. */
export const answers = (_: Obs, key: ActionKey): boolean => /^(?:choose|come|home|join):/.test(key);
