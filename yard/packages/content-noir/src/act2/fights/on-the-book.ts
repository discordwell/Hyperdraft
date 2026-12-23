// On the Book (docs/yard/four-dollars/fights.md, 25): the company's storekeeper puts credit in your hand every turn. Two
// are free; owe three, and he collects on all of them. Read his book, and there is no page to owe on.

import type { CardDef, EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { cardId, caseId, enemyId, leadId, stepKey } from "@yard/core";
import { action, attack, book, cycle, face, gainEnergy, says, step, symbols, together, wave } from "../../dsl.ts";
import { TORPEDO } from "../enemies.ts";
import type { Fight } from "../fight.ts";

const ON_THE_BOOK = caseId("on_the_book");
/** One of the act's openings. */
export const A2_25 = leadId("a2_25_on_the_book");
const POPE = enemyId("mr_pope");
const CLERK = enemyId("axe_handle_clerk");
const CREDIT = cardId("company_credit");
const THE_BIG_BOOK = stepKey("the_big_book");

/** What a full page is, and what he hits for on each of it. */
const PAGE = 3;
const EACH = 8;
const ENERGY = 2;
/** What a quarter of the sack costs in cash: one a turn, so that the whole of it is not bought on turn 1. */
const FLOUR = 15;

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });

const credit = (energy: number) => face(0, [gainEnergy(energy), book(1)], ["exhaust"], []);
const cards: readonly CardDef[] = [
  { id: CREDIT, name: "Company Credit", rarity: "special", archetype: "neutral", type: "skill", symbols: ["book"], base: credit(ENERGY), upgraded: credit(ENERGY + 1) },
];

const people: readonly EnemyDef[] = [
  {
    id: POPE, name: "Mr. Pope", acts: [2], role: "storekeeper", hp: 60, named: true, triggers: [], deals: { card: CREDIT },
    traits: [{ id: "hands_you_cards", name: "Easy credit", says: "He puts a Company Credit in your hand as your turn starts." }],
    pattern: cycle([], [
      action("keeps_the_book", "Keeps the Book", [{ op: "if", cond: { cond: "compare", of: { count: "meterFilled", page: true }, atLeast: PAGE }, then: [attack(PAGE * EACH), { op: "meter", n: PAGE, page: true }], else: [] }], "club"),
    ]),
  },
  { id: CLERK, name: "Clerk", acts: [2], role: "clerk", hp: 34, triggers: [], pattern: cycle([], [action("axe_handle", "Axe Handle", [attack(12)], "club")]) },
];

export const onTheBook: Fight = {
  kase: {
    id: ON_THE_BOOK, name: "On the Book", act: 2, tier: "normal", street: false,
    mech: says(`Company Credit: ${ENERGY} energy, and you owe 1. Owe ${PAGE} and he collects, ${EACH} for each.`, `Owe ${PAGE} and he collects`, { gold: { price: FLOUR, steps: [stepKey("the_flour")], onceATurn: true } }),
    place: { plate: "bg/case/on_the_book", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: POPE }, says: "I'll put it on the book." },
    people: [],
    enemies: [slot(POPE), slot(CLERK), slot(TORPEDO)],
    waves: [wave([slot(CLERK)], 3)],
    scene: { name: "The Company Store", pattern: null },
    beats: [
      together(
        step("the_flour", "Mrs. Sabo's flour", [symbols(4, "key", "boot", "lips")], { at: 0.3, pose: "lips" }),
        step("the_big_book", "The big book", [symbols(5, "book", "lens")], { at: 0.38, pose: "book", subject: { thing: "the big ledger on the counter", at: 0.54 } }),
      ),
    ],
    optional: null,
    rival: { name: "Your page", meter: PAGE, advancedBy: [POPE], result: [], page: { says: `Owe ${PAGE}, and he hits you ${EACH} for each and starts a new page. Read the big book, and there is no page.`, tornBy: THE_BIG_BOOK } },
    onClose: [], followUps: [],
  },
  enemies: people,
  cards,
  leads: [
    {
      def: { id: A2_25, act: 2, kind: "pool", title: "On the Book", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: ON_THE_BOOK }, reads: [] },
      says: "The company store won't sell Mrs. Sabo flour till she's paid the book. Nobody's ever paid the book.",
      by: "bust/nell",
      story: { channel: "door", circles: ["cut"] },
    },
  ],
  spot: { district: "cut", spot: [0.65, 0.35] },
  story: {
    speaker: "bust/nell", knows: ["cut"],
    cracked: ["They still had Tom Pruitt's card. An act of God, 1921, and they've billed his widow ever since."],
    passed: ["She got her flour. They'll want paying for it."],
    hands: {},
  },
};
