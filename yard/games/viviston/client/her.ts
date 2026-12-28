// The run turned into her body: every card, person, arm and container is one part of her, and this is the one place
// that says which. A part's id says what it is, so that what is pointed at on her can be found in the run again.

import { CARDS } from "../content/cards.ts";
import { ARMS } from "../content/arms.ts";
import { PEOPLE } from "../content/people.ts";
import type { CardInDeck, CardOffer, Held } from "../rules/types.ts";
import { plusOf } from "../rules/plus.ts";
import { seatsOf } from "../rules/reckon.ts";
import { along, boxPart } from "./racks.ts";
import type { Part } from "./ship.ts";

/** What of the run she is drawn from. */
export type Body = {
  readonly deck: readonly CardInDeck[];
  readonly people: readonly Held[];
  readonly arms: readonly string[];
  readonly containers: number;
  readonly racks: number;
  /** How far of the run she has come, 0 to 1: she ages with it (`ship/plan.ts` toneOf). */
  readonly far?: number;
  /** How open each of her five ribs is, 0 whole to 1. */
  readonly wounds?: readonly number[];
};

export type Rack = { readonly holds: "container" } | { readonly holds: "part"; readonly card: CardInDeck } | { readonly holds: "nothing" };

/** Her racks from the stern. Containers fill them from the stern and what joined her from the bow, so what is free is between. */
export function racksOf({ racks, containers, deck }: Pick<Body, "racks" | "containers" | "deck">): Rack[] {
  const joined = deck.filter((c) => c.from !== "start");
  return Array.from({ length: racks }, (_, i): Rack => {
    const card = joined[racks - 1 - i];
    return card !== undefined ? { holds: "part", card } : i < containers ? { holds: "container" } : { holds: "nothing" };
  });
}
/** The rack the next part takes; null when none is empty, and the player says what goes overboard for it. */
export function nextRack(body: Pick<Body, "racks" | "containers" | "deck">): number | null {
  const at = racksOf(body).findLastIndex((r) => r.holds === "nothing");
  return at < 0 ? null : at;
}

export const cardPart = (uid: string): string => `card:${uid}`;
export const personPart = (id: string): string => `person:${id}`;
export const armPart = (i: number): string => `arm:${i}`;
export { boxPart };
/** The part that is only being thought about: what is pointed at and not taken yet. */
export const MAYBE = "maybe";

/** What stands for a kind that the ship cannot draw yet. */
const KIN: Readonly<Record<string, string>> = { bell: "mast", cable: "tendril", clamp: "claw", fan: "sail", furnace: "engine", heart: "gland", hook: "claw", horn: "spine", jaw: "maw", lamp: "eye", net: "tendril", tongue: "tendril" };
/** What the ship can draw: the names of `MODELS` in `ship/kinds.ts` (`test/ship.test.ts`), for with it all that she was built of before came ahead of the title. */
export const KINDS: ReadonlySet<string> = new Set(["container", "rib", "arm", "claw", "maw", "eye", "gland", "plate", "spine", "lung", "sail", "engine", "mast", "nerve", "tendril", "tongue", "fan", "jaw", "heart", "lamp", "cable", "hook", "horn", "furnace", "clamp", "net", "bell", "gun", "battery"]);
const kindOf = (looks: string | undefined, or: string): string => (looks === undefined ? or : KINDS.has(looks) ? looks : (KIN[looks] ?? or));

/** A card as a part, before anything says where. */
export function lookOf(card: Pick<CardInDeck, "id" | "way" | "both">, id: string): Part {
  const c = CARDS[card.id as keyof typeof CARDS] as { readonly looks: string; readonly family: string; readonly rarity: string } | undefined;
  const metal = c?.family === "taken" || card.way === "metal";
  return {
    id, what: card.id, ...(card.way === null ? {} : { way: card.way }), kind: kindOf(c?.looks, "gland"), level: plusOf(card).length, origin: metal ? "taken" : "grown",
    size: c?.rarity === "rare" ? 1.5 : c?.rarity === "uncommon" ? 1.2 : c?.family === "start" ? 0.85 : 1,
  };
}
const personLook = (id: string): string => kindOf((PEOPLE as Readonly<Record<string, { readonly looks: string }>>)[id]?.looks, "nerve");
const armLook = (kind: string): string => kindOf((ARMS as Readonly<Record<string, { readonly looks: string }>>)[kind]?.looks, "arm");

