// Five at Table (docs/yard/four-dollars/fights.md, 69): Madame Zofia is a fake, and her table has started talking. Three of
// the five who sit at it are dead, and the dead do the same thing every turn.

import type { ActionDef, EnemyDef } from "@yard/core";
import { caseId, enemyId, leadId, personId } from "@yard/core";
import { slot } from "../../act1/fights/fight.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, attack, deed, inOrder, says, step, stoppedBy } from "../../dsl.ts";
import { GETS_UP } from "../enemies.ts";

const CASE = caseId("five_at_table");
const ZOFIA = personId("madame_zofia");

/** What somebody living takes with him when you call him dead. */
const INSULT = 15;

const named = (a: ActionDef): ActionDef => stoppedBy({ symbol: "wild", does: { name: "Say this one is dead", says: `Right, and there is one fewer at the table. Wrong, and somebody who is alive walks out with ${INSULT} of your gold.` } }, a);
const raps = named(action("raps_the_table", "Raps the Table", [attack(9)], "fist"));
const kicks = named(action("kicks_you_under_it", "Kicks You Under It", [attack(5)], "reach"));
const stares = named(action("stares", "Stares", []));
const weeps = named(action("weeps", "Weeps", [{ op: "gainBlock", amount: 6, target: { sel: "allEnemies" } }]));

const guest = (id: string, name: string): EnemyDef => ({
  id: enemyId(id), name, named: true, acts: [3], role: "minion", hp: 58, getsUp: GETS_UP, triggers: [],
  pattern: { actions: [raps, kicks, stares, weeps], opener: [], then: { kind: "cycle", order: [stares.id] }, swaps: [], ruled: true },
});
const five = [guest("the_colonel", "The Colonel"), guest("the_widow", "The Widow"), guest("the_typist", "The Typist"), guest("the_banker", "The Banker"), guest("the_priest", "The Priest")] as const;

export const fiveAtTable: Fight = {
  kase: {
    id: CASE, name: "Five at Table", act: 3, tier: "normal", street: false,
    mech: says(`Three of these five are dead, and the dead do the same thing every turn. Spend any card on one to say so. Wrong costs ${INSULT} gold.`, "The dead repeat", { rule: { id: "seance", dead: 3, loud: raps.id, acts: [raps.id, kicks.id, stares.id, weeps.id], insult: INSULT } }),
    place: { plate: "bg/case/five_at_table", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: five[1].id }, says: "Is there anybody here? Knock once if you are not." },
    people: [{ who: ZOFIA, at: { x: 0.08, lift: 0.05 } }],
    enemies: five.map((e) => slot(e.id)),
    waves: [],
    scene: { name: "Madame Zofia's, over the Laundry", pattern: null },
    beats: inOrder(step("name_the_dead", "Who is dead", [deed("name one who is dead", "name three", { did: "rule" }, 3)], { at: 0.3, pose: "lips" })),
    optional: null, rival: null, onClose: [], followUps: [],
    pays: [{ when: [], says: "The table is quiet", gold: 50, card: true }],
  },
  enemies: [...five],
  people: [{ id: ZOFIA, name: "Madame Zofia" }],
  leads: [
    {
      def: { id: leadId("a3_69_five_at_table"), act: 3, kind: "pool", title: "Five at Table", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [] },
      says: "I'm a fraud, darling, ask anybody. Last night I said is anybody there, and somebody was. Three of them.",
      by: "bust/dot",
      story: { channel: "phone", circles: ["street"] },
    },
  ],
  spot: { district: "flats", spot: [0.28, 0.14] },
  story: { speaker: "bust/dot", knows: ["street"], cracked: ["She's refunding everybody. She says it's bad for business when it works."], passed: ["She says you hit a dead man and he took it personally."], hands: {} },
};
