// The Undertaker (docs/yard/four-dollars/fights.md, 55): every man you beat goes to work for him. The tidy way to win a
// fight, clearing the room first, is the one that loses this one.

import type { EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { caseId, enemyId, leadId } from "@yard/core";
import type { CaseRules } from "@yard/mechanics";
import { eliteTake } from "../../act1/cases.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, always, asksMore, atIt, attack, cycle, defeat, exposes, fleeAll, heHesitates, onHard, onceFilled, onTheCase, saysOnHard, step, summon, symbols, together } from "../../dsl.ts";

const CASE = caseId("the_undertaker");
const CRALE = enemyId("amos_crale");
const BEARER = enemyId("pallbearer");

/** What he hits for, and what each man beaten in the room adds. */
const HITS = { base: 10, per: 6 };
const HITS_ON_HARD = { base: 22, per: 12 };
const beaten = { of: { count: "beaten" } } as const;
/** On Hard the register is the way round it: a son it sends home is no man beaten. */
const putDown = { of: { count: "beaten", only: "down" } } as const;
const rule = (h: typeof HITS): CaseRules => ({ says: { line: `He hits for ${h.base}, and ${h.per} more for every man you've beaten here.`, short: `+${h.per} for each man beaten`, sign: { pic: "coffin", n: `+${h.per}` } } });
/** What he puts on your bill on Hard for a card that costs nothing. */
const BILLS = 10;
const ON_HARD: CaseRules = {
  says: { line: `Nothing is free at Crale and Sons: each card you play that costs nothing hits you for ${BILLS}.`, more: rule(HITS_ON_HARD).says!.line, short: `A free card hits you for ${BILLS}`, ahead: `Each card you play that costs nothing hits you for ${BILLS}`, sign: { pic: "coffin", n: `−${BILLS}` } },
  rule: { id: "boxed", bills: BILLS },
};
/** How many men carry a box. */
const BEARERS = 3;

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });

/** The box you are at, and what two nails more are. */
const BOX = "the_one_thats_nailed_shut";
const NAILS = 2;
const measure = onHard([attack({ ...HITS_ON_HARD, ...putDown })], action("takes_your_measure", "Takes Your Measure", [attack({ ...HITS, ...beaten })], "club"));
/** On Hard the best card you begin that turn with goes in it as he nails it the first time, and comes back when the box is open. */
const nails = onHard([asksMore(NAILS, BOX), { op: "mech", id: "case", ev: "boxed", n: 1 }], onTheCase("key", action("nails_it_shut", "Nails It Shut", [asksMore(NAILS, BOX)])));
const nailsAgain = onTheCase("key", action("nails_it_shut_again", "Nails It Shut Again", [asksMore(NAILS, BOX)]));

const people: readonly EnemyDef[] = [
  // On Hard his sons have him on his feet again at once while one of them stands: beat them first and he hits harder, read the register and they go home.
  {
    id: CRALE, name: "Amos Crale", named: true, acts: [3], role: "elite", hp: 136, getsUp: { after: 2, healthBps: 5000, soon: { who: BEARER, stands: true } }, triggers: [],
    pattern: atIt(cycle([nails], [measure, measure, nailsAgain], [onceFilled(BOX, nailsAgain, measure)])),
  },
  { id: BEARER, name: "Pallbearer", acts: [3], role: "minion", hp: 48, triggers: [], pattern: always("puts_a_shoulder_in", "Takes Hold", [attack(8)], "fist") },
];

const another = action("another_of_the_sons", "Another of the Sons", [summon(BEARER, 1, BEARERS)]);

export const undertaker: Fight = {
  kase: {
    id: CASE, name: "The Undertaker", act: 3, tier: "elite", street: false,
    mech: saysOnHard(rule(HITS), ON_HARD),
    place: { plate: "bg/case/the_undertaker", mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [slot(CRALE), slot(BEARER), slot(BEARER)],
    waves: [],
    // The register has no sons in it, so nobody comes once it is read.
    scene: { name: "Crale and Sons", pattern: cycle([], [another], [onceFilled("the_register", another)]), at: { x: 0.42, lift: 0.5 } },
    beats: [
      together(
        step("the_register", "The register", [symbols(3, "lens", "book")], { at: 0.2, pose: "book", subject: { thing: "the register on its stand", at: { x: 0.92, lift: 0.17 } }, onFill: [fleeAll(BEARER)] }),
        step(BOX, "The one that's nailed shut", [symbols(4, "boot", "key")], { at: 0.38, pose: "force", subject: { thing: "the box that's nailed shut", at: 0.49 }, onFill: [heHesitates(CRALE), exposes(CRALE, 3)], hardOnFill: [heHesitates(CRALE), exposes(CRALE, 3), { op: "giveBack" }] }),
        step("defeat_crale", "Defeat Amos Crale", [defeat(CRALE)], { at: 0.36, pose: "boot" }),
      ),
    ],
    optional: null, rival: null, onClose: [eliteTake], followUps: [],
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a3_55_the_undertaker"), act: 3, kind: "elite", title: "The Undertaker", lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: CASE }, reads: [] },
      says: "Crale and Sons buried nine of mine this month, Augie. I only sent them seven.",
      by: "bust/doc",
      pin: "bust/doc",
      story: { channel: "tag" },
    },
  ],
  spot: { district: "narrows", spot: [0.18, 0.8] },
  story: {
    speaker: "bust/doc", head: "bust/amos_crale", knows: ["morgue", "docks"],
    cracked: [],
    hands: {},
  },
};