/** How far around her an arm hangs, on the side she shows. Plain ones hang on both sides; an arm somebody chose is always where it can be seen. */
const NEAR = 1.45;

/** All of her. */
export function partsOf(body: Body): Part[] {
  const racks = racksOf(body);
  const at = new Map(racks.flatMap((r, i) => (r.holds === "part" ? [[r.card.uid, along(i, body.racks)] as const] : []))), seats = seatsOf(body.deck);
  return [
    ...racks.flatMap((r, i): Part[] => (r.holds === "container" ? [{ id: boxPart(i), kind: "container", origin: "cargo", at: along(i, body.racks) }] : [])),
    ...body.deck.map((c): Part => {
      const rack = at.get(c.uid), seat = seats.get(c.uid);
      return { ...lookOf(c, cardPart(c.uid)), ...(rack === undefined ? {} : { at: rack }), ...(seat === undefined ? {} : { seat }) };
    }),
    ...body.people.map((p): Part => ({ id: personPart(p.id), what: p.id, kind: personLook(p.id), origin: "grown", size: 0.8 })),
    ...body.arms.map((kind, i): Part => ({ id: armPart(i), what: kind, kind: armLook(kind), origin: "grown", at: 0.2 + (0.6 * (i + 0.5)) / Math.max(4, body.arms.length), around: kind !== "plain" || i % 2 === 0 ? NEAR : -NEAR, size: 1.3 })),
    ...(body.far === undefined ? [] : [{ id: "way", kind: "way", size: body.far }]),
  ];
}

/** Something she might take. */
export type Maybe =
  | { readonly is: "card"; readonly card: CardOffer }
  | { readonly is: "further"; readonly uid: string; readonly way: "own" | "metal" }
  | { readonly is: "home"; readonly uid: string }
  | { readonly is: "person"; readonly id: string }
  | { readonly is: "arm"; readonly kind: string };

/** Her as she would be with it, and the part to look at. */
export function withMaybe(body: Body, maybe: Maybe): { readonly parts: Part[]; readonly look: string } {
  const lit = (p: Part): Part => ({ ...p, lit: 1 });
  switch (maybe.is) {
    case "card": {
      const rack = nextRack(body), seat = seatsOf([...body.deck, { uid: MAYBE, id: maybe.card.id, level: 0, way: null, from: MAYBE }]).get(MAYBE);
      return { parts: [...partsOf(body), lit({ ...lookOf(maybe.card, MAYBE), ...(rack === null ? {} : { at: along(rack, body.racks) }), ...(seat === undefined ? {} : { seat }) })], look: MAYBE };
    }
    case "further": {
      const deck = body.deck.map((c) => (c.uid === maybe.uid ? { ...c, level: 1 as const, way: maybe.way } : c));
      const look = cardPart(maybe.uid);
      return { parts: partsOf({ ...body, deck }).map((p) => (p.id === look ? lit(p) : p)), look };
    }
    case "home": {
      const look = cardPart(maybe.uid);
      return { parts: partsOf(body).map((p) => (p.id === look ? { ...lit(p), hurt: 0.5 } : p)), look };
    }
    case "person": {
      const look = personPart(maybe.id);
      return { parts: partsOf({ ...body, people: [...body.people.filter((p) => p.id !== maybe.id), { id: maybe.id, counts: {} }] }).map((p) => (p.id === look ? lit(p) : p)), look };
    }
    case "arm": {
      const look = armPart(body.arms.length);
      return { parts: partsOf({ ...body, arms: [...body.arms, maybe.kind] }).map((p) => (p.id === look ? lit(p) : p)), look };
    }
  }
}
