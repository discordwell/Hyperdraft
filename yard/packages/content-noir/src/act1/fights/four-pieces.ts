// Four Pieces of a Letter (fights.md 11): the letter is torn in four and the pieces are in your deck. A janitor is burning
// the trash, off the top of your draw pile, and you can see what he burns next.

import type { CardDef } from "@yard/core";
import { cardId, caseId, enemyId, leadId } from "@yard/core";
import { action, attack, cycle, face, inOrder, says, step, symbols } from "../../dsl.ts";
import type { Fight } from "./fight.ts";
import { GROWS, slot } from "./fight.ts";

const POPS = enemyId("pops_wetzel");
const HASKETT = enemyId("gil_haskett");
const TORN_PAGE = cardId("torn_page");
const CASE = caseId("four_pieces_of_a_letter");

const moves = action("move_along", "Move Along", [attack(9)], "fist");
const page = { ...face(0, [], ["unplayable"]), held: [] };
const cards: readonly CardDef[] = [
  { id: TORN_PAGE, name: "Torn Page", rarity: "special", archetype: "neutral", type: "skill", symbols: ["book", "book"], oneForm: true, base: page, upgraded: page },
];

export const fourPieces: Fight = {
  cards,
  enemies: [
    { id: POPS, name: "Pops Wetzel", named: true, acts: [1], role: "minion", hp: 20, triggers: [], pattern: cycle([], [action("burns_the_trash", "Burns the Trash", [{ op: "mech", id: "case", ev: "burn", n: 1 }])]) },
    {
      id: HASKETT, name: "Gil Haskett", named: true, acts: [1], role: "bruiser", hp: 36, triggers: [],
      pattern: cycle([moves, moves], [action("out_of_my_alley", "Out of My Alley", [attack(12)], "club")]),
    },
  ],
  case: {
    id: CASE, name: "Four Pieces of a Letter", act: 1, tier: "normal", street: false,
    grows: GROWS,
    mech: says("Four Torn Pages are in your deck, 2 books each. Every turn he burns the card on top of your draw pile.", "He burns your top card every turn", { rule: { id: "burns", who: POPS } }),
    shuffledIn: [TORN_PAGE, TORN_PAGE, TORN_PAGE, TORN_PAGE],
    faceUp: 1,
    place: { plate: "bg/district/lantern_row", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: POPS }, says: "Trash is trash, mister. It all goes in." },
    people: [],
    enemies: [slot(POPS), slot(HASKETT)],
    waves: [],
    scene: { name: "Behind the Bellweather", pattern: null },
    beats: inOrder(step("put_it_together", "Put it together", [symbols(10, "book", "lens")], { at: 0.3, pose: "book" })),
    optional: null, rival: null, onClose: [], followUps: [],
    pays: [{ when: [], says: "And a card of yours made better", gold: { min: 10, max: 14 }, card: false, gives: [{ grant: "deck", does: "upgrade", n: 1 }] }],
  },
  lead: {
    id: leadId("a1_four_pieces_of_a_letter"), act: 1, kind: "pool", title: "Four Pieces of a Letter",
    lifespan: 3, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [],
  },
  card: { says: "The redhead wrote a letter in the Bellweather's lobby, and tore it in four. The ash cans go in the stove tonight.", by: "bust/night_man" },
  where: { district: "lantern_row", spot: [0.44, 0.63] },
  close: {
    speaker: "bust/night_man", knows: ["lantern", "house"],
    cracked: ["You read it right there in the alley? What did she say?"],
    passed: ["Nobody left to feed the stove, so you had the light to read it by. What did she say?"],
    hands: {},
  },
  comes: { channel: "phone", circles: ["lantern", "house"] },
};
