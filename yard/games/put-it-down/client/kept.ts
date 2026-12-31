// A run as the shell reads one it looks back at (packages/core's observation, by its shape: shell/src/kept/tell.ts): for the page of a run the
// player kept, with the way they took, what each stop offered, the fights and the deck.

import type { MapFacts, ObsOf } from "../../../packages/shell/src/game.ts";
import { GROUP_NAMES, stopIn, words } from "../content/words.ts";
import { type Fight, health, isThing } from "../fight/beam.ts";
import { KINDS, LASTS } from "../fight/foes.ts";
import type { Shape } from "./engine.ts";
import { faceOf } from "./parts.tsx";

type Card = { readonly id: string; readonly level: number };
const card = ({ id, level }: Card, uid: string | number) => ((f) => ({ uid, card: id, name: f.title, text: f.text, cost: f.cost, type: f.kind, rarity: f.rarity, tier: level }))(faceOf(id, level));
const thing = (id: string) => ({ relic: id, name: words.name(id), text: words.artifactWords(id) });
const ware = ({ open: _open, ...w }: Card & { readonly open: boolean }, i: number) => ({ card: card(w, i) });

function screenOf(o: ObsOf<Shape>) {
  const p = o.page;
  if ("ask" in p) return p.ask === "offer" ? { view: "reward", choice: { choice: "offer", options: [...(p.cards ?? []).map((c, i) => card(c, i)), ...(p.artifacts ?? []).map((a) => thing(a))] } } : { view: "pick" };
  // Not "encounter", by which the wiki lays a fight of that chassis out.
  if (p.at === "fight") return ((f) => ({ view: "fight", turn: f.turn, enemies: [...lastIn(p.group, o.act), ...f.who.filter((w) => !isThing(w)).map((w) => ({ enemy: w.id, name: KINDS[w.id]!.name }))] }))(p.fight as Fight);
  if (p.at === "shop") return { view: "fence", cards: p.cards.map(ware), relics: p.artifacts.map((a) => thing(a.id)) };
  return { view: p.at };
}

/** What they stand before in an act's last fight, besides whoever is on the piano. By this the wiki is told that they have been there (../wiki/pages.ts `waits`). */
const lastIn = (group: string, act: number) => ((id) => (id === undefined ? [] : [{ enemy: id, name: KINDS[id]?.name ?? stopIn("boss", act).name }]))(LASTS[group]);

/** The name of the stop they are at, where it has one of its own: who lives on that floor, or what is met on the stairs. */
const nameOf = ({ page: p }: ObsOf<Shape>): string | undefined => (!("at" in p) ? undefined : p.at === "fight" ? GROUP_NAMES[p.group] : p.at === "event" ? words.name(p.id) : undefined);
const named = (map: MapFacts, name: string | undefined): MapFacts => (name === undefined ? map : { ...map, stops: map.stops.map((s) => (s.id === map.at ? { ...s, name } : s)) });

export const keptOf = (o: ObsOf<Shape>, map: MapFacts) => ({
  run: {
    act: o.act, difficulty: o.difficulty, day: 0, hp: "at" in o.page && o.page.at === "fight" ? health(o.page.fight as Fight) : o.health, maxHp: o.healthMax, gold: o.gold,
    deck: o.deck.map((c) => card(c, c.uid)), relics: o.artifacts.map((a) => thing(a.id)), map: named(map, nameOf(o)),
  },
  screen: screenOf(o),
});
