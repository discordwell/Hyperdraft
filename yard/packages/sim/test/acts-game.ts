// A made-up game for the acts of a turn (src/acts.ts), on the probe's chassis and foes. One thing each that does one act a
// turn of one of the four kinds, and one that does none:
//   gives     the Cup, a relic: 1 energy as each turn starts
//   saves     the Stove, a card that stays in play: it burns a foe a little every turn after
//   returns   the Ball, a card that goes back to the hand as it is played
//   denies    the Bell, a card that makes a foe hesitate
//   none      the Plank, a card that gives Block
// `rules: false` takes each one's rule out: it costs the same and does nothing.

import type { CardDef, CardFace, CaseDef, Game, HabitFace, Op, RelicDef } from "@yard/core";
import { cardId, caseId, enemyId, indexById, relicId } from "@yard/core";
import { probe1 } from "../../content-probe/src/index.ts";

const chosen = { sel: "chosen" } as const;

const slot = (id: string) => ({ enemy: enemyId(id), cast: null, ownStep: null });

export const THINGS = { gives: "relic:a_cup", saves: "card:a_stove", returns: "card:a_ball", denies: "card:a_bell", none: "card:a_plank" } as const;

export function actsGame({ rules }: { readonly rules: boolean }): Game {
  const does = (...effect: Op[]): Op[] => (rules ? effect : []);
  const base = { rarity: "common", archetype: "neutral", symbols: [] } as const;
  const plain = (id: string, name: string, type: "attack" | "skill", effect: Op[]): CardDef => {
    const face: CardFace = { cost: 1, keywords: [], effect };
    return { ...base, id: cardId(id), name, type, base: face, upgraded: face };
  };
  const stove: HabitFace = { cost: 1, keywords: [], effect: [], passives: { triggers: rules ? [{ on: "turnStart", when: null, effect: [{ op: "damage", amount: 1, times: 1, target: { sel: "allEnemies" } }] }] : [], statics: [] } };
  const cards: CardDef[] = [
    { ...base, id: cardId("a_stove"), name: "Stove", type: "habit", base: stove, upgraded: stove },
    plain("a_ball", "Ball", "attack", [{ op: "damage", amount: 1, times: 1, target: chosen }, ...does({ op: "comeBack", to: "hand" })]),
    plain("a_bell", "Bell", "skill", does({ op: "changeIntent", target: chosen, to: "hesitate" })),
    plain("a_plank", "Plank", "skill", [{ op: "block", amount: 5 }]),
  ];
  const cup: RelicDef = { id: relicId("a_cup"), name: "Cup", rarity: "common", passives: { triggers: rules ? [{ on: "turnStart", when: null, effect: [{ op: "gainEnergy", n: 1 }] }] : [], statics: [] } };
  const { content } = probe1;
  // Three foes, the last of them the one to beat.
  const row: CaseDef = { ...content.cases[caseId("g_ox")]!, id: caseId("a_row"), name: "Row", tier: "normal", enemies: [slot("m_rat"), slot("m_rat"), slot("m_ox")] };
  const kept = Object.values(content.cards).filter((c) => c.rarity === "starter" || c.rarity === "special");
  return { ...probe1, content: { ...content, name: `acts-${rules ? "planted" : "plain"}`, cases: { ...content.cases, [row.id]: row }, cards: indexById([...kept, ...cards]), relics: indexById([cup]) } };
}
