// The guests and their hosts: the pool's own words and numbers (glow, drift and heat of the pool), and for each guest what
// it gives the one that carries it, as a number a rule reads (rule.ts).

import type { CardDef } from "../base/cards.ts";
import { addCards, cardDef } from "../base/cards.ts";

/** What a guest gives its host: Gulp for each guest it carries; to strike and still guard; Sting on what strikes it; to sink in its place; a fry each time it strikes. */
export type Gift = "gulp" | "wake" | "sting" | "ward" | "fry";
export type GuestDef = CardDef & { readonly guest: Gift };

const guest = (name: string, colour: "glow" | "drift" | "heat", body: readonly [number, number], rarity: CardDef["rarity"], art: string, gift: Gift, text: string): GuestDef => ({
  name, kind: "follower", colours: [colour], cost: { generic: 0, [colour]: 1 }, body, rarity, art, guest: gift, text: `Guest. ${text}`,
});

export const GUESTS: Readonly<Record<string, GuestDef>> = {
  "tongue-louse": guest("Tongue Louse", "drift", [1, 1], "common", "tongue_louse", "gulp", "Its host has Gulp 1 for each guest it carries."),
  pilotfish: guest("Pilotfish", "glow", [1, 1], "common", "pilotfish", "wake", "Its host can strike and still guard."),
  "fire-urchin": guest("Fire Urchin", "heat", [0, 2], "common", "fire_urchin", "sting", "What strikes its host is Stung 2."),
  "cloak-anemone": guest("Cloak Anemone", "heat", [0, 2], "uncommon", "cloak_anemone", "ward", "When its host would sink, this sinks instead."),
  "anglers-mate": guest("Angler's Mate", "glow", [0, 1], "uncommon", "anglers_mate", "fry", "When its host strikes, a fry joins."),
};
/** How many guests one follower carries. */
export const MOST = 2;
/** What a Fire Urchin stings for. */
export const STING = 2;

export const isGuest = (key: string): boolean => GUESTS[key] !== undefined;
export const giftOf = (key: string): Gift | null => GUESTS[key]?.guest ?? null;

addCards({
  ...GUESTS,
  "deep-mantis-shrimp": {
    name: "Mantis Shrimp", kind: "follower", colours: ["heat"], cost: { generic: 2, heat: 1 }, body: [2, 3], rarity: "uncommon", art: "deep_mantis_shrimp",
    text: "It strikes once more for each guest it carries.",
  },
});

/** A body's own numbers, as its card prints them. */
export const bodyOf = (key: string): readonly [number, number] => cardDef(key).body ?? [0, 1];
