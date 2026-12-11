// The strength measure's planted games (ledger LN70; harness `bold.far-stronger`): the scaffold pack (the template every
// new game starts from) with a foe of 60 health, so a fight lasts long enough for a card to matter, and a pool of
// ordinary cards; then one change each. Two must be caught and two must pass:
//   hammer        a common card that deals 30 for 1: far stronger than the rest with nothing arranged (caught)
//   hammerStart   the same card in the starter in place of a Strike, as the second game's Drive Home sat (caught)
//   centre        a card that deals 22 for each card Exhausted this fight, and three partners that Exhaust (cost 0, draw
//                 1, 2 Block): the height of a deck built round them, worth little without them (passes)
//   equal         a pool of cards all as strong as each other (passes)
// The probe-share seat wrote these shapes on 2026-12-10 for the same four cases; they are kept so the readings compare.

import type { ActionCardDef, Amount, CardFace, Game, Op } from "@yard/core";
import { cardId, enemyId, indexById } from "@yard/core";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";

const P = "scaffold_";
const chosen = { sel: "chosen" } as const;
const hit = (amount: Amount): Op => ({ op: "damage", amount, times: 1, target: chosen });
const guard = (amount: number): Op => ({ op: "block", amount });
const draw = (n: number): Op => ({ op: "draw", n });
const face = (cost: number, effect: Op[], keywords: "exhaust"[] = []): CardFace => ({ cost, keywords, effect });

function card(key: string, name: string, type: "attack" | "skill", rarity: "starter" | "common" | "uncommon", b: CardFace, u: CardFace = b): ActionCardDef {
  return { id: cardId(P + key), name, rarity, archetype: rarity === "starter" ? "starter" : "neutral", type, symbols: [], base: b, upgraded: u };
}

const STARTER = [card("strike", "Strike", "attack", "starter", face(1, [hit(6)]), face(1, [hit(9)])), card("guard", "Guard", "skill", "starter", face(1, [guard(5)]), face(1, [guard(8)]))];
const JUNK = scaffold.content.cards[cardId(`${P}junk`)]!;

const ORDINARY = [
  card("look", "Look", "skill", "common", face(1, [draw(2)]), face(0, [draw(2)])),
  card("heavy", "Heavy", "attack", "common", face(2, [hit(12)]), face(2, [hit(16)])),
  card("brace", "Brace", "skill", "uncommon", face(1, [guard(4), draw(1)]), face(1, [guard(6), draw(1)])),
  card("jab", "Jab", "attack", "common", face(0, [hit(3)]), face(0, [hit(5)])),
  card("cleave", "Cleave", "attack", "common", face(1, [hit(8)]), face(1, [hit(11)])),
  card("parry", "Parry", "skill", "common", face(1, [guard(8)]), face(1, [guard(11)])),
  card("lunge", "Lunge", "attack", "uncommon", face(2, [hit(14)]), face(2, [hit(18)])),
  card("bulwark", "Bulwark", "skill", "uncommon", face(2, [guard(14)]), face(2, [guard(18)])),
];

export const HAMMER = `${P}hammer`;
export const CRESCENDO = `${P}crescendo`;
const hammerCard = card("hammer", "Hammer", "attack", "common", face(1, [hit(30)]), face(1, [hit(36)]));
const crescendo = card("crescendo", "Crescendo", "attack", "common", face(1, [hit({ base: 0, per: 22, of: { count: "exhausted" } })]), face(1, [hit({ base: 0, per: 26, of: { count: "exhausted" } })]));
const kindle = ["a", "b", "c"].map((x) => card(`kindle_${x}`, `Kindle ${x.toUpperCase()}`, "skill", "common", face(0, [draw(1), guard(2)], ["exhaust"]), face(0, [draw(1), guard(3)], ["exhaust"])));
const EQUAL = [
  card("jab7", "Jab Seven", "attack", "common", face(1, [hit(7)]), face(1, [hit(10)])),
  card("cut7", "Cut Seven", "attack", "common", face(1, [hit(7)]), face(1, [hit(10)])),
  card("parry7", "Parry Seven", "skill", "common", face(1, [guard(7)]), face(1, [guard(10)])),
  card("ward7", "Ward Seven", "skill", "uncommon", face(1, [guard(7)]), face(1, [guard(10)])),
  card("mix7", "Mix Seven", "attack", "uncommon", face(1, [hit(4), guard(3)]), face(1, [hit(6), guard(4)])),
  card("swing7", "Swing Seven", "attack", "uncommon", face(1, [hit(7)]), face(1, [hit(10)])),
];

function make(pool: readonly ActionCardDef[], starter?: readonly string[]): Game {
  const dummy = enemyId(`${P}dummy`);
  const enemy = scaffold.content.enemies[dummy]!;
  const content = {
    ...scaffold.content,
    cards: indexById([...STARTER, JUNK, ...pool] as never),
    enemies: { ...scaffold.content.enemies, [dummy]: { ...enemy, hp: 60 } },
    ...(starter === undefined ? {} : { starterDeck: starter.map((k) => cardId(P + k)) }),
  };
  return { ...scaffold, content } as Game;
}

const S = ["strike", "strike", "strike", "strike", "strike", "guard", "guard", "guard", "guard", "guard"];

export const hammer = make([...ORDINARY, hammerCard]);
export const hammerStart = make([...ORDINARY, hammerCard], ["hammer", ...S.slice(1)]);
export const centre = make([...ORDINARY, crescendo, ...kindle]);
export const equal = make(EQUAL);
