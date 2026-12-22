// A made-up fight to start from: a toy takes it and changes what it needs.

import { cardDef } from "./cards.ts";
import type { Arrival, Fight, Held } from "./fight.ts";
import { arrive, manaOf } from "./fight.ts";

export const SQUID: Omit<Arrival, "moves"> = { name: "Squid", art: "pack_squid", power: 2, toughness: 2 };
export const HAGFISH: Omit<Arrival, "moves"> = { name: "Hagfish", art: "slime_eel", power: 3, toughness: 4 };

export type Setup<X> = {
  readonly key: string;
  readonly hand: readonly string[];
  readonly deck: readonly string[];
  readonly sources: readonly string[];
  /** Who stands on her floor already, untapped and no longer new. */
  readonly floor: readonly string[];
  readonly maren: readonly [number, number];
  readonly hunter: { readonly name: string; readonly art: string; readonly hp: number; readonly strikes: readonly number[] };
  readonly arrivals: readonly (readonly Arrival[])[];
  readonly food: number;
  readonly x: X;
};

export function fightOf<X>(s: Setup<X>): Fight<X> {
  let uid = 1;
  const held = (key: string): Held => ({ uid: uid++, key });
  const sources = s.sources.map((key) => ({ card: held(key), colours: [key.slice(7) as "glow"] }));
  const f: Fight<X> = {
    key: s.key, turn: 1, maren: { hp: s.maren[0], max: s.maren[1] }, hunter: { uid: 1000, name: s.hunter.name, art: s.hunter.art, hp: s.hunter.hp, max: s.hunter.hp, strikes: s.hunter.strikes, at: 0, dazzled: 0 },
    kin: [], fish: [], food: s.food, hand: s.hand.map(held), deck: s.deck.map(held), spent: [], sources, mana: manaOf(sources), laid: false, joined: 0, tricks: 0, vented: false, sunk: 0, arrivals: s.arrivals, over: null, next: 1001, x: s.x,
  };
  arrive(f as Fight, s.arrivals[0] ?? []);
  for (const key of s.floor) {
    const d = cardDef(key);
    const [power, toughness] = d.body ?? [0, 1];
    f.fish.push({ id: f.next++, card: d.text === "" ? null : held(key), key, name: d.name, art: d.figure ?? d.art, power, toughness, grown: 0, pump: 0, damage: 0, fresh: false, tapped: false, order: { kind: "w" } });
  }
  return f;
}

/** The plain fight: three followers against a hunter and three of its kin. */
export const plain = (): Fight<null> => fightOf({
  key: "plain",
  hand: ["source-drift", "orange-roughy", "jet", "king-crab", "rockfish", "krill"],
  deck: ["nip", "source-glow", "grenadier", "krill", "hatchetfish", "source-heat", "brittle-star", "hot-light", "jet", "scraps", "sea-pigs", "rockfish"],
  sources: ["source-glow", "source-glow", "source-drift", "source-heat"],
  floor: ["bosun", "brittle-star"],
  maren: [30, 46],
  hunter: { name: "The Biggest", art: "biggest", hp: 48, strikes: [14, 6, 18, 8, 22, 10, 26] },
  arrivals: [[{ ...SQUID, moves: ["strike", "wait"] }, { ...SQUID, moves: ["strike", "wait"] }, { ...SQUID, moves: ["wait", "strike"] }], [{ ...HAGFISH, moves: ["strike", "wait"] }]],
  food: 3,
  x: null,
});
