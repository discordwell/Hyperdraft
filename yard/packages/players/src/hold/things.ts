// The game's parts, people and fights as a page of it has them (page.ts).

import { only } from "../../../protocol/src/only.ts";
import { cardName, faceOf } from "./game.ts";
import type { CardInDeck, CardOffer, Goods, Hold, RunThing } from "./game.ts";
import type { Face, Named, Offer, Part } from "./page.ts";
import { counted } from "./say.ts";

const face = ({ grip, places, text }: { readonly grip: number; readonly places: number; readonly text: string }): Face => only<Face>({ grip, places: places === 1 ? undefined : places, says: text === "" ? undefined : text });
type AnyCard = CardOffer & { readonly both?: true };

/** A part with what it does, and with what both ways of getting better make of it, unless it is `asIs`. */
export function partOf(h: Hold, c: AnyCard, asIs = false): Part {
  const now = h.tongue.card(c.id, faceOf(c)), { rarity: r } = now, way = (w: "own" | "metal"): Face => face(h.tongue.card(c.id, w));
  return only<Part>({ name: cardName(h, c), rarity: r === "common" || r === "uncommon" || r === "rare" ? r : undefined, ...face(now), better: !asIs && c.way === null && h.tongue.more(c.id) ? { own: way("own"), metal: way("metal") } : undefined });
}
/** One of her deck. `told`: with what it does. */
export const inDeck = (h: Hold, c: CardInDeck, told = true): Part => only<Part>({ id: c.uid, ...(told ? partOf(h, c) : { name: cardName(h, c) }), cubicle: c.from === "start" ? undefined : true });

/** Somebody aboard, or a kind of arm. */
export function whoIs(h: Hold, id: string, told = true): Named {
  const was = h.people[id]?.was, asks = h.tongue.personAsks(id);
  return { name: h.tongue.name(id), ...(told ? { says: `${was === undefined ? "" : `${was}. `}${h.tongue.personGives(id)}${asks === null ? "" : ` It costs: ${asks}`}` } : {}) };
}

/** A fight by who stands there; one with a name of its own by that. */
export function groupName(h: Hold, id: string, difficulty: string): string {
  const g = h.book.groups[id];
  return g === undefined || g.rank !== "fight" ? h.tongue.name(id) : counted(h.groupOn(g, difficulty).foes.map(h.tongue.name));
}

/** What a deal gives. */
export const goodsOf = (h: Hold, g: Goods): Pick<Offer, "card" | "thing" | "blood" | "says"> =>
  g.kind === "part" ? { card: partOf(h, g.card) } : g.kind === "person" ? { thing: whoIs(h, g.id) } : g.kind === "blood" ? { blood: g.n } : { says: "a part made better: you choose which, and which of its two ways" };
/** What lies in a wreck field; `words`: what it does, for what is no part. */
export const findOf = (h: Hold, t: RunThing, words = ""): Pick<Offer, "name" | "hands" | "card" | "says"> => ({
  name: t.card !== null ? cardName(h, t.card) : h.tongue.name(t.salvage!), hands: t.hands, ...(t.card !== null ? { card: partOf(h, t.card) } : words === "" ? {} : { says: words }),
});
