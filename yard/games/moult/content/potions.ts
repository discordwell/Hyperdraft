// What she carries in jars and rags: used once, on her turn, for nothing, three places for them. Core calls it a favor
// (`FavorDef`) and throws it as a card. A jar is what is in it, where it came from, and one line of what it does.

import type { CardDef, FavorDef, Op } from "../../../packages/core/src/index.ts";
import { cardId, favorId } from "../../../packages/core/src/index.ts";
import type { Jar, JarRarity } from "../mechanics/things.ts";
import { thingDoes } from "../mechanics/things.ts";
import { card, cracked, does, draw, either, energy, heal, isSoft, next, own, scale, shell, stun } from "./cards/kit.ts";

type Potion = { readonly def: FavorDef; readonly card: CardDef; readonly jar: Jar };
/** `from`: who sold it and what for. */
function jar(id: string, name: string, rarity: JarRarity, from: string, effects: Op[], says: string): Potion {
  const thrown = cardId(`jar_${id}`);
  // A jar has no end of play that the moult hears (moult.ts `cardDone`), so it asks for its answers itself.
  const face = card(thrown, name, "special", 0, () => [...effects, does("react")], says);
  return { def: { id: favorId(id), name, says: from, cards: [thrown] }, card: { ...face, type: "skill", favor: true }, jar: { id: favorId(id), name, rarity } };
}

/** The limbs she can still spare. */
const spare = scale(own("limbsLeft"), -1);

const all: readonly Potion[] = [
  jar("slime", "Snail Slime", "common", "The fishmonger's. The rest of the snail went for soup.", [does("slip", 2)], "The next two hits on you miss."),
  jar("chalk", "Wet Chalk", "common", "The armourer's, for filling dents.", [thingDoes("chalk", 20)], "Gain 20 Shell, even past what your shell holds. It has to dry: no moult this turn."),
  jar("vinegar", "Pickling Vinegar", "common", "The fishmonger's. It has had whelks in it.", [thingDoes("bare", 1, true), cracked(3)], "Take all the Shell off a foe. It is Cracked 3."),
  jar("ammonia", "Ammonia Rag", "common", "The kennel's. They clean the floor with it.", [{ op: "draw", n: 2, free: true }], "Draw 2 cards that cost nothing."),
  jar("broth", "Oyster Broth", "common", "The fishmonger's. It is what they bring you on the third day.", [either(isSoft, [heal(20)], [heal(8)])], "Heal 8, or 20 if you are Soft."),
  jar("guts", "Squid Guts", "uncommon", "The fishmonger's floor. Nobody can smell anything else.", [thingDoes("hush"), shell(10)], "Moult, then gain 10 Shell. Nobody smells it."),
  jar("glue", "Mussel Glue", "uncommon", "The armourer's. Sets in the wet.", [thingDoes("glue", 12)], "Your cast stands in front of you, with 12 more Shell in it."),
  jar("blister", "Blister Powder", "uncommon", "The kennel's. It is ground beetle, and they give it to the old ones.", [thingDoes("blister", 2)], "Double your Might until your turn ends."),
  jar("spirit", "Raw Spirit", "uncommon", "The armourer's, for cleaning joints. He is always short of it.", [energy(3)], "Gain 3 energy."),
  jar("clove", "Clove Oil", "uncommon", "The fishmonger's. A drop in the tank and they feel nothing.", [energy(spare), draw(spare), does("limb", spare)], "Lose every limb you can spare. Gain 1 energy and draw a card for each."),
  jar("lime", "Quicklime", "uncommon", "The dealers'. It gets the meat out of a shell.", [does("pierceAll", 18)], "Deal 18 damage to every foe, past Shell."),
  jar("meat", "Drugged Meat", "rare", "The kennel's, for the one that has to be moved.", [stun()], "A foe eats it and does nothing this turn."),
  jar("honey", "Mad Honey", "rare", "The dealers'. The bees had it off the wrong flowers.", [{ op: "turnAround", target: { sel: "chosen" } }], "A foe makes its attack now, on the others and not on you."),
  jar("pepper", "Pepper Paste", "rare", "The kennel's. It goes on the gums.", [{ op: "twice" }], "The next card you play happens twice."),
];

export const favors: readonly FavorDef[] = all.map((p) => p.def);
export const jarCards: readonly CardDef[] = all.map((p) => p.card);
export const jars: readonly Jar[] = all.map((p) => p.jar);
