// What she carries in jars and rags: used once, on her turn, for nothing, three places for them. Core calls it a favor
// (`FavorDef`) and throws it as a card. A jar is what is in it, where it came from, and one line of what it does.

import type { CardDef, FavorDef, Op } from "../../../packages/core/src/index.ts";
import { cardId, favorId } from "../../../packages/core/src/index.ts";
import type { Jar, JarRarity } from "../mechanics/things.ts";
import { thingDoes } from "../mechanics/things.ts";
import { card, does, shell, stun } from "./cards/kit.ts";

type Potion = { readonly def: FavorDef; readonly card: CardDef; readonly jar: Jar };
/** `from`: who sold it and what for. */
function jar(id: string, name: string, rarity: JarRarity, from: string, effects: Op[], says: string): Potion {
  const thrown = cardId(`jar_${id}`);
  // A jar has no end of play that the moult hears (moult.ts `cardDone`), so it asks for its answers itself.
  const face = card(thrown, name, "special", 0, () => [...effects, does("react")], says);
  return { def: { id: favorId(id), name, says: from, cards: [thrown] }, card: { ...face, type: "skill", favor: true }, jar: { id: favorId(id), name, rarity } };
}

const all: readonly Potion[] = [
  jar("goosefat", "Goose Fat", "common", "The fishmonger's. Keeps the wet off.", [does("slip", 3)], "The next 3 hits on you miss."),
  jar("guts", "Fish Guts", "uncommon", "The fishmonger's floor. Nobody can smell anything else.", [shell(10), thingDoes("hush")], "Gain 10 Shell, then moult. Nobody smells it."),
  jar("liver", "Drugged Liver", "rare", "The kennel's, for the dog that has to be moved.", [stun()], "A foe eats it and does nothing this turn."),
  jar("glue", "Hoof Glue", "uncommon", "The armourer's. Sets while you wait.", [thingDoes("glue", 12)], "Your cast stands in front of you, with 12 more Shell in it."),
  jar("blister", "Blister Powder", "uncommon", "Ground beetle. The kennel gives it to old dogs.", [thingDoes("blister", 2)], "Double your Might until the turn ends."),
];

export const favors: readonly FavorDef[] = all.map((p) => p.def);
export const jarCards: readonly CardDef[] = all.map((p) => p.card);
export const jars: readonly Jar[] = all.map((p) => p.jar);
