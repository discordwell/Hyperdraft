// What she carries in jars and rags: used once, on her turn, for nothing, three places for them. Core calls it a favor
// (`FavorDef`) and throws it as a card. A jar is its name and one line of what it does.

import type { CardDef, FavorDef, Op } from "../../../packages/core/src/index.ts";
import { cardId, favorId } from "../../../packages/core/src/index.ts";
import type { Jar, JarRarity } from "../mechanics/things.ts";
import { thingDoes } from "../mechanics/things.ts";
import { card, cracked, does, draw, either, energy, heal, isSoft, next, own, scale, shell, stun } from "./cards/kit.ts";

type Potion = { readonly def: FavorDef; readonly card: CardDef; readonly jar: Jar };
function jar(id: string, name: string, rarity: JarRarity, effects: Op[], says: string, more: Parameters<typeof card>[6] = {}): Potion {
  const thrown = cardId(`jar_${id}`);
  // A jar has no end of play that the moult hears (moult.ts `cardDone`), so it asks for its answers itself.
  const face = card(thrown, name, "special", 0, () => [...effects, does("react")], says, more);
  return { def: { id: favorId(id), name, cards: [thrown] }, card: { ...face, type: "skill", favor: true }, jar: { id: favorId(id), name, rarity } };
}

/** The limbs she can still spare. */
const spare = scale(own("limbsLeft"), -1);

const all: readonly Potion[] = [
  jar("slime", "Snail Slime", "common", [does("slip", 2)], "The next two hits on you miss."),
  jar("chalk", "Wet Plaster", "common", [thingDoes("chalk", 20)], "Gain 20 Shell, even past what your shell holds. It has to dry: no moult this turn."),
  jar("vinegar", "Pickling Vinegar", "common", [thingDoes("bare", 1, true), cracked(3)], "Take all the Shell off a foe. It is Cracked 3."),
  jar("ammonia", "Ammonia Rag", "common", [{ op: "draw", n: 2, free: true }], "Draw 2 cards. They cost nothing."),
  jar("broth", "Oyster Broth", "common", [either(isSoft, [heal(20)], [heal(8)])], "Heal 8, or 20 if you are Soft."),
  jar("guts", "Squid Ink", "uncommon", [thingDoes("hush"), shell(10)], "Moult, then gain 10 Shell. Nobody smells it.", { moults: true }),
  jar("glue", "Mussel Glue", "uncommon", [thingDoes("glue", 12)], "Your old shell stands in front of you, with 12 more Shell in it."),
  jar("blister", "Ground Beetle", "uncommon", [thingDoes("blister", 2)], "Double your Might until your turn ends."),
  jar("spirit", "Pick-Me-Up", "uncommon", [energy(3)], "Gain 3 energy."),
  jar("clove", "Clove Oil", "uncommon", [energy(spare), draw(spare), does("limb", spare)], "Lose every limb you can spare. Gain 1 energy and draw a card for each."),
  jar("lime", "Quicklime", "uncommon", [does("pierceAll", 18)], "Deal 18 damage to every foe, past Shell. Might adds to it."),
  jar("meat", "Drugged Meat", "rare", [stun()], "A foe eats it and does nothing this turn."),
  jar("honey", "Mad Honey", "rare", [{ op: "turnAround", target: { sel: "chosen" } }], "A foe makes its attack now, on the others and not on you."),
  jar("pepper", "Twice-Ground Pepper", "rare", [does("anyAgain")], "The next card you play happens twice. A card that stays in play doesn't count."),
];

export const favors: readonly FavorDef[] = all.map((p) => p.def);
export const jarCards: readonly CardDef[] = all.map((p) => p.card);
export const jars: readonly Jar[] = all.map((p) => p.jar);
